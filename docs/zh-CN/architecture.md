# 架构设计

`flow-mcp` 将 MCP stdio 传输、串行队列调度、本地存储与浏览器控制集成在一个静态 Rust 二进制文件中，并内嵌 TypeScript 运行时。

![flow-mcp 运行时架构](../assets/zh-CN/architecture.svg)

## 1. 运行时分层与 TypeScript 包

| 组件 | 模块 | 职责 |
| :--- | :--- | :--- |
| MCP 适配器 | `src/mcp.rs` | 通过 `rmcp` stdio 提供 MCP 工具（`tools/call`）与 MCP 资源（`resources/list`、`resources/templates/list`、`resources/read`） |
| 服务协调器 | `src/service.rs` | 在 SQLite、`JobQueue` 与 `ChromeEngine` 之间路由工具请求 |
| 串行工作器 | `src/queue.rs` | 在 FIFO 队列上每次运行一个浏览器变更任务，并在任务之间随机暂停 |
| 浏览器引擎 | `src/engine.rs`、`src/chrome.rs`、`src/cdp.rs` | 管理 `ManagedChrome`（CDP）、`LoginChrome`（可见无 CDP）、WebSocket CDP RPC 与 `Network` 事件 |
| 浏览器运行时 | `ts/*.ts`（`build.rs`） | `esbuild` 将 26 个扁平 TypeScript 模块打包为 `OUT_DIR/flow_runtime.js`；`src/engine.rs` 单次嵌入并设置 `window.__flowMcp` |
| 本地持久化 | `src/db.rs`、`src/cookies.rs`、`src/download.rs`、`src/platform.rs`、`src/instance.rs` | 管理 `flow-mcp.db`（`0600`）、`cookies.json`（`0600`）、`<home>/chrome-profile`（`0700`）与 `<home>/downloads` |

在 Google Flow 页面内部，`ts/` 从 `lService` 状态存储读取实时 Angular 状态（`read_store_snapshot.ts` 与 `discover_store.ts`），而不使用静态模拟数据。执行变更操作时，Rust 同时监控存储更新以及匹配 `aisandbox-pa.googleapis.com` 与 `batchexecute` 的 CDP HTTP 响应（`is_flow_mutation_rpc_ok`）。

所有浏览器会话均将界面语言固定为英语（`hl=en` 与 `en-US`）。这让 Angular 控件、菜单标签与音色列表在任意宿主机语言环境下保持一致。

## 2. 双模式 Chrome 与 DBSC 会话交接

Google 认证会在交互登录期间检查设备绑定会话凭据（DBSC）与自动化特征。开启远程调试标志的可见 Chrome 常会触发登录失败或 DBSC 绑定失败。`ChromeEngine` 通过两个独立浏览器模式解决此问题：

![双模式 Chrome 登录与会话交接](../assets/zh-CN/login-session-flow.svg)

1. **`LoginChrome`（仅交互模式）**：
   - 使用 `<home>/chrome-profile`（Unix 权限 `0700`）启动**不带** CDP 标志的标准可见 Chrome，并打开 Google 登录页（`?hl=en`）。当 `force` 为 `false` 时保留现有配置目录，当 `force` 为 `true` 时先清空配置目录。
   - 当 `wait=true`（默认，`timeout_secs=180`）时，`flow_login` 仅检查登录拒绝记录与新写入的 Google Cookie，不执行 CDP 探测或扫描原始会话文件。
   - 登录完成后，`ChromeEngine::promote_login_chrome` 停止 `LoginChrome`。随后 Chromium 将 Cookie 与 DBSC 密钥刷盘至 `<home>/chrome-profile`。
2. **`ManagedChrome`（默认后台模式）**：
   - 在 `<home>/chrome-profile` 上启动带可见窗口的 Chrome（使用 `--headless` 时为无头 Chrome），并建立本地 WebSocket CDP 连接（`--cdp-port`、`FLOW_MCP_CDP_PORT` 或随机端口 `0`）。
   - 在页面加载时执行内嵌的 `flow_runtime.js` IIFE 包，并通过 `WIZ_global_data` 令牌与只读 Flow 后端探测验证工作区访问权限。
   - 通过 CDP `Fetch` 域暂停 Flow 页面请求和 Flow 脚本请求。`flow-mcp` 借此把已验证的前端构建保存到 `<home>/frontend-snapshots`，并在线上构建未验证时把页面固定到已保存的构建。`--no-frontend-pin` 可关闭此功能。
3. **显式 Cookie 导出与导入**：
   - 常规登录、状态检查与下载流程直接使用 `<home>/chrome-profile`，不自动读写 `<home>/cookies.json`。
   - 显式调用 `save_cookies` 与 `sync_cookies` 时，会将 `google.com`、`labs.google`、`googleusercontent.com` 与 `gstatic.com` 的归一化 Cookie 原子写入 `<home>/cookies.json`（Unix 权限 `0600`），同时保留 `__Host-` 前缀以及无前导点域名的仅主机作用域。
4. **单实例锁与孤儿 Chrome**：
   - 启动 Chrome 前，`flow-mcp` 会对 `<home>/flow-mcp.lock`（Unix 权限 `0600`）加独占锁，并持有到进程结束。进程结束时（包括崩溃），操作系统会释放该锁。
   - 若锁已被其他进程持有，启动 Chrome、`login`、`status`、`logout` 以及 `flow_login` 的 `logout` 操作都会报错，`doctor` 会显示警告。
   - 持有锁期间，`<home>/chrome-profile` 上任何不是由本进程启动的 Chrome 进程都视为孤儿进程。`flow-mcp` 会先请求其正常退出（Unix 上发送 `SIGINT`，Windows 上执行 `taskkill`），3 秒后仍未退出则强制结束。

## 3. `JobQueue` 串行化与 45 秒内联等待

在同一个 Google Flow Angular 标签页上并行执行修改会导致界面竞态条件、上传丢失与 RPC 归属错误。`JobQueue` 通过严格的串行执行消除这些错误：

![JobQueue 生命周期与 45 秒内联等待](../assets/zh-CN/job-queue-lifecycle.svg)

- **单后台工作器**：同一时刻仅运行一个生成、编辑、视频续写或角色任务。已完成的任务留在最多保存 `200` 条记录的 FIFO 历史列表中。
- **任务之间随机暂停**：在开始下一条任务前，工作器会在 `--pause` 或 `FLOW_MCP_PAUSE` 指定的范围内（默认 `25,70` 秒）随机暂停一段时间。
- **Agent 对话轮次**：Agent 在独立的项目页面中运行。回复期间，Agent 与媒体任务共用同一把执行锁。
- **内联等待窗口（`PATIENCE_MS = 45_000`）**：许多 MCP 客户端会在 `60` 秒后取消工具调用。`flow_wait` 与 `flow_download` 每次最多等待 `45` 秒，随后返回 `{"pending": true, ...}`，以便你使用 `flow_wait`、`flow_status` 或 `flow_downloads` 继续轮询。

## 4. 存储边界与双路径下载

`flow-mcp` 将全部状态保存在一个可配置的根目录（`--home <PATH>`、`FLOW_MCP_HOME` 或 `~/.flow-mcp`）中，并设置私有 Unix 权限：

![<home> 存储边界与双路径下载](../assets/zh-CN/storage-and-downloads.svg)

| `<home>` 下路径 | Unix 权限 | 职责 |
| :--- | :--- | :--- |
| `chrome-profile/` | `0700` | 持久化 Chrome 配置目录、DBSC 密钥与实时会话 Cookie |
| `cookies.json` | `0600` | 供显式 `save_cookies` 与 `sync_cookies` 使用的归一化 Google 与 Flow Cookie 数组 |
| `flow-mcp.lock` | `0600` | 进程可启动 Chrome 期间持有的单实例锁 |
| `flow-mcp.db` | `0600` | `WAL` 模式 SQLite 数据库，包含 `downloads`、`character_looks` 与 `characters` |
| `downloads/` | 私有目录 | 全部下载媒体的固定目录；`flow-mcp` 拒绝外部输出路径 |

### 媒体下载流程（`flow_download` 与任务下载）

1. **URL 解析**：`flow-mcp` 从项目快照读取 `fifeUrl`、`videoUrl` 或 `imageUrl`。如果缺失，它调用 Flow `as29s` RPC 获取签名 URL。
2. **签名 HTTP 流与已认证 `beginMediaRead` / `readMediaChunk`**：对于签名 CDN URL（`storage.googleapis.com`、`flow-content.google` 与 `video-downloads.googleusercontent.com`），`reqwest` 不附加 Cookie 请求头直接流式写入临时文件，失败时回退到 `beginMediaRead` / `readMediaChunk`。
3. **页面内认证抓取与实时 CDP Cookie 回退**：对于未签名的 Google 与 Flow URL，`ChromeEngine` 优先在 Flow 页面内执行 `beginMediaRead` / `readMediaChunk`，失败时回退到带 `Referer: https://flow.google.com/` 与实时 Chrome CDP Cookie 的 `reqwest` 下载。
4. **校验与自然命名**：`flow-mcp` 拒绝空字节文件并校验 `Content-Type` 与文件魔数。它按 `Content-Disposition`、URL 路径或 `<asset_id>.<ext>` 选择文件名，处理重名冲突并更新 SQLite（`downloads`）。
5. **MCP 资源服务**：`flow-mcp` 将每个下载项注册为 `flow://downloads/{id}` 与 `flow://downloads/asset/{asset_id}`。`resources/list` 每页返回 `100` 条项目。`resources/read` 以 Base64 提供不超过 `64 MiB` 的文件，而 `flow_downloads`（`action="read_chunk"`）按分片读取更大的文件。

浏览器每次 CDP 响应最多发送 256 KiB 解码后的媒体数据，同时最多打开两个读取器。单个下载默认上限为 2 GiB，可将 `FLOW_MCP_MAX_DOWNLOAD_BYTES` 设置为正整数（最大 9007199254740991）来调整。浏览器在读取器空闲 30 秒后关闭它，整个读取器生命周期最长为 120 秒。发生错误或取消操作时，临时文件守卫会删除未完成的下载。直接的 HTTP 下载使用环境变量 `HTTPS_PROXY`、`HTTP_PROXY` 和 `ALL_PROXY` 指定的代理。某个协议没有对应的变量时，在 macOS 和 Windows 上使用系统设置中手动配置的代理。不读取自动代理配置（PAC）文件。

## 5. Agent 插件

本仓库同时是三个 agent 客户端的插件。插件不增加任何 Rust 或 TypeScript 代码，只告诉各客户端如何启动 `flow-mcp`，并给 agent 一个 skill。

| 客户端 | 清单 | MCP 配置 |
| :--- | :--- | :--- |
| Claude Code | `.claude-plugin/plugin.json` 与 `marketplace.json` | `.mcp.json` |
| Codex | `.codex-plugin/plugin.json` 与 `.agents/plugins/marketplace.json` | `.mcp.json` |
| Antigravity（`agy`） | `plugin.json` | `mcp_config.json`（`.mcp.json` 的副本） |

三个客户端加载同一个 skill：`skills/flow-mcp/SKILL.md` 与 `skills/flow-mcp/references/`。

**谁启动 MCP 服务器。** 每个会话开始时，客户端以标准输入输出的子进程方式启动 `npx -y @flow-mcp/cli@latest serve`。`flow-mcp` 随后启动 Chrome 并获取 `flow-mcp.lock`。会话结束时，客户端停止 `flow-mcp`。同一个 `<home>` 上的第二个会话会因为锁而失败。

**skill 让 agent 做什么。**

1. 调用 `flow_status`。如果工具不存在，告诉用户如何注册服务器。
2. 如果会话尚未登录，请用户通过 `flow_login` 登录一次。这是唯一需要真人的步骤。
3. 检查前端 build，然后开始工作。`flow_generate` 默认生成视频，所以图片需要 `mode: "image"`。
4. 反复调用 `flow_wait` 直到任务结束，因为一次调用约等待 45 秒。
5. 大批量任务前提醒用户；遇到「异常活动」拦截时，重试不超过一次。

**一致性检查。** `cargo xtask check` 确保三个 `plugin.json` 的 `version` 等于发布版本，并确保 `mcp_config.json` 与 `.mcp.json` 相同。`release-please` 会连同 `Cargo.toml` 一起更新这三个版本。

**为什么插件不使用 Agent Plugins 规范。** 规范（`agent-plugins.org`，版本 1.0.0）定义了带 `$schema` 的 `plugin.json`、`skills/` 与 `mcp.json`。我们在 2026-11-28 测试了 Codex 0.172.0 与 Antigravity 1.5.18：两者都会加载 skill，但不会加载 `mcp.json`，agent 会找不到任何 `flow_*` 工具。Antigravity 只有在 `enable-agent-plugins-spec` 开关打开时才读取 `mcp.json`，而用户无法设置该开关。在这一点改变之前，请使用各客户端的原生格式。

空闲页面停放与生命周期状态参见[运行时效率](runtime-efficiency.md)。
