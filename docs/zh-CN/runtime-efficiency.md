# 运行时效率

`flow-mcp` 可以在空闲一段时间后停放自己拥有的 Google Flow 页面。它保留受管 Chrome 进程和配置文件，用空白页面替换受管主页面，并在浏览器工作恢复时还原保存的路由。它不会关闭无关的浏览器目标。

默认空闲时间为 120 秒。使用 `--browser-idle-secs <SECS>` 或 `FLOW_MCP_BROWSER_IDLE_SECS` 设置。有效范围是 0 到 86,400 秒。设为 0 可关闭停放功能。

## 安全检查

空闲监视器使用活动租约。浏览器工作进行时不会停放页面。停放前还会检查任务、交互式登录、可信的手动输入、未保存的编辑内容、页面进度、上传、媒体传输和 Agent 活动。如果无法确认页面安全空闲，页面会保持打开。

输入观察器记录自动化写入同一元素的精确值。值被修改或编辑元素被替换后，该内容会被视为手动草稿。状态输出不包含输入文本。隐藏字段（例如 reCAPTCHA 响应字段）不计为草稿。

如果提供方修改操作的结果无法确认，`<home>/idle-block.json` 可以阻止自动停放。此状态会跨进程重启保留。下一次以已确认结果完成的修改操作会解除该阻止并删除该文件。若要提前解除，请先确认提供方状态，再删除该文件。

## 状态与唤醒

调用 `flow_status` 并传入 `local: true`，可以在不启动 Chrome、也不重置空闲计时的情况下读取生命周期状态。`runtime` 返回 `state`、`idle_enabled`、`idle_timeout_secs`、`idle_seconds`、`active_leases`、`blocked_reason`、`park_skip_reason`、`park_count`、`wake_count`、`last_wake_ms`、`profile_preserved` 和 `chrome_pid`。

状态为 `cold`、`ready`、`parked` 或 `disconnected`。页面停放后，下一次浏览器操作会在同一个受管 Chrome 进程中恢复保存的路由。

## 测量

使用相同工作负载比较活动状态和完整空闲周期后的状态。记录受管进程内存、主机可用内存、交换空间、`park_count`、`wake_count` 和 `last_wake_ms`。停放功能不会设置固定内存上限。

浏览器模型参见[架构设计](architecture.md)，CLI 与 `flow_status` 字段参见[工具参考](tools-reference.md)。
