# Linux shared-writer upgrade correction

Status: correction trial passed; included in published Bridge 0.8.4, 2026-11-29; branch fix/linux-shared-writer-upgrade.
User authorized the correction and preparation for a local project trial, not publication.

- LSW-01 P2: Linux rejects every foreign-cwd shared Codex writer, including unrelated
  projects. Native and privileged paths lack macOS live workspace attribution.
  Reproduced on 0.8.3; read-only live metadata shows the target is unrelated.
- LSW-02 P3: final plan subprocess killed by its deadline reports ETIMEDOUT/SIGTERM
  instead of WAIT_TIMEOUT with the last refusal. Real one-second reproduction confirms.

Scope: Linux peer-verified read-only workspace attribution, preservation of active/state
holders and unreadable observations, meaningful bounded-wait result; tests, candidate
immutable installation and read-only real-host check. No daemon stop, thread unload,
writer-lock deletion, in-place runtime edit, model calls or public release.
Next: focused regression tests (RED), implementation, validation, candidate apply command.

Implementation: ordinary-user socket reader uses Linux SO_PEERCRED (PID + UID),
macOS retains LOCAL_PEERPID. Native/privileged procfs collect live writer descriptors;
the privileged observer returns bounded home/IDs/start-time only through private IPC.
The parent validates the report, checks process identity before/after RPC and strips
writer metadata from public results. No socket RPC runs as root. Partial procfs gets
ACTIVE_USE_UNKNOWN first so the existing sudo fallback can resolve visibility.

Regression baseline: six new JS assertions failed before the change. Candidate 0.8.4
is local only; distribution source still advertises published 0.8.3 until release.
No automatic hot swap is claimed: target clients must release the worktree; unrelated
projects may stay open. Existing helpers still refuse missing/changed live metadata.

Focused validation: 70 JS PASS / 1 existing skip; writer-reader 21 Python tests
and privileged observer 14 tests PASS. Build, generated packages and documentation
links pass. Full clean-checkout validation and local immutable candidate trial pending.

## Final checkpoint

Implementation/source: `fa09535acf6376cb7280e62c946dfd2426d3b684`.
Immutable local candidate installed as `0.8.4-fa09535acf63`; no project selected it.
A fresh clone in an isolated unprivileged Linux container passed:
- npm ci --ignore-scripts and build;
- 804 JavaScript tests PASS, 2 skips;
- Python: 378 cases OK, 9 skips (including unavailable real CLI paths);
- pilot tooling: 131 cases OK, 2 skips;
- generated packages and documentation links.
Focused host tests: 70 JS PASS / 1 skip, 21 reader and 14 observer Python cases OK.
The real shared daemon's 44 writer descriptors resolved as unrelated to the target,
using the production peer-verified reader. Native process visibility still has gaps;
this is retained as ACTIVE_USE_UNKNOWN and reaches the existing sudo fallback.
The full real-host privileged path is not claimed passed: sudo needs authentication
in the user's terminal. No model requests were made.

Installed updater dry-run selected the candidate as target, preserved the existing
project selection and refused solely on restricted native process inspection.
Next: run that installed candidate's upgrade-local.mjs with --yes --wait 180 for the
affected worktree, authenticate the read-only observer if requested, and inspect its
final result. Do not stop unrelated daemon conversations or bypass active target use.
No merge, push, tag, public release, marketplace refresh or project apply performed.
Workflow remains 1.1.6; published bridge pin remains 0.8.3.

## Follow-up: live runtime version

The user requested an inspectable version in `bridge_server_info`. The native
launcher now passes startup package version, installed runtime id and manifest
source commit to the MCP server. Tool and initialize handshake versions agree;
project pin changes cannot change an already-running connection's report. Source
checkouts report null installation id/commit. Existing caller/delegation fields stay.
Build and 35 focused tests passed (33 tool/native launcher + 2 source identity).
No project runtime selection changed; the earlier local trial still uses fa09535.
Manager automatic-resume/status refinement remains a separate proposed change.

## Follow-up publication

The user confirmed successful apply/standalone doctor for fa09535 and working live
read tools. Final source 3bc60b1 adds loaded identity, reconnect status and agent
verification instructions. Bridge 0.8.4 is published; see
[final release checkpoint](bridge-0.8.4-release.md). The still-active project connection
was not changed; final-runtime adoption/live verification remain the next user step.
