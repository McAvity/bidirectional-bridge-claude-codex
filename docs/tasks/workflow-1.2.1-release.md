# Workflow 1.2.1 — planned hcom feature upgrade

User authorized R23-U01 correction, patch publication and explicit F-004 adoption.
Branch: fix/workflow-planned-upgrade, baseline58b2ff9. Bridge runtime stays0.8.4.

## Required behavior

An explicit pre-execution mode upgrades a verified planned hcom feature lock before
its first worker, including a project that has a Bridge pin but no binding for this
feature. Preserve lock history, check generation and actual absent execution, retain
project/runtime configuration. No synthetic session/state, product execution or model.
Default plan reads only; apply is serialized with hcom initialization, rechecks drift,
and journals the lock change for safe replay. Existing state uses the existing
migration mode. Active/unknown Bridge binding or private execution evidence refuses.

## Progress

- Initial diagnosis reproduced in F-004: SWITCH_REQUIRES_BRIDGE and UPGRADE_SOURCE_MISSING.
- Implementation and synthetic regression tests delegated to native bounded agent;
  no Bridge MCP available in coordinator session. Parent reviews and publishes.
- Next: implementation, targeted review, package 1.2.1, exact-SHA CI, publication,
  preflight/apply/resolve in affected project preserving its execution gate.

## Coordinator review

Independent of implementation: coordinator reviewed the planned-upgrade module,
stateful router, init guard, tests and instructions. Two concrete findings corrected
before delivery: support the canonical plan-review phase; refuse real init while a
planned transaction is pending and reject stale identity after completed migration.
The tests exercise the real init CLI, not a mock of that behavior. Final durability
check includes syncing newly created journal ancestors before replacing the lock.

Scope is narrow: explicit --pre-execution; preserved history and generation; no
state/session/Bridge feature creation, no models. Existing stateful upgrade remains.
Unrelated accepted Bridge records are permitted; same-feature record/binding and
unknown database evidence refuse. Canonical and explicitly supplied state namespaces
are checked and locked. Old immutable helpers cannot gain the new init checks;
coordinators must re-resolve and not initialize old helpers during migration.

Local real-project read-only plan returned PLAN_READY without changing the five
monitored files. Apply remains pending final package/release validation. Custom state
elsewhere cannot be discovered automatically; actual namespace evidence is required.

## Delivered and published — 2026-12-20

Implementation1b68c2a; sourcee969aff; distribution/tag e07600c.
Identity: `sha256:067764d6189c60443c7273aae8c1404d5d9917311dad54aab2dc1a3da0dfcd3f`.
Coordinator review PASS with the two findings above resolved. Local139 hcom PASS;
final durability rerun30 migration PASS; final distribution17/17 PASS. Build,
package equivalence, docs and diff checks PASS.

[Exact-SHA CI50624592947](https://github.com/McAvity/bidirectional-bridge-claude-codex/actions/runs/50624592947)
SUCCESS: JS808 PASS/2skip, Python410 OK/6skip, pilot131 OK/2skip, observer21 PASS.
[Experimental release](https://github.com/McAvity/bidirectional-bridge-claude-codex/releases/tag/workflow-v1.2.1)
published after CI; integration and immutable tag pushed atomically without force.

Actual F-004 adoption: supported pre-execution helper returned UPGRADED from1.1.6,
generation1→2. Re-resolve verified BOUND_BUNDLE1.2.1-067764d6189c. Original history
preserved, no private state.json/session/model created. Bridge pin/config unchanged.
Decision03 and next_action preserve planning, CPU-only constraints and Gate1. Local
project checkpoint407d9ea under existing coordination task PLAT-006; no project push.
Two pre-existing project configuration edits remain unchanged. The initial commit
message used the feature ID and was refused by Yumi; the existing confirmed task
mapping was then read and used, without bypassing hooks or changing task status.

R23-U01 resolved. No restart needed for this unstarted feature: its coordinator must
re-resolve and read the selected instructions before continuing. Arbitrary custom
state locations and concurrent old immutable init helpers remain documented limits.
No automatic migration of other features, runtime upgrade or model pilot in this patch.
