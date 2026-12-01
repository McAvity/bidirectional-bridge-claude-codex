# Hcom rounds across repositories

One parent workspace anchors the feature/state and Claude session. Child repositories do
not get separate hcom namespaces, features or worker sessions. State location does not
confine writes or prove receipt. Read [multi-repo.md](multi-repo.md) §§1–5 for isolation,
permissions, actual bindings and reuse, then §§6–8 for evidence and integration. The F-W20
map and sidecar formats are reused; the transport below replaces Bridge-specific calls.

## Freeze and dispatch

Prepare isolated write checkouts with ordinary Git under the authorized parent worktree;
use the recorded bases/targets and preserve other checkouts. Default child worktrees are
physical paths within the parent. Use an inside-parent clone if common-gitdir permission
is unavailable. Existing external aliases require verified access for both roles; a symlink
or the map's assertion alone cannot grant access. Check build/test/package bindings too.

Freeze the F-W20 `multi-repo-contract-v1` map in an ignored private file, and put in the
hcom round contract:

```json
"repo_map": {"path": "/absolute/private/map-r1.json", "sha256": "<64 hex>"}
```

This path names data, never code. Use a new immutable map for each round. The map binds
feature/task, canonical parent root, parent base, ledger directory and every repo's
alias/realpath/gitdir, branch, base, scope, target and read-only digests.
Write entries require `git_dir` (not optional here); read entries require `digest`. Round `write_scope`
is exactly the union of parent and child write scopes, optionally plus its exact report
path. No extra globs; parent scope must not grant writes into a child or unlisted escape.
The contract, report and ledger stay in parent; child changes use alias-prefixed paths.

`prepare` validates the map hash, correlation and live Git preflight. At dispatch all
write HEADs equal their frozen bases and dirt equals the recorded baseline. Before the
worker's first write run the selected helper:

```text
python3 <worker_root>/skills/feature-execute/scripts/hcom_state.py preflight   --workspace <parent> --feature <id> --contract <contract> --contract-sha256 <digest>
```

Do not repeat this initial-base check after making commits. After interruption within a
round inspect existing commits/dirt against the frozen map and previous evidence; preserve
work, verify ownership and resume the same task. Never change its map to fit unexpected
state. A later round uses newly frozen current bases after review/reconciliation, with the
same verified checkout identities. Read-only dependencies and bindings remain checked.

## Delivery and receipt

Commit code in each repo; run checks against the delivered revision set. Follow F-W20 §6
for the parent ledger and portable committed `multi-repo-v1` sidecar, in a separate evidence
commit. In report.summary line 1 remains local-v1 (parent BASE/HEAD/ledger); line 2 is:

```text
REPOS=<parent-relative-sidecar> SHA256=<hash-of-committed-sidecar-bytes>
```

The sidecar has the exact map entry set and per-repo heads/scopes/dirt, read-only digests
and `integration.tested_set` plus nonempty `integration.checks`. Keep absolute host paths in private maps/state, not committed sidecars.
The parent HEAD includes the evidence commit; its sidecar deliberately has no self hash or
parent HEAD. Record parent product revision/test target in the ledger. A clean parent is
not evidence of clean children. `changed_scope` uses aliases, not absolute child paths.

COMPLETE and an accepted receipt require the existing `multi_repo.py` Git receipt, including
all repo ranges and per-commit scope, earlier-ledger protection, sidecar hash and child dirt.
The coordinator reviews actual delivered revisions and independently checks integration;
helper success is neither product acceptance nor proof of passing tests. Later HEAD drift
is separate integration evidence, not automatically attributed to the worker.

PARTIAL with an actual blocker can be received even if a full sidecar cannot yet be produced.
Preserve available commits, parent ledger and honest checks/risks; state which repo/evidence
is missing. Never fabricate a complete sidecar or promote PARTIAL to accepted. Use blocked
receipt and existing hcom recovery after resolving the blocker; do not overwrite the old
report or reset checkout/session. A malformed COMPLETE with available evidence is a report
correction in the same round, not automatic reimplementation.

After receipt, continue authorized tasks/corrections in the same session; at integration
apply F-W20 §8 with per-repo records and dependency-first authorized merges. No push, merge
or final feature acceptance follows merely from receipt or task completion.
