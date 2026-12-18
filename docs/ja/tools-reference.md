# ツールリファレンス

このページでは、`flow-mcp`（`v0.2.0`）の CLI フラグ、環境変数、MCP リソース、レスポンスオブジェクト、および全 MCP ツールを説明します。

## CLI オプション

```text
flow-mcp [OPTIONS] <COMMAND>
```

`flow-mcp` には既定のサブコマンドがありません。サブコマンドを付けずに `flow-mcp` を起動すると、ヘルプを表示してステータス `2` で終了します。

### サブコマンド

| サブコマンド | 効果 |
| :--- | :--- |
| `serve` | 標準入出力で MCP ツールとリソースを提供します。`--http` を付けると Streamable HTTP で提供します。MCP クライアントはこのサブコマンドを使用します。 |
| `login [--timeout <SECS>] [--force] [--json]` | Google サインイン用に可視 Chrome ウィンドウを開き、サインインの完了まで待機します。`--timeout` は最大待機秒数です（既定 `180`、`15..=3600`）。`--force` は保存済みの Cookie とセッションを先に消去します。 |
| `status [--json]` | サインイン状態を表示します。保存済みのセッションがある場合は、バックグラウンドの Chrome を起動します。 |
| `logout [--json]` | `<home>/chrome-profile` と `<home>/cookies.json` を削除します。 |
| `doctor [--json]` | Chrome バイナリ、`<home>` とファイル権限、インスタンスロック、Google Flow のフロントエンドビルド、サインイン状態を確認します。 |

`login`、`status`、`logout` は `flow_login` と同じアクションを使用し、結果フィールドごとに `key: value` を 1 行ずつ出力します。`--json` を付けると、`flow_login` の結果オブジェクトを出力します。`doctor` はチェックごとに 1 行を出力し、ステータスは `ok`、`warn`、`fail`、`skip` のいずれかです。

サブコマンドが最後まで実行され、`doctor` のどのチェックも `fail` でない場合、終了ステータスは `0` です（未サインインなどの `warn` や `skip` のみの場合も `0` です）。`doctor` のいずれかのチェックが `fail` になった場合や、エラーが発生した場合（たとえばサインインのタイムアウトや、実行中の別の `flow-mcp` が Chrome プロファイルを使用している場合）は `1` です。フラグの値が無効な場合は `2` です。

### フロントエンドの変更を検出する

Google Flow は新しいフロントエンドビルドを頻繁に公開し、ビルドごとに `flow-mcp` が読み取る圧縮名が変わります。次の 3 つのチェックがそのような変更を検出します。いずれも生成を開始せず、クレジットも消費しません。

| チェック | コマンド | ログイン | 確認内容 |
| :--- | :--- | :--- | :--- |
| ビルド形式 | `cargo xtask contracts` | 不要（オフライン） | `VERIFIED_BUILDS` の各ビルドが、7 つの管理対象オペレーションと必要なすべての名前を定義していること。`cargo xtask check` と `cargo xtask ci` にこのチェックが含まれます。 |
| `flow-build` | `flow-mcp doctor` | 不要 | 稼働中の Google Flow ページのビルドラベルが `VERIFIED_BUILDS` にあること。固定されたページでは結果は `warn` になります。 |
| オペレーションのプローブ | プロジェクトページで `flow_status` に `{"probe": true}` を指定 | 必要 | `flow.frontend.operations` が、稼働中のページでの 7 つのオペレーションの状態と `failed_checks` を示します。 |

`Flow Contracts` ワークフローは、6 時間ごとに未ログイン状態でビルド形式のチェックと `doctor` を実行し、結果の表を実行サマリーに書き込みます。スケジュール実行が失敗すると、Issue `Google Flow front-end drift` を作成または更新します。その後の実行が成功すると、その Issue を閉じます。新しいビルドを追加するには、`.claude/skills/flow-frontend-compat/SKILL.md` に従ってください。

### フロントエンドの固定

`flow-mcp` は、検証済みの Flow フロントエンドビルドをそれぞれローカルに保存します。Google が未検証のビルドを公開すると、`flow-mcp` は保存済みの最新ビルドを読み込み、ツールは引き続き動作します。

- **保存**：サインイン済みの Flow ページが検証済みビルドを読み込むと、`flow-mcp` はそのビルドのベーススクリプトとすべての遅延モジュールを Google からダウンロードし、ページドキュメントとともに `<home>/frontend-snapshots/<build>/` に保存します（Unix ではファイル権限 `0600`）。保存したページから `WIZ_global_data` のセッション値を取り除き、最新の 3 つのスナップショットだけを残します。保存したページには、Google アカウントバーのアカウント名とメールアドレスが残ります。
- **固定**：サインイン済みの Flow ページが未検証のビルドを読み込むと、`flow-mcp` はそのページのページリクエストとスクリプトリクエストに、保存済みの最新の検証済みビルドで応答します。固定されたページは、稼働中のページのセッション値と Cookie を使います。Flow バックエンドへのリクエストは通常どおり Google に送られます。固定されたページでは Chrome のキャッシュは無効です。
- **状態**：`flow_status` の `frontend_pin` フィールドが状態を示します。固定されたページでは `flow.frontend.build` は保存済みビルドになり、`flow-mcp doctor` は `flow-build` を `warn` として 2 つのビルドラベルとともに報告します。
- **制限**：固定にはスナップショットが必要です。新規インストールでは、検証済みビルドを一度読み込むまでページを固定できません。未サインインのページは固定されません。Flow バックエンドが保存済みフロントエンドのサポートを終了すると、ツールが失敗することがあります。その場合は `flow-mcp` を更新してください。
- **未検証のビルド**：ページが未検証のビルドを実行し、固定機能が保存済みビルドを読み込まなかった場合、データを変更する各操作は、ページを変更する前に `unsupported_front_end` で失敗し、クレジットを消費しません。対象は、メディア、キャラクター、動画のジョブ、`flow_new_project`、`flow_projects`（`create`、`rename`、`delete`）、`flow_assets`（`upload`）、`flow_rename`、`flow_trash`、`flow_scenes` と `flow_collections`（`list` 以外の各アクション）、`flow_video`（`trim`）です。`flow-mcp` は、これらの操作に別のビルドの名前を使用しません。プロジェクトの内容を読み取る操作も、このようなビルドでは `unsupported_front_end` で失敗します。プロジェクトストアの名前はビルドごとに異なるためです。対象は `flow_projects`（`open`）、`flow_assets`（`list`）、`flow_download` です。`flow_status` と `flow_projects`（`list`）は引き続き動作します。新しいビルドに対応するには `flow-mcp` を更新してください。
- **無効化**：`--no-frontend-pin`（または `FLOW_MCP_NO_FRONTEND_PIN=1`）を指定して `flow-mcp` を起動すると、常に稼働中のビルドを使います。新しいビルドを検証するときはこのオプションを使ってください。

スナップショットには Google が所有するスクリプトが含まれます。公開しないでください。

### ランタイムパッケージの更新

ブラウザランタイムは、`flow-mcp` が Flow ページに `window.__flowMcp` として注入するスクリプトです。検証済みの各 Flow ビルドの名前を含みます。`flow-mcp` は内蔵ランタイムを、より新しい署名済みランタイムパッケージに置き換えられます。そのため、新しい `flow-mcp` をリリースしなくても新しい Flow ビルドに対応できます。

- **提供元**：[`flow-mcp-runtime`](https://github.com/ByteLandTechnology/flow-mcp-runtime) リポジトリがランタイムのソースを持ち、パッケージをリリースします。各リリースには `manifest.json`、`manifest.json.sig`、`runtime.js` の 3 ファイルがあります。
- **確認**：`flow-mcp serve` は起動の 20 秒後に最新リリースを確認し、その後 6 時間ごとに確認します。`flow-mcp doctor` は 1 回確認し、結果を `runtime-package` として表示します。
- **署名**：`manifest.json` の Ed25519 署名がバイナリ内の公開鍵と一致し、`runtime.js` の SHA-256 ダイジェストがマニフェストと一致し、インターフェースのバージョンがバイナリと一致し、パッケージのバージョンが現在より新しい場合にだけ、`flow-mcp` はパッケージを受け入れます。どれかの確認に失敗すると、現在のランタイムを使い続けます。
- **有効化**：`flow-mcp` は新しいパッケージを `<home>/compat/`（Unix では `0600` ファイル）に保存し、ツール呼び出しとジョブがブラウザを使っていないときに有効にします。その後、開いている Flow ページに新しいランタイムを注入します。次回の起動時には `<home>/compat/` から読み込み、署名を再確認します。
- **状態**：`flow_status` の `runtime_package` フィールドに、現在のパッケージ、その取得元（`built-in`、`cache`、`download`）、前回の確認結果が表示されます。
- **非公開リポジトリ**：`FLOW_MCP_COMPAT_TOKEN` にリポジトリを読める GitHub トークンを設定してください。
- **無効化**：`--no-compat-update`（または `FLOW_MCP_NO_COMPAT_UPDATE=1`）を指定して `flow-mcp` を起動します。この場合、バイナリ内蔵のランタイムだけを使い、GitHub に接続しません。

### HTTP トランスポート

`flow-mcp serve --http <IP:PORT>` は標準入出力の代わりに、`http://<IP:PORT>/mcp` で Streamable HTTP により MCP を提供します。すべての HTTP クライアントは 1 つの Chrome プロセスと 1 つのジョブキューを共有します。

| `serve` オプション | 環境変数 | 効果 |
| :--- | :--- | :--- |
| `--http <IP:PORT>` | `FLOW_MCP_HTTP` | このアドレスで待ち受ける（例：`127.0.0.1:8765`、`0.0.0.0:8765`） |
| `--http-token <TOKEN>` | `FLOW_MCP_HTTP_TOKEN` | 各リクエストに `Authorization: Bearer <TOKEN>` を要求する |

- トークンを設定しない場合、`flow-mcp` はループバックアドレスでのみ待ち受け、ループバックの `Host` ヘッダーのみを受け付けます。
- 他のコンピューターからの接続を受け付けるには、トークンを設定してください。トークンを設定すると、`flow-mcp` は任意のアドレスと任意の `Host` ヘッダーを受け付けます。ループバック以外のアドレスでトークンを設定しない場合、`flow-mcp` はエラーで終了します。
- 同じコンピューターの他のユーザーはコマンドラインを見られるため、トークンはコマンドラインではなく `FLOW_MCP_HTTP_TOKEN` で設定してください。十分に長いランダムな値を使用してください。
- サーバーは平文の HTTP を使用します。VPN など信頼できるネットワークでのみ使用するか、前段に TLS プロキシを置いてください。

### グローバルオプション

これらのオプションはサブコマンドの前後どちらにも書けます。フラグは対応する環境変数に優先します。

| オプション | 環境変数 | 効果 | 既定値と範囲 |
| :--- | :--- | :--- | :--- |
| `--home <PATH>` | `FLOW_MCP_HOME` | `flow-mcp.db`、`downloads/`、`cookies.json`、`chrome-profile/`、`frontend-snapshots/` のルートディレクトリを設定する | `~/.flow-mcp` |
| `--chrome <PATH>` | `FLOW_MCP_CHROME` | Chrome または Chromium バイナリのパスを設定する | OS パスおよび Playwright キャッシュ |
| `--cdp-port <PORT>` | `FLOW_MCP_CDP_PORT` | ローカル Chrome DevTools Protocol TCP ポートを固定する | エフェメラルポート。`1..=65535` |
| `--pause <MIN[,MAX]>` | `FLOW_MCP_PAUSE` | キュー実行ジョブ間のランダムな休止秒数を設定する。値が 1 つの場合は固定の休止、`0` は休止なし | `25,70`。`0..=86400`、`MIN` は `MAX` 以下 |
| `--headless` | `FLOW_MCP_HEADLESS` | バックグラウンドの Chrome をウィンドウ表示ではなく `--headless=new` で実行する。ディスプレイのないマシンで使う。Google Flow はヘッドレス Chrome の生成を不審なアクティビティとして拒否することがある | オフ：Chrome はウィンドウを表示する。ジョブ実行中はそのウィンドウを閉じたり操作したりしない |
| `--browser-idle-secs <SECS>` | `FLOW_MCP_BROWSER_IDLE_SECS` | 安全なアイドル期間の後に所有する Flow ページをパークする。0 で無効にする | `120`。`0..=86400` |
| `--no-frontend-pin` | `FLOW_MCP_NO_FRONTEND_PIN` | 検証済みの Flow フロントエンドビルドを保存せず、ページを保存済みビルドに固定しない。[フロントエンドの固定](#フロントエンドの固定)を参照 | オフ：固定は有効。 |
| `--no-compat-update` | `FLOW_MCP_NO_COMPAT_UPDATE` | 署名済みランタイムパッケージをダウンロードせず、バイナリ内蔵のランタイムだけを使う。[ランタイムパッケージの更新](#ランタイムパッケージの更新)を参照 | オフ：更新は有効。 |
| `--compat-source <SOURCE>` | `FLOW_MCP_COMPAT_SOURCE` | ランタイムパッケージのリリース元を設定する：GitHub リポジトリ `OWNER/NAME`、または 3 つのパッケージファイルを置いた HTTPS ディレクトリの URL | `ByteLandTechnology/flow-mcp-runtime` |
| `-h`, `--help` | — | ヘルプを表示して終了する | — |
| `-V`, `--version` | — | バージョンを表示して終了する | — |

値が無効な場合、`flow-mcp` は標準エラー出力にエラーを書き込み、Chrome を起動する前に終了します。

### 0.3 からのアップグレード

- MCP クライアント設定の `"args"` に `serve` を追加します。
- `FLOW_MCP_CHROME_CDP_PORT` を `FLOW_MCP_CDP_PORT` に置き換えます。
- `FLOW_MCP_PAUSE_MIN_S` と `FLOW_MCP_PAUSE_MAX_S` を `FLOW_MCP_PAUSE`（たとえば `25,70`）に置き換えます。

## MCP リソース仕様

- **`resources/list`**：`<home>/downloads` 上の既存ファイルを返します（1 ページ `100` エントリ、`cursor` は整数オフセット文字列）。`flow://downloads/<id>` URI、MIME タイプ、バイトサイズを含みます。
- **`resources/templates/list`**：`flow://downloads/{id}`（SQLite 行 ID）と `flow://downloads/asset/{asset_id}`（Flow アセット ID の最新ダウンロード）を公開します。
- **`resources/read`**：`64 MiB` 以下のファイルに対して Base64 `blob` ペイロードと MIME タイプを返します。より大きなファイルでは invalid-params エラーを返し、`flow_downloads` `action="read_chunk"` を案内します。
- **`resource_link` ブロック**：クライアントが MCP プロトコル `2025-06-18` 以降をネゴシエートした場合（またはバージョンを省略した場合）、`flow_download` は JSON ペイロードに加えて `resource_link` ブロックを追加します。

## 共通レスポンスオブジェクト

![JobQueue 状態遷移と 45 秒インライン待機タイムライン](../assets/ja/job-queue-lifecycle.svg)

- **`JobView`**（`flow_generate`、`flow_edit`、`flow_video` `extend`、`flow_character`、`flow_character_edit`、`flow_wait`、`flow_cancel`、`flow_retry`）：
  - フィールド：`id`（8 文字文字列）、`status`（`"queued"`、`"running"`、`"done"`、`"failed"`、`"cancelled"`）、`prompt`、`name?`、`mode?`、`model?`、`created_at?`、`started_at?`、`finished_at?`（Unix ミリ秒）、`progress?`、`files?`、`created?`、`resources?`、`error?`、`retried_from?`。
- **`DownloadRecord`**（`flow_download`、`flow_downloads`）：
  - フィールド：`id`、`asset_id`、`project_id?`、`project_title?`、`name`、`kind`、`prompt?`、`source_url?`、`file_path`、`file_name`、`mime_type?`、`size_bytes`、`asset_created_at?`、`downloaded_at`（Unix ミリ秒）、`exists`（bool）、`resource_uri`（`flow://downloads/<id>`）。

---

## 1. セッション・プロジェクトツール

### `flow_status`

Google Flow 認証状態、アクティブプロジェクト、`JobQueue`、SQLite インデックス件数、Chrome 準備状態を確認します。

時間のかかる操作を待つツールは、45 秒後に `pending: true` と `task_id` を返し、操作は続きます。`flow_status` は `background_tasks` にこれらのタスクの最新 20 件を表示します。各項目には `task_id`、`tool`、`state`（`running`、`done`、`failed`）、およびツールの `result` または `error` があります。この一覧はメモリ内にあり、再起動後は空になります。

| パラメータ | 型 | 必須 | 説明 |
| :--- | :--- | :--- | :--- |
| `probe` | `boolean` | いいえ | ページ遷移なしで現在の Chrome ページを確認する場合は `true` を設定します。既定は `false`。 |
| `local` | `boolean` | いいえ | Chrome を起動または確認せずにライフサイクル状態を読む場合は `true`。既定は `false`。 |

`{ flow: FlowStatus, queue: [...], downloads_count, home, db_path, downloads_dir, cookies_saved, profile_dir, ... }` を返します。プロジェクトを自動的に開いたり作成したりしません。

Google Flow のどのページでも、`flow.frontend` に `build`（Flow フロントエンドのビルドラベル。`null` の場合あり）、`ok`、`checks`、`operations` が入ります。各チェックには `name`、`ok`、`detail` があり、ページやプロジェクトを変更しません。`operations` は 7 つの管理対象操作（`agent_chat`、`agent_attachments`、`agent_settings`、`project_upload`、`collection_write`、`character_bio`、`asset_trash_store`）を報告し、それぞれに `ok` と `failed_checks` が含まれます。`/project/<id>` 以外のページでは、現在の Flow ビルドが 7 つの操作すべてで検証済みかどうかを確認します。`/project/<id>` 内では、ランタイムのプロジェクト store、メディアタイルの URL、プロンプトボックスに添付された素材、および Agent とアップロードのエクスポートとページサービスも確認します。トップレベルの `ok` は、ビルドが検証済みで、すべてのチェックに合格し、7 つの操作すべてが `ok` になったときにのみ `true` になります。

`frontend_pin` には `enabled` が入ります。固定が有効な場合は、`live_build`（Google が最後に配信したビルドラベル。`null` の場合あり）、`pinned_build`（現在ページリクエストに応答している保存済みビルド。`null` の場合あり）、`snapshots`（保存済みビルドラベル。新しい順）、`capturing`（`flow-mcp` が保存中のビルド。`null` の場合あり）、`last_error`、`skip_reason`、`script_misses` も入ります。`skip_reason` は、未検証ビルドの最新のページが保存済みビルドに置き換わらなかった理由を示します。値は `no_build_label`、`signed_out`、`no_snapshot` のいずれかで、それぞれ説明文が続きます。ライブビルドが検証済みの場合、またはページが固定されている場合は `null` です。`script_misses` は、固定されたページでスナップショットに含まれていなかったスクリプトリクエストの数です。`frontend_snapshots_dir` はスナップショットのディレクトリです。[フロントエンドの固定](#フロントエンドの固定)を参照してください。

`local: true` の場合、`flow_status` は Chrome を起動せず、アイドル時計も更新せずに `runtime` を返します。`runtime` には `state`、`idle_enabled`、`idle_timeout_secs`、`idle_seconds`、`active_leases`、`blocked_reason`、`park_skip_reason`、`park_count`、`wake_count`、`last_wake_ms`、`profile_preserved`、`chrome_pid` が含まれます。[ランタイム効率](runtime-efficiency.md)を参照してください。

### `flow_login`

Chrome 経由でサインインするか、Flow Cookie を管理します。

| パラメータ | 型 | 必須 | 説明 |
| :--- | :--- | :--- | :--- |
| `action` | `string` | いいえ | `"login"`（`"start"`・既定）、`"sync_cookies"`（`"import_cookies"`）、`"save_cookies"`、`"status"`、または `"logout"`（`"reset_session"`、`"clear_cookies"`）。 |
| `wait` | `boolean` | いいえ | `"login"` 時にサインイン完了まで Chrome をポーリングします。既定は `true`。 |
| `timeout_secs` | `integer` | いいえ | `wait=true` 時の最大待機秒数。既定は `180`。 |
| `force` | `boolean` | いいえ | `LoginChrome` 開始前に保存済み Cookie とプロファイルを削除します。既定は `false`。 |
| `cookies` | `object[]` | いいえ | `"sync_cookies"` 用の Cookie 配列。このフィールドを省略すると、`flow-mcp` は `<home>/cookies.json` を読み込みます。 |

### `flow_new_project`

Flow ホームページを開き、プロジェクトを作成して、必要に応じてタイトルを設定します。`created`、`clicked`、`project_id`、`title`、`url` を返します。

| パラメータ | 型 | 必須 | 説明 |
| :--- | :--- | :--- | :--- |
| `title` | `string` | いいえ | 作成後に `flow-mcp` が適用するプロジェクトタイトル。 |

### `flow_projects`

Google Flow プロジェクトを一覧表示、作成、開く、名前変更、または削除します。

`"list"` と `"delete"` は Flow ホームページを使います。操作の後、ページは前に開いていたプロジェクトをもう一度開きます。ただし、そのプロジェクトを削除した場合は開きません。プロジェクトが開かない場合、結果に `restore_error` フィールドが入ります。メディアジョブまたは Agent のターンが実行中の間、`flow_projects` と `flow_new_project` は失敗します。これらの操作は、ページをそのジョブのプロジェクトから移動させるためです。

| パラメータ | 型 | 必須 | 説明 |
| :--- | :--- | :--- | :--- |
| `action` | `string` | いいえ | `"list"`（既定）、`"create"`、`"open"`、`"rename"`、または `"delete"`。 |
| `id` | `string` | いいえ | `"open"`、`"rename"`、または `"delete"` 用の対象プロジェクト ID。 |
| `title` | `string` | いいえ | `"create"` または `"rename"` 用の新しいタイトル、あるいは `"open"` / `"delete"` 用の大文字小文字を区別しないタイトル一致。同じタイトルのプロジェクトが複数あると、`"delete"` は `ambiguous_project` エラーになります。その場合は `id` を使います。 |

---

## 2. キャラクター・ボイスツール

### `flow_voices`

Google Flow でキャラクターボイスピッカーを開き、リスト全体をスクロールしてすべてのボイスを一覧表示します。保存済みのカスタムボイスには `"custom": true` が付きます。

| パラメータ | 型 | 必須 | 説明 |
| :--- | :--- | :--- | :--- |
| `character` | `string` | いいえ | ボイスピッカーを開くための任意の対象キャラクター ID または名前。 |

### `flow_character`

`JobQueue` へキャラクター作成ジョブを登録し、メタデータ（`id`、`project_id`、`name`、`bio`、`voice`、`ref_asset_ids`）を SQLite に保存します。`JobView` を返します。

| パラメータ | 型 | 必須 | 説明 |
| :--- | :--- | :--- | :--- |
| `name` | `string` | はい | キャラクター表示名。 |
| `description` | `string` | いいえ | 外見説明。`bio` を省略すると、`flow-mcp` はこのテキストを `bio` として使用します。 |
| `bio` | `string` | いいえ | 紹介文または性格メモ。 |
| `voice` | `string` | いいえ | ボイス名（たとえば `"Kore"`、`"Charon"`、または `flow_voices` から取得した名前）。 |
| `voice_sample` | `string` | いいえ | カスタムボイスの Sample dialogue(最大 120 文字)。ベースボイスとして `voice` が必要です。 |
| `voice_performance` | `string` | いいえ | カスタムボイスの Customize performance テキスト(言語、年齢、口調、速さ)。ベースボイスとして `voice` が必要です。 |
| `voice_name` | `string` | いいえ | 保存するカスタムボイス名。既定値はキャラクター名です。 |
| `asset_ids` | `string[]` | いいえ | キャラクターの外見として添付する既存プロジェクト画像アセット ID。 |
| `refs` | `string[]` | いいえ | 外見としてアップロードするローカル参照画像ファイルパス。 |
| `prompt` | `string` | いいえ | エディタ内でキャラクター外見を生成するためのプロンプト。 |

`voice_sample` または `voice_performance` を指定すると、`flow-mcp` はベースの `voice` を選び、Sample dialogue と Customize performance を入力してカスタムボイスとして保存し、キャラクターに追加します。Google Flow は先に試聴音声を生成するため、30〜60 秒かかることがあります。 試聴テキストのみを指定した場合は、選択したボイスで自然に読む標準の演技指示を使います。

### `flow_character_edit`

`/character/<id>` 用の更新ジョブを登録し、SQLite のキャラクターメタデータを更新します。`JobView` を返します。

| パラメータ | 型 | 必須 | 説明 |
| :--- | :--- | :--- | :--- |
| `name` | `string` | はい | 一致させる既存キャラクター ID または名前部分文字列。複数に一致すると `ambiguous_asset` エラーになります。 |
| `new_name` | `string` | いいえ | 更新後の表示名。 |
| `bio` | `string` | いいえ | 更新後の紹介文またはメモ。 |
| `voice` | `string` | いいえ | 更新後のボイス名。 |
| `voice_sample` | `string` | いいえ | カスタムボイスの Sample dialogue(最大 120 文字)。ベースボイスとして `voice` が必要です。 |
| `voice_performance` | `string` | いいえ | カスタムボイスの Customize performance テキスト(言語、年齢、口調、速さ)。ベースボイスとして `voice` が必要です。 |
| `voice_name` | `string` | いいえ | 保存するカスタムボイス名。既定値はキャラクター名です。 |
| `asset_ids` | `string[]` | いいえ | 外見として添付するプロジェクト画像アセット ID。 |
| `refs` | `string[]` | いいえ | アップロードするローカル参照画像パス。 |
| `prompt` | `string` | いいえ | キャラクターエディタ内での編集または外見生成プロンプト。 |
| `replace_portrait` | `boolean` | いいえ | `asset_ids` で新しいポートレートを添付する前に、現在のポートレートを削除します。 |

### `flow_characters`

アクティブプロジェクト内のキャラクターを一覧表示します。ライブ Flow タイルと SQLite に保存された `bio`、`voice`、`ref_asset_ids` フィールドを統合します。パラメータは不要です。

`bio` に空文字列を指定すると、メモを消去します。メモのみを編集するときは、先にプロジェクトを開いてください。ツールはプロジェクトの store を使用して保存し、結果を確認します。

### `flow_voice_preview`

キャラクターエディタを開いてボイスの試聴を再生し(または `voice` とテキストで保存せずに試聴し)、音声を `<home>/downloads/voice-<キャラクター ID>-<saved またはボイス名>-<ミリ秒時刻>.<拡張子>` に保存します。`file`、`mime_type`、`bytes`、およびキャラクターページに表示されるボイス文字列を返します。

| パラメータ | 型 | 必須 | 説明 |
| :--- | :--- | :--- | :--- |
| `character` | `string` | はい | キャラクター ID または名前部分文字列。 |
| `voice` | `string` | いいえ | 試聴するベースボイス。指定すると、`flow-mcp` はボイスダイアログで試聴を生成し、ボイスを保存しません。 |
| `voice_sample` | `string` | いいえ | `voice` と一緒に試聴する Sample dialogue(最大 120 文字)。 |
| `voice_performance` | `string` | いいえ | `voice` と一緒に試聴する Customize performance テキスト。 |

---

## 3. 生成・編集ツール

### `flow_generate`

`JobQueue` へ Veo 動画または Imagen 画像の生成ジョブを登録します。`JobView` を返します。

送信の前に、`flow-mcp` は設定パネルを読み取ります。`mode`、`aspect`、`count`、`video_type`、`duration`、`resolution` に指定した値をパネルが表示しない場合、またはパネルが別の値を選択済みとして示す場合、ジョブは `setting_not_applied` で失敗し、クレジットを消費しません。省略したパラメータはこのエラーの原因になりません。ジョブが出力を待つ間にページがプロジェクトを離れると、ジョブは `project_changed` で失敗します。Flow は送信済みのジョブを続けるので、プロジェクトを開いてアセットを一覧表示してください。ジョブをもう一度送信しないでください。

| パラメータ | 型 | 必須 | 説明 |
| :--- | :--- | :--- | :--- |
| `prompt` | `string` | はい | `flow-mcp` が Google Flow へ送信するテキストプロンプト。 |
| `mode` | `string` | いいえ | `"video"`（既定）または `"image"`。ほかの値はエラーになります。 |
| `model` | `string` | いいえ | Flow に表示されるモデル名（例：`"Nano Banana 3"`）。大文字小文字、スペース、ハイフンは区別しないため、`"nano-banana-3"` も使えます。指定しない場合はプロジェクトの現在のモデルを使います。どの選択肢にも一致しない場合、ジョブは `model_not_found:<名前一覧>` で失敗します。複数に一致する場合は `model_ambiguous:<名前一覧>` で失敗するため、`"Nano Banana 2.1"` のように完全な名前を指定してください。`flow_agent` の `get_settings` で利用可能なモデルを確認できます。 |
| `aspect` | `string` | いいえ | アスペクト比。例：`"16:9"`（既定）、`"9:16"`、`"1:1"`。動画は `"16:9"` と `"9:16"` に対応します。画像は Flow のアスペクト比メニューに表示される各比率に対応します。 |
| `count` | `integer` | いいえ | 出力バッチ数（`1..=4`）。既定は `2`。 |
| `frames` | `string[]` | いいえ | 送信前にアップロードするローカル参照またはキーフレーム画像パス。 |
| `asset_ids` | `string[]` | いいえ | 素材またはフレームとして添付する既存プロジェクト画像アセット ID。 |
| `characters` | `string[]` | いいえ | プロンプトコントロールへ添付するキャラクター ID または名前。 |
| `video_type` | `string` | いいえ | 動画生成モード：`"frames"` または `"ingredients"`。 |
| `duration` | `string` | いいえ | 動画尺設定（たとえば `"5s"` または `"8s"`）。 |
| `resolution` | `string` | いいえ | 動画解像度設定（たとえば `"720p"`、`"1080p"`、または `"4K"`）。 |
| `name` | `string` | いいえ | ジョブ用の任意のシーンまたはアセットラベル。 |
| `download` | `boolean` | いいえ | 完了時に生成アセットを `<home>/downloads` へダウンロードします。既定は `true`。 |
| `character_role` | `string` | いいえ | SQLite `character_looks` のキー。`prompt` へ `", character {role}: {look}"` を追加します。 |
| `character_look` | `string` | いいえ | `character_role` の下で外見テキストを SQLite に保存し、`prompt` へ追加します。 |

### `flow_agent`

Google Flow プロジェクトで Agent の設定とチャットを管理します。すべての操作に `project_id` が必要です。既存のセッションには `session_id` を指定します。Flow は最初のメッセージを受け取るとセッションを保存します。

`create_session` と `send_message` では、`asset_ids` でプロジェクト内の画像、動画、キャラクターを添付できます。画像と動画にはアセット ID、プライマリメディア ID、編集履歴の完了済みメディア ID、または完了済みのアップサンプル動画 ID を指定し、キャラクターには `flow_characters` が返すキャラクター ID を指定します。1 つのメッセージに複数の種類を混在させることができます。`files` にはアップロードして添付するローカルの画像や動画のパスを指定します。ローカル動画は 30 秒以内にトリミングしてください。動画のアップロードはトランスコード完了まで待機します。ファイルの保存後、ツールは `uploaded_asset_ids` を返すことがあります。ターンの `user.attachment_media_ids` と `user.attachment_character_ids` に添付したメディアとキャラクターの ID が入ります。

アップロードがタイムアウトすると、確認済みのファイル ID がエラーに含まれます。`file_in_progress` がある場合は、再アップロードの前にプロジェクトでファイルの状態を確認します。添付の準備がタイムアウトした場合、メッセージは送信されません。

| 操作 | その他の必須項目 | 結果 |
| :--- | :--- | :--- |
| `get_settings` | | プロジェクトの設定、メモリカード、利用可能なモデル |
| `update_settings` | `settings` | 更新後に Flow から取得した設定と `confirmed: true` |
| `list_sessions` | | セッションの ID とタイトル、および送信可否（`can_send`） |
| `create_session` | `message` | セッション ID と最初のターン |
| `rename_session` | `session_id`、`title` | 変更後のタイトル |
| `delete_session` | `session_id` | チャットの削除結果。生成済みのアセットはプロジェクトに残ります。 |
| `send_message` | `session_id`、`message` | 新しいターン |
| `list_messages` | `session_id` | 最近のターンを時系列で取得します。以前のターンには `limit`（1〜100、既定値 20）と `before_turn` を指定します。次のページの値は `next_before_turn` に入ります。 |
| `get_turn` | `session_id`、`turn` | 指定ターンの最新状態と応答 |
| `respond` | `session_id`、`turn`、`action_id`、`decision` または `answers` | 更新したターン、またはプランを実行する新しいターン |
| `stop` | `session_id`、`turn` | 停止したターン |
| `resume` | `session_id`、`turn` | 保存済みで進行中のターンに再接続します |

`get_settings` と `update_settings` では `session_id` を省略します。設定はプロジェクト内のすべての Agent セッションに適用されます。`settings` には変更する項目だけを指定します。

- `confirm_before_generating` は `always` または `never` です。`never` を選ぶと、Agent は承認なしでクレジットを消費できます。
- `image_defaults` と `video_defaults` では `model`、`aspect_ratio`、`output_count`（1〜4）を指定できます。モデル ID と対応するアスペクト比は `available_models` を参照します。
- `memory` は `{"action":"create","card":{...}}`、`{"action":"update","id":"<カード ID>","card":{...}}`、`{"action":"delete","id":"<カード ID>"}` を受け付けます。結果の `memory_id` に操作対象のカード ID が入ります。
- カードの項目は `title`、`description`、`enabled`、`image_media_ids`、`character_ids`、`likeness_ids` です。新しいカードは既定で有効です。画像の参照には `flow_assets` の `primary_media_id` を使います。空のリストを指定すると該当する参照を消去できます。

設定の更新で `outcome_unknown` が返った場合は、`get_settings` で結果を確認してから再試行します。

ターン番号は 1 から始まります。結果には途中の応答、メディア ID、保留中の操作が含まれます。

- ステータスが `in_progress` の間は、`get_turn` で応答を取得します。`connected: false` が返る場合は、`resume` で再接続します。
- ステータスが `action_required` の場合は、`pending_actions` の `action_id` を指定して `respond` を呼び出します。
  - 許可の `decision` は `approve`、`approve_and_remember`、`deny` です。
  - プランの `decision` は `run_full_plan` または `previz` です。
  - 質問には `answers` で各 `question_id`、`option_ids`、任意の自由記述 `text` を送るか、空配列 `[]` を渡して質問カードをスキップします。
- 未回答の許可リクエストまたは質問リクエストが期限切れになり後続の出力がない場合、ターンのステータスは `failed` になります。同じターンに後続の応答ブロックが現れると、それ以前のプランは `pending_actions` から除外されます。

`persisted: false` は、新しいセッションがまだ Flow のセッション一覧に表示されないことを示します。書き込みで `outcome_unknown` が返った場合は、再試行の前にセッションやターンを確認します。フロントエンドのビルドまたはランタイムの確認に失敗すると、`unsupported_front_end` が返ります。

### `flow_edit`

UI 編集トリガーまたは `/edit/<id>` を通じて既存の画像または動画アセットの編集ジョブを登録します。`JobView` を返します。

| パラメータ | 型 | 必須 | 説明 |
| :--- | :--- | :--- | :--- |
| `match` | `string` | はい | ソースアセットに一致する大文字小文字を区別しないアセット ID、名前、またはプロンプト部分文字列。複数に一致すると `ambiguous_asset` エラーになります。 |
| `prompt` | `string` | はい | 一致したアセットに対する編集指示。 |

---

## 4. 動画・シーンツール

### `flow_video`

非破壊トリムを適用するか、動画延長ジョブをキューへ登録します。

| パラメータ | 型 | 必須 | 説明 |
| :--- | :--- | :--- | :--- |
| `action` | `string` | はい | `"trim"`（即時 RPC 更新）または `"extend"`（`JobQueue` ジョブを登録して `JobView` を返す）。 |
| `match` | `string` | はい | 動画アセット ID、完全一致名、または大文字小文字を区別しない部分文字列。複数に一致すると `ambiguous_asset` エラーになります。 |
| `start_seconds` | `number` | いいえ | `"trim"` 用の開始タイムスタンプ秒（`null` で開始境界をクリア）。 |
| `end_seconds` | `number` | いいえ | `"trim"` 用の終了タイムスタンプ秒（`null` で終了境界をクリア）。 |
| `prompt` | `string` | いいえ | `"extend"` 用の延長プロンプト。 |
| `scene_id` | `string` | いいえ | 延長先とする任意の既存シーン ID。 |

### `flow_scenes`

Flow シーンタイムラインの一覧表示、作成、クリップ追加、名前変更、またはゴミ箱移動を行います。

| パラメータ | 型 | 必須 | 説明 |
| :--- | :--- | :--- | :--- |
| `action` | `string` | いいえ | `"list"`（既定）、`"create"`、`"add_clips"`、`"rename"`、または `"trash"`。 |
| `id` | `string` | いいえ | 対象シーン ID（`"add_clips"` と `"rename"` に必要、`"trash"` では任意）。 |
| `name` | `string` | いいえ | `"create"` や `"rename"` 用のシーン名、または `"trash"` 用の任意一致文字列。 |
| `asset_ids` | `string[]` | いいえ | ソースクリップアセット ID（`"create"` では任意、`"add_clips"` では空でない配列が必要）。 |
| `position` | `integer` | いいえ | `"add_clips"` 用の挿入クリップインデックス。 |

---

## 5. キュー制御ツール

### `flow_wait`

キュー待機中または実行中のジョブ完了を待ちます。1 回の呼び出しあたり最大 `45` 秒（`PATIENCE_MS`）ブロックし、実行継続中であれば `{"pending": true, "jobs": [...]}` を返します。

| パラメータ | 型 | 必須 | 説明 |
| :--- | :--- | :--- | :--- |
| `ids` | `string[]` | いいえ | 待機する特定の 8 文字ジョブ ID。`ids` と `id` を両方省略すると、`flow-mcp` はすべてのジョブを待機します。 |
| `id` | `string` | いいえ | `ids` を省略したときの単一ジョブ ID。 |
| `timeout` | `integer` | いいえ | 最大総待機目標（秒）。既定は `600`、内部上限は `24` 時間。 |

### `flow_cancel`

`"queued"` ジョブを直ちに削除するか、`"running"` ジョブを停止します。未知の ID では失敗します。

| パラメータ | 型 | 必須 | 説明 |
| :--- | :--- | :--- | :--- |
| `id` | `string` | はい | `JobQueue` の 8 文字ジョブ ID。 |

### `flow_retry`

`retried_from` に `id` を設定して、失敗またはキャンセル済みジョブを再度キューへ登録します。未知の ID では失敗します。

| パラメータ | 型 | 必須 | 説明 |
| :--- | :--- | :--- | :--- |
| `id` | `string` | はい | 元の 8 文字ジョブ ID。 |

---

## 6. ライブラリ・コレクション・ダウンロードツール

### `flow_assets`

現在のプロジェクトのアセットを一覧表示したり、ローカルの画像や動画をアップロードしたりします。

| パラメータ | 型 | 必須 | 説明 |
| :--- | :--- | :--- | :--- |
| `action` | `string` | いいえ | `list`（既定）または `upload`。 |
| `files` | `string[]` | `upload` の場合に必須 | サーバー上のローカル画像または動画のパス。 |
| `query` | `string` | いいえ | アセット ID、名前、またはプロンプトに一致する大文字小文字を区別しない部分文字列。 |
| `kind` | `string` | いいえ | `"image"`、`"video"`、`"audio"`、`"scene"`、`"character"`、または `"all"`（既定）で絞り込みます。 |
| `collection` | `string` | いいえ | コレクション ID、名前部分文字列、`"all"`、`"none"`、または `"uncollected"` で絞り込みます。 |
| `limit` | `integer` | いいえ | 返す最大項目数（`>= 1`）。 |
| `resolve_urls` | `boolean` | いいえ | 不足しているメディア URL を取得します。画像または音声で絞り込む場合は、種類が不明なアセットを確認してから件数を制限します。既定値は `true` で、待機時間は最大 10 秒です。 |

アップロードの前に対象のプロジェクトのワークスペースを開きます。アップロードはプロジェクトルートまたは `/collection/<id>` ビューでそのまま実行でき、シーン、キャラクター、編集、チャット、ツールの各ビューからはプロジェクトルートへ戻ります。フィルターは `list` で使用します。Flow はファイルの種類とサイズを確認します。動画は 30 秒以内に切り詰めてください。動画のアップロードはトランスコード完了まで待機します。動画のメタデータを読み取るために、Chrome がプロジェクトのタブをアクティブにする場合があります。

```json
{
  "action": "upload",
  "files": ["/abs/path/reference.png", "/abs/path/clip.mp4"]
}
```

結果には `project_id`、`count`、`assets` が含まれます。各アセットには `id`、`name`、`kind`、取得できる場合は `primary_media_id` が含まれます。

途中で失敗した場合、エラーには Flow が確認済みのアセットが含まれます。処理中のファイルを特定できる場合は `file` も返ります。`outcome_unknown` が返った場合は、再試行の前にプロジェクトを確認してください。

### `flow_rename`

アセット、キャラクター、シーン、またはコレクションを一括リネームし、RPC またはスナップショットで確認します。

| パラメータ | 型 | 必須 | 説明 |
| :--- | :--- | :--- | :--- |
| `items` | `object[]` | はい | `{"id": "...", "name": "..."}` エントリの空でない配列。 |

ページに表示されている画像または動画のタイルでは、`flow-mcp` はまずタイルメニューの **Rename** 項目を使い、ページのリネーム用コントロールに新しい名前を入力します。それ以外の場合は store mutation を送信します。結果の `items` の各エントリには `method`（`menu:rename` または `mutation`）が含まれます。 コレクションの名前変更は、プロジェクトのデータを再取得して確認します。

### `flow_collections`

プロジェクトコレクションの一覧表示、作成、名前変更、追加、除外、または削除を行います。

| パラメータ | 型 | 必須 | 説明 |
| :--- | :--- | :--- | :--- |
| `action` | `string` | はい | `"list"`、`"create"`、`"rename"`、`"add"`、`"remove"`、または `"delete"`。 |
| `name` | `string` | いいえ | `"create"` または `"delete"` 用のコレクション名。 |
| `from` | `string` | いいえ | `"rename"` または `"delete"` 用の既存コレクション ID または名前。 |
| `to` | `string` | いいえ | `"rename"` 用の新しいコレクション名。 |
| `collection` | `string` | いいえ | `"add"` または `"delete"` 用の対象コレクション ID または名前（`"add"` は存在しない場合に作成します）。 |
| `ids` | `string[]` | いいえ | コレクションへ移動（`"add"`）または除外（`"remove"`）する正確なアセットまたはキャラクター ID。 |

先に Google Flow のプロジェクトを開いてください。すべてのコレクション操作にはプロジェクトの store を使います。同じ名前のコレクションが複数ある場合は、コレクション ID を指定してください。

書き込みのたびに、同じプロジェクトのデータを再取得して結果を確認します。対応する Flow ビルドでは、まず既定の名前でコレクションを作成し、その後で指定された名前に変更します。結果を確認できない場合は、操作と ID を含む `outcome_unknown` を返します。書き込み形式を確認できていないビルドでは `unsupported_front_end` を返します。

`"delete"` は、メンバーを親コレクションまたはプロジェクトのルートに移動します。移動を確認してからコレクションを削除します。Flow がリクエストを確認できない場合は、処理段階とともに `outcome_unknown` を返します。削除リクエストの形式を検証していないビルドでは、メンバーを移動する前に `collection_delete_unavailable` を返します。

### `flow_download`

一致するプロジェクトのメディアアセット（画像、動画、音声、またはキャラクター外見）を `<home>/downloads` へダウンロードし、`flow-mcp.db` に登録します。最大 `45` 秒まで待機し（タイムアウト時は `pending: true`）、`{"file", "resource_uri", "record"}` を返します。クライアントが MCP `2025-06-18` 以降に対応している場合は、`resource_link` も返します。

| パラメータ | 型 | 必須 | 説明 |
| :--- | :--- | :--- | :--- |
| `match` | `string` | はい | プロジェクトアセットに一致する正確なアセット ID、完全一致名、または大文字小文字を区別しない部分文字列。 |

### `flow_downloads`

`<home>/downloads` と `flow-mcp.db` 内の登録済みダウンロードを検索、確認、Base64 スライス読取、整理、削除、または消去します。

| パラメータ | 型 | 必須 | 説明 |
| :--- | :--- | :--- | :--- |
| `action` | `string` | いいえ | `"list"`（既定）、`"get"`、`"read_chunk"`、`"delete"`、`"prune"`、または `"clear"`。 |
| `id` | `integer` | いいえ | `"get"`、`"read_chunk"`、または `"delete"` 用の SQLite ダウンロード行 ID（`>= 1`）。 |
| `asset_id` | `string` | いいえ | `"get"`、`"read_chunk"`、または `"delete"` 用の Flow アセット ID。 |
| `query` | `string` | いいえ | ID、名前、プロンプト、ファイル名、またはパスに一致する大文字小文字を区別しない部分文字列（`"list"`）。 |
| `kind` | `string` | いいえ | `"list"` 用のフィルタ：`"image"`、`"video"`、`"audio"`、`"scene"`、`"character"`、または `"all"`（既定）。 |
| `project_id` | `string` | いいえ | `"list"` 用のプロジェクト ID フィルタ。 |
| `existing_only` | `boolean` | いいえ | `"list"` 時にディスク上に存在するファイルの行のみを返します。既定は `false`。 |
| `limit` | `integer` | いいえ | `"list"` 用のページ上限（`1..=500`、既定 `50`）。 |
| `offset` | `integer` | いいえ | `"read_chunk"` 用の開始バイトオフセット。既定は `0`。 |
| `length` | `integer` | いいえ | `"read_chunk"` 用のスライスバイト長（`1..=4194304`、既定 `1048576` / `1 MiB`）。 |
| `older_than_days` | `integer` | いいえ | `action="clear"` 時の経過日数フィルタ。 |

### `flow_trash`

Google Flow 内で一致するアセット、キャラクター、シーン、またはコレクションをゴミ箱へ移動します。

| パラメータ | 型 | 必須 | 説明 |
| :--- | :--- | :--- | :--- |
| `match` | `string` | はい | アセットまたはコレクションの ID、名前、またはプロンプトに一致する大文字小文字を区別しない部分文字列。複数に一致すると `ambiguous_asset` または `ambiguous_collection` エラーになります。 |

`flow-mcp` はまずタイルメニューの **Move to trash** を使います。メニューから結果を確認できない場合は、プロジェクトの store を使います。store には検証済みのリクエスト形式が必要です。結果はプロジェクトを再読み込みして確認し、成功時に `method` と `confirmed` を返します。コレクションの場合は `flow_collections` と同じ手順で削除します。
