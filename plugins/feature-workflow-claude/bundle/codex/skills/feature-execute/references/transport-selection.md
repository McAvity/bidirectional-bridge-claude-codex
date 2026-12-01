# Select execution transport once

Apply only after resolving the feature's selected workflow. This policy does not bypass
an absent runtime, an old workflow lock or the source resolver. Installing a new plugin
never changes the instructions or transport of an existing execution.

1. Classify the actual request. Planning/review alone does not launch a worker. Explicit
   local work or a no-delegation instruction stays local; if a worker is already running,
   settle that work through its existing procedure before competing writes. A feature
   brief, installed MCP or available hcom binary is not execution authority.
2. Reconcile existing execution before choosing. Read `feature.json.execution.transport`,
   any `bridge` workstream reference, execution ledgers and recorded private hcom state.
   Use read-only status/history of the indicated transport. Preserve recorded choices and
   native bindings. A failed/interrupted call, completed task, compaction or upgrade is not
   a fresh execution. An existing Bridge reference prevents automatic hcom launch even
   when a later explicit request says hcom: settle it and obtain the migration scope.
   If historical execution lacks a transport field, establish it from those records;
   ambiguity blocks dispatch, never defaults to a new session. Do not copy state or guess
   the latest session. A workflow switch alone is not a transport migration.
3. For an execution that has not started: an explicit user transport choice wins over
   the project's explicit transport preference; otherwise default to `hcom` for delegated
   work. A runtime pin or generic "use bridge" integration boilerplate is not a transport
   selection when it only describes availability. An actual project instruction requiring
   MCP rounds is explicit Bridge preference. Resolve genuine conflicts in instructions,
   do not reinterpret a prohibition to get the default. Supported choices are hcom, the
   existing Bridge route, and explicitly local execution.
4. Before launching persist the selected `execution.transport` in the feature index while
   preserving its other fields. For hcom follow hcom-loop; for explicit Bridge follow
   bridge-loop. Missing hcom/client/login/readiness reports the concrete prerequisite.
   It never grants silent fallback, replacement workers or changed client permissions.

If another feature has unsettled execution in this workspace, reconcile it before a new
worker. Query the known state; do not infer "idle" from lack of visible processes.
Single-repo and multi-repo use the same selection; repo count never selects MCP.
