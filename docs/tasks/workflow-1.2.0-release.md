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
