# ランタイム効率

`flow-mcp` は、アイドル期間の後に自身が所有する Google Flow ページをパークできます。管理対象の Chrome プロセスとプロファイルは保持し、メインページを空のページに置き換えます。ブラウザ作業を再開すると、保存したルートを復元します。他のブラウザターゲットは閉じません。

既定のアイドル時間は 120 秒です。`--browser-idle-secs <SECS>` または `FLOW_MCP_BROWSER_IDLE_SECS` を使います。範囲は 0 から 86,400 秒です。0 はパークを無効にします。

## 安全確認

アイドルモニターはアクティビティリースを使います。ブラウザ作業中はパークしません。ジョブ、対話型サインイン、信頼された手動入力、編集途中の下書き、ページの処理、アップロード、メディア転送、Agent の処理も確認します。安全を確認できない場合、ページを開いたままにします。

自動入力は、その要素に書いた正確な値を記録します。値の変更や要素の置換は手動の下書きとして扱います。ステータス出力に入力テキストは含めません。

プロバイダー変更の結果が不明な場合、`<home>/idle-block.json` がパークを停止できます。この状態は再起動後も残ります。ファイルを消す前にプロバイダー側の状態を確認してください。

## ステータスと復帰

Chrome を起動せず、アイドル時計も更新せずに状態を読むには、`flow_status` に `local: true` を指定します。`runtime` は `state`、`idle_enabled`、`idle_timeout_secs`、`idle_seconds`、`active_leases`、`blocked_reason`、`park_skip_reason`、`park_count`、`wake_count`、`last_wake_ms`、`profile_preserved`、`chrome_pid` を返します。

状態は `cold`、`ready`、`parked`、`disconnected` のいずれかです。パーク後のブラウザ操作では、同じ管理対象 Chrome プロセスで保存したルートを復元します。

## 測定

同じ作業負荷で、アクティブ時と完全なアイドル期間後を比較してください。管理対象プロセスのメモリ、ホストの空きメモリ、スワップ、`park_count`、`wake_count`、`last_wake_ms` を記録します。パークは固定メモリ上限を設定しません。

ブラウザモデルは[アーキテクチャ](architecture.md)、CLI と `flow_status` は[ツールリファレンス](tools-reference.md)を参照してください。
