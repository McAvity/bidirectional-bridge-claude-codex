# Changelog

This project is **experimental and pre-1.0**. It has made no production release. Entries record
checkpoints, not compatibility promises: while the major version is `0`, any release may
contain breaking changes to the MCP tool surface, the task lifecycle, error codes, the
persisted schema, the telemetry shape, or the documented workflows. See
[docs/release-policy.md](docs/release-policy.md).

Grouped as Added / Changed / Fixed / Documentation / Security. Breaking changes are called out
explicitly.

## Unreleased

## Bridge 0.8.4 — 2026-11-29 (experimental)

### Added / Fixed

- Upgrade skill verifies the live runtime after reconnect and distinguishes clean manager adoption from explicit resume; no automatic takeover or test task.
- Manager status reports native caller relationship and reconnect readiness without mutating state.
- Expose loaded bridge version, runtime id and source commit through `bridge_server_info`; native MCP handshake uses the same package version.

- Linux upgrade observation attributes shared Codex writers to live workspaces using
  peer-verified read-only RPC, including after privileged procfs inspection. Unrelated
  conversations no longer block; target clients/state holders and unknown data still do.
- Bounded upgrade waiting reports WAIT_TIMEOUT with its last refusal when its own
  observation subprocess times out, while preserving actual SIGINT/SIGTERM interruptions.


## Feature workflow 1.1.6 — 2026-11-14 (experimental)

### Fixed

- A received hcom `blocked` round can continue after the prerequisite is verified,
  without rewriting its receipt or changing transport. Stopped and launch-blocked
  same-session workers have explicit recovery paths.
- Interrupted prepare/send/resume/finish commands are reconciled from correlated
  evidence. Durable intents prevent blind retries; proven unsent rounds remain
  historical rather than being overwritten. History reads paginate instead of
  making a long-running workflow permanently unmanageable.

### Added

- Explicit cancellation preserves partial work and evidence without acceptance or
  integration. Normal shutdown and interrupted cancellation are reported separately.
- Journalled hcom feature upgrade migrates the lock and private state together,
  retaining unresolved operations, session identity, contracts and receipts. State
  format v2 prevents old helpers from ignoring lifecycle guards. Existing features
  require this explicit upgrade; refreshing the plugin alone does not migrate them.
- Recovery instructions and summary lifecycle/continuation/pending-operation fields.

Bridge runtime 0.8.3 is unchanged. See the [release and upgrade instructions](docs/tasks/workflow-1.1.6-release.md).

## Bridge 0.8.3 — 2026-11-13 (experimental)

### Fixed

- Cancelled/rejected feature closure now recognises verified, completed native
  coordinator child tasks that never invoked an adapter. Such work no longer falsely
  causes `FEATURE_UNSETTLED`. Executor evidence, open-attempt and held-lease guards
  remain enforced; history is preserved and the feature slot is released atomically.
- Cancellation requires no full product acceptance and performs no code merge or revert.
  Upgrade the project's runtime and retry its recorded close decision; workflow 1.1.5
  and existing feature locks are unchanged.

## Feature workflow 1.1.5 — 2026-11-13 (experimental)

### Fixed

- Claude Code's plugin-cache `.in_use/` directory no longer causes a false
  `ENTRY_BUNDLE_CORRUPT`. Only that root directory is excluded before traversal;
  instruction files, immutable bundles and Codex packages retain strict verification.

Update the `feature-workflow` plugin and reload it in Claude Code. Removing markers,
reinstalling 1.1.4, or selecting standalone mode does not fix the old verifier.
Bridge runtime and existing feature locks are unchanged. See the
[release checkpoint](docs/tasks/workflow-1.1.5-release.md).

## Feature workflow 1.1.4 — 2026-11-13 (experimental)

### Fixed

- Fresh hcom Claude launches and guarded resumes preserve terminal styling in the
  child environment, so placeholders can be distinguished from actual composer text.
  Existing readiness checks remain required; global terminal settings are unchanged.
- Coordinator instructions derive the private worktree/feature state directory with
  the bundled namespace helper instead of asking the agent to invent a path.

### Added

- Read-only execution summaries in Markdown or JSON: bound sessions, rounds, startup
  and receipt timings, latest receipt and separately verified normal termination.
  Missing evidence stays unknown; worker approvals and coordinator permission issues
  are reported separately. The summary does not imply user acceptance or launch work.

Both client packages include the changes. Bridge remains 0.8.2; existing feature locks
keep their selected bundle. Refresh the workflow plugin for new features; switching an
existing feature is explicit and happens between rounds. Validation and behavioral
limits are recorded in the [release checkpoint](docs/tasks/workflow-1.1.4-release.md).

## Bridge 0.8.2 — 2026-11-10 (experimental)

### Fixed

- On macOS, shared Codex daemon writers are attributed to live local environments,
  including extra workspace roots and hidden guardians. Unrelated projects and
  confirmed unloaded conversations no longer block an upgrade. Unknown metadata
  still refuses; Linux retains its conservative process observer.
- An updater run from an installed release selects its own verified runtime manifest,
  not the preceding distribution pin embedded in that source commit.

### Added

- `upgrade-local.mjs --yes --wait SECONDS` waits on existing active-use refusals,
  showing the actual reason and stopping at a bounded deadline. Conflicts stop
  immediately; the existing plan, backup, guarded apply, receipt and doctor remain.
- Explicit `--home` for a durable, reusable command from the installed target runtime.

### Documentation

- `bridge-upgrade` now hands off the installed release's updater command, without a
  temporary script or plugin-cache dependency. Live verification after resume remains
  separate from standalone doctor. No workflow, database schema or MCP protocol change.

## Bridge 0.8.1 — 2026-11-09 (experimental)

### Fixed

- Codex MCP startup uses the conversation workspace instead of an explicit relative
  cwd that a shared app-server could resolve from another project. Portable paths
  remain portable; checked upgrades migrate exact historical blocks.
- Older target runtimes retain the configuration format they can materialize in
  inherited worktrees. A runtime capability keeps setup and rollback consistent.
- Diagnose unchanged pins whose historical runtime is missing, and shared Codex
  writers whose process cwd cannot establish which worktrees they own. Existing
  ownership, active-use and configuration-edit refusals remain enforced.
- Doctor rejects a responding MCP server with the wrong workspace and distinguishes
  a manager-status error from a workspace mismatch.

### Documentation

- Upgrade output separates standalone checks from live client verification.
  Recovery guidance covers retained native writer locks, exact-session resume and
  the observed failure of a temporary cwd override.

No database schema, MCP protocol or workflow release change. Feature-workflow remains
1.0.0. Native startup regression passed with Codex 0.167.0 on macOS; persisted resume,
other host versions and full model behavior are not certified. Validation and known
macOS test limitations: [release checkpoint](docs/tasks/bridge-0.8.1-release.md) and
[startup incident](docs/tasks/codex-daemon-startup.md).

## Bridge 0.8.0 / feature-workflow 1.0.0 — 2026-11-09 (experimental)

### Added

- Independently versioned engine and workflow packages in the same marketplace.
- Verified immutable workflow bundles, per-feature locks, exact restoration and explicit
  between-round switching; delegated Claude receives the feature's admitted release.
- Workflow status and diagnostics distinguish configured, verified and admitted versions.

### Changed

- **Breaking:** workflow binding introduces database schema 7 and round identity checks.
  Upgrade the project's engine once before using the new workflow plugin for new features.
  After a database migrates, schema-6 runtimes cannot reopen it; no automatic downgrade.
- Bridge role packages no longer duplicate feature skills. Install/update `feature-workflow`
  separately; compatible future workflow updates do not require changing project runtime pins.
- Existing features keep their release or require explicit legacy adoption; no silent latest.

### Fixed

- Portable upgrade reports final OK/WARN/ERROR with visible status circles, distinguishes
  applied changes from failed verification, and can authenticate the Linux read-only observer.

Validation: implementation has model-free independent evidence; release integration and CI
are tracked in [release progress](docs/tasks/w19-release.md). The real-agent update/cache/switch
pilot is **NOT_TESTED**, not PASS. Its deferred operator issues remain R19-T01/T02.


## 0.7.0 — 2026-11-05 (experimental)

### Added

- Multi-repository execution through the existing `feature-execute`: prepare or reuse
  isolated child worktrees/clones at execution time, protect other checkouts and resolve
  dependency bindings before commands can write through them. Planning does not require
  creating the future execution environment.
- A read-only `multi_repo.py` helper for checkout identity, preflight, checkpoint reuse,
  per-repository delivery receipts and integration records. Parent and child uncommitted
  work are checked separately; a clean parent cannot hide unfinished child work.
- A SHA-256-pinned map reference in the bridge round, avoiding the objective size limit.
  Both coordinator and executor follow the same procedure; the map grants no extra scope.
- Dependency-first integration guidance, truthful partial-merge state and explicit
  single-repository coverage for external ZIP handoffs. Generated packages carry the
  procedure, helper and role references.

No MCP protocol or database schema change. Existing single-repository delivery is unchanged.
This is workflow guidance with read-only checks, not a new process sandbox or automatic
multi-repository merge service. Helper pin checks cover gitlinks; other dependency formats
still need their project-specific checks. No real-agent multi-repository pilot is claimed.
See [F-W20 validation](docs/features/F-W20-multi-repo-execution/execution/integration/01.md)
and [release progress](docs/tasks/w20-release.md). Workflow/runtime version separation
(F-W19) is still pending; adoption requires a project runtime upgrade.

## 0.6.2 — 2026-10-31 (experimental)

### Fixed

- Malformed Claude report fields preserve the original output and return a schema-safe
  PARTIAL/BLOCKED result, rather than turning completed work into terminal failure.
  Changed paths and verification evidence are never inferred from grouped objects.
- Explicit `bridge_resume_delegated_task({recover_invalid_delivery: true, ...})` can
  recover a historical FAILED Claude schema-rejection only with matching durable
  attempt/failure records, completed/exit0 telemetry, complete intact report, preserved
  session and existing ownership/feature/lease guards. Requires correction message,
  explicit deadline and idempotency key. All other FAILED remains terminal.
- Original failed attempts/reports remain unchanged. New attempts strictly resume the
  same task/session; replay cannot launch another worker. Timeout mode is unchanged
  and mutually exclusive with this historical report-recovery mode.

No state schema change. No real-model implementation/recovery pilot is claimed;
validation and release status are recorded in
[the progress note](docs/tasks/delivery-validation-recovery.md).


## 0.6.1 — 2026-10-28 (experimental)

### Fixed

- `feature-flow` checks the agreed outcome before offering acceptance: a technically
  sound experiment does not establish an unmet product threshold. Bounded investigations
  may still complete with a negative result. Continuation respects existing scope,
  budget, stop rules and the user's execution/acceptance gates.
- `feature-review` separates goal achievement from execution PASS and accounts for
  findings independently of severity. Minor requirement violations remain required;
  optional suggestions do not become mandatory work.
- The model-free delegated Claude discovery test checks the exact fourteen qualified
  entries (seven per runtime package), replacing the obsolete twelve-entry expectation.

No MCP or database schema change. Existing project runtime pins remain unchanged.
No real-model lifecycle pilot is claimed; release checks are recorded in
[the progress note](docs/tasks/feature-flow-goal-acceptance.md).


## 0.6.0 — 2026-10-27 (experimental)

### Added

- `feature-flow` in both feature-workflow marketplace plugins and runtime instructions:
  continue from the actual feature stage, commit completed steps, reuse existing
  authorization, and preserve human execution and acceptance gates. No background
  scheduler or implicit publication authority.
- Portable `scripts/upgrade-local.sh`: plan/apply the release-pinned runtime to selected
  projects through the existing installer, with SQLite backups and active-use checks.

### Changed

- Workflow packages expose seven skills. Their entrypoints explicitly require a runtime
  upgrade when the pinned instruction set lacks the requested skill; no mixed fallback.
- No MCP or state schema change (schema 6). Existing project pins stay unchanged until
  explicitly upgraded. Personal copies of feature-flow are not automatically deleted.

### Validation boundary

Package/discovery checks and local instruction scenarios are recorded in
[the release progress](docs/tasks/feature-flow-release.md). No real-model feature pilot
or guarantee of unattended continuation after a client exits.


## 0.5.0 — 2026-10-20 (experimental)

### Added

- `bridge_feature_close` records rejection or cancellation of idle, settled features,
  preserves delivered work and history, and atomically releases their own feature slot.
  Durable replay remains safe after a new feature starts; active or unsettled work refuses.
- Workflow skills and the lifecycle diagram distinguish final rejection/cancellation from
  REWORK and pause, support standalone document decisions, and identify required upgrades.

### Changed — state compatibility

- State schema is now 6. Open feature history from 0.4.3 is retained during the first
  authorized migration. Closed features cannot start further rounds or recovery.
- The supported old launcher and checked installer rollback refuse schema 6. The old
  library's direct `initialize` API is unsafe on newer state and is explicitly unsupported.
  Runtime downgrade after migration requires separately restoring a pre-migration backup;
  automatic rollback does not restore databases or erase newer decisions.

### Fixed

- Closure checks descendants delegated outside the feature round list, requiring matching
  completed attempts rather than treating BLOCKED/DONE alone as proof of stopped execution.
- Linux setup can opt into explicit read-only privileged process inspection with
  `CLAUDE_CODEX_BRIDGE_PROCESS_INSPECTION=sudo`; the installer stays unprivileged.
  Native Linux /proc and macOS ps/lsof defaults remain conservative.

### Validation boundary

Independent review PASS after one correction; final build and 90 focused tests pass,
including actual 0.4.3 launcher migration and current MCP/SQLite with a scripted executor.
Local full suites retain baseline host process-inspection failures (76 JS, 2 Python);
140 pilot-tooling tests pass. Release CI is recorded in the release handoff.
No real-model smoke or automatic stopping of active workers is claimed.

## 0.4.3 — 2026-09-29 (experimental)

### Fixed

- Doctor selects the Codex profile explicitly: `--codex-profile`, then
  `CLAUDE_CODEX_BRIDGE_CODEX_PROFILE`, then the default configuration. Reports
  identify the selected context and avoid attributing its trust result to a
  differently configured interactive session.
- Selected-profile trust overrides the base configuration; inactive profiles are
  ignored. Invalid, missing or unverifiable selected contexts refuse conservatively,
  including when a CLI server query succeeds despite unreadable configuration.
- Machines without profiles keep the existing default behavior. No personal
  configuration, launcher or trust entry is changed automatically.

### Validation boundary

Setup/process regressions (34 tests), build, generated packages and documentation
checks pass on macOS. A real-host profile-aware doctor reports OK and discovers
35 MCP tools. A delegated implementation attempt committed code but timed out
before structured delivery; manager review and corrections completed validation.
This release does not claim successful completion of that delegated round.


## 0.4.2 — 2026-09-29 (experimental)

### Fixed

- macOS setup inspects same-user processes and open files with ps/lsof instead of
  requiring Linux /proc. Active clients/state still block configuration changes;
  unreadable or ambiguous process state refuses conservatively.
- Platform-specific diagnostics distinguish unsupported systems from restricted
  process access, recognize macOS/APFS and explain Python 3.11/tomllib requirements.
- Guarded native bootstrap avoids a redundant process scan. Test fixtures handle
  macOS realpath behavior, process startup timing and live WAL checkpoints.

### Validation boundary

Focused macOS regressions, real host synthetic process checks and MCP handshake pass.
Two unrelated JS failures reproduce on the prior baseline; operator pilot tooling
still includes a Linux-dependent probe. No real-model delegation is claimed.
See [macOS validation](docs/tasks/macos-setup.md).


## 0.4.1 — 2026-09-23 (experimental)

### Fixed

- Managers wait for delegated deliveries without inspecting work-in-progress files.
  Status polling defaults to at most once per ten minutes, with explicit user cadence
  and concrete error/restart/deadline handling taking precedence.
- Status replies, compaction and worker launch do not end the authorized assignment:
  collect delivery and continue through agreed review gates to handoff or a real blocker.
- Instructions do not promise to wake ended turns/closed clients or create goals automatically.
  No runtime mechanism changed; model behaviour and token savings remain unverified.


## 0.4.0 — 2026-09-23 (experimental)

### Added

- Separate `feature-workflow` marketplace plugin for Codex and Claude Code, containing
  six feature skills and portable resources, usable without a bridge installation.
- Read-only selection of workflow instructions from the project-pinned runtime.
- Delegated Claude receives both pinned executor packages when available.

### Changed

- Wave16 local Git delivery and review instructions replace mandatory ZIP exchange for
  new workflows; existing pinned runtimes and historical ZIP contracts stay unchanged.
- Existing project runtime pins are not automatically upgraded by plugin updates.

### Validation boundary

Package/host discovery and mechanical tests are validated. Natural-language routing,
model compliance and real-model no-ZIP execution remain unverified. This prerelease
publishes wave16/wave17; it does not switch any active project runtime.


## 0.3.2 — 2026-09-19 (experimental)

### Added

- `bridge-upgrade` skill in both client plugins: marketplace refresh, exact release
  preparation, inherited-worktree setup/update selection and exit/apply/resume guidance.
- The Claude plugin carries the same generated installer payload as the Codex plugin,
  so upgrades do not require a separate bridge checkout.

### Validation boundary

The installer and runtime state machine are unchanged. This is a GitHub/marketplace
release, not an npm publication or an automatic project runtime update. Existing
pins and live sessions remain unchanged. Model-driven upgrade behaviour and the
previously scoped wave15 smoke remain unverified; see the
[validation record](docs/tasks/bridge-upgrade-skill.md).

## 0.3.1 — 2026-09-19 (experimental)

### Changed

- Codex host versions outside the verified list (including 0.155.1) now produce
  `CODEX_VERSION_UNVERIFIED` warnings in setup, doctor and successful guarded MCP calls,
  instead of a version-only refusal. Metadata validation, subagent rejection and manager
  ownership/fencing remain enforced; unverified host behaviour is not certified.

## 0.3.0 — 2026-09-17 (experimental; wave15 smoke pending)

### Added

- Natural feature requests and safe continuation guidance in the selected runtime.
- Optional, explicitly requested project collaboration preference in AGENTS.md.
- Read-only project entry status/instruction discovery in inherited worktrees.

### Fixed

- Dispatcher-aware doctor and target-runtime compatibility checks for preferences.
- Regression coverage for interruption, replay and role-specific instructions.

### Validation boundary

Technical checks and coordinator review cover the implementation. Wave15 real-model
smoke is pending; this is not full behavioural acceptance or production certification.
Updating a plugin does not move a project's runtime pin. Close the project clients
before selecting the new runtime; historical runtime files remain untouched.

### Changes carried from earlier fork checkpoints


### Added

- Add `scripts/bridge.mjs` with `install`, `runtimes`, `init`, `update`, `rollback` and
  `doctor`: read-only runtimes pinned to one commit, per-worktree runtime selection, a managed
  Codex MCP block, instructions and ignores, completion of an interrupted apply, refusal while a
  worktree is in use or its database schema is newer, and a model-free doctor with a versioned
  JSON report and a real MCP handshake.

### Changed

- **Breaking for bridge checkouts:** the repository's `.codex/config.toml` and `.mcp.json` start
  the runtime selected in `.bridge-runtime/current`; run `node scripts/bridge.mjs init` in each
  bridge worktree before starting a client there.

### Documentation

- Add [docs/setup.md](docs/setup.md) and the layout shared with diagnostics,
  [docs/setup-layout.md](docs/setup-layout.md).

## 0.2.0 — 2026-08-13

### Added

- Add manager-authorized strict recovery for direct delegated child tasks through
  `bridge_resume_delegated_task`.
- Add a locally linkable `claude-codex-bridge` executable for external project use.
- Add portable external project configuration examples for Codex and Claude Code.
- Add a manually maintained routing policy for bounded delegation decisions.
- Add deterministic synchronization checks for the Claude/Codex skill mirrors.
- Add regression coverage for external workspace selection and linked-launcher startup.

### Changed

- Make the native launcher's workspace default to the process current working directory rather
  than the Bridge source repository.
- Allow a manager to request strict recovery of its direct delegated child while execution
  identity, ownership, leases, telemetry, and session handles remain worker-owned.
- Require substantial tasks to evaluate useful bounded delegation while trivial and tightly
  coupled work remains local.
- Allow external repositories to use the Bridge without containing its source launcher.
- Disable only the project MCP entry named `bridge` inside delegated Codex worker threads to
  prevent recursive manager-server startup while preserving unrelated project MCP servers.

### Fixed

- Fix the recovery dead end where a manager could delegate to another runtime but could not
  safely request strict recovery of that worker.
- Preserve linked-launcher execution through Windows npm junctions and record the launcher's
  Unix executable bit.
- Handle bidirectional Codex App Server requests instead of treating them as ordinary RPC
  responses, and fail closed for unsupported interactive requests.
- Report failed Codex turns immediately when the runtime emits no token-usage event, rather
  than waiting until the delegated deadline or fabricating telemetry.
- Document that custom MCP SDK wrappers must set a request timeout longer than the bounded
  worker deadline instead of relying on the SDK's 60-second default.

### Documentation

- Document external repository installation and bidirectional manager/worker behavior.
- Document owner recovery versus manager-authorized delegated recovery.
- Document manual routing policy maintenance and the prohibition on quota-based or automatic
  benchmark routing.
- Document project trust, linked binary lifetime, external `.bridge/` ownership, and the
  non-recursive Codex worker configuration.

## 0.1.0 — 2026-08-11

### Documentation

- Rewrite `README.md` for a public audience: status banner, purpose, architecture, Node
  `>=22.13.0` requirement, the deterministic `npm ci` → `npm run build` → `npm test` workflow,
  quick start, both project-scoped MCP configurations, the `using-bridge` skill, bounded
  delegation with one Claude-to-Codex and one Codex-to-Claude worked example, ownership and
  leases, recovery, telemetry, troubleshooting, security, contribution, and release policy.
- Label the project Experimental, Pre-1.0, under active development, and not
  production-certified across the public documentation set, and state that APIs and workflows
  may change.
- Add `docs/troubleshooting.md`: symptom-first guidance for setup, MCP discovery and identity,
  ownership and lease errors, delegation and completion gates, recovery, telemetry `null`
  fields, and repository state.
- Add `docs/release-policy.md`: what pre-1.0 means for each interface, the versioning scheme,
  the changelog convention, the release checklist, claim discipline, licensing, and 1.0
  preconditions.
- Add `docs/tools/check-doc-links.mjs`, a dependency-free gate for broken relative links,
  missing heading anchors, and absolute filesystem paths in the public docs.
- Add a vulnerability-reporting section to `docs/security.md` and note that no external
  security review has been performed.
- Add concrete bidirectional delegation examples and an ownership-and-leases section to
  `docs/usage.md`.
- Restate the claim boundary throughout: no benchmark superiority, token or economic savings,
  production security or readiness, large-scale reliability, or optimal autonomous routing.
- Add the standard MIT License and keep every npm workspace package private from registry
  publication.

### Earlier in this cycle

- Position the bridge as an experimental, local Claude Code and Codex coordination system.
- Document installation, native project MCP usage, architecture, telemetry, recovery, security
  boundaries, and the roadmap.
- Record proven behavior separately from claims that still require controlled benchmarking.
- Package the same bounded `using-bridge` skill for project-local Claude Code and Codex
  discovery, and document its opt-in manager workflow.

### Repository hygiene

- Keep runtime SQLite state, generated output, local trust state, temporary files, and
  credential containers outside version control.
- Version only the shared `using-bridge` subtrees beneath otherwise private client-state
  directories.

### Fixed

- Make every bridge-created Claude worker request the protected `opus` / `high` runtime
  profile, persist requested versus actual model evidence, and reject reported non-Opus runs.
- Add a finite persisted Claude turn-budget contract: 1–64 turns, default 12, with 32 as the
  documented starting value for bounded repository audits and identical strict-resume use.
- Stop the Claude adapter from reporting allowed scope globs as changed files when a runtime
  omits exact paths, including blocked read-only runs.
- Replace generic "re-delegate" advice for blocked Claude work with same-task recovery
  guidance.
- Upgrade the deterministic test stack to fixed Vitest and Vite releases after the clean
  install exposed critical/high development-server advisories.

### Core bridge

- Add native MCP composition, runtime telemetry, same-task recovery, deterministic tests, and
  redacted proof artifacts.
