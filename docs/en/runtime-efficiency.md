# Runtime efficiency

`flow-mcp` can park its owned Google Flow pages after an idle period. Parking keeps the managed Chrome process and profile, replaces the owned main page with a blank keeper, and restores the saved route when browser work resumes. This reduces idle page cost without closing unrelated browser targets.

The default idle period is 120 seconds. Use `--browser-idle-secs <SECS>` or `FLOW_MCP_BROWSER_IDLE_SECS`. The valid range is 0 through 86,400 seconds. Set the value to 0 to disable parking.

## Safety checks

The idle monitor uses activity leases. Active browser work prevents the park transition. Before it closes an owned page, it also checks the job execution lock, queued or running jobs, interactive sign-in, trusted manual input, editable drafts, page progress, uploads, media transfers, and Agent activity. If a check cannot confirm that the page is idle, the page stays open.

The input observer records exact values that automation writes. A changed value or a different editor is treated as a manual draft. Hidden fields, such as the reCAPTCHA response field, do not count as drafts. The controller does not include input text in status output.

If a provider mutation can have an unknown result, the controller can keep an idle block in `<home>/idle-block.json`. The block survives a process restart. The next change that completes with a confirmed result clears the block and removes the file. To clear it sooner, inspect the provider state and delete the file. Do not use a local timeout as proof that provider work stopped.

## Status and wake behavior

Call `flow_status` with `local: true` to read lifecycle state without starting Chrome or resetting the idle clock. The `runtime` object reports `state`, `idle_enabled`, `idle_timeout_secs`, `idle_seconds`, `active_leases`, `blocked_reason`, `park_skip_reason`, `park_count`, `wake_count`, `last_wake_ms`, `profile_preserved`, and `chrome_pid`.

The runtime state is `cold`, `ready`, `parked`, or `disconnected`. A normal browser operation acquires an activity lease. If the page is parked, the engine restores the saved route in the same managed Chrome process before the operation continues.

## Measurement

Measure the same workload before and after a complete idle period. Keep the browser profile, project, and host conditions constant where possible.

| Measurement | Purpose |
| :--- | :--- |
| Managed process memory | Compare active and parked browser cost. |
| Host available memory | Detect pressure outside the managed process group. |
| Swap use | Separate released resident memory from moved pages. |
| `park_count` and `wake_count` | Confirm lifecycle transitions. |
| `last_wake_ms` | Observe route restore time. |

Parking does not set a fixed memory limit. Active Flow memory depends on the front end, project data, and media. Manual drafts and uncertain provider work can keep a page open.

See [Architecture](architecture.md) for the browser model and [Tools Reference](tools-reference.md) for CLI and `flow_status` fields.
