---
name: bridge-upgrade
description: "Upgrade this project's Claude Code / Codex bridge: refresh its installed marketplace plugins, prepare a pinned runtime, choose setup or update, and verify the live connection after reconnect. Use for bridge upgrades or an old-runtime compatibility refusal; not for upgrading the Codex or Claude binaries themselves."
---

# Bridge upgrade

Use the existing installer; do not implement a second updater. A request to upgrade
this project authorizes the routine preparation and update steps below. Preserve
explicit narrower scope, such as “plan only” or “plugin only”. Do not ask for the
same authorization again. Default to the current worktree, not every checkout.

`<plugin>` means the installed package containing this skill (two levels above
`skills/bridge-upgrade/SKILL.md`). Both bridge packages ship the same installer.
`<workspace>` is the actual Git worktree root, not the plugin cache or main checkout.
Resolve these paths and shell-quote them; replace placeholders in user commands.

## 1. Establish the target and existing state

Read the project's instructions and Git status. Record the current branch, pin,
selection and any local changes. From the worktree root run:

```sh
node "<plugin>/scripts/plugin-packages/bridge-plugin.mjs" status --json
```

This is a read, including in inherited worktrees with no local setup. Its nonzero
exit may report a missing installation rather than a crashed CLI; inspect the JSON.
Use this reader instead of invoking an old project entry with unsupported --status.
Keep the current runtime id and commit for the handoff/rollback. Do not copy a
selection record or database from another worktree.

Inspect installed plugins and their configured marketplace source using the host's
CLI. Refresh only bridge plugins already installed in the relevant clients; a
runtime-provided Claude executor package is not a user marketplace installation.
Do not install the other client's plugin merely because its executable exists.
Keep the configured marketplace branch/tag and installation scope. If it is pinned
to an older tag, report this instead of silently switching the source/channel.

## 2. Refresh distribution, then prepare an immutable runtime

Check `--help` for the installed CLI before using these known command forms:

```sh
codex plugin list --json
codex plugin marketplace upgrade <configured-marketplace>
codex plugin add bridge-codex@<configured-marketplace>

claude plugin list --json
claude plugin marketplace update <configured-marketplace>
claude plugin update bridge-claude@<configured-marketplace> --scope <installed-scope>
```

Use the existing source, not an arbitrary similarly named marketplace. For a local
marketplace there is no remote snapshot to refresh; use its current source and the
host's reinstall/update operation. Do not hand-edit marketplace caches or versions
to force a refresh. Confirm the actual installed version/path after the operation;
if the host kept an old version, say so rather than claiming an upgrade.

A cache refresh may delete the old plugin directory. Read the metadata needed for
refresh first, then locate the refreshed package through the host's installed plugin
metadata. Use that package only to prepare the immutable runtime. Deferred commands
must point into the installed target runtime, never plugin cache, a source checkout
or a temporary copy. A temporary source clone is fine during preparation; it is not
a dependency of the later update. Do not claim the running model has loaded new
plugin instructions; restart is a separate step.

Read the refreshed package's `scripts/plugin-packages/release.json`: target is its
full `pinned.commit` and declared repository, unless the user selected a specific
release. Do not equate plugin version with runtime id or select “the last” runtime.
Use `node "<plugin>/scripts/bridge.mjs" runtimes --json` to find an installed runtime
with that exact source commit. Check its manifest; do not rebuild it in place.

If absent, reuse a source clone containing the commit or obtain the release's
repository with `git clone --no-checkout` in a separate temporary directory and
fetch the exact commit if needed. Verify `git rev-parse <commit>^{commit}` equals the
full target SHA, then install alongside the old runtime:

```sh
node "<plugin>/scripts/bridge.mjs" install --source "<source-clone>" --ref "<full-commit>" --json
```

Use the returned runtime id as `<target-id>` and its absolute path as
`<target-runtime>`. Verify its source commit. The updater inside an installed runtime
selects that runtime from its verified manifest; its embedded distribution pin may
refer to the preceding release and must not override that selection. Preserve
the bridge home selected by CLAUDE_CODEX_BRIDGE_HOME/XDG_DATA_HOME; carry explicit
`--home` into deferred commands when needed. Installing a separate immutable runtime
is allowed while another runs; editing/rebuilding the supervising runtime is not.
A plan-only request stops before marketplace refresh, clone, install or any write.

## 3. Plan the project change and handle active clients

Use the updater shipped in the installed target release (0.8.2 or later):

```sh
node "<target-runtime>/scripts/upgrade-local.mjs" --home "<home>" -- "<workspace>"
```

This prints the normal checked plan. It chooses setup for an inherited worktree,
update for an existing selection, and preserves the legacy layout when present.
Invalid/copied/partial state is a diagnostic, not permission to delete it. No
marketplace refresh, install or write occurs during a plan from the installed release.

Inspect the diff and named refusals. When ready to apply, use the same installed
updater; a single command waits, backs up existing SQLite state, applies the checked
change, verifies the selected pin and runs standalone doctor:

```sh
node "<target-runtime>/scripts/upgrade-local.mjs" --home "<home>" --yes --wait 180 -- "<workspace>"
```

Replace placeholders with exact shell-quoted paths in the command handed to the
user. Preserve an explicitly selected Codex profile via `--codex-profile NAME`.
`--wait` is a bounded delay in seconds (1..3600), only with `--yes`. It retries only
active-client or incomplete-process-observation refusals and prints their actual
codes/reasons. Conflicts and other errors stop immediately. Without `--wait`, the
existing immediate-refusal behavior remains. A timeout does not start project apply.
If verification fails after apply, report the applied state and the failed check;
never repeat apply or roll back automatically just to rerun doctor.

For an explicitly requested older target without this updater capability, use its
supported checked setup/update commands and report that bounded waiting is unavailable;
do not generate a replacement updater. The requested upgrade authorizes ordinary
preparation/apply; ask only about genuine choices outside scope such as discarding
local edits. Do not use --keep-local to hide a pin/config conflict or change preferences.

`PROJECT_PIN_RUNTIME_MISSING` means the unchanged committed prior pin names a
runtime absent on this host. Verify its full commit and install that historical
runtime with the existing installer, then repeat the plan. This does not select
the old runtime or authorize editing the pin. An ordinary `PROJECT_FILE_MODIFIED`
still needs diagnosis; never treat an arbitrary declaration as an inherited pin.

If this client or another process uses the target worktree, finish preparation but
leave its pin and files unchanged. Give the installed-runtime apply command above
to run in the user's shell after `/quit` or normal exit of the affected clients.
Do not wait inside a client whose own session must exit. Codex can delay unloading
an unsubscribed conversation (observed default: 60 seconds); waiting is not permission
to stop a daemon, unload a thread, remove writer locks or bypass a refusal.
The Linux/macOS observers attribute shared-daemon writers to live workspaces; unrelated
projects may stay open. An unreadable or unsupported observation remains a refusal.
Record the original native session id when available from trusted session metadata;
never guess a session or choose the newest auto-review thread. Restart/resume is a
separate step, only after successful apply and verification.

Native Codex conversations may remain owned by a shared app-server daemon after
the TUI exits. A daemon's cwd is not an inventory of its conversations. If a resume
reports "This conversation is open in another app", identify the writer of the
exact known native session using read-only process inspection. Do not delete lock
files, copy session state, take over a bridge manager, or create a new conversation.
Close the owning client normally. If the shared daemon retains the session, tell
the user it may be stopped normally only after other work using it has finished;
stopping it affects other clients and is never an automatic upgrade action.

For a verified wrong-cwd startup on an older installed template (`cwd = "."`),
check installed `codex resume --help` and offer same-session `--no-daemon` from the
exact workspace only after writer ownership is released. Do not blindly add a
`-c mcp_servers.bridge.cwd=...` override: Codex 0.167.0 was observed failing
`account/read` with that override. Current templates omit cwd so Codex selects the
conversation workspace; keep committed configuration portable and never hand-edit
an active installation to apply this source change.

## 4. Verify and resume

The installed updater already verifies selection and runs standalone doctor after
apply. For an independent status check or a failed doctor's retry, use the same
installed release:

```sh
cd "<workspace>" && CLAUDE_CODEX_BRIDGE_HOME="<home>" node "<target-runtime>/scripts/plugin-packages/bridge-plugin.mjs" status --json
node "<target-runtime>/scripts/bridge.mjs" doctor --home "<home>" --workspace "<workspace>" --json
```

Confirm the exact pin/selection/commit, instruction paths and handshake. Distinguish
warnings (e.g. CODEX_VERSION_UNVERIFIED) from errors; do not waive identity, state or
configuration errors. On an error, preserve evidence and report the next concrete
step; do not reset state or automatically roll back a possibly migrated database.
For a requested rollback, use the existing CLI's checked rollback and its schema gates.

Review the changed project files with Git. Commit only the scoped portable files
when commits are authorized; never commit local state or private upgrade checkpoints.
If the goal is inheritance by new branches, the project declaration/entry must be
committed on the user's chosen base branch. Do not switch a live checkout to another
branch or update all worktrees. Existing worktrees need their own explicit update.

Restart affected clients so MCP and plugin discovery reload. Resume the exact existing
manager session when there is one; read the new pinned instructions and pure manager
status before continuing work. Do not start a replacement session to resolve fencing
or claim a round ran from a doctor handshake. If refreshed skills are not discovered
on resume, report that separately; a new manager thread is not an automatic workaround.

Doctor inspects CLI configuration and launches a separate MCP probe with the intended
cwd. Its success is not proof that the resumed conversation has a working connection.
After reconnect, automatically finish the following checks within the existing upgrade
request; do not ask the user to remember tool names or request the same checks again.
If the client is closed, hand off the pending checks and continue when that conversation
resumes. This skill does not wake a closed client or silently reload MCP connections.

1. Call live `bridge_server_info` and `bridge_manager_status` from this conversation.
   Compare `version`, `runtime_id` and `source_commit` with the verified installed
   target manifest and current project selection. Verify the exact canonical workspace
   root, the expected caller and delegation policy (Codex manager: codex/allow).
   A mismatch or absent version fields means live verification is incomplete. Diagnose
   the loaded MCP configuration/reconnect; do not repeat apply merely to refresh a
   connection, claim the pin proves the loaded version, or create a test task.
2. For a Codex manager, use `manager.connection_state`:
   - No manager: normal unbound state; do not create one for verification.
   - `active`: the current conversation and connection already own the worktree.
   - `ready_to_adopt`: the same verified conversation is on a fresh connection after
     clean detach. No resume call is needed; the next independently authorized operation
     adopts it. Report readiness, not an already-active instance or a failed upgrade.
   - `resume_required`: first confirm that this is the existing manager conversation
     and that its previous MCP process/connection has ended. When that fact is established
     by the upgrade/reconnect evidence, call `bridge_manager_resume_instance` once with
     freshly read epoch/generation, then reread status and require `active`. This routine
     same-session restoration is covered by the upgrade request; no extra user approval.
     If the previous connection may still be active, stop this restoration and explain
     the conflict. A stale epoch/generation is a conflict to inspect, not a blind retry.
   - `foreign_thread` or `native_context_unavailable`: preserve state, report the exact
     identity issue and leave verification incomplete. Never use takeover, another session,
     task recovery or a database edit as an upgrade verification shortcut.
   `is_calling_instance=false` alone never establishes that explicit resume is needed.
   A non-Codex caller is not a Codex manager; do not try to acquire that role.
3. Report plugin refresh, loaded bridge runtime, manager readiness and workflow selection
   separately. Installed plugin metadata is not proof the current model reloaded its skills.
   Read this target's upgrade instructions when the session still has the old skill text;
   verify discovery through the host's supported mechanism before claiming it refreshed.
   Existing features retain their workflow locks: a bridge update does not upgrade them
   or require changing their selected workflow. Do not report every feature as outdated
   merely because a newer workflow bundle is installed.

Missing connection, wrong root/identity, or ambiguous runtime leaves verification
incomplete. If Node reports MODULE_NOT_FOUND, compare the attempted entry path with
the intended project and daemon cwd before reinstalling anything. End with the actual
outcome: verified/ready, reconnect pending, or a concrete blocker. Do not describe a
standalone probe as a live client check or imply the feature itself was tested.

Summarize separately: plugin refresh, runtime installed, project pin applied or pending,
standalone doctor result, live client result, and the exact exit/apply/resume action still needed. A prepared update
is not a completed upgrade. No model smoke, push or release is implied by this skill.
