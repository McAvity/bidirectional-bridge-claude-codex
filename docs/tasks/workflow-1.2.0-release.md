# Workflow 1.2.0 — default hcom and multi-repository execution

User accepted F-W23 and authorized integration/publication on 2026-12-20.
Source: `215e8b4f70ac9efc50b770d1f6c8eb481536e285`.
Identity: `sha256:3011c94bf53c6d481651a50d243d9567b71bbfb8a1e815e774a3d2b8d2442022`.
Bridge runtime remains 0.8.4. F-W22 installation/migration work is deferred.

New delegated features default to hcom; explicit preferences and existing transport
bindings remain. One executor session can deliver changes across mapped isolated
repositories, with per-repository preflight, Git receipts and integrated verification.
Existing feature locks do not change automatically. Do not edit them manually.

[Accepted report](../features/F-W23-hcom-default-multi-repo/REPORT.md) records independent
review, three real Claude rounds and final 34 parent/child tests. Full local installer
regression hit ACTIVE_USE_UNKNOWN, also reproduced on baseline. Exact-distribution CI
is required before publishing the tag/release; this checkpoint is not a CI PASS.

## Existing feature adoption

Refresh the feature-workflow marketplace entry when desired. For a reproducible direct
path, clone the immutable `workflow-v1.2.0` tag after publication and use its
`plugins/feature-workflow-codex/scripts/workflow.mjs` and bundled migration tools.
Verify the bundle first. Follow [hcom recovery](../../.agents/skills/feature-execute/references/hcom-recovery.md):
existing hcom state requires hcom_upgrade.py plan then --yes, using the observed lock
generation and a recorded upgrade decision. Preserve session, receipts and pending work.
If execution has no private state yet, use the workflow helper's explicit switch with
its normal project/Bridge checks. Never create state merely to bypass migration checks.
Resolve again before any new round. No Bridge upgrade is needed for this workflow.

Publication and affected F-004 adoption results will be appended after verification.

## Adoption finding — R23-U01

The affected F-004 is planned, has a generation-1 workflow 1.1.6 lock and explicit
hcom transport, but no private hcom state and no matching Bridge feature record.
The project has a serving Bridge 0.8.4 pin. Both supported migration paths refuse
without writing: workflow switch returns SWITCH_REQUIRES_BRIDGE; hcom_upgrade
returns UPGRADE_SOURCE_MISSING. No project lock/config/database was modified.

This pre-execution adoption case needs a bounded follow-up in the workflow migration
helper. Do not initialize a fake execution, remove the project pin, hand-edit the lock
or claim the upgrade succeeded. New features and upgrades of existing hcom state are
the delivered paths. The original feature's execution gate and CPU-only requirements
remain with its coordinator; publishing this workflow does not approve product work.

## Publication complete — 2026-12-20

Distribution/tag: `4c22a800fe7fbdbf3bb6f7d6ed8581b788b0b865`.
[Exact-SHA CI](https://github.com/McAvity/bidirectional-bridge-claude-codex/actions/runs/50619102169): SUCCESS. JS 808 PASS / 2 skipped; Python 396 cases OK / 6 skipped; pilot tooling 131 cases OK / 2 skipped; protected Linux observer 21 PASS; build/packages/docs PASS.

[Experimental release](https://github.com/McAvity/bidirectional-bridge-claude-codex/releases/tag/workflow-v1.2.0) published, immutable annotated tag pushed. Source/bundle identity unchanged. Integration branch advanced without force. Local host limitations remain historical evidence, superseded for distribution regression by CI above.

F-004 adoption did not apply: R23-U01 remains open. Project changes that existed before this work were preserved. No worker/model launched, no project pin/lock or user plugin cache changed. Bridge runtime remains 0.8.4.
