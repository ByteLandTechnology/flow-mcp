# アーキテクチャ

`flow-mcp` は、MCP stdio トランスポート、直列キュースケジューリング、ローカルストレージ、およびブラウザ制御を、TypeScript ランタイムを組み込んだ 1 つの静的 Rust バイナリへ配置します。

![flow-mcp ランタイムアーキテクチャ](../assets/ja/architecture.svg)

## 1. ランタイムレイヤーと TypeScript バンドル

| コンポーネント | モジュール | 役割 |
| :--- | :--- | :--- |
| MCP アダプター | `src/mcp.rs` | `rmcp` stdio を通じて MCP ツール（`tools/call`）および MCP リソース（`resources/list`、`resources/templates/list`、`resources/read`）を提供 |
| サービス統括 | `src/service.rs` | SQLite、`JobQueue`、`ChromeEngine` 間でツールリクエストをルーティング |
| 直列ワーカー | `src/queue.rs` | ランダム休止を挟みながら FIFO キュー上でブラウザ変更ジョブを 1 件ずつ実行 |
| ブラウザエンジン | `src/engine.rs`、`src/chrome.rs`、`src/cdp.rs` | `ManagedChrome`（CDP）、`LoginChrome`（可視・非 CDP）、WebSocket CDP RPC、および `Network` イベントを管理 |
| ブラウザランタイム | `ts/*.ts`（`build.rs`） | `esbuild` が 26 個のフラットな TypeScript モジュールを `OUT_DIR/flow_runtime.js` へバンドルし、`src/engine.rs` が単一埋め込みして `window.__flowMcp` を設定 |
| ローカル永続化 | `src/db.rs`、`src/cookies.rs`、`src/download.rs`、`src/platform.rs`、`src/instance.rs` | `flow-mcp.db`（`0600`）、`cookies.json`（`0600`）、`<home>/chrome-profile`（`0700`）、および `<home>/downloads` を管理 |

Google Flow ページ内部では、`ts/` は静的モックを使わず `lService` ストアからライブ Angular 状態（`read_store_snapshot.ts` と `discover_store.ts`）を読み取ります。変更処理の実行時、Rust はストア更新と、`aisandbox-pa.googleapis.com` および `batchexecute` 向けの CDP HTTP 応答（`is_flow_mutation_rpc_ok`）の両方を監視します。

すべてのブラウザセッションはインターフェース言語を英語（`hl=en` と `en-US`）に固定します。これにより、どのホスト環境でも Angular コントロール、メニューラベル、ボイス一覧が一貫して動作します。

## 2. デュアルモード Chrome と DBSC セッション引き継ぎ

Google 認証は、対話型サインイン中に Device Bound Session Credentials（DBSC）と自動操作シグナルを検査します。リモートデバッグフラグを有効にした可視 Chrome では、サインインや DBSC バインドが失敗しやすくなります。`ChromeEngine` は 2 つの分離されたブラウザモードでこの問題を回避します：

![デュアルモード Chrome 認証とセッション引き継ぎ](../assets/ja/login-session-flow.svg)

1. **`LoginChrome`（対話モード専用）**：
   - CDP フラグを**付けずに** `<home>/chrome-profile`（Unix 権限 `0700`）で標準の可視 Chrome を起動し、Google サインイン（`?hl=en`）を開きます。`force` が `false` の場合は既存プロファイルを保持し、`force` が `true` の場合は起動前に削除します。
   - `wait=true`（既定、`timeout_secs=180`）の間、`flow_login` は CDP 干渉や生セッションファイルの走査なしで、サインイン拒否エントリと新しい Google Cookie を確認します。
   - サインイン終了後、`ChromeEngine::promote_login_chrome` は `LoginChrome` を停止します。続いて Chromium が Cookie と DBSC 鍵を `<home>/chrome-profile` へフラッシュします。
2. **`ManagedChrome`（既定のバックグラウンドモード）**：
   - `<home>/chrome-profile` 上でローカル WebSocket CDP 接続（`--cdp-port`、`FLOW_MCP_CDP_PORT`、またはポート `0`）付きのウィンドウ表示の Chrome（`--headless` 指定時はヘッドレス Chrome）を起動します。
   - ページ読み込み時に埋め込み済み `flow_runtime.js` IIFE バンドルを実行し、`WIZ_global_data` トークンと読み取り専用の Flow バックエンドプローブでワークスペースアクセスを検証します。
   - CDP の `Fetch` ドメインで Flow のページリクエストとスクリプトリクエストを一時停止します。これにより `flow-mcp` は検証済みフロントエンドビルドを `<home>/frontend-snapshots` に保存し、稼働中のビルドが未検証のときにページを保存済みビルドに固定します。`--no-frontend-pin` でこの機能を無効にできます。
3. **明示的な Cookie エクスポートとインポート**：
   - 通常のサインイン、状態確認、およびダウンロード操作は `<home>/cookies.json` を読み書きせず、`<home>/chrome-profile` を直接使用します。
   - 明示的な `save_cookies` と `sync_cookies` アクションは、`__Host-` プレフィックスと先頭ドットなしドメインのホスト限定スコープを保持したまま、`google.com`、`labs.google`、`googleusercontent.com`、`gstatic.com` の正規化済み Cookie を `<home>/cookies.json`（Unix 権限 `0600`）へ原子的に書き込みます。
4. **単一インスタンスロックと孤立 Chrome**：
   - Chrome を起動する前に、`flow-mcp` は `<home>/flow-mcp.lock`（Unix 権限 `0600`）に排他ロックを取得し、プロセス終了まで保持します。プロセスが終了すると（クラッシュ時も含む）、OS がロックを解放します。
   - 別のプロセスがロックを保持している場合、Chrome の起動、`login`、`status`、`logout`、および `flow_login` の `logout` はエラーになります。`doctor` は警告を表示します。
   - ロックを保持している間、`<home>/chrome-profile` 上でこのプロセスが起動していない Chrome プロセスは孤立プロセスです。`flow-mcp` はまず通常終了を要求し（Unix では `SIGINT`、Windows では `taskkill`）、3 秒後も残っている場合は強制終了します。

## 3. `JobQueue` 直列化と 45 秒インライン待機

1 つの Google Flow Angular タブで並列編集を実行すると、UI 競合状態、アップロード欠落、および RPC 誤帰属が発生します。`JobQueue` は厳密な直列実行でこれらのエラーを防ぎます：

![JobQueue 状態遷移と 45 秒インライン待機タイムライン](../assets/ja/job-queue-lifecycle.svg)

- **単一バックグラウンドワーカー**：生成、編集、動画延長、またはキャラクタージョブを一度に 1 件だけ実行します。完了済みジョブは最大 `200` 件までの FIFO 履歴リストに残ります。
- **ジョブ間のランダム休止**：次のジョブを開始する前に、ワーカーは `--pause` または `FLOW_MCP_PAUSE` で指定した範囲（既定 `25,70` 秒）のランダムな時間だけ休止します。
- **Agent ターン**：Agent は専用のプロジェクトページを使います。応答が開いている間は、メディアジョブと共用する実行ロックを保持します。
- **インライン待機ウィンドウ（`PATIENCE_MS = 45_000`）**：多くの MCP クライアントは `60` 秒後にツール呼び出しをキャンセルします。`flow_wait` と `flow_download` は呼び出しごとに最大 `45` 秒まで待機してから `{"pending": true, ...}` を返すため、`flow_wait`、`flow_status`、または `flow_downloads` で再度ポーリングできます。

## 4. ストレージ境界と 2 経路ダウンロード

`flow-mcp` はすべての状態を 1 つの設定可能なルートディレクトリ（`--home <PATH>`、`FLOW_MCP_HOME`、または `~/.flow-mcp`）にプライベートな Unix 権限で保存します：

![<home> ストレージ境界とデュアルパス・ダウンロード](../assets/ja/storage-and-downloads.svg)

| `<home>` 配下のパス | Unix モード | 役割 |
| :--- | :--- | :--- |
| `chrome-profile/` | `0700` | 永続 Chrome プロファイル、DBSC 鍵、ライブセッション Cookie |
| `cookies.json` | `0600` | 明示的な `save_cookies` と `sync_cookies` 用の正規化済み Google / Flow Cookie 配列 |
| `flow-mcp.lock` | `0600` | Chrome を起動できる間にプロセスが保持する単一インスタンスロック |
| `flow-mcp.db` | `0600` | `downloads`、`character_looks`、`characters` 用の `WAL` モード SQLite DB |
| `downloads/` | プライベートディレクトリ | すべてのダウンロードメディアの固定フォルダ（`flow-mcp` は外部出力パスを拒否します） |

### メディアダウンロードパイプライン（`flow_download` とジョブダウンロード）

1. **URL 解決**：`flow-mcp` はプロジェクトスナップショットから `fifeUrl`、`videoUrl`、または `imageUrl` を読み取ります。欠損時は Flow の `as29s` RPC を呼び出して署名付き URL を取得します。
2. **署名付き HTTP ストリームと認証済み `beginMediaRead` / `readMediaChunk`**：署名付き CDN URL（`storage.googleapis.com`、`flow-content.google`、`video-downloads.googleusercontent.com`）では、`reqwest` が Cookie ヘッダーなしで一時ファイルへ直接ストリーミングし、失敗時は `beginMediaRead` / `readMediaChunk` にフォールバックします。
3. **認証済みブラウザ取得とライブ CDP Cookie フォールバック**：未署名の Google / Flow URL では、`ChromeEngine` が先に Flow ページ内で `beginMediaRead` / `readMediaChunk` を実行し、失敗時は `Referer: https://flow.google.com/` とライブ Chrome CDP Cookie を使う `reqwest` へフォールバックします。
4. **検証と自然な命名**：`flow-mcp` は 0 バイトファイルを拒否し、`Content-Type` とマジックバイトを確認します。`Content-Disposition`、URL パス、または `<asset_id>.<ext>` からファイル名を選択し、重複名を解決して SQLite（`downloads`）を更新します。
5. **MCP リソース配信**：`flow-mcp` は各ダウンロードを `flow://downloads/{id}` と `flow://downloads/asset/{asset_id}` として登録します。`resources/list` は 1 ページ `100` 件を返します。`resources/read` は `64 MiB` までのファイルを Base64 として返し、より大きなファイルは `flow_downloads`（`action="read_chunk"`）がスライス単位で読み取ります。

ブラウザは CDP 応答ごとに最大 256 KiB のデコード済みメディアを送信します。同時に開けるブラウザリーダーは 2 個までです。ダウンロードごとの既定の上限は 2 GiB です。`FLOW_MCP_MAX_DOWNLOAD_BYTES` に正の整数（最大 9007199254740991）を設定して変更できます。ブラウザは 30 秒間アイドル状態のリーダーを閉じ、全体の有効期間を 120 秒に制限します。エラーやキャンセル時は一時ファイルガードが不完全なダウンロードを削除します。直接の HTTP ダウンロードは、環境変数 `HTTPS_PROXY`、`HTTP_PROXY`、`ALL_PROXY` のプロキシを使用します。プロトコルに対応する変数がない場合、macOS と Windows ではシステム設定の手動プロキシを使用します。自動プロキシ構成（PAC）ファイルは読み取りません。

## 5. Agent プラグイン

このリポジトリは、3 つの agent クライアント向けのプラグインでもあります。プラグインに Rust や TypeScript のコードは追加されません。各クライアントに `flow-mcp` の起動方法を伝え、agent に 1 つの skill を与えるだけです。

| クライアント | マニフェスト | MCP 設定 |
| :--- | :--- | :--- |
| Claude Code | `.claude-plugin/plugin.json` と `marketplace.json` | `.mcp.json` |
| Codex | `.codex-plugin/plugin.json` と `.agents/plugins/marketplace.json` | `.mcp.json` |
| Antigravity（`agy`） | `plugin.json` | `mcp_config.json`（`.mcp.json` のコピー） |

3 つのクライアントは同じ skill（`skills/flow-mcp/SKILL.md` と `skills/flow-mcp/references/`）を読み込みます。

**MCP サーバーを起動するのは誰か。** クライアントは、セッションごとに `npx -y @flow-mcp/cli@latest serve` を標準入出力の子プロセスとして起動します。続いて `flow-mcp` が Chrome を起動し、`flow-mcp.lock` を取得します。セッションが終了すると、クライアントが `flow-mcp` を停止します。同じ `<home>` での 2 つ目のセッションは、ロックのため失敗します。

**skill が agent にさせること。**

1. `flow_status` を呼び出します。ツールがなければ、サーバーの登録方法をユーザーに伝えます。
2. 未サインインの場合は、`flow_login` で一度だけサインインするようユーザーに依頼します。人が必要なのはこの手順だけです。
3. フロントエンドのビルドを確認してから作業します。`flow_generate` は既定で動画を作るため、画像には `mode: "image"` が必要です。
4. ジョブが終わるまで `flow_wait` を繰り返し呼び出します。1 回の呼び出しは約 45 秒待つためです。
5. 大量のバッチの前にユーザーへ警告し、異常なアクティビティによるブロックは 1 回を超えて再試行しません。

**整合性チェック。** `cargo xtask check` は、3 つの `plugin.json` の `version` がリリースバージョンと一致すること、および `mcp_config.json` が `.mcp.json` と同じであることを確認します。`release-please` は `Cargo.toml` と一緒にこの 3 つのバージョンを更新します。

**プラグインが Agent Plugins 仕様を使わない理由。** 仕様（`agent-plugins.org`、バージョン 1.0.0）は、`$schema` 付きの `plugin.json`、`skills/`、`mcp.json` を定義しています。2026-11-28 に Codex 0.172.0 と Antigravity 1.5.18 でテストしたところ、どちらも skill は読み込みますが `mcp.json` は読み込まず、agent は `flow_*` ツールを見つけられません。Antigravity は `enable-agent-plugins-spec` フラグがオンのときだけ `mcp.json` を読み、ユーザーはこのフラグを設定できません。この状況が変わるまでは、各クライアントのネイティブ形式を使ってください。

アイドルページのパークとライフサイクル状態については、[ランタイム効率](runtime-efficiency.md)を参照してください。
