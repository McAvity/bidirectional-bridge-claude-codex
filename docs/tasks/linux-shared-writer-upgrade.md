# Linux shared-writer upgrade correction

Status: implementing, 2026-11-29; branch fix/linux-shared-writer-upgrade.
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
