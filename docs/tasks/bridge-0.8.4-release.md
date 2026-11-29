# Bridge 0.8.4 — live upgrade verification

User authorized the release and follow-up upgrade verification on 2026-11-29.
Branch: fix/linux-shared-writer-upgrade. Workflow remains 1.1.6.

Scope: Linux shared daemon attribution (including sudo observation), bounded-wait
errors, live version/runtime/commit in server info and MCP initialize, precise pure
manager reconnect status, and upgrade skill verification after reconnect. No runtime
hot swap, automatic client wake-up, foreign-thread takeover or worker recovery.

The user trial of local candidate fa09535 completed apply and standalone doctor,
then read tools worked in the correct live workspace. The later version/status
additions are not yet in that installed candidate. The final distribution will pin
a new immutable source; no active runtime is edited or replaced in place.

Validation before final source: Linux correction full clean-clone suite passed
(804 JS / 2 skips, Python 378 OK / 9 skips, pilot 131 OK / 2 skips). Version addition
passed 35 focused tests; reconnect identity changes passed 48 focused tests.
Final source installation, exact-distribution CI and publication remain pending.

Upgrade instruction scenarios checked in review: matching live runtime and active
manager; matching runtime after clean detach (ready without mutation); own ended
instance restored once; potentially active old instance stopped at diagnosis; foreign
or absent native identity refused restoration; stale live version requires reconnect;
unbound project remains unbound; workflow lock older than installed bundle preserved.
These are instruction review, not claims of real-model behavioral testing.

Next: pin source, verify clean distribution, push candidate for CI, publish immutable
bridge-v0.8.4 tag/release after CI, advance feature-workflow, prepare affected-project
upgrade command and verify live connection from its own agent after reconnect.

Final source: `3bc60b1be8bcbe747df2099514e4eb4c2c3b4a19`; runtime `0.8.4-3bc60b1be8bc`.
Final focused updater/status/wait tests: 59 PASS; skill validation, build/packages/docs PASS.
