# Current handoff

## Workflow 1.2.1 — published — 2026-12-20

[Release and adoption checkpoint](tasks/workflow-1.2.1-release.md).
R23-U01 resolved: explicit pre-execution hcom lock upgrade, no fake state/session.
Implementation1b68c2a, sourcee969aff, distribution/tage07600c, identity067764d6189c.
Exact-SHA CI50624592947 SUCCESS: JS808 PASS/2skip, Python410 OK/6skip, pilot131 OK/2skip.
Actual F-004:1.1.6→1.2.1, generation2, history preserved and resolve verified; local
project commit407d9ea, no project push. Planning/CPU-only/Gate1 preserved. Bridge stays0.8.4.
Prior release/adoption limitations below are historical; no further upgrade action is pending.

## Workflow 1.2.0 — published — 2026-12-20

[Release checkpoint](tasks/workflow-1.2.0-release.md). F-W23 accepted by user.
Source215e8b4, distribution/tag4c22a80, identity3011c94bf53c. Exact-SHA CI50619102169
SUCCESS: JS808 PASS/2skip, Python396 OK/6skip, pilot131 OK/2skip, observer21 PASS.
Both workflow packages published; Bridge runtime stays0.8.4. No automatic migrations.
F-004 is still on1.1.6: R23-U01 blocks planned hcom lock-only upgrade under a Bridge
project pin without execution state. No live project changes. Next: bounded migration
fix; do not hand-edit locks or initialize fake state. F-W22 remains deferred.
Earlier local-delivery statuses below are historical.

## F-W23 — local delivery awaiting user acceptance — 2026-12-01

[Report](features/F-W23-hcom-default-multi-repo/REPORT.md),
[review](features/F-W23-hcom-default-multi-repo/reviews/02-implementation.md),
[progress](features/F-W23-hcom-default-multi-repo/PROGRESS.md).
Worktree `.worktrees/F-W23`, branch `design/F-W23-hcom-default-multi-repo`.
W23-01…03 implemented: default hcom, F-W20 multi-repo adapter, dual-client packages.
Candidate workflow1.2.0-3011c94bf53c; Bridge0.8.4 unchanged. Independent code review
PASS; real native Codex→Claude pilot:3 rounds/one session, parent+child receipts,
final16+18 tests and normal stop PASS. Hcom125/multi-repo80/tooling140 PASS.
Full legacy installer regression remains host-limited: ACTIVE_USE_UNKNOWN also
reproduces on baseline97e2888. See report; do not claim all tests passed.
User authorized F-W23 now; F-W22 installation/migration remains deferred and must
reuse F-W23 routing. Next: user acceptance, then separately authorized integration/
publication. No runtime/pin/profile changes, push, merge or live-project migration.

## Bridge 0.8.4 — published — 2026-11-29

[Release checkpoint and adoption](tasks/bridge-0.8.4-release.md).
Source `3bc60b1`, runtime `0.8.4-3bc60b1be8bc`, distribution/tag `a7a1bee`.
Public experimental release and immutable tag published; feature-workflow advanced.
Exact-SHA CI 46255134933 SUCCESS: JS 808 PASS / 2 skips, Python 378 OK / 6 skips,
pilot 131 OK / 2 skips, protected observer 21 PASS; build/packages/docs PASS.
Installed-source MCP version/commit and read-only behavior verified without models.
Codex bridge plugin refreshed to 0.8.4; workflow remains 1.1.6. Active project pins
remain unchanged. Affected project still uses the earlier local candidate until its
connection is released and the final updater runs; same-session agent verification
is then handled by bridge-upgrade §4, without takeover or a test task.

## Linux shared-writer upgrade — local candidate

[Correction and validation](tasks/linux-shared-writer-upgrade.md). Branch
`fix/linux-shared-writer-upgrade`, candidate bridge 0.8.4; not published. Linux
resolves shared Codex writers using peer-verified live metadata, without root RPC
or stopping unrelated clients. Wait deadline preserves the actual blocking reason.
Full clean-clone validation passed (804 JS PASS / 2 skips; Python 378 OK / 9 skips;
pilot 131 OK / 2 skips). Immutable candidate `0.8.4-fa09535acf63` is installed.
Live reader confirmed unrelated conversations; the terminal sudo/apply trial is next.
Existing project selections remain unchanged. Workflow 1.1.6 and public distribution pin remain unchanged.

## Workflow 1.1.6 — hcom recovery published — 2026-11-14

[Release checkpoint and upgrade procedure](tasks/workflow-1.1.6-release.md).
Branch `feat/hcom-lifecycle-recovery`: explicit unblock/resume/reconcile/cancel, durable
operation records, v2 state guards and journalled feature lock/state upgrade. Existing
blocked receipts and native session bindings remain intact. Independent review PASS;
disposable projected real feature migration/unblock/next-prepare PASS, live files unchanged.
No model or actual worker operation performed. Source `2b9b3e8`, distribution/tag `4b60780`,
identity `784c39436635`. Local hcom 101/101 and workflow 67/67 PASS. Exact-distribution
CI 43526565500 SUCCESS: JS 796 PASS / 2 skips, Python 375 OK / 6 skips, pilot 131 OK /
2 skips, protected observer 21 PASS, build/packages/docs PASS. Immutable annotated tag and
public experimental release published; integration advanced without force. Bridge runtime
stays 0.8.3; F-W22 remains separate. Installed plugins and live feature state unchanged.
Next: affected project's coordinator upgrades its feature lock/private state and resumes
the authorized hcom work using the bundled recovery procedure. Publication complete.

## Bridge 0.8.3 — cancellation fix published — 2026-11-13

[Release](https://github.com/McAvity/bidirectional-bridge-claude-codex/releases/tag/bridge-v0.8.3),
[checkpoint](tasks/bridge-0.8.3-release.md). Native coordinator COMPLETE/DONE work no longer
requires an adapter attempt to cancel/reject its feature. Source 91ae998, runtime
0.8.3-91ae998c8891, distribution/tag 8c1cba9. Exact-SHA CI 43458082029 SUCCESS:
JS 796 PASS / 2 skips, Python 334 OK / 6 skips, pilot 131 OK / 2 skips, observer 21 PASS.
Focused local 139/139 and independent closure 45/45 PASS; disposable affected-project
snapshot closure preserves history and frees slot. Isolated runtime install/manifest,
compiled closure and standalone MCP checks passed. Initial CI fixture failure corrected;
known local macOS pilot open-file refusal preserved in checkpoint, not called all-green.
Public experimental release and immutable tag published; integration advanced without force.
Affected project still needs runtime upgrade and its own manager's cancellation retry.
No live project database, installed user runtime, pin or workflow lock changed.

## Workflow 1.1.5 — published — 2026-11-13

[Release](https://github.com/McAvity/bidirectional-bridge-claude-codex/releases/tag/workflow-v1.1.5),
[checkpoint and Claude update commands](tasks/workflow-1.1.5-release.md). Claude marker
fix source d11de43, distribution/tag 5b83953, identity 9fe269b83273.
Exact-SHA CI 43383595353 SUCCESS: JS 782 PASS / 2 skips, Python 333 OK / 6 skips,
pilot 131 OK / 2 skips, protected observer 21 PASS. Local focused tests 50/50,
build/packages/docs/diff checks and independent review PASS. Public experimental release
and immutable annotated tag published; marketplace advanced without force.
Installed plugins, Bridge runtime, project pins and existing feature locks unchanged.
User can update the Claude plugin and run `/reload-plugins`; no full restart is required
by the documented reload path. F-W22 execution remains separate. Publication complete.

## Claude plugin marker — fix prepared — 2026-11-13

[Diagnosis and correction](tasks/claude-plugin-in-use.md). Installed Claude workflow
1.1.3 and synthetic published 1.1.4 both reject `.in_use/<pid>` as an extra entry file;
`--standalone` does not bypass entry verification. `fix/claude-plugin-in-use` narrowly
prunes only Claude's real cache-root metadata directory before traversal. Bundle/payload
integrity stays strict. New verifier validates the unchanged installed plugin; candidate
resolve in the affected project reaches ordinary new-feature selection. Candidate 1.1.5,
identity 9fe269b83273, generated but not published/installed. Independent review has no
blockers; bundle/entry tests 50/50, package/docs/diff checks PASS. No markers, project pins
or existing locks changed.
Next: authorized release/activation. F-W22 execution remains separate.

## Workflow 1.1.4 — published — 2026-11-13

[Release](https://github.com/McAvity/bidirectional-bridge-claude-codex/releases/tag/workflow-v1.1.4),
[checkpoint](tasks/workflow-1.1.4-release.md). Source b9e98cf, distribution/tag f17d4f8,
workflow identity d114f0c5414c. Exact-SHA CI 43375365163 SUCCESS: JS 782 PASS / 2 skips,
Python 326 OK / 6 skips, pilot 131 OK / 2 skips, protected observer 21 PASS. Local hcom
65/65, build/packages/docs/skill and independent reviews PASS. Broader local host-test
failures and Vitest timeout are preserved in the checkpoint, not called all-green.
Immutable annotated tag and experimental GitHub release published; integration branch
fast-forwarded without force. Installed clients, project pins and feature locks unchanged.
Refresh the workflow plugin for new features; existing features retain their selected
bundle. F-W22 execution approval remains separate. Publication work complete.

## Hcom state selection and summary — 2026-11-13

[Checkpoint](tasks/hcom-state-summary.md). User authorized these two narrow improvements
after the independent F-001 retry passed (receipt then verified normal stop; user acceptance
remains separate). Branch `fix/hcom-state-summary`, based on 117ee13. Namespace path output
removes manual path guessing; a bundled read-only summary derives timings/receipt/normal
stop from correlated state and events, preserving unknowns and separating reported worker
approvals from coordinator permission issues. Both generated client packages updated;
candidate 1.1.4 identity d114f0c5414c, not published/installed. Independent review has no
blockers; 65/65 focused tests, package/skill checks and retrospective history check PASS.
F-W22 execution is still not approved; no model launched or existing feature lock changed.

## Hcom placeholder fix — candidate and fresh retry ready — 2026-11-12

[Checkpoint](tasks/hcom-placeholder-startup.md). Separate authorized hotfix after the
F-001 startup failure, not F-W22 execution. Child-scoped display environment preserves
the placeholder styles hcom requires; fresh launch and guarded resume use it. No
readiness bypass or global setting change. Live startup/draft/request-response/normal
exit checks passed; helper50/50 and package/skill checks PASS. Candidate workflow1.1.4,
identity234b644986e9, unpublished. Independent review of961ad34 PASS, startup14/14;
workflow60 cases covered after one sandbox socket retry. New isolated trial209434f
is ready at the same operator path, no AGENTS/custom launcher/history; old c09841a
and private state archived. Baseline build/runner64 PASS; expected evidence7/8 and
oracle65,536/100,001 failure preserved. Existing plugin resolves selected candidate.
Branch `fix/hcom-placeholder-startup`. User starts fresh agent with minimal F-001
through hcom request; do not claim the full trial/receipt passed or resume the old one.

## F-W22 — feature-flow Gate 1 pending — 2026-11-12

[Plan](features/F-W22-hcom-native/design.md), W22-01…06 and index committed in
`d097dd3`; independent [review01](features/F-W22-hcom-native/reviews/01-plan.md)
PASS in `e615bdb`; two nonblocking clarifications adopted in `c2b5a43`.
[Decision01](features/F-W22-hcom-native/decisions/01.md) proposes the entire execution,
integration, review/corrections and bounded two-repository pilot. No execution approval
yet. Branch `docs/f-w22-hcom-native`; same verified workflow1.1.3 as below.
Old bundle compatibility includes its resolver, not only hcom support; the new pilot
must not follow the old MCP launch instructions. Documentation references/hash/AC
coverage and diff checks PASS. No product tests/models/migration/publication performed.
W22-P01 complete. Next: wait for the user's real Gate 1 answer, record it in the next
decision, then execute; do not repeat planning/review merely because phase is decision.
Proposed execution uses hcom after settling this planning-only MCP task.

## F-W22 — hcom without custom MCP — brief — 2026-11-12

User requested the next feature: [F-W22-hcom-native](features/F-W22-hcom-native/brief.md).
Agreed direction: hcom as the default execution transport, migration away from the
custom MCP/runtime, side-by-side workflow updates while clients remain open, and
restart only when activation requires it. Preserve task/receipt/version checks and
historical state; remove legacy client-use scanning from the MCP-free update path.
Branch `docs/f-w22-hcom-native`, based on `2aca4f5`. Documentation only; no migration,
runtime/config changes, model launch or publication. Workflow1.1.3 selected with the
official begin helper; resolve returned verified BOUND_BUNDLE.
`INSTRUCTIONS=bundle:1.1.3-ca0ed85dea2a IDENTITY=sha256:ca0ed85dea2a1d8ce2814609a1a1e36416d52b3a00012aeefdee566a0aaeebb6 GENERATION=1`.
Validation: brief/acceptance scope and local links inspected; `git diff --check`.
Open planning questions: dependency inventory, migration of existing state/locks,
client reload support and legacy distribution policy. Next: feature-plan F-W22.

## Workflow1.1.3 — published — 2026-11-11

[Release](https://github.com/McAvity/bidirectional-bridge-claude-codex/releases/tag/workflow-v1.1.3),
[checkpoint](tasks/workflow-1.1.3-startup.md), [review](tasks/workflow-1.1.3-startup-review.md).
Source5d07491, distribution/tag fd0f5a2, identityca0ed85dea2a. Fresh hcom Claude
workers use session-scoped inject. Bundled startup helper checks exact session,
process/hooks and ready empty PTY; prepare requires a fresh snapshot. One guarded
same-session pre-dispatch stop/resume is available; prepared rounds/messages and
uncertain prior intents prevent repair/retry. Existing receipt/permissions unchanged.

Independent review PASS, local hcom50/50 and actual installed-hcom event-schema probe
PASS without models. Exact-SHA CI42932494117 SUCCESS: JS782 PASS/2skip, Python311
OK/6skip, pilot131 OK/2skip, protected observer21 PASS; build/packages/skill/docs PASS.
Local sandbox-limited full-suite results are documented, not claimed all-green.
Annotated tag/prerelease published; remote integration branch fast-forwarded.
Bridge0.8.2 bytes and installed clients/bundles unchanged. No real fresh-agent trial
of the released helper yet; that is the next optional validation. New features need
plugin refresh; existing feature locks require an explicit switch between rounds.

## Workflow 1.1.2 — published — 2026-11-10

[Release](https://github.com/McAvity/bidirectional-bridge-claude-codex/releases/tag/workflow-v1.1.2),
[checkpoint](tasks/workflow-1.1.2-release.md). Source2d413b2, distribution/tag ef8965c,
workflow identity0a0994b841cb. New Claude hcom workers launch with session-scoped
--permission-mode auto, unless the user explicitly selects another mode. Requested mode
is recorded; client support/fallback is inspected before dispatch. Existing sessions,
feature locks and historical trial evidence stay unchanged. Task scope, review, receipt
and guarded finish remain required. Bridge stays0.8.2; no global permissions changed.

Local hcom35, package equivalence, skill validation and docs316 PASS. Exact-SHA
CI42871152136 SUCCESS: JS782 PASS/2skip, Python296 OK/5skip, pilot131 OK/2skip.
Annotated tag and experimental GitHub release published; remote feature-workflow
fast-forwarded. No paid trial or client activation; actual prompt reduction remains
unmeasured. Main checkout's unrelated local pin preserved. Release work complete.

## Workflow 1.1.1 — published — 2026-11-10

[Release](https://github.com/McAvity/bidirectional-bridge-claude-codex/releases/tag/workflow-v1.1.1),
[checkpoint](tasks/workflow-1.1.1-release.md). Sourcecb864a9, distribution/tag37280cb,
workflow identity0b8d7d20e82c. Exact-SHA CI42867143236 SUCCESS: JS782 PASS/2skip,
Python296 OK/5skip, pilot131 OK/2skip, protected observer21 PASS. Local Python296
covered after six sandbox-limited host retries passed; focused JS72 PASS. Local
macOS pilot observer limitation retained, covered by Linux CI. Independent review
has no blockers. Remote feature-workflow fast-forwarded; immutable annotated tag
and experimental GitHub release published. No npm/model run/client activation.

Stable check IDs, worker-side report scaffold/validation, same-round report-only
correction and guarded/durable normal exit are available in workflow1.1.1.
[All 15 permission approvals and remedies](hcom-mvp/permission-audit.md) recorded;
default permissions unchanged. Existing locks/blocked trial remain historical;
its bootstrap refuses automatic replay. Main checkout/local pin preserved. New
features can select1.1.1 after plugin refresh. Release complete; another real
pilot/recovery is a separate task. Earlier pending entries below are historical.

## Workflow 1.1.1 — receipt fixes and release authorized — 2026-11-10

User requested implementation/publication after the blocked real-repository trial.
Worktree release/workflow-1.1.1, based on F-W21-test53f24e3. Scope/progress:
[release checkpoint](tasks/workflow-1.1.1-release.md); exact
[15-approval audit](hcom-mvp/permission-audit.md). Stable check IDs, report scaffold
and validation, report-only same-round correction, guarded exit with an unchanged
accepted receipt, live session/empty-terminal checks and durable finish intent.
Legacy contracts remain readable. Original blocked trial/state/lock remain historical;
the trial bootstrap refuses replay. New features use workflow1.1.1. Bridge stays0.8.2.
Targeted helper/finish/bootstrap and JS72 tests pass; build/packages/skill/docs checks
pass. Full Python/pilot runs and exact-release CI/publication pending. No model launched,
global permissions changed or foreign MCP state claimed. Main local pin preserved.

## F-W21 repository trial — code PASS, protocol blocked — 2026-11-10

Prepared hcom trial executed in F-W21-test. Preparation7f0e215, Claude fixture/ledger
deliveryf50dc9a; [independent review](features/F-W21-repo-trial/reviews/01-implementation.md).
Clean delivered-SHA export: evidence8/8, runner64/64, direct100001 stderr bytes/tail,
exit3/init-only framing PASS. No full-suite claim; intermittent deadline-test cause
unverified. One worker/session, one dispatch, 15 individual permissions+trust, 13m18s
to final blocked receipt. Report shortened a required command; helper refused accepted.
Coordinator mistakenly /exit'ed before checking helper success. Owned worker stopped
normally; no replacement/relaunch or report rewrite, stable private state retained.
[Progress](features/F-W21-repo-trial/PROGRESS.md): trial partial/unaccepted, code ready
for review; protocol recovery requires explicit direction. F-W21 acceptance unchanged.
No push/merge/publication or runtime/config/lock changes.

## Hcom test branch — prepared version, no manual selection — 2026-11-10

Supersedes the standalone handoff in 930c498. F-W21 now commits the portable
Bridge pin 0.8.2-a303b643983b and removes Codex's old cwd setting. The separate
F-W21-repo-trial includes its 1.1.0 workflow lock, hcom transport, brief/design
and decision. Candidate bundle identity remains 2205a80f5109; no public release.
Start from the latest F-W21 commit and ask the coordinator to execute the
[prepared trial](tasks/hcom-repository-trial.md). `npm run hcom:prepare` verifies
and prepares the exact dependencies through existing tools, with no project
configuration/lock changes, standalone override, version questions or model launch.

Validation: isolated runtime install/build and checked updater/doctor passed;
standalone MCP probe 41 tools passed, no manager claimed. Doctor warnings:
unverified Codex0.167.0 and active client observation; live-client MCP not checked.
Four bootstrap refusal tests PASS, syntax/diff/package checks PASS. An inherited
clone with no project runtime state and an empty workflow store ran preparation
twice: correct own root, exact versions, store restored from bundled files, no
tracked changes or model. That test reused the installed immutable runtime via a
private store link; it does not claim an offline fresh-machine npm installation.
No full runtime suite rerun for this test-branch entry. Earlier macOS fixture
limits remain. Main checkout/local pin and F-W21-test remain unchanged during
preparation. Next: test agent executes W21-T01; F-W21 acceptance stays closed.

## Hcom repository trial — handoff prepared — 2026-11-10

[Procedure and coordinator prompt](tasks/hcom-repository-trial.md),
[W21-T01](../work-items/W21-T01.md): separate real-repository trial after accepted
F-W21. Fix the fake Claude CLI stderr flush on macOS through feature-execute/hcom;
one worker, at most two rounds and 20 minutes. User creates a new worktree from
the commit containing this handoff, not feature-workflow's HEAD. No trial model
launched here. Explicit standalone selection with a locally disabled inherited
pin passed verify-plugin/begin/resolve in a disposable repo, exact candidate1.1.0
identity unchanged. Main checkout pin/global plugins/runtimes untouched. Runtime
upgrade is separate from workflow selection. Execution and review remain pending;
do not reopen F-W21 acceptance. Preparation changes are documentation only.

## F-W21 — accepted and locally closed — 2026-11-10

User accepted proposal06; [decision07](features/F-W21-hcom-mvp/decisions/07.md)
records acceptance of25985bc, independent review33443e9 PASS. Tasks complete,
index accepted; no owned Bridge root, foreign MCP untouched, pilot worker stopped.
Candidate workflow1.1.0 remains local; no publish/push/merge or project activation.
Validation and three macOS fixture limits remain as recorded below. Original pilot
budget2 attempts/4 prompts used. User asks about a further real-repository trial;
prepare a small separate scope/budget, do not reopen F-W21 acceptance.

## F-W21 — skill integration delivered, Gate 2 pending — 2026-11-10

Branch F-W21; decision05 authorized hcom in feature-execute/feature-flow.
Product94074d8; immutable-version fixture fixc5a1cc6; real skill pilot0d2cffc;
validation0b02334; client metadata2656464; final independent review33443e9 PASS.
[Proposal06](features/F-W21-hcom-mvp/decisions/06.md) awaits actual acceptance.
[Skill pilot](features/F-W21-hcom-mvp/evidence/skill-pilot/summary.md): hcom0.7.31,
Claude2.1.322, two Git deliveries/ledgers, tests6→7 PASS, same native session,
intent reread after send before ack without resend.13 client approvals+trust.
Own worker stopped normally; total model budget2 attempts/4 prompts used.

Candidate workflow1.1.0 packages generated; no public release/install/push/merge.
Bridge runtime and role packages unchanged, main-checkout local pin preserved,
foreign MCP untouched. Build/helper/local-delivery/packages/skill validators PASS;
Python274 covered after one targeted fixture correction.25/27 npm failures pass
with corrected TMPDIR/Python; two unchanged macOS fixtures remain, plus /proc pilot
guard limitation. [Exact validation](features/F-W21-hcom-mvp/execution/W21-03/03.md)
does not claim a fully green suite. W21-03/04 done; feature unaccepted.
Next: answer to Gate2 proposal06, then local decision/closing commit. Earlier
pending gates below are historical; do not repeat planning or Gate1.

## F-W21 — Gate 2 pending — 2026-11-10

Branch F-W21, isolated worktree; user execution approval03 recorded in3cf2488.
Procedure c0cd9cf, staged review0ceac0d, full real pilot/evidence5ee958b;
independent final review0de8d76 PASS, AC-01–06 met, no open findings.
[Proposal04](features/F-W21-hcom-mvp/decisions/04.md) awaits actual user acceptance.
[Instructions](hcom-mvp/README.md), [pilot report](features/F-W21-hcom-mvp/evidence/pilot-summary.md).
One attempt, two prompts, same native session, tests6→7 PASS, explicit task receipt;
trust plus11 individual approvals, no transport repair or user copy/paste.
Own worker exited normally. JSON, links289 files, diffs and independent artifact
checks PASS; no runtime changes or full runtime CI. Existing main-checkout pin
and foreign MCP preserved. No push/merge/release. W21-01/02 done; feature unaccepted.
Next: actual Gate2 answer; on acceptance record decision and local closing commit.
Prior entries below are historical; do not repeat Gate1 or restart planning.

## F-W21 — Gate 1 pending — 2026-11-10

[Proposal02](features/F-W21-hcom-mvp/decisions/02.md) is proposed, not execution
approval. Brief d5447e4, plan c7268e5, review de5fadc, delegated clarification
decision bdca9ff, corrected plan 433884f; independent focused review PASS, both
R01-N01/N02 resolved. Two tasks: opt-in instructions/templates and isolated hcom
pilot; no new runtime/controller. Budget proposed: 2 attempts, 4 task prompts,
45 minutes model phase, existing accounts only. No implementation or hcom/model
pilot started. JSON/path/hash/docs/diff checks PASS. Workflow remains selected
legacy0.6.2; foreign MCP untouched. Continue feature-flow from the actual user
answer to Gate 1 in proposal02; do not reconstruct planning or infer approval.

## F-W21 — feature-flow preparation — 2026-11-10

User invoked feature-flow. [W21-P01](../work-items/W21-P01.md) covers preparatory
commits. Resolve of the existing feature returned LEGACY_PINNED_RUNTIME 0.6.2,
set 5961e6804bdde8fba699388c2206a90e7e6ecf880919650946812c2cf784bb74; its flow/phase
skills exist. This supersedes the earlier --new selection blocker below. No pin
change. Live MCP is foreign, so no writes there. Next: minimal plan, independent
native review and execution proposal; stop at Gate 1 before implementation/pilot.

## F-W21 — hcom MVP brief — 2026-11-10

[Brief](features/F-W21-hcom-mvp/brief.md), branch docs/F-W21-hcom-mvp. User asked
for a new feature with minimal process constraints and a fast evidence-led pilot.
One local pair/task, short contract/report, same-session correction and explicit
receipt; full Bridge adapter/recovery/parallelism deferred pending observed needs.
Brief only: no implementation, model run, installation, commit or publication.
Plugin resolver in this inherited worktree reports RUNTIME_WITHOUT_BINDING for
its committed 0.6.2 pin; no pin change or workflow binding was performed. The
product brief is recorded using repository feature-design; execution selection
remains unresolved and must not be represented as a verified bound workflow.
Next: feature-plan for F-W21; choose the smallest viable MVP and pilot budget.

## Bridge 0.8.2 published — 2026-11-10

[Release checkpoint](tasks/bridge-0.8.2-release.md): reusable installed-release updater
and bounded wait, updated bridge-upgrade skill, macOS shared Codex writer attribution.
Source `a303b64`, distribution/tag `531d1db`, experimental `bridge-v0.8.2` published;
feature-workflow integrated. Exact-SHA CI 42799719049 SUCCESS: JS 782 PASS/2 skipped,
Python 256 PASS/5 skipped, pilot 129 PASS/2 skipped, protected observer 21 PASS.
Local Python 261 cases covered after six sandbox-blocked retries passed; focused
62 PASS/1 skipped and installed-updater integration 3 PASS. Fresh immutable runtime
served 41 tools with exact roots in project/inherited worktree; no model pilot.
Workflow 1.0.0 unchanged; personal plugins, supervising runtime and existing local
project-pin edit preserved. Publication complete; next optional action is per-project
bridge-upgrade followed by live MCP verification after restart.

## Bridge 0.8.2 implementation and publication authorized — 2026-11-10

[Release progress](tasks/bridge-0.8.2-release.md): durable installed-release updater,
bounded waiting, updated bridge-upgrade skill and macOS writer attribution. User
confirmed the earlier hotfix applied in the affected project and live MCP points at
the correct worktree. No personal project activation or supervising runtime change
is part of this release. Workflow 1.0.0 stays unchanged.

## Shared Codex writer hotfix — 2026-11-10

[Progress and evidence](tasks/shared-writer-hotfix.md): local macOS installer correction
on `fix/shared-writer-workspaces`; live environment attribution removes unrelated
project/completed-guardian false refusals. Node build, 21 JS cases and 18 Python cases
PASS (2 explicit JS skips); independent review and real isolated Codex checks PASS.
Private stable updater prepared for the affected project; apply remains pending normal
exit of its clients. No new release, runtime replacement or unrelated project change.


## Bridge 0.8.1 published — 2026-11-09

[Release checkpoint](tasks/bridge-0.8.1-release.md): startup fixes integrated into
`feature-workflow`; source `fd473c5`, distribution `ffd7063`, immutable annotated tag
`bridge-v0.8.1` and experimental GitHub prerelease published. Exact-SHA CI 42679569016
SUCCESS: JS 762 PASS/2 skipped; Python 238 PASS/5 skipped; pilot 129 PASS/2 skipped;
build/packages/docs/protected-process checks PASS. Independent review found no blockers;
fresh pinned runtime served 41 tools in project/inherited worktree, and real Codex startup
2 cases passed without a model. Persisted resume/model pilot not certified.
Workflow 1.0.0 bytes unchanged. Active runtime 0.8.0 and the local pin edit are preserved.
Next optional action: refresh plugin, checked upgrade in the chosen project and live MCP
verification after restart. Publication itself is complete.

## Codex daemon startup fixes delivered — 2026-11-09

[Incident, implementation and complete validation record](tasks/codex-daemon-startup.md),
branch `docs/codex-daemon-startup`, code `5190766` / `5a78f4a` / `0577400`.
Managed Codex cwd is omitted for corrected runtimes; exact historical blocks migrate,
while old target runtimes keep a format they can materialize. Doctor separates
standalone/live checks and checks the workspace. Upgrade instructions address native
writers; active-use ambiguity and missing historical pins have specific diagnostics.
Independent review's medium finding was corrected. Build/packages PASS; final affected
setup/rollback/inheritance cases 37 PASS; native/process/upgrade cases 47 PASS/1 Linux
skip; Python243 PASS. Full JS found 9 corrected failures plus 2 macOS baseline failures;
pilot tooling128 PASS/1 baseline failure/2 PTY skips. All three baseline failures were
reproduced on pre-change source; see the linked record, not an all-green suite claim.
Native Codex0.167 probe passed for server cwd B and project A / inherited C (space paths),
with no model turn; persisted resume is not covered by that probe. Active runtime0.8.0
and the main checkout's separate pin edit remain unchanged. Next: integrate and release
a new immutable runtime, then activate via checked upgrade and verify live MCP again.

## Bridge0.8.0 / workflow1.0.0 published — 2026-11-09

[Release checkpoint](tasks/w19-release.md): F-W19 integrated into feature-workflow,
source5210fdb, distributione1f5fee, annotated bridge-v0.8.0 and workflow-v1.0.0.
Both experimental releases published; exact-SHA CI42624893899 SUCCESS.
Local JS752PASS/1skip, Python242PASS, pilot129PASS/2skip, workflow/operator27PASS;
CI host skips are explicit. Fresh runtime installation/MCP41-tool handshake PASS without models.
R19-P01 fixture publication issue and R19-N01 docs closed; deferred pilot T01/T02 remain open.
AC-04/model evidence remains NOT_TESTED; W19-06 partial, no full feature_accept.
Next: user upgrades a chosen project via marketplace + bridge-upgrade and evaluates a
new feature. Existing features keep their workflow. This checkout's runtime remains0.6.2;
no personal plugin or external project activation. Publication required no extra logins.


## Bridge 0.8.0 / workflow 1.0.0 publication authorized — 2026-11-09

[Release progress](tasks/w19-release.md) is the current checkpoint. F-W19 implementation
is merged in a release worktree; user approved publication without the deferred model pilot.
Keep AC-04 NOT_TESTED and W19-06 partial. No active runtime activation or model calls.


## F-W19 — kod lokalnie zweryfikowany, pilot odłożony, 2026-11-06

Branch feature/F-W19-workflow-versioning w `.worktrees/F-W19`, dostawa2298abf.
I05/I06 fixed/verified; pełne kontrole dokładnego2298abf bez modeli PASS:
JS 752 PASS/1 skipped/0 fail; Python242 PASS; pilot tooling129 PASS/2skipped (opcjonalne zależności PTY: pexpect/pyte nieobecne); workflow contract/operator27 PASS; wszystkie zestawy exit0.
[Decyzja04](features/F-W19-workflow-versioning/decisions/04.md): użytkownik rezygnuje
z dodatkowych loginów teraz, pilot odłożony. Nie prosić ponownie ani nie używać
osobistych profili. AC04 NOT_TESTED, brak odbioru całości. T01/T02 do korekty przed
późniejszym pilotem; N01 docs do najbliższej partii przed publikacją.
[Progress](features/F-W19-workflow-versioning/PROGRESS.md),
[review](features/F-W19-workflow-versioning/reviews/02-execution.md),
[integracja](features/F-W19-workflow-versioning/execution/integration/01.md).
Brak aktywnej rundy; ten sam root koordynatora zachowany jako BLOCKED dla odłożonego
zakresu. Nie zaczynać feature’a od nowa. Bez merge/push/release/zmiany runtime0.6.2.


## F-W19 W19-06 — zbiorcza walidacja i pilot, 2026-11-06

Worktree `.worktrees/F-W19`, branch `feature/F-W19-workflow-versioning`.
Etapy01…05 dostarczone, final7100fbe; niezależne full checks14e0501 PASS w izolacji
(751JS/1skip,241Python,140pilot,12contract). Zbiorcze review REWORK: I05 begin
istniejącego featura bez locka omija explicit choice; I06 doctor workflow gubi błąd
odczytu bazy. Jedna partia korekt06 i przygotowanie pilota, potem modelowy AC04.
Auth izolowanych klientów niepotwierdzone; nie kopiować sekretów/osobistego cache.
[Progress](features/F-W19-workflow-versioning/PROGRESS.md) i jeden
[rejestr](features/F-W19-workflow-versioning/reviews/02-execution.md).
Zgoda03 ważna, bez nowego Gate1; Gate2 user acceptance jeszcze nieosiągnięta.
Aktywny runtime0.6.2 nietknięty; bez merge/push/release/real-project upgrade.


## F-W19 implementation active — 2026-11-06

Isolated feature/F-W19-workflow-versioning, .worktrees/F-W19. W19-01…04 delivered in bounded stages;
latest worker3488c7b, next W19-05/06 under decision03. See
[progress](features/F-W19-workflow-versioning/PROGRESS.md) and the single
[review register](features/F-W19-workflow-versioning/reviews/02-execution.md).
Root task_vf2ajb3t4d, prior child task_10731g2yrb DONE, same Claude session.
Known baseline host-test failures remain open; model pilot/auth not completed.
No release/merge/push/project upgrade; supervising0.6.2 runtime unchanged.

## 0.7.0 published — F-W20 accepted,2026-11-05

[Release checkpoint](tasks/w20-release.md): F-W20 accepted by user, integrated with
newer F-W19 planning preserved, source6ed9a45, tagv0.7.0 atb77de56. Full exact-SHA
CI42007132875 SUCCESS (JS707pass/1skip, Python196tests/5skip, pilot131tests/2skip,
observer17pass). Pinned runtime installation and MCP36-tool handshake passed in
an isolated temporary home without models/claim/database. No real-agent multi-repo pilot.
This project's active pin remains0.6.2; publication did not activate0.7.0 in projects.
Next optional step: a small feature in a new project worktree after explicit upgrade;
see the checkpoint. F-W19 remains separately approved for implementation, not delivered.
F-W20's product is accepted; its old root preserves PARTIAL for historical host-test
failures that the runtime cannot waive. No need to restart its workers.

## Project runtime 0.6.2 active — verified 2026-11-05

This checkout selects0.6.2-771e797a73d3 (source771e797). Portable pin committed
and pushed in c2e296d; local/remote branch matched and worktree was clean.
Status ready; runtime and30 instruction files intact; profile configuration,
schema6 and MCP handshake36 tools pass. Live MCP exposes invalid-delivery recovery.
The same manager resumed normally with bridge_manager_resume_instance; current
instance active, no active feature and no recovery pending. No worker was launched.
Doctor remains incomplete only for ACTIVE_USE_UNKNOWN (restricted process inspection);
Codex0.166.0 is unverified but native identity checks remain enforced. No additional
upgrade or client restart is needed for this completed activation. F-W19 implementation
and pilot remain unstarted; its existing execution approval is unchanged.

## F-W19 — Gate 1 zatwierdzona, plan scalony, 2026-11-05

[Decyzja03](features/F-W19-workflow-versioning/decisions/03.md) zapisuje rzeczywistą
zgodę na cały W19-01…06 i pilot z propozycji02 oraz polecenie merge dokumentacji
do feature-workflow. [Review planu PASS](features/F-W19-workflow-versioning/reviews/01-plan.md).
Scalenie do feature-workflow: fast-forward2056a51, kontrole dokumentacji PASS.
Implementacja/pilot nieuruchomione; taski pending. Następne: feature-execute
F-W19 w osobnym worktree, zaczynając od W19-01, bez ponawiania Gate 1.
[Progress](features/F-W19-workflow-versioning/PROGRESS.md) zawiera checkpoint i granice.
Gate 2 przed odbiorem produktu; bez publikacji/upgrade i zmiany aktywnego runtime’u.

## 0.6.2 published — 2026-10-31

[Release/activation checkpoint](tasks/delivery-validation-recovery.md): malformed Claude
reports remain BLOCKED/PARTIAL; narrow historical report rejection can explicitly resume
same task/session. Source771e797, tag v0.6.2 at6caae18. Independent review PASS;
CI41193161217 PASS: JS697/1skip, Python113/5skips, pilot131/2skips, observer17.
Immutable0.6.2 installed; handshake36 tools/new parameter/no claim PASS. Real recovery
not executed. Affected project's readonly eligibility passes; activation is deferred:
process inspection refuses and sudo authorization needs the user's terminal. Private
stable apply/backup/exact-resume kit prepared outside Git. Own active runtime unchanged.

## F-W19 — historical design checkpoint, 2026-10-28

[Brief](features/F-W19-workflow-versioning/brief.md) and
[progress](features/F-W19-workflow-versioning/PROGRESS.md): user requested design of
independent runtime/workflow releases in one repo/marketplace, machine-level workflow
updates and stable per-feature instructions shared with the executor. AC-01…10.
Design only; no product changes or execution approval. Next: feature-plan F-W19.


## 0.6.1 published — 2026-10-28

[Release checkpoint](tasks/feature-flow-goal-acceptance.md): outcome-aware acceptance
and complete finding accounting; reviewed content unchanged. Source f98b54b, tag
v0.6.1 at6c02357. CI40702754524 PASS: JS668/1skip, Python113/5skips,
pilot131/2skips, privileged observer17. Model-free local discovery17/17 PASS;
obsolete twelve-entry expectation corrected to fourteen named skills. No model pilot.
Project pins, personal plugins and active runtimes unchanged; adoption is explicit.
Earlier implementation/preparation entries below are historical.

## Feature-flow outcome and finding accounting — 2026-10-28

[Scope and validation](tasks/feature-flow-goal-acceptance.md), branch
`fix/feature-flow-goal-acceptance`: canonical flow/review skills now verify the
agreed outcome before acceptance and account for findings independently of
severity. Generated plugin copies updated; build, validators, package check and
pilot140 PASS. Full suites reproduce base failures (JS76, Python3); no new failing
test names. No real-model pilot, release, pin switch or personal skill changes.
Review PASS; user authorized commit, push and release. Version0.6.1 is being
prepared in a separate worktree; focused distribution17/17, build/packages/docs PASS.
Publication awaits CI; project runtime activation is not part of this release.

## Feature flow 0.6.0 published — 2026-10-27

[Release and validation](tasks/feature-flow-release.md): canonical feature-flow plus both
workflow packages and executor instructions, seven public workflow skills. Preserves
execution/acceptance gates, step commits and resumption. Source d721a83, tag v0.6.0
at8b0eeb6. CI40540195793 PASS: JS668/1skip, Python113, pilot131, observer17.
Independent instruction scenarios and package discovery pass; no real-model flow pilot.
Existing runtime/project pins and personal skill remain unchanged. For adoption refresh
feature-workflow plugin, upgrade a pinned older project through checked setup, then restart
normally. Use the qualified plugin entry to distinguish it from the personal original.

## Portable upgrade entry; this checkout on 0.5.0 — 2026-10-20

[Portable upgrade](tasks/portable-upgrade.md): scripts/upgrade-local.sh delegates to
existing setup/install/doctor, selecting the full pin from release.json. No machine
paths, fixed project list, profile or native session IDs. Default is a read-only plan;
--yes applies, optional --sudo-observer authenticates the Linux read-only observer.
SQLite snapshots are private and consistent; copied/disabled state is not adopted.
New tests11PASS, build/packages/docs PASS; full tests retain baseline host failures
(JS76, Python2), pilot140PASS. No real apply or model invocation during wrapper tests.
This checkout's already-applied0.5.0 pin committed separately in b2edfe7; live MCP
and status ready were confirmed. Other projects still need their explicit activation.
The private versioned script is superseded by this committed repository entry.

## 0.5.0 published; project activation pending — 2026-10-20

[v0.5.0](https://github.com/McAvity/bidirectional-bridge-claude-codex/releases/tag/v0.5.0)
at5ce0b54, source12c4938. [CI39406678418](https://github.com/McAvity/bidirectional-bridge-claude-codex/actions/runs/39406678418)
PASS: JS657/1skip, Python113/5skips, pilot131/2skips; privileged observer17PASS.
[Release/upgrade checkpoint](tasks/w18-release.md) records the doctor capability
regression corrected before publication and the actual scope of validation.
Codex bridge/workflow and Claude user workflow plugins0.5.0 installed; immutable
runtime0.5.0-12c4938282b2 ready. No project pin applied: restricted process inspection
refuses ACTIVE_USE_UNKNOWN, and sudo observation needs terminal authorization.
Close affected clients normally, use the private checked activation script, then
verify status/doctor and resume the exact existing sessions. Preserve unrelated work.
After activation, commit this checkout's portable pin for inheritance by new branches.
No actual project feature closure performed; no historical worktree bulk upgrade.

## F-W18 feature closure — local delivery accepted, 2026-10-20

[Decision02](features/F-W18-feature-closure/decisions/02.md) records delegated
acceptance of the local delivery after [review03 PASS](features/F-W18-feature-closure/reviews/03-implementation.md).
Final product0bdf45c, delivery checkpoint5ff9db5 on design/feature-closure.
[Integration ledger](features/F-W18-feature-closure/execution/integration/01.md)
contains mapping/validation: final independent build and90 focused tests PASS;
full suites retain baseline host failures JS76/Python2, pilot140PASS.
New close/rejected/cancelled, atomic slot release, schema6 and distributed workflow.
No real-model smoke; native executor used due to unavailable MCP tools.
No implementation push/merge/release/runtime upgrade or external-project mutation.
Next: separately assign integration to feature-workflow, version bump, push/CI/release.

## Linux protected-process installer correction

Explicit read-only privileged observation for Linux procfs permission refusals;
installer remains unprivileged, native Linux and macOS defaults unchanged.
[Scope, validation and next step](tasks/linux-process-inspection.md).
No release, publication or active runtime switch.

## 0.4.3 published — 2026-09-29

[v0.4.3](https://github.com/McAvity/bidirectional-bridge-claude-codex/releases/tag/v0.4.3)
published at d356c81, runtime source a2cc942. Merged into feature-workflow.
[CI 36606993418](https://github.com/McAvity/bidirectional-bridge-claude-codex/actions/runs/36606993418)
PASS: JS 608, Python 100 (5 skips), pilot tooling 131 (2 skips).
Codex bridge plugin refreshed to 0.4.3; runtime 0.4.3-a2cc94209132 installed beside
0.4.2. Fresh synthetic setup/status and 35-tool handshake pass.
Current project upgraded to 0.4.3 through the checked script; profile-aware doctor
reports OK and live MCP answers. The same manager resumed at epoch 1/generation 3.
User authorized committing the new pin and ignoring local .worktrees/ directories.
Validation: JSON pin, ignore rule and diff checks; no new model delegation claimed.
[Details](tasks/doctor-profile-context.md).

## Doctor Codex profile context — locally delivered, 2026-09-29

Source fix on `fix/doctor-profile-context`; [scope and validation](tasks/doctor-profile-context.md).
Doctor selects `--codex-profile` > `CLAUDE_CODEX_BRIDGE_CODEX_PROFILE` > default, reports the
context and source, layers the selected profile's trust over the base and refuses empty,
invalid or unknown profiles. Manager corrected malformed-config handling and verified
34 setup/process tests, build, packages and docs; real-host env-profile doctor OK.
Claude committed 31370d3 but timed out before structured delivery; no successful full
bridge round is claimed. No version bump, release or runtime change. Next: merge/release
when requested, then propagate selected profile explicitly from the launcher.

## 0.4.2 published — 2026-09-29

Merged into default branch feature-workflow and published experimental
[v0.4.2](https://github.com/McAvity/bidirectional-bridge-claude-codex/releases/tag/v0.4.2)
at bdabd80, runtime source 26921c0.
[CI 36593971019](https://github.com/McAvity/bidirectional-bridge-claude-codex/actions/runs/36593971019)
PASS: JS 602, Python 100 (5 skips), pilot tooling 131 (2 skips).
CI uses a dedicated unprivileged UID; hosted-runner same-user EACCES remains a
production refusal, not a bypass. macOS fresh setup/handshake (35 tools) pass.
Runtime 0.4.2-26921c088934 installed. This repository's pin is deliberately still
0.4.0 while the current client is active; checked setup plan is valid, apply after
normal client exit with the prepared private stable installer. No real model smoke.
[Progress and remaining limits](tasks/macos-setup.md).

## macOS setup correction — locally delivered, 2026-09-29

Source fix on `fix/macos-setup`; [scope and validation](tasks/macos-setup.md).
macOS ps/lsof active-use detection, mount inspection and Python diagnostics delivered
through immutable runtime `0.4.1-830dff47b377`; requested target status is ready.
MCP handshake discovers 35 tools. Client trust/restart remains required. Existing
runtimes/cache and availability feature untouched; no release published.
Focused regressions and Python suite pass; two full-JS failures reproduce on the
baseline and operator pilot dry-run remains Linux-dependent. See progress for counts.
Next: trust/restart the target client; review/merge this local branch for release.

## Feature workflow user guide — 2026-09-24

Added [Polish end-to-end guide](feature-workflow-guide.md), Mermaid lifecycle diagram,
example prompts and role/acceptance boundaries. Linked from README and technical
feature workflow. Documentation only; no skill, package or runtime changes.
Validation and next step: [progress](tasks/feature-workflow-guide.md).

## 0.4.1 published — 2026-09-23

[Release v0.4.1](https://github.com/McAvity/bidirectional-bridge-claude-codex/releases/tag/v0.4.1)
at51d4cba, runtime source66f3a58.
[CI35891853363](https://github.com/McAvity/bidirectional-bridge-claude-codex/actions/runs/35891853363)
SUCCESS. Local skill/package/docs validation and14 distribution tests PASS.
Waiting/continuity instructions published; no scheduler/API change or model-behaviour claim.
Requested external-project upgrade applied to its idle feature worktree (doctor OK);
main checkout deferred due to active clients, with a private stable apply script.
Project pin changes remain uncommitted pending its own task attribution rules.
Bridge repository runtime unchanged. Earlier candidate entries are historical.

## 0.4.1 release and personal-assistant2 upgrade authorized

Instruction-only quiet-wait/continuity correction; source66f3a58. User requested
publication and upgrade of personal-assistant2. Prepare target project and active F-001
worktree separately; never switch live clients. No model smoke or /goal promised.
Skill/package/docs validation PASS; next: green release CI, publish, prepare/apply
checked project updates, or supply deferred commands for active clients.

## Quiet delegated waiting — local instruction change

[Change and validation](tasks/quiet-delegation-wait.md): removed 60–120-second polling,
default status checks at most once per 10 minutes, no review of work-in-progress files.
Continuity now keeps the assignment active through waiting, status replies and compaction;
collect delivery and continue authorized scope under agreed review gates. No automatic /goal
or guarantee of waking an ended client. Explicit user cadence and event-driven diagnosis
take precedence. Skills/packages/docs
validated; no model behaviour claim, publication or runtime switch. Next: release/upgrade
when requested; current0.4.0 pins retain their existing instructions.

## 0.4.0 published — 2026-09-23

Wave17 accepted and merged into feature-workflow. Published experimental release/tag
[v0.4.0](https://github.com/McAvity/bidirectional-bridge-claude-codex/releases/tag/v0.4.0)
at4e9e710; runtime source4ef8461.
[Release CI35822663535](https://github.com/McAvity/bidirectional-bridge-claude-codex/actions/runs/35822663535)
SUCCESS. Local build/JS590/Python100/pilot140/probes37/packages/docs PASS.
Plugin distribution includes both standalone feature-workflow packages. Project runtime
not switched; model smoke remains unverified. Next: explicit upgrade/install in the
target project and a separately scoped smoke. Prior release-preparation entries are historical.


## 0.4.0 release candidate — wave16/wave17 accepted

User accepted wave17 after coordinator review04 and authorized merge/publication.
Candidate includes standalone workflow plugins and wave16 local delivery; runtime source
`4ef8461996a2878defe1f867ab221ceccdfe23ab`. Existing project pins unchanged.
Local build, JS590, Python100, pilot140, probes37, packages and docs PASS.
Historical documentation path errors normalized without changing evidence semantics.
Next: push candidate, verify GitHub CI, publish v0.4.0 prerelease; then explicit project
upgrade and separately scoped model smoke. Original wave17 manager may close q-01 from
[decision02](features/F-W17-workflow-plugin/decisions/02.md); its database was not modified.

## Wave17 — local delivery ready, 2026-09-22

W17-01–04 implemented; independent technical review PASS on final executor deliveryfcba1e2.
Four Claude bridge rounds, Codex review; no required findings remain. Full ci/build, JS590,
Python100, pilot140, probes37/packages PASS; independent JS15/Python50/probes37 PASS.
Two historical wave16 doc-check findings unchanged; model behaviour unverified.
[Handoff](features/F-W17-workflow-plugin/handoff.md), [progress](plans/wave17-progress.md).
User acceptance pending. Local only: no push/merge/deploy/model pilots; supervisor unchanged.
Earlier execution and planning entries below are historical.

## Wave17 executing — 2026-09-22

Whole W17-01–04 authorized; plan review PASS, decision01 recorded. Claude implements
through bridge; Codex coordinates and independently reviews. Contract W17-01 is a local
gate. [Progress](plans/wave17-progress.md). Local commits only; no push/merge/deploy/model
pilots. Supervising runtime0.3.2-34ecb8d45465 unchanged; its ZIP rules still apply.

## Wave17 plan updated after wave16 integration

[Wave17](plans/wave17.md) now uses integrated wave16 (review907c59f, delivery4c8cd88,
base33d6061). Includes local-delivery resource packaging, rename-safe Git checks,
no production receipt helper, and old ZIP-runtime vs new standalone compatibility.
Wave16 integration dependency satisfied; W17-01 contract gate remains. Bridge-upgrade
stays in bridge packages. Brief criteria unchanged; plan review/decision next, no
implementation or new behavioural PASS. [Progress](plans/wave17-progress.md).

## Wave16 — local delivery accepted

W16-01–03 integrated in wave16; independent technical review PASS at907c59f.
Rename scope finding R02-01 fixed byd3b5385 and rechecked. Validation: build/JS582,
Python83, pilot140; manager Python83/targeted JS29/packages/links100 PASS.
[Delivery](features/F-W16-local-delivery/handoff.md), [progress](plans/wave16-progress.md).
User accepted delivery4c8cd88 in q-01; [decision02](features/F-W16-local-delivery/decisions/02.md).
User subsequently authorized push and fast-forward merge to feature-workflow;
see the publication checkpoint in [progress](plans/wave16-progress.md).
No active round. No deployment/additional model smoke;
new no-ZIP model behaviour unverified, pinned supervising runtime unchanged.
Earlier executing and blocked statuses below are historical.

## Wave16 executing after authorized runtime upgrade

Runtime0.3.2-34ecb8d45465 is selected; doctor handshake passed. Manager bootstrap
succeeded. Claude implements W16-01–03; Codex coordinates and independently reviews.
[Progress](plans/wave16-progress.md), [feature](features/F-W16-local-delivery/feature.json).
Local commits only; no push/merge/deploy/model smoke. Earlier bootstrap block is resolved.

## Wave16 execution authorized — blocked before delegation

The whole W16-01–03 implementation, integration and independent review are now
authorized, with Claude through bridge and local commits only. This worktree pins
`0.2.0-ff225e550966`, which rejects host Codex `0.155.1` with
`NATIVE_CONTEXT_INVALID` before creating the manager root. No database, feature or
Claude round was created; runtime unchanged. [Checkpoint](plans/wave16-progress.md)
records evidence and resumption. A compatible client/runtime is needed before
execution; runtime changes in this session, push/merge/deploy and model smoke remain
unauthorized. Earlier “awaiting execution instruction” entries are historical.

## 0.3.2 published — bridge-upgrade skill

GitHub prerelease/tag v0.3.2 on79da6b7; runtime source pin34ecb8d. Both marketplace
plugins include bridge-upgrade. CI35435206335 SUCCESS:575 JS; Python44 passed/3 skipped;
pilot129 passed/2 skipped (local Python47/pilot140 PASS). Build/packages/docs PASS.
[Full record](tasks/bridge-upgrade-skill.md). Earlier local-only checkpoints below are historical.
Project pin and running runtime remain unchanged; user plugin refresh and project
upgrade are separate from publication. No model-driven upgrade smoke was run.

## Bridge-upgrade skill — local implementation

Both generated client plugins now include bridge-upgrade; Claude carries the same
existing installer as Codex. Handles marketplace refresh, exact release runtime,
setup vs update, active-client exit/apply/resume and verification. No runtime switch,
release pin change or publication performed. [Validation and limits](tasks/bridge-upgrade-skill.md).
Code f5783c1, fixture correction e93f53e; Python47/pilot140 PASS, JS574 unchanged cases
plus corrected new regression PASS across the full and focused runs. No model smoke.
Next: publish/update plugins when authorized; wave16/17 scopes remain separate.

## Wave17 planned — standalone feature workflow distribution

[Wave17](plans/wave17.md): separate workflow plugin, two client packages from shared
sources, existing repo and marketplace. Standalone use without bridge; bridge use
follows pinned runtime instructions. Contract task covers legacy plugin coexistence
and delegated Claude. Packaging depends on integrated wave16.
Brief/design/index and W17-01–04 are ready for plan review, not implementation.
[Progress](plans/wave17-progress.md). No runtime, profile or publication changes.

## Wave15 history reconciled — 2026-09-19

All wave15 commits are integrated with the accepted0.3.1 delivery. Release pin41962cc
and wave16 documents are unchanged. Both decisions survive: release authorization02
and [technical acceptance03](features/F-W15-natural-workflow/decisions/03.md).
Original manager feature accepted/root DONE; model smoke remains separately scoped,
not a behavioural PASS. Historical pending-acceptance instructions below are superseded.

## Wave16 plan accepted — awaiting execution instruction

[Wave16](plans/wave16.md) records local task delivery through bridge and Git,
with feature-exchange optional for external transfer or explicit export requests.
Preserve provenance/scope review, existing round contracts and wave15 intent/replay.
User accepted the reviewed plan on 2026-09-19: [decision01](plans/wave16/decisions/01.md).
R16-N1/N2 are inputs to W16-01/03, not new gates. Implementation awaits a separate
instruction; this accepts no product criteria and changes no runtime or smoke scope.
[Progress](plans/wave16-progress.md). Earlier release/smoke checkpoints remain in force.

## Codex 0.155.1 fix published — 0.3.1

Prerelease/tag v0.3.1 on eef7f18; feature-workflow published, runtime pin41962cc.
CI35431614450 SUCCESS on Codex0.155.1:574 JS/46 Python; pilot130 PASS plus one
optional module skip (local140 PASS). Independent review and real-host temporary setup PASS.
Version mismatches now warn; native identity and ownership checks remain enforced.
[Progress and next setup step](plans/codex-version-warning.md). Supervising runtime unchanged.
Earlier publication checkpoints below are historical.

## Codex 0.155.1 compatibility — 0.3.1 publication checkpoint

Version-only refusals replaced with CODEX_VERSION_UNVERIFIED warnings; metadata,
subagent and ownership guards remain enforced. Code3d5891b, test correction41962cc,
release pin41962cc. Independent review PASS; actual-host temporary setup PASS.
See [progress](plans/codex-version-warning.md) for full validation and CI checkpoint.
Supervising runtime unchanged; full CI required before release tag.

## Wave15 0.3.0 published; activation then smoke

GitHub prerelease/tag v0.3.0: 0143fa4. CI35160973276 SUCCESS (565 JS/46 Python/140 pilot).
Runtime0.3.0-2611d1ecccfa installed beside ff225e5. User must close this client and
run the prepared local activation script; then resume the same session, read
entry --status and the new pinned instructions, verify doctor, and perform the
bounded smoke in a disposable project. See [release checkpoint](plans/wave15-release.md).
No feature_accept or behavioural PASS yet. The original wave15 manager stays untouched.

## Earlier authorization — retained

User authorized integration of b64b858 plus review10eb3ed, version bump, publication
and runtime activation before the bounded smoke from the plan. Behavioural acceptance
is still pending; do not feature_accept. Existing runtime ff225e5 must remain untouched
until normal client shutdown. New runtime is installed beside it. See
[decision02](features/F-W15-natural-workflow/decisions/02.md) and
[release progress](plans/wave15-progress.md). Older statuses below are historical.

## Wave15 — local delivery ready for acceptance

All authorized tasks implemented and independently reviewed: technical PASS.
Final code756ada2, executor report292cb14; JS565, Python46, pilot140 PASS.
See [delivery](features/F-W15-natural-workflow/handoff.md) and [progress](plans/wave15-progress.md)
for commits, evidence, limitations and resume point. User acceptance q-01 pending.
No model smoke, push, merge, deployment or supervising runtime change.
Earlier implementation/planning entries are historical.

## Wave15 — implementation authorized

Whole wave15 authorized in worktree wave15: Claude implementation through bridge,
Codex coordination/review. Local commits only, no push/merge/deploy or model smoke.
See [progress](plans/wave15-progress.md). Earlier planning-only entries are historical.

## Runtime activated; wave15 planning only

User completed the dispatcher update. Commit e721aa4 selects runtime ff225e5;
coordinator doctor confirms ok after resume. Migration/fix commits are published.
[Wave15](plans/wave15.md) now has a bounded plan, tasks and acceptance criteria;
implementation and model smoke are NOT authorized. CI35130755901 SUCCESS on 38367c8
validates the published migration, doctor correction and aligned configuration test. Earlier pending activation and
wave15 draft entries are historical. See [progress](plans/wave15-progress.md).

## Dispatcher migration — diagnostic correction

Runtime187fd3b activation and the project dispatcher migration succeeded.
Migration commit3c21218 preserves the inherited worktree setup in Git.
Doctor incorrectly compared the new configuration with the legacy launcher;
[correction and deployment checkpoint](tasks/dispatcher-doctor.md) records the fix.
Corrected runtime ff225e5 is installed beside the current selection. Its doctor
reports ok against this project. Selecting it waits for normal client shutdown;
no active runtime is overwritten. Earlier pending-activation notes are historical.

## Release accepted and published — wave13/wave14

The user accepted the combined wave14 delivery and authorized publication and activation
in this project. Published code/docs/CI: ca9895a. The runtime187fd3b is installed
beside wave12; the current project still selects860e2e7 because live clients
and bridge processes trigger ACTIVE_SESSION. No bypass or process termination.
After normally closing this checkout’s clients, use the supported update command
from [setup](setup.md) to select0.2.0-187fd3b29206, then doctor.
README now documents the repository marketplace and first-project/worktree steps.
CI35120711465 SUCCESS on published ca9895a. Result is recorded in the final section of [the integration report](plans/wave13-wave14-integration.md).
Wave15 remains DRAFT. Older pending-acceptance/publication entries below are historical.

## Current: wave13/wave14 integration

Wave13 e5ec270 and wave14 50458be are integrated locally for feature-workflow.
Final code afe1bd8: build,536 JS,46 Python,140 pilot-tooling, packages and docs PASS.
Independent integration review PASS after FIFO correction187fd3b; distribution pins
that corrected runtime. [Integration report](plans/wave13-wave14-integration.md) records
inputs, evidence and deployment boundaries. No push or active runtime switch.
Wave14 is ready for final user acceptance; its original bridge feature was not
accepted by a different manager. Older entries below are historical.
Active runtime selections remain unchanged; wave15 is still DRAFT.

## Wave13 and wave14 — coordinator review

Both local deliveries have been reviewed at wave13 `9cf1f43` and wave14 `e76a066`.
See [the review and integration boundary](plans/wave13-wave14-review.md).
No product merge, push or runtime switch was performed. User acceptance and the
combined integration remain next; older executing/planned-only entries below are historical.

## Wave15 draft; wave13 and wave14 executing

The user reports both wave13 and wave14 are executing separately. Their scopes stay
unchanged. [Wave15 DRAFT](plans/wave15.md) records natural feature requests and
candidate usability improvements; refine only after both waves are accepted and
integrated. No wave15 implementation is authorized. [Progress](plans/wave15-progress.md).

## Wave14 planned; wave13 executing
## Wave14 — independent local delivery accepted; final session checkpoint, 2026-09-16

The user accepted independent delivery `e76a06626046be6798ecde3bd57348605079e731`.
Coordinator review PASS is recorded in `0109643ca570acf989ec83139871a1ff5f1748be`
on `waves13-14-review` (`docs/plans/wave13-wave14-review.md`).
[Actual user decision](features/F-W14-plugin-distribution/decisions/03.md).
The whole wave14 feature remains open: integration with final wave13 and validation
of the combined result belong to the coordinator. W14-03 remains open; no
`feature_accept` is called. This session ends after the documentation-only local
commit and SHA handoff. No new review, tests, merge, push or deployment. Existing
evidence and packages are preserved unchanged; prior checkpoints below are historical.

## Wave14 — independent local delivery, review PASS, 2026-09-16

Code `1880b3914f4dd3bffe2a618e01f43b4d6281ac81`; generated distribution pins runtime
`87cceed8d08c298ce2976aa3ce9bec771dea31fe`. Claude implemented in one bridge session;
Codex independently reviewed and closed all implementation findings. Both plugins and
marketplaces remain in this repository, generated from shared sources.

Independent clean-clone validation: npm ci/build, 486 JS, 43 Python, 140 pilot-tooling tests
and packages check PASS. Actual runtime: five interruption/recovery boundaries, same-worktree
owner race, pure reads and plain Codex TUI (35 tools and plugin skill) PASS, without model inference.
[Delivery handoff](features/F-W14-plugin-distribution/handoff.md),
[progress](plans/wave14-progress.md). No active Claude round; no user acceptance inferred.

Joint diagnostics/logging validation is deliberately deferred until wave13 acceptance.
Working interface refs are cf2365c/review853302c, not accepted wave13 commits. No wave13
worktree or active runtime was changed; supervisor remains 0.2.0-860e2e77d95f.
Local commits only: no push, merge, deployment or additional model pilot. The optional
bounded smoke proposal is recorded in the handoff and requires separate authorization.
Earlier status sections below are historical.

## Wave14 execution authorized; wave13 executing

The user reports wave13 is executing in a separate worktree. Earlier planned-only
status below is historical. [Wave14](plans/wave14.md) plans plugin distribution and
automatic worktree preparation; implementation authorized; Claude through bridge, Codex coordination/review. Local commits only; no push/merge/deployment or additional model pilots.
[Wave14 progress](plans/wave14-progress.md). Do not modify wave13 or active runtimes.

## Next work — wave13 planned, 2026-09-16
## Current work — wave13 implementation, 2026-09-16

[Wave13 plan](plans/wave13.md) covers automatic logging, retention and incident export.
[Progress](plans/wave13-progress.md). The user authorized full implementation through Claude bridge rounds, local commits only (no push/merge/deploy). Logging/retention passed coordinator review after corrections at 59b3de3; ledgers through 50073f5. Incident exporter delivered at cf2365c; coordinator review02 requires privacy, scope, filesystem and evidence corrections. Next: same-session Claude correction round, then focused re-review and full validation. The supervising wave12 runtime remains unchanged.
The user reports main-checkout init complete and doctor status=ok for the pinned
wave12 runtime. Activation instructions below are historical; no need to repeat init.
The reported database was not yet bound; this is not a real-task validation.

## Current integration — wave12, 2026-09-16

Accepted wave12 delivery `860e2e7` is integrated and published on feature-workflow; CI 35053428452 passed.
A separate immutable runtime pinned to `860e2e77d95fb5e1d7c5f25ddc0909cfead13c6f`
is installed locally. No active runtime has been rebuilt or switched.
Main-checkout activation is deferred until its current Codex/bridge session exits.
Before reopening Codex in that checkout, run from a shell:

```sh
node scripts/bridge.mjs init --workspace "$PWD" --runtime 0.2.0-860e2e77d95f --yes
node scripts/bridge.mjs doctor --workspace "$PWD"
```

Run these from the worktree root after closing its clients. Do not bypass an
ACTIVE_SESSION refusal. Other worktrees require their own explicit init and retain
old selections until then. No automatic adoption or database repair is authorized.
Smoke evidence and trust entry remain preserved. Publication/validation details:
[wave12 progress](plans/wave12-progress.md). Next product scope: wave13 diagnostics.
Historical implementation/acceptance checkpoints below remain evidence, not active work.

## Wave12 — setup, updates and doctor implemented locally, 2026-09-15

`scripts/bridge.mjs` installs a read-only runtime per commit, sets up one worktree (managed Codex
MCP block, instructions, ignores, `.bridge-runtime/current`), updates or rolls back only that
worktree, and runs a model-free doctor with a real MCP handshake. Coordinator REWORK W12-R1
(init wrote through a directory symlink) is fixed in `cb6cf1a` and closed by the focused review
in `e087245`: managed paths that are symlinks are refused before any write. Validation after the
fix: build, 434 JS, 29 exchange and 140 pilot tests, documentation links.

Authorized AC-08 smoke, 2026-09-15: PASS. Runtime `e087245` was installed in a separate home and
initialized in a new disposable project. After the trust prompt, plain `codex` TUI (the user's
shell function adds only `--profile`) loaded the bridge from `.bridge-runtime/current`; `/mcp`
listed 35 tools. Astra ran one Claude round through the bridge (DONE, 88 s, 14 turns) and reviewed
the real code, tests and package (PASS). She recorded a synthetic acceptance, which is not user
acceptance. `/quit` detached the instance and doctor reported `ok` 20/20. The runtime is unchanged;
the only Codex config change is the smoke project's trust entry. Limits: one host and a trivial
feature; the operator drove the TUI through a PTY; this host blocks the Codex sandbox (AppArmor
user namespaces), so Astra's commands went through automatic escalation review. Evidence stays
local in `~/tmp/wave12-smoke-20260915/` until acceptance.

After merge the repository configs start `.bridge-runtime/current`: run
`node scripts/bridge.mjs init` in each bridge worktree before a client starts there, and do not
switch the active main-checkout session mid-work. Observed, cause unconfirmed: a launcher closed by
stdin EOF leaves its instance active and the same thread is fenced on restart, while a SIGTERM close
detaches; `detach()` exists. In the smoke, a real Codex `/quit` detached the instance normally; a
restart was not tried. No runtime change without a confirmed cause.

## Current status — wave10 and wave11 accepted, 2026-09-13

The user authorized acceptance, integration, joint validation and publication.
Wave10 delivery `6eef24a` and focused review `db41788` are combined with wave11
`ed2f356`. Namespace, native manager isolation, timeout recovery and Z1–Z5 workflow
instructions are retained. All older pending-action sections below are historical.

The authorized segmented real-agent pilot supports P1–P6 and segment P7 PASS.
Original uninterrupted v2 remains UNVERIFIED; no repeat is required for acceptance.
Wave11 instructions are adopted; behavioral improvement is not yet empirically proven.
No active/pinned runtime is rebuilt or deployed by this integration. Pilot synthetic
features are not accepted on behalf of a real product user.

Accepted wave10/wave11 are integrated and published; CI result is recorded in their
progress files. No runtime deployment is implied. Broader setup/diagnostics work,
wave6 REWORK coverage and empirical long-duration limits remain separate work.


Canonical repository: McAvity/bidirectional-bridge-claude-codex, branch feature-workflow.
The fork preserves grizzly2005 upstream history and MIT notices. This repository contains
all development inputs; the historical experiments workspace is an optional private archive.

## Wave10 — authorized main-first scenarios completed; review ready

Preparation d7cdbb0, original bridge9e8f060 unchanged. Both retained R2 completed,
A restarted in the exact native session while B remained active;77.708s real R2
overlap. Both genuine Astra reviews PASS, verify4 PASS, final A6/B3 tests PASS.
140 operator tests, pinned build,2 handshakes and preflight PASS. Separate foreign
probe used the exact validated arguments: MANAGER_FOREIGN_THREAD on first attempt,
full before/after state unchanged. All clients normally closed; no live MCP/workers.

Segment868.526s: A3/B2 turns, Claude2/2, foreign1/2. R1 never repeated; histories and
sessions preserved. Final features awaiting_review, unaccepted, A generation10/B8,
epoch1 detached. No retry of an executed worker, replacement pair, recovery, push/merge.
P1–P6 PASS; P7 four packages/tests/new budget PASS, original uninterrupted v2 still
UNVERIFIED due preserved earlier gaps. This does not close all wave10.

Next: review final report and decide acceptance; do not restart the completed relay
or repeat R2. Latest evidence/checkpoint is the final section of wave10-report.md.
Historical blockers and budgets below remain historical, superseded by this result.

## Wave10 — relay fixed; continuation stopped at foreign input schema

Current fix4f32170 separates paste, explicit one-shot Enter and native rollout
confirmation.30 focused/140 total pilot tests PASS; fresh pinned build,2 handshakes
and preflight PASS. Real BOOT A/B and short FOREIGN all confirmed without resend.
Production bridge9e8f060 unchanged. Foreign selected empty scope.paths, causing
MCP-32602 before identity guard. One authorized probe consumed; no retry or R2.
No-mutation snapshot comparison passed, but P6 remains UNVERIFIED. Segment255.103s:
A1/B1/foreign1/Claude0, separate from previous segments. All clients normally closed;
original databases intact, waiting_user/q1, detached epoch1/generation6, R1 unchanged.
W10-09 closed; W10-11 open. Next probe needs schema-valid prepared arguments and
explicit authorization for an additional foreign attempt; do not silently reuse the
consumed allowance. Two Claude rounds remain unexecuted. See final report/checkpoint.

## Wave10 — approved continuation stopped at TUI input blocker

Tooling commits34bd367/79f75e0 aligned approved limits: Claude2x45min/max32,
MCP55min, operator20min, gate25min, Bash30min, segment90min. Astra turns are
planning only. Billing confirmed. Build, handshake2/2, preflight,26 tests PASS.
Production bridge stays9e8f060. Two real BOOT turns proved exact native resume
and waiting_user/q1. No R2 or foreign model turn: short multiline foreign paste
rendered literally, but relay waited for `[Pasted Content]`. W10-09 reopened.
A/B closed normally; databases intact, detached epoch1/generation4, R1 unchanged.
No owned MCP processes. P4–P7 remain UNVERIFIED; see final report section.

Next: repair paste/submit without models; prefer explicit operator submit after
screen inspection over another display-label assumption. Fresh pinned tooling and
baseline required before further execution. Do not restart stopped relay or repeat
R1. Historical pending-approval sections below are superseded by this checkpoint.

## Wave10 — retained-session continuation prepared, approval pending

Current preparation commits `c136c7d` and final pin `51c358a` adds a separately budgeted operator segment;
no models ran in this follow-up. Read-only audit confirms both original databases,
waiting_user/q1, exact native TUI rollouts and Claude handles; resume itself remains
UNVERIFIED until an authorized real turn. The old bridge stays pinned at `9e8f060`.
A fresh auxiliary tooling build passed two MCP handshakes; 24 operator tests and
5 focused runner regressions passed. No full integration review repeated.

The num_turns discrepancy is resolved from the exact 2.1.269 binary and retained
transcripts: success counts user-role messages (1+17=18), while the executor limits
loop iterations separately. There are 12 distinct assistant responses, 11 using tools.
The max-turns error branch can report its own loop counter. Raw telemetry is unchanged;
operator comparisons against max_turns are withdrawn, executor enforcement remains.

Proposed continuation: resume both existing Astras, foreign probe, B/r2, close and
resume A during active B, A/r2 and final verification. Budget: two Claude rounds with
max_turns=12 (A 8min/B 20min), 3 new A turns, 2 B turns, 1 foreign turn, 45min segment,
no retries or additional task recovery. This is not uninterrupted v2: P1–P6 can be
assessed using the required combined/new evidence, but original P7's continuous
60min condition cannot be retroactively proved. See [continuation protocol](../tools/pilot/wave10/CONTINUATION.md)
and the latest [report/checkpoint](plans/wave10-report.md). Approval applies to this
new segment; the existing subscription confirmation remains valid.

## Wave10 — partial real pilot; stopped after R1

The accepted integration remains unchanged; no full implementation review was repeated.
The user authorized autonomous native TUI operation, the v2 model budget and existing
subscription billing. Operator commits: `19ad974` and `9e8f060`; real-run runtime is
pinned to `9e8f060`, in a separate local pilot directory. Build, two real MCP handshakes,
preflight and 14 operator tests passed. No active runtime or other wave worktree changed.

Two actual Codex TUI Astras and two actual bridge Claude workers completed R1 with
74.394 seconds of worker overlap. Both managers independently reviewed delivery and
reached waiting_user/q1. Both R1 archives verify; A tests 5/5 and B tests 3/3 pass.
The operator prematurely stopped and closed both clients on reported num_turns=18 versus
max_turns=12. Subsequent evidence establishes different counters: 12 distinct assistant
responses, 11 tool-use round trips and 17 tool results in each worker. This does not show
an integration defect or a turn-budget overrun. The premature operator STOP is the cause
of the incomplete scenario; no retry, recovery or replacement session followed.

P1/P2 PASS; P3–P7 UNVERIFIED (R1 isolation is evidenced, R2 is absent). Foreign probe,
A restart during B/r2 and both R2 deliveries were not performed. All owned pilot processes
are stopped; raw evidence and native identifiers remain outside Git. Next: resolve the
pilot continuation boundary after the unplanned close of B; do not automatically replay
or add a B restart under the original scenario. See [progress](plans/wave10-progress.md),
[final report](plans/wave10-report.md) and [operator protocol](../tools/pilot/wave10/OPERATOR.md).
No push, merge or whole-wave completion.

## Implemented and reviewed

Persistent feature sessions, explicit manager-driven rounds, BLOCKED recovery, waiting_user,
idempotent retries and separate worker completion/review/user acceptance. Skills drive the
manager loop through explicit MCP calls. User-channel text is not automatically appended
to worker prompts. See feature-workflow.md and the feature-execute bridge-loop reference.

Portable pilot tooling is in tools/pilot/. Import: d850a02, 7ae7f15; review fixes:
ceaf7f5, 5b86f8e, 4469246; collector version 4: 66b6f99.
Independent targeted review passed 110/110 tooling tests including a scripted dry run.
The injector is for a quiescent test repository, not arbitrary concurrent product work.

## Evidence limits

Historical human-operated pilot: 13 mechanical PASS, two NOT_TESTED (seeded defect and
REWORK correction path). The worker fixed the defect in its first round. Three rounds used
one native worker session; waiting/restart and final acceptance were observed. One mistaken
resume selected an auxiliary guardian; launcher selection and evidence collection were fixed.
Real review quality criteria remain unassessed. A prepared correction pilot has NOT been
run with real models. Follow tools/pilot/rework/OPERATOR.md for that separate activity.
Upstream certification manifests do not certify fork changes. CI uses no model credentials.

## Next work

Current stages: [wave10](plans/wave10.md) has a local integration and partial real pilot
stopped after R1; the full scenario remains unverified; [wave11](plans/wave11.md)
examines excessive review loops in wave7/wave9 and proposes evidence-based workflow simplification.
The accepted wave7 delivery is reported at 66e524f; this does not complete the wider wave7 roadmap.
Wave11 can run independently; its findings are not a prerequisite for preparing wave10.

Parallel integration task: [wave9](plans/wave9.md), with its own
[progress](plans/wave9-progress.md). It integrates timeout/recovery and reconciles
status without touching the runtime or worktree used by active wave7.

Wave8 directory cutover and resumed-session checks are complete (see plans/wave8.md). Continue
plans/wave7.md: manager/workspace identity and two-worktree isolation, diagnostic export,
versioned setup for normal codex startup, dependency maintenance and acceptance tests.
The role owner `codex` alone is not a unique manager session identity. The local wave10
integration adds native thread/epoch and instance binding; the published baseline does not
yet include that delivery. Continue using one active manager/feature per worktree. No closed-manager wake-up, orphan supervisor or /goal support
is claimed. docs/tasks/review-integration-drift.md is a proposal, not active workflow policy.

## Timeout recovery — integrated and published

Wave9 imports explicit deadline recovery, per-attempt budgets, bounded termination evidence,
and the finite 256-turn ceiling; defaults remain 12 turns. Configuration allows a 75-minute
round and 5400-second client wait. Other FAILED tasks remain terminal; no fresh-session fallback.
See [wave9 progress](plans/wave9-progress.md) and [source report](tasks/timeout-recovery/REPORT.md).

The source implementation was independently reviewed according to the coordinator's input.
The coordinator reports a separately pinned runtime at `956b171` was deployed for wave7:
initial timeout recovery preserved the task/session and returned BLOCKED/PARTIAL after about
6.5 minutes with a contract and an export blocker. A subsequent correction reached DONE;
contract review still required changes. Pinned wave7 document snapshot `88d1707`
(`docs/features/F-W7-manager-isolation/PROGRESS.md`, `reviews/03-corrections.md`) confirms
that reported DONE/REWORK distinction. Wave9 inspected those documents, not private runtime
evidence. This is neither feature acceptance nor empirical validation of 75/90 minutes or
200 turns. Wave6 remains 13/15, controlled REWORK and M-01…M-07 remain open.

Local validation passed: build, 379 JS tests, 19 exchange tests, 110 pilot-tooling tests,
documentation and whitespace checks. Coordinator review accepted the integration; merge fb9c843 is published on feature-workflow.
GitHub CI run 34676235601 passed build and 379 JS / 19 exchange / 110 pilot tests.
Wave9 does not change any active runtime or deploy a replacement. Original source commits
remain on timeout-recovery; sanitized import mapping is in wave9 progress.

## Source migration map

| Historical source | Canonical source / disposition |
|---|---|
| vendor/bidirectional-bridge patches | shared/, scripts/, tests/ and Git history |
| wave5 workflow ZIP and patches | .agents/skills/, role-specific using-bridge skills, docs/features/ |
| wave6 operator helpers | tools/pilot/common/ |
| wave6 correction fixture/operator tools | tools/pilot/rework/ and tools/pilot/tests/ |
| wave7/wave8 active plans | docs/plans/ and this handoff |
| real pilot results, DBs, transcripts | private archive only; not build/test inputs |
| other vendor comparison experiments | historical archive; not active development sources |

No personal session IDs or machine configuration should be added here. Keep local cutover
commands outside the directories being moved. After resume, old experiments paths refer
to the archive and must not be reused as runtime paths.

## Publication provenance

Local review IDs above map to public commits below. Only private session-link trailers
were removed; source trees are unchanged. Original reviewed history remains in the local archive.

| Local review commit | Public commit |
|---|---|
| d850a02 | 306d3f2 |
| 7ae7f15 | a7a6182 |
| ceaf7f5 | 7403418 |
| 5b86f8e | 258370b |
| 4469246 | dfeed9c |
| 66b6f99 | 66c7347 |
| 70d8dd4 | e26b321 |


## Wave13 local correction checkpoint (2026-09-16)

Wave13 branch: round3 `6c4059a` delivered through Claude bridge, package verified.
Coordinator review02 closes R2-01/03/04; R2-02/05/06 remain in progress (namespace
root symlink and direct rotation/ENOSPC evidence). Independent focused tests30 PASS;
worker reports477 JS,32 Python,140 pilot/build/docs PASS. Next: round4 in the same
bridge feature/session. See `docs/plans/wave13-progress.md` and review02. Local only;
no push, merge, deployment or supervising runtime changes.


## Wave13 local delivery ready (2026-09-16)

Supersedes the correction checkpoint above: code `79b104d`, round4 task DONE,
independent review02 PASS, all R1/R2 findings resolved, W13-01–03 locally done.
Claude final checks:481 JS/34 files,32 Python,140 pilot-tooling,build/docs PASS.
Codex:24 export tests plus four namespace/source symlink reproductions PASS;
package provenance and docs116 PASS. Model-free only; ENOSPC injected at write/fsync.
Final full-range packet: F-W13-final-implementation.zip, worktree exchange namespace.
Progress and complete limitations: `docs/plans/wave13-progress.md`; recommendation:
local acceptance. User acceptance remains pending. No integration merge, CI, push,
deployment or changes to the pinned supervising runtime.


## Wave13 accepted — awaiting coordinator integration (2026-09-16)

Supersedes the pending-acceptance checkpoint: the user accepted local wave13 delivery
`9cf1f4321f3686fcdf6f42a7e9a3265798385440`. Coordinator review PASS is recorded at
`0109643ca570acf989ec83139871a1ff5f1748be` on `waves13-14-review`, as supplied by the user.
The actual user decision is `docs/features/F-W13-diagnostics/decisions/02.md`.
Bridge question q-01 answered; `bridge_feature_accept` returned accepted.

Wave13 is received locally and awaits integration by the coordinator. All original
ledgers, evidence and round/final packages are preserved. The final package still covers
67957034..9cf1f432, SHA-256
`69ebd0e2fc122f6a62df6f93c922108e6b1eca4cf0944234ba9ed3ea0951eb9a`.
This closeout adds no review or tests and performs no merge, push, deployment or integration.
No pending worker round remains. End this session after committing the documentation;
the integration coordinator owns the next step. See `docs/plans/wave13-progress.md`.

## Archived wave15 manager handoff entries

The following entries are retained from1a2866d; they describe their historical state.

## Distribution publication reconciled — 2026-09-17

Remote feature-workflow already contains accepted b64b858 and published v0.3.0
(prerelease), runtime pin2611d1e, CI35160973276 SUCCESS. Local e56c04e is superseded;
do not merge it over the newer release. No redundant push or runtime activation.
Next: marketplace from feature-workflow and real-project setup.
See [progress](plans/wave15-progress.md) for evidence and parallel decision histories.

## Wave15 — accepted 2026-09-17

User accepted local delivery b64b858 via q-01; see
[decision02](features/F-W15-natural-workflow/decisions/02.md).
Next: real-project setup procedure using an explicit wave15 runtime.
No installation, model smoke, push, merge or deployment performed.
Earlier pending acceptance entries are historical.
