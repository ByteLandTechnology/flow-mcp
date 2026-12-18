---
name: flow-frontend-compat
description: Use when `flow_status` shows an unverified Google Flow front-end build, when `flow.frontend.ok` is false, when the Flow Contracts workflow fails, or when a user asks to support a new Flow build. Gives the procedure to find the renamed Closure names, write the build format files, verify them on the live site, and release.
---

# Fix Flow front-end compatibility

Google Flow ships a new front-end build often. The build minifies names with Closure, so most names change in each build. `flow-mcp` reads some of these names at run time. A build is "verified" only when `VERIFIED_BUILDS` holds its names. This skill is the procedure to add a build.

Write all English text in ASD-STE100. Obey `AGENTS.md`. Put test tools, bundles, and test data outside the repository.

## 1. Confirm that the code is the problem

1. Find the running server version. Run `flow-mcp --version` and `ps` for the `flow-mcp serve` process. The MCP client caches `npx @flow-mcp/cli@latest`. A cached old version fails on a new build, and the fix is a restart (`/mcp` reconnect, or delete the `~/.npm/_npx/<hash>` directory). Do not change code before this check.
2. Call `flow_status` with `{"probe": true}` on a project page. Read `flow.frontend`: `build`, `ok`, and `operations.*.failed_checks`.
3. If `verified_build` fails, the build is new. Go to section 2.
4. If `frontend_pin.pinned_build` is set, the page uses a saved build and the tools operate. The build in `frontend_pin.live_build` is new and has no support. Go to section 2.
5. If the build is verified but one operation fails, a name in that operation is wrong. Go to section 5.

The seven operations are `agent_settings`, `agent_chat`, `agent_attachments`, `project_upload`, `asset_trash_store`, `collection_write`, and `character_bio`. `flow-mcp doctor --json` and the `Flow Contracts` workflow run the same check.

## 2. Where the names live

- `ts/frontend_builds.ts`: the `FrontendBuild` types and `VERIFIED_BUILDS`. `VERIFIED_BUILDS` is a `Map` that lists one entry constant for each build.
- `ts/frontend_<mon><dd>.ts`: one file for each build. The file holds all format constants of the build and exports one `FrontendBuildEntry`, for example `DECEMBER_10_BUILD`. The format constants have the same names in each file (`STORE`, `SNAPSHOT`, `AGENT`, `AGENT_SETTINGS`, `ATTACHMENTS`, and others). Thus a `diff` of two build files shows only the names that changed.
- To add a build, copy the file of the previous build. Change the build label and the name of the entry constant, write the new names, and add the entry constant to `VERIFIED_BUILDS`.
- Delete the file of an old build only when the user agrees. `FrontendPin` can use a saved snapshot of a build only while `VERIFIED_BUILDS` lists that build, and `flow-mcp` keeps the three newest snapshots.
- `build.rs` and `cargo xtask contracts` find the build files by the `ts/frontend_*.ts` file name. There is no other list of these files. The contract check fails if `VERIFIED_BUILDS` does not list an entry constant.
- `ts/agent_chat.ts` and `ts/agent_settings.ts`: some wire keys are hard-coded (for example the `sessionId` payload key). Check them (section 5).

## 3. Get the bundles

Closure names only change between builds. Compare the old bundle with the new bundle, so you must keep both.

1. `flow-mcp` saves `base.js` and `modules.js` of each verified build in `<home>/frontend-snapshots/<build>/` when a signed-in page loads that build. Use these files as the old bundle. If they are absent, save the bundles outside the repository after you verify a build (for example `~/flow-bundles/<build>/`). Google removes the scripts of old builds from its servers after some time, so do not rely on a later download. If no old bundle exists, use only live inspection and structure searches.
2. Open a Flow project in the Chrome that `flow-mcp` controls. Start a separate test server with the built binary, a copy of the home directory, `--no-frontend-pin`, and `--cdp-port <port>`. Without `--no-frontend-pin`, a signed-in page can load a saved build and not the new build. Only one `flow-mcp` process can hold the lock for a home directory.
3. List `script[src]` and the page resource entries over CDP. Download each file with `fetch`. Save each file as `<buildhash>__<name>.js`.

## 4. Find the new names

Do the work in this order. Check each result on the live site (section 6). A wrong name with a plausible look is the main risk.

1. Tokenize both bundles with `acorn`. Replace every short name (1 to 4 characters) with one placeholder. Keep long names and strings as they are.
2. Export names (for example `_.PM`): align tokens around each old definition with a window of about 7 to 14 tokens. Take the new name with the most votes. Accept it only if the first choice has at least twice the votes of the second.
3. Names inside a class (the project store properties such as `tilesService`, `tileQuery`, `mutator`): the global alignment is unreliable. Align inside the body of the class only.
4. Function names that fail (for example `decode`): match the definition by n-grams of its body and take the best score. Check that the score is high (about 0.8 or more).
5. Names that stay ambiguous: search the bundle with a structural regular expression, for example the constructor of a class with known field names. Then read the code around the match.
6. Do not take the candidate of the other role as a fallback. The fallback was wrong for `questions` and `decode`.
7. Closure also renames object keys that you do not expect:
   - RPC descriptors, for example `{Xa:"Kcr7Ub", lb:void 0, hb:!1, kb:_.vC, mb:_.uC}` with a marker such as `_.DA`. The keys change in each build, so find the keys again.
   - Wire payload keys, for example the `sessionId` key (`Fb` in one build and `Eb` in the next).
8. Use live inspection for state that is not in the bundle. For the Angular store, find the LView `Map` with `Runtime.queryObjects` on `Map.prototype`. Read the real property names on the live object.

Write the result into the file of the new build. Keep the same shape as the previous build. Use the full build label as the key of the entry (for example `boq_labs-ai-sandbox-frontend_20261210.17_p3`), and add the entry constant to `VERIFIED_BUILDS`.

## 5. Symptom to field

| Symptom | Field to check |
| --- | --- |
| `Failed to bind the Flow project store` | store `tilesService`, `tileQuery`, `projectId`, `componentSlots` |
| `Failed to confirm project title` (and the server is current) | `projectTitle.saveEmitter`, `projectTitle.stateSignal` |
| `ingredient_attach_failed`, probe check `prompt_items` fails | `promptItems.store`, `group`, `slot`, `state`, `pool`, `pick` |
| The prompt text is not written (`prompt_tier` is not `closure_pm`) | `promptItems.viewDispatch` |
| `trim_not_confirmed`, `flow_edit` timeout | store `mutator` and `mutations.*` |
| `outcome_unknown` with transport code 12 on `update_settings` | RPC descriptor keys in `agent_settings.updateMethod` (`values` and `exports`) |
| `agent_submission_not_observed` on `send_message` | the `sessionId` key in the `send`, `resume`, and `planRequest` maps |
| `get_turn` fails with `JavaScript error: Error: <code>` | agent `decode` |
| Probe fails for `questions` or `agent_services` | agent `questions` |
| Probe fails for the attachment store | attachments `tiles`, `tileQuery`, `store` |
| Upload or page lifecycle fails | `page`, `lifecycle`, `destroyed` in the upload format |

## 6. Verify

1. Build the binary and run it with a copy of the home directory and `--no-frontend-pin`. Do not use a mock. Use a test project and delete it at the end.
2. `flow_status` with `probe: true` must show `frontend.ok: true` and all seven operations `ok`.
3. Run the live matrix. Each item must succeed, not only start:
   - Agent: read and write settings and memory cards, create a session, `send_message`, `get_turn`, rename, stop, delete, send attachments (asset ID and local file), complete one turn. The default image model costs 0 credits. A video request raises a permission card (about 12 credits).
   - Assets and collections: create, add, remove, rename, delete, asset rename, trash, local upload. Collection `ids` are asset `id` values, not media IDs.
   - Generation: image generation, `flow_edit`, video trim, scenes, video extend. Video jobs use credits.
   - Characters: create with bio, voice preview, custom voice (needs a base `voice`), replace portrait.
4. Ask the user before each action that uses credits. Report credit use, and report the items that you did not test.
5. Remove the test project, the bundles in temporary directories, and the copied home directory.

## 7. Commit and release

1. Run `cargo xtask ci`. The contract check fails if a build has no registered format. Check disk space first (at least 20 GiB).
2. If `cargo deny` fails on a yanked crate, run `cargo update -p <crate>` and then `cargo fetch --locked`, because `xtask` runs Cargo with `--offline`.
3. Commit with `feat(flow): support Flow front end build <build>`. Use the commit rules in `AGENTS.md`. Commit to `main`.
4. `release-please` opens the release pull request. A bot merges it, and CI builds the assets and publishes `@flow-mcp/cli` to npm. Check the GitHub release and `npm view @flow-mcp/cli version`.
5. Tell the user to restart the MCP client, because the client caches the old version.

### Release without a new `flow-mcp` version

When the fix changes only `ts/` and `src/` calls no new runtime method, release it as a signed runtime package from the `flow-mcp-runtime` repository. Running `flow-mcp` servers then load it without a restart.

1. Make the same `ts/` change in `flow-mcp-runtime`, and increase `COMPAT_VERSION` in `ts/compat_version.ts`.
2. Open a pull request there. Its CI copies `ts/` into `flow-mcp` `main` and runs `cargo xtask check` and `cargo build`.
3. When the pull request merges, CI drafts the release `vX.Y.Z`. The owner signs and publishes it with `npm run sign-release -- vX.Y.Z` on the signing computer.
4. Check one running server: `runtime_package.active.version` in the status tool shows the new version after the next update check (at most 6 hours), or at once after a restart. `flow-mcp doctor` checks at once.
5. Before the next `flow-mcp` release, run `npm run sync-host -- <path to flow-mcp>` in `flow-mcp-runtime` and commit the copied `ts/` in `flow-mcp`.
