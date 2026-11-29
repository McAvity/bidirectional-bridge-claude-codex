import { spawn, spawnSync, type ChildProcessWithoutNullStreams } from "node:child_process";
import { createHash } from "node:crypto";
import {
  existsSync,
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { afterAll, describe, expect, it } from "vitest";

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, "..", "..", "..");
const launcher = join(repoRoot, "scripts", "native-bridge-mcp.mjs");
const runningVersion = JSON.parse(readFileSync(join(repoRoot, "package.json"), "utf8")).version;
const sourceInfo = { version: runningVersion, runtime_id: null, source_commit: null };

interface JsonRpcMessage {
  readonly jsonrpc?: string;
  readonly id?: number;
  readonly result?: unknown;
  readonly error?: unknown;
}

class NativeHarness {
  private readonly child: ChildProcessWithoutNullStreams;
  private readonly pending = new Map<
    number,
    { readonly resolve: (message: JsonRpcMessage) => void; readonly reject: (error: Error) => void }
  >();
  private nextId = 1;
  private buffer = "";
  readonly stdoutLines: string[] = [];
  readonly stderr: string[] = [];
  initializedVersion?: string;
  readonly exited: Promise<number | null>;

  constructor(
    caller: "codex" | "claude",
    policy: "allow" | "deny",
    workspace?: string,
    db?: string,
    cwd = repoRoot,
    env: NodeJS.ProcessEnv = process.env,
    launcherOverride = launcher,
  ) {
    const args = [launcherOverride, "--caller", caller, "--delegation", policy];
    if (workspace !== undefined) args.push("--workspace", workspace);
    if (db !== undefined) args.push("--db", db);
    this.child = spawn(
      process.execPath,
      args,
      { cwd, env, stdio: ["pipe", "pipe", "pipe"], windowsHide: true },
    ) as ChildProcessWithoutNullStreams;
    this.exited = new Promise((done) => this.child.once("exit", done));
    this.child.stdout.setEncoding("utf8");
    this.child.stdout.on("data", (chunk: string) => this.onStdout(chunk));
    this.child.stderr.setEncoding("utf8");
    this.child.stderr.on("data", (chunk: string) => this.stderr.push(chunk));
    this.child.once("exit", (code) => {
      const error = new Error(`native launcher exited with ${code ?? "null"}`);
      for (const waiter of this.pending.values()) waiter.reject(error);
      this.pending.clear();
    });
  }

  private onStdout(chunk: string): void {
    this.buffer += chunk;
    for (;;) {
      const newline = this.buffer.indexOf("\n");
      if (newline < 0) return;
      const line = this.buffer.slice(0, newline).trim();
      this.buffer = this.buffer.slice(newline + 1);
      if (!line) continue;
      this.stdoutLines.push(line);
      let message: JsonRpcMessage;
      try {
        message = JSON.parse(line) as JsonRpcMessage;
      } catch {
        continue;
      }
      if (message.id === undefined) continue;
      const waiter = this.pending.get(message.id);
      if (waiter) {
        this.pending.delete(message.id);
        waiter.resolve(message);
      }
    }
  }

  request(method: string, params: unknown = {}): Promise<JsonRpcMessage> {
    const id = this.nextId++;
    return new Promise((resolveRequest, rejectRequest) => {
      const timer = setTimeout(() => {
        this.pending.delete(id);
        rejectRequest(new Error(`timeout waiting for ${method}: ${this.stderr.join("").slice(-1000)}`));
      }, 15_000);
      this.pending.set(id, {
        resolve: (message) => {
          clearTimeout(timer);
          resolveRequest(message);
        },
        reject: (error) => {
          clearTimeout(timer);
          rejectRequest(error);
        },
      });
      this.child.stdin.write(`${JSON.stringify({ jsonrpc: "2.0", id, method, params })}\n`);
    });
  }

  notify(method: string, params: unknown = {}): void {
    this.child.stdin.write(`${JSON.stringify({ jsonrpc: "2.0", method, params })}\n`);
  }

  async initialize(): Promise<void> {
    const response = await this.request("initialize", {
      protocolVersion: "2024-11-05",
      capabilities: {},
      clientInfo: { name: "native-launcher-test", version: "1.0.0" },
    });
    expect(response.error).toBeUndefined();
    this.initializedVersion = (response.result as {serverInfo: {version: string}}).serverInfo.version;
    this.notify("notifications/initialized");
  }

  async callTool(name: string, args: Record<string, unknown> = {}, meta?: unknown) {
    const response = await this.request("tools/call", {
      name,
      arguments: args,
      ...(meta !== undefined ? { _meta: meta } : {}),
    });
    const result = response.result as {
      readonly isError?: boolean;
      readonly content: ReadonlyArray<{ readonly text: string }>;
    };
    return {
      isError: result.isError ?? false,
      data: JSON.parse(result.content[0]!.text) as Record<string, any>,
    };
  }

  /** Close the way a client that ends its session does: SIGTERM, the path that detaches. */
  async terminate(): Promise<number | null> {
    this.child.kill("SIGTERM");
    const timeout = Symbol("timeout");
    const result = await Promise.race([
      this.exited,
      new Promise<typeof timeout>((resolveTimeout) => setTimeout(() => resolveTimeout(timeout), 5_000)),
    ]);
    if (result !== timeout) return result;
    this.child.kill("SIGKILL");
    return this.exited;
  }

  async shutdown(): Promise<number | null> {
    if (!this.child.stdin.destroyed) this.child.stdin.end();
    const timeout = Symbol("timeout");
    const result = await Promise.race([
      this.exited,
      new Promise<typeof timeout>((resolveTimeout) => setTimeout(() => resolveTimeout(timeout), 5_000)),
    ]);
    if (result !== timeout) return result;
    this.child.kill("SIGTERM");
    const terminated = await Promise.race([
      this.exited,
      new Promise<typeof timeout>((resolveTimeout) => setTimeout(() => resolveTimeout(timeout), 5_000)),
    ]);
    if (terminated !== timeout) return terminated;
    this.child.kill("SIGKILL");
    return this.exited;
  }
}

function recursiveFileHashes(root: string): Array<{ readonly path: string; readonly sha256: string }> {
  const files: string[] = [];
  const visit = (directory: string, prefix = "") => {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      const relative = prefix ? `${prefix}/${entry.name}` : entry.name;
      const absolute = join(directory, entry.name);
      if (entry.isDirectory()) visit(absolute, relative);
      else if (entry.isFile()) files.push(relative);
      else throw new Error(`unexpected non-file skill entry: ${relative}`);
    }
  };
  visit(root);
  return files.sort().map((path) => ({
    path,
    sha256: createHash("sha256").update(readFileSync(join(root, ...path.split("/")))).digest("hex"),
  }));
}

/** Every diagnostics record of a worktree, in file and line order. */
function logRecords(workspace: string): Array<Record<string, any>> {
  const directory = join(workspace, ".bridge", "logs");
  if (!existsSync(directory)) return [];
  return readdirSync(directory)
    .filter((name) => name.endsWith(".jsonl"))
    .sort()
    .flatMap((name) =>
      readFileSync(join(directory, name), "utf8")
        .split("\n")
        .filter((line) => line.length > 0)
        .map((line) => JSON.parse(line) as Record<string, any>),
    );
}

/**
 * Content hash of the worktree state directory.
 *
 * SQLite's own `-wal`/`-shm` sidecars are excluded: a read-only open of a WAL database creates
 * them and the isolation protocol already classifies them as technical files, not state
 * (docs/manager-identity.md). Everything else — the database, the marker, the owner record,
 * evidence and every log file — must be byte-identical after a refused foreign call.
 */
function stateFingerprint(workspace: string): Record<string, string> {
  const root = join(workspace, ".bridge");
  const out: Record<string, string> = {};
  const visit = (directory: string, prefix: string): void => {
    for (const entry of readdirSync(directory, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const relative = prefix ? `${prefix}/${entry.name}` : entry.name;
      if (entry.isDirectory()) {
        visit(join(directory, entry.name), relative);
        continue;
      }
      if (/-(wal|shm|journal)$/u.test(entry.name)) continue;
      out[relative] = createHash("sha256").update(readFileSync(join(directory, entry.name))).digest("hex");
    }
  };
  if (existsSync(root)) visit(root, "");
  return out;
}

/** Poll a synchronous probe until it returns something, or fail after `timeoutMs`. */
async function waitFor<T>(probe: () => T | undefined, timeoutMs = 10_000): Promise<T> {
  const deadline = Date.now() + timeoutMs;
  for (;;) {
    const value = probe();
    if (value !== undefined) return value;
    if (Date.now() > deadline) throw new Error("condition was not reached in time");
    await new Promise((resolve) => setTimeout(resolve, 25));
  }
}

/** The entries of a fingerprint under one prefix. */
function pick(fingerprint: Record<string, string>, prefix: string): Record<string, string> {
  return Object.fromEntries(Object.entries(fingerprint).filter(([path]) => path.startsWith(prefix)));
}

function taskSpec() {
  return {
    objective: "prove shared native MCP state",
    scope: { paths: ["BENCHMARK/native-mcp/**"] },
    dependencies: [],
    expected_deliverable: "a durable root task",
    verification_criteria: ["the other stdio process can read it"],
  };
}

/**
 * Synthetic stand-in for the per-request metadata a Codex host attaches to a tool call
 * (`params._meta`). It is a fixture envelope, not a live Codex session.
 */
function nativeMeta(threadId: string, version = "0.154.0"): Record<string, unknown> {
  return {
    threadId,
    "x-codex-turn-metadata": {
      session_id: threadId,
      thread_id: threadId,
      codex_version: version,
    },
  };
}

/**
 * F-W19 W19-04: the real launcher enforces workflow binding. Publish the committed workflow
 * bundle into the test's isolated bridge home, write the feature lock and bind it; the returned
 * identity is the `workflow_identity` of the feature's rounds and recoveries.
 */
async function bindFeature(
  call: (name: string, args: Record<string, unknown>) => Promise<{ isError: boolean; data: any }>,
  workspace: string,
  home: string,
  featureId: string,
): Promise<string> {
  const lib = await import(pathToFileURL(join(repoRoot, "scripts/workflow-source/workflow-lib.mjs")).href);
  const bundle = join(repoRoot, "plugins/feature-workflow-claude/bundle");
  const manifest = lib.verifyBundle(bundle);
  lib.storePublish(join(home, "workflows"), bundle);
  const dir = join(workspace, "docs/features", featureId);
  mkdirSync(dir, { recursive: true });
  lib.writeLock(dir, lib.newLock(manifest, { origin: { kind: "active-plugin", client: "codex", plugin_version: manifest.version }, at: "2026-11-06T00:00:00Z", featureId }));
  const bound = await call("bridge_workflow_bind", { feature_id: featureId, lock_path: `docs/features/${featureId}/workflow.lock.json`, expected_identity: manifest.identity, idempotency_key: `bind-${featureId}` });
  expect(bound.isError, JSON.stringify(bound.data)).toBe(false);
  return manifest.identity as string;
}

/** An isolated bridge home outside the workspace; the read-only store is made writable on cleanup. */
const workflowHomes: string[] = [];
function workflowHome(): string {
  const home = mkdtempSync(join(tmpdir(), "bridge-w19-home-"));
  workflowHomes.push(home);
  return home;
}
afterAll(() => {
  for (const home of workflowHomes.splice(0)) {
    spawnSync("chmod", ["-R", "u+w", home]);
    rmSync(home, { recursive: true, force: true });
  }
});

describe("native project MCP launcher", () => {
  it("strictly parses startup-bound identity and delegation policy", async () => {
    const module = await import("../../../scripts/native-bridge-mcp.mjs");
    const suppliedCwd = resolve(repoRoot, "external-default-workspace-fixture");
    expect(module.parseNativeBridgeArgs(
      ["--caller", "codex", "--delegation", "allow"],
      suppliedCwd,
    )).toMatchObject({
      caller: "codex",
      delegation: "allow",
      workspace: suppliedCwd,
      databasePath: join(suppliedCwd, ".bridge", "bridge.db"),
    });
    expect(module.parseNativeBridgeArgs(
      ["--caller", "codex", "--delegation", "allow", "--workspace", "managed", "--db", "state/custom.db"],
      suppliedCwd,
    )).toMatchObject({
      workspace: join(suppliedCwd, "managed"),
      databasePath: join(suppliedCwd, "managed", "state", "custom.db"),
    });
    expect(() => module.parseNativeBridgeArgs(["--caller", "claude"]))
      .toThrow("--delegation must be allow or deny");
    expect(() => module.parseNativeBridgeArgs(["--caller", "supervisor", "--delegation", "allow"]))
      .toThrow("--caller must be codex or claude");
  });

  it("exposes a portable linked command with a Unix shebang", () => {
    const rootPackage = JSON.parse(readFileSync(join(repoRoot, "package.json"), "utf8")) as {
      readonly private?: boolean;
      readonly bin?: Record<string, string>;
    };
    expect(rootPackage.private).toBe(true);
    expect(rootPackage.bin).toEqual({
      "claude-codex-bridge": "./scripts/native-bridge-mcp.mjs",
    });
    expect(readFileSync(launcher, "utf8").split(/\r?\n/u)[0]).toBe("#!/usr/bin/env node");
    if (process.platform !== "win32") expect(statSync(launcher).mode & 0o111).not.toBe(0);
  });

  it("runs when npm-style linking reaches the launcher through a symlinked checkout", () => {
    const temp = mkdtempSync(join(tmpdir(), "bridge-linked-launcher-"));
    const linkedRoot = join(temp, "bidirectional-bridge");
    try {
      symlinkSync(repoRoot, linkedRoot, process.platform === "win32" ? "junction" : "dir");
      const result = spawnSync(
        process.execPath,
        [join(linkedRoot, "scripts", "native-bridge-mcp.mjs"), "--help"],
        { cwd: temp, encoding: "utf8", windowsHide: true },
      );
      expect(result.status, result.stderr).toBe(0);
      expect(result.stderr).toContain("default: current working directory");
    } finally {
      rmSync(temp, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
    }
  });

  it("uses portable project configurations that select the worktree's pinned runtime", async () => {
    const setup = await import("../../../scripts/setup/workspace.mjs");
    const codexText = readFileSync(join(repoRoot, ".codex", "config.toml"), "utf8");
    // This repository now uses the inherited dispatcher profile, not legacy init.
    // Both profiles must keep the selected runtime separate from the edited build.
    // A source edit must not hand-rewrite the supervising runtime's managed config.
    // Accept only the current template or its exact historical form until checked upgrade.
    expect([setup.renderCodexBlock(null, "dispatcher"),
      setup.renderCodexBlock(null, "dispatcher", { historicalCwd: true })]).toContain(codexText);
    const claudePath = join(repoRoot, ".mcp.json");
    expect(existsSync(claudePath), ".mcp.json must be produced by the delegated Claude task").toBe(true);
    const claudeText = readFileSync(claudePath, "utf8");
    const claudeConfig = JSON.parse(claudeText) as {
      readonly mcpServers?: Record<string, { readonly command?: string; readonly args?: readonly string[] }>;
    };

    expect(codexText).toContain("[mcp_servers.bridge]");
    expect(codexText).toMatch(/command\s*=\s*"node"/u);
    const codexArgsMatch = codexText.match(/args\s*=\s*\[([^\]]+)\]/u);
    expect(codexArgsMatch).not.toBeNull();
    const codexArgs = JSON.parse(`[${codexArgsMatch![1]}]`) as string[];
    const claudeEntry = claudeConfig.mcpServers?.["bridge"];
    expect(claudeEntry?.command).toBe("node");
    expect(claudeEntry?.args?.[0]).toBe("${CLAUDE_PROJECT_DIR:-.}/.bridge-runtime/current/scripts/native-bridge-mcp.mjs");
    expect(codexArgs).toEqual([
      "./.bridge-project/entry.mjs",
      "--caller",
      "codex",
      "--delegation",
      "allow",
    ]);
    expect(claudeEntry?.args).toEqual(
      expect.arrayContaining(["--caller", "claude", "--delegation", "allow"]),
    );

    const combined = `${codexText}\n${claudeText}`;
    expect(combined).not.toMatch(/[A-Za-z]:[\\/]/u);
    expect(combined).not.toMatch(/api[_-]?key|credential|password|secret|token/iu);

    const externalCodex = readFileSync(
      join(repoRoot, "codex", "codex-side", "examples", "codex-project-config.toml"),
      "utf8",
    );
    const externalClaudePath = join(
      repoRoot,
      "claude",
      "claude-side",
      "examples",
      "claude-project-mcp.json",
    );
    expect(existsSync(externalClaudePath)).toBe(true);
    const externalClaude = readFileSync(externalClaudePath, "utf8");
    const externalClaudeConfig = JSON.parse(externalClaude) as {
      readonly mcpServers?: Record<string, { readonly command?: string; readonly args?: string[] }>;
    };
    expect(externalCodex).toContain('[mcp_servers.bridge]');
    expect(externalCodex).toMatch(/command\s*=\s*"claude-codex-bridge"/u);
    expect(externalCodex).not.toMatch(/^cwd\s*=/m);
    expect(externalCodex).toContain('tool_timeout_sec = 5400');
    expect(externalCodex).toContain('"--workspace", "."');
    expect(externalClaudeConfig.mcpServers?.["bridge"]?.command).toBe("claude-codex-bridge");
    expect(externalClaudeConfig.mcpServers?.["bridge"]?.args).toEqual(
      expect.arrayContaining(["--caller", "claude", "--delegation", "allow", "--workspace", "${CLAUDE_PROJECT_DIR:-.}"]),
    );
    const externalCombined = `${externalCodex}\n${externalClaude}`;
    expect(externalCombined).not.toMatch(/[A-Za-z]:[\\/]/u);
    expect(externalCombined).not.toMatch(/api[_-]?key|credential|password|secret|token/iu);
    expect(externalCombined).not.toContain("scripts/native-bridge-mcp.mjs");
  });

  /**
   * The two `using-bridge` skills used to be required byte-identical. Wave15 deliberately gave
   * the Codex manager an entry the executor must not carry — continuing a feature after an
   * interruption — so byte equality would now be satisfied only by copying the manager workflow
   * into the worker's copy, which is the opposite of what that separation is for. The contract
   * this replaces it with is the one that still has to hold:
   *
   *   1. the shared material stays one thing, not two drifting copies;
   *   2. both packages carry the same file inventory, so neither loses a reference;
   *   3. both keep the role-neutral guards, including the guard that stops a delegated worker
   *      from acting as a manager;
   *   4. the manager-only entry exists exactly once, on the manager side.
   */
  it("keeps the shared using-bridge material coherent and the two roles separate", () => {
    const codexSkill = join(repoRoot, ".codex", "skills", "using-bridge");
    const claudeSkill = join(repoRoot, ".claude", "skills", "using-bridge");
    const codexFiles = recursiveFileHashes(codexSkill);
    const claudeFiles = recursiveFileHashes(claudeSkill);

    // 2. Same inventory on both sides; nothing is shipped to one role only by accident.
    expect(claudeFiles.map((entry) => entry.path)).toEqual(codexFiles.map((entry) => entry.path));
    expect(codexFiles.map((entry) => entry.path)).toEqual(
      expect.arrayContaining(["SKILL.md", "agents/openai.yaml", "references/routing-policy.md"]),
    );

    // 1. Everything except the role entry point is shared material and must stay byte-identical.
    const shared = (files: typeof codexFiles) => files.filter((entry) => entry.path !== "SKILL.md");
    expect(shared(codexFiles).length).toBeGreaterThan(1);
    expect(shared(claudeFiles)).toEqual(shared(codexFiles));

    const codexEntry = readFileSync(join(codexSkill, "SKILL.md"), "utf8");
    const claudeEntry = readFileSync(join(claudeSkill, "SKILL.md"), "utf8");

    // 3. The role-neutral guards hold on both sides.
    for (const [role, entry] of [["codex", codexEntry], ["claude", claudeEntry]] as const) {
      expect(entry, role).toContain("If this session is already a delegated worker");
      expect(entry, role).toContain("Do not create a new root or delegate again");
      expect(entry, role).toContain("As the Claude worker of a round, complete that contract; do not delegate or call bridge tools.");
      expect(entry, role).toContain("Never delegate to an agent already in the active ancestor chain.");
    }

    // 4. The manager-only continuation entry exists once, on the manager side.
    expect(codexEntry).toContain("## Continuing after an interruption");
    expect(claudeEntry).not.toContain("## Continuing after an interruption");
    // The rest of the manager material is deliberately still shared: a Claude session may itself
    // be the manager of a Codex child. What must not be duplicated is the wave15 feature-round
    // continuation entry, which belongs to the Codex manager that owns `bridge_feature_*`.
    expect(codexEntry).toContain("bridge_feature_*` (Codex manager only)");
    expect(claudeEntry).toContain("bridge_feature_*` (Codex manager only)");
  });

  it("starts from an external workspace without a local scripts tree and stores state there", async () => {
    const externalWorkspace = mkdtempSync(join(tmpdir(), "bridge-external-workspace-"));
    expect(existsSync(join(externalWorkspace, "scripts"))).toBe(false);
    const harness = new NativeHarness("codex", "allow", undefined, undefined, externalWorkspace);
    try {
      await harness.initialize();
      expect((await harness.callTool("bridge_server_info")).data).toEqual({
        caller: "codex",
        delegation: "allow",
        ...sourceInfo,
      });
      expect(harness.initializedVersion).toBe(runningVersion);
      // A new project selection does not change the process already serving this connection.
      mkdirSync(join(externalWorkspace, ".bridge-project"));
      writeFileSync(join(externalWorkspace, ".bridge-project", "bridge.json"), JSON.stringify({
        pinned: { runtime_id: "99.0.0-new-selection", commit: "f".repeat(40) },
      }));
      expect((await harness.callTool("bridge_server_info")).data).toMatchObject(sourceInfo);
      // Startup and reads claim nothing and write nothing (contract 4.2/4.3).
      expect(existsSync(join(externalWorkspace, ".bridge", "bridge.db"))).toBe(false);
      const status = await harness.callTool("bridge_manager_status");
      expect(status.data.workspace).toMatchObject({ bound: false, database_exists: false });
      expect(status.data.manager).toBeNull();

      // The first authorized ownership call creates and binds the state.
      const created = await harness.callTool(
        "bridge_create_task",
        { spec: taskSpec() },
        nativeMeta("thread-external-1"),
      );
      expect(created.isError).toBeFalsy();
      expect(existsSync(join(externalWorkspace, ".bridge", "bridge.db"))).toBe(true);
      const bound = await harness.callTool("bridge_manager_status");
      expect(bound.data.manager).toMatchObject({
        native_thread_id: "thread-external-1",
        epoch: 1,
        instance_generation: 1,
        is_calling_instance: true,
      });

      // A second native session is refused before it can mutate anything.
      const foreign = await harness.callTool(
        "bridge_create_task",
        { spec: taskSpec() },
        nativeMeta("thread-external-2"),
      );
      expect(foreign.isError).toBe(true);
      expect(foreign.data.error.code).toBe("MANAGER_FOREIGN_THREAD");

      // Missing metadata is refused; a newer host uses the strict envelope adapter with a warning.
      const noMeta = await harness.callTool("bridge_create_task", { spec: taskSpec() });
      expect(noMeta.data.error.code).toBe("NATIVE_CONTEXT_INVALID");
      const newerVersion = await harness.callTool(
        "bridge_create_task",
        { spec: taskSpec() },
        nativeMeta("thread-external-1", "0.155.1"),
      );
      expect(newerVersion.isError).toBeFalsy();
      expect(newerVersion.data.warnings[0].code).toBe("CODEX_VERSION_UNVERIFIED");
      expect(existsSync(join(externalWorkspace, "scripts", "native-bridge-mcp.mjs"))).toBe(false);
    } finally {
      const exit = await harness.shutdown();
      rmSync(externalWorkspace, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
      expect(exit, `external launcher stderr: ${harness.stderr.join("").slice(-1000)}`).toBe(0);
    }
  }, 30_000);

  it("shares state across separate stdio processes with pure JSON-RPC stdout", async () => {
    const workspace = mkdtempSync(join(tmpdir(), "bridge-native-launcher-"));
    const db = join(workspace, ".bridge", "shared.db");
    const codex = new NativeHarness("codex", "allow", workspace, db);
    const claude = new NativeHarness("claude", "deny", workspace, db);
    const codexDenied = new NativeHarness("codex", "deny", workspace, db);
    try {
      await codex.initialize();
      await claude.initialize();
      await codexDenied.initialize();
      expect((await codex.callTool("bridge_server_info")).data)
        .toEqual({ caller: "codex", delegation: "allow", ...sourceInfo });
      expect((await claude.callTool("bridge_server_info")).data)
        .toEqual({ caller: "claude", delegation: "deny", ...sourceInfo });
      expect((await codexDenied.callTool("bridge_server_info")).data)
        .toEqual({ caller: "codex", delegation: "deny", ...sourceInfo });

      const root = await codex.callTool(
        "bridge_create_task",
        { spec: taskSpec(), run_id: "run_0000000001" },
        nativeMeta("thread-shared-1"),
      );
      expect(root.data).toMatchObject({
        run_id: "run_0000000001",
        parent_task_id: null,
        delegation_depth: 0,
      });
      const observed = await claude.callTool("bridge_get_task", { task_id: root.data.task_id });
      expect(observed.data.task).toMatchObject({
        task_id: root.data.task_id,
        created_by: "codex",
      });

      const spoof = await codex.callTool(
        "bridge_claim_task",
        { task_id: root.data.task_id, agent: "claude" },
        nativeMeta("thread-shared-1"),
      );
      expect(spoof.isError).toBe(true);
      expect(spoof.data.error.code).toBe("INVALID_ARGUMENT");

      const denied = await claude.callTool("bridge_delegate", {
        to: "codex",
        spec: taskSpec(),
        deadline_ms: 5_000,
      });
      expect(denied.isError).toBe(true);
      expect(denied.data.error.details).toMatchObject({ policy: "deny", caller: "claude" });

      const deniedByCodex = await codexDenied.callTool(
        "bridge_delegate",
        { to: "claude", spec: taskSpec(), deadline_ms: 5_000 },
        nativeMeta("thread-shared-1"),
      );
      expect(deniedByCodex.isError).toBe(true);
      expect(deniedByCodex.data.error.details).toMatchObject({
        policy: "deny",
        caller: "codex",
      });

      for (const line of [...codex.stdoutLines, ...claude.stdoutLines, ...codexDenied.stdoutLines]) {
        expect(() => JSON.parse(line)).not.toThrow();
        expect(JSON.parse(line)).toMatchObject({ jsonrpc: "2.0" });
      }
    } finally {
      const exits = await Promise.all([
        codex.shutdown(),
        claude.shutdown(),
        codexDenied.shutdown(),
      ]);
      rmSync(workspace, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
      expect(
        exits,
        [
          `codex stderr: ${codex.stderr.join("").slice(-1000)}`,
          `claude stderr: ${claude.stderr.join("").slice(-1000)}`,
          `codex-deny stderr: ${codexDenied.stderr.join("").slice(-1000)}`,
        ].join("\n"),
      ).toEqual([0, 0, 0]);
    }
  }, 30_000);

  it("logs an authorized session automatically, and nothing before the guard authorizes it", async () => {
    const workspace = mkdtempSync(join(tmpdir(), "bridge-log-launcher-"));
    const logDirectory = join(workspace, ".bridge", "logs");
    const harness = new NativeHarness("codex", "allow", workspace);
    try {
      await harness.initialize();
      // Handshake and reads: no state directory, so no log directory either.
      expect((await harness.callTool("bridge_server_info")).isError).toBe(false);
      expect((await harness.callTool("bridge_manager_status")).data.workspace).toMatchObject({ bound: false });
      expect(existsSync(join(workspace, ".bridge"))).toBe(false);

      // A refusal before any binding is bounded to stderr; it creates nothing.
      const refusedEarly = await harness.callTool("bridge_create_task", { spec: taskSpec() });
      expect(refusedEarly.data.error.code).toBe("NATIVE_CONTEXT_INVALID");
      expect(existsSync(join(workspace, ".bridge"))).toBe(false);

      // The first authorized operation binds the worktree and arms the log.
      const created = await harness.callTool(
        "bridge_create_task",
        { spec: taskSpec(), idempotency_key: "round-1-create" },
        nativeMeta("thread-log-1"),
      );
      expect(created.isError).toBe(false);
      expect(existsSync(logDirectory)).toBe(true);

      // Once armed, the state directory must still not change for a refusal or a read
      // (review R1-01): the permission is per call, not per process.
      const armedFingerprint = stateFingerprint(workspace);
      const foreign = await harness.callTool(
        "bridge_create_task",
        { spec: taskSpec() },
        nativeMeta("thread-log-2"),
      );
      expect(foreign.data.error.code).toBe("MANAGER_FOREIGN_THREAD");
      const invalidMeta = await harness.callTool("bridge_create_task", { spec: taskSpec() });
      expect(invalidMeta.data.error.code).toBe("NATIVE_CONTEXT_INVALID");
      const read = await harness.callTool("bridge_get_task", { task_id: created.data.task_id });
      expect(read.isError).toBe(false);
      expect(stateFingerprint(workspace)).toEqual(armedFingerprint);
      expect(await harness.terminate()).toBe(0);

      const records = logRecords(workspace);
      expect(records.every((record) => record["schema"] === "claude-codex-bridge.log/v1")).toBe(true);
      // Sequence numbers count every record the process produced, so a gap is evidence that
      // records exist outside the file — before arming, and for the calls that may not write.
      const sequence = records.map((record) => record["seq"] as number);
      expect(sequence.every((value, index) => index === 0 || value > sequence[index - 1]!)).toBe(true);

      const start = records.find((record) => record["event"] === "start")!;
      expect(start).toMatchObject({
        op: "process", role: "codex",
        source: JSON.parse(readFileSync(join(repoRoot, "package.json"), "utf8")).version,
      });
      expect(start["workspace"]).toMatch(/^ws_[0-9a-f]{16}$/u);
      expect(start["pid"]).toBeGreaterThan(0);
      expect(start["details"]["deferred_records"]).toBeGreaterThan(0);
      expect(sequence[0]).toBe((start["details"]["deferred_records"] as number) + 1);

      const authorized = records.find((record) => record["event"] === "authorized")!;
      expect(authorized).toMatchObject({ op: "manager", tool: "bridge_create_task", phase: "guard" });
      expect(authorized["details"]).toMatchObject({ epoch: 1, instance_generation: 1 });
      // The native thread id is a session handle: only a digest of it is recorded.
      expect(JSON.stringify(records)).not.toContain("thread-log-1");
      expect(authorized["details"]["thread_ref"]).toMatch(/^[0-9a-f]{12}$/u);

      const accepted = records.find(
        (record) => record["event"] === "call.finished" && record["outcome"] === "ok",
      )!;
      expect(accepted).toMatchObject({
        op: "tool",
        tool: "bridge_create_task",
        phase: "handler",
        instance: start["instance"],
      });
      expect(accepted["task_id"]).toBe(created.data.task_id);
      expect(accepted["request_id"]).not.toBeNull();
      expect(accepted["duration_ms"]).toBeGreaterThanOrEqual(0);
      // The idempotency key correlates by digest, never by value.
      expect(accepted["details"]["idempotency_ref"]).toMatch(/^[0-9a-f]{12}$/u);
      expect(JSON.stringify(records)).not.toContain("round-1-create");

      // Refusals and reads exist as bounded stderr notes, never as records in the file.
      const text = JSON.stringify(records);
      expect(text).not.toContain("MANAGER_FOREIGN_THREAD");
      expect(text).not.toContain("NATIVE_CONTEXT_INVALID");
      expect(records.some((record) => record["tool"] === "bridge_get_task")).toBe(false);
      const stderr = harness.stderr.join("");
      expect(stderr).toContain("MANAGER_FOREIGN_THREAD");
      expect(stderr).toContain("NATIVE_CONTEXT_INVALID");
      expect(stderr).toContain("bridge_get_task");
      // The stderr notes carry the same allowlisted fields, so nothing private leaks there.
      expect(stderr).not.toContain("prove shared native MCP state");

      // The gap is accounted for: three unauthorized calls after arming, none of them written.
      const closing = records.find((record) => record["event"] === "close")!;
      expect(closing["details"]["deferred"]).toBe((start["details"]["deferred_records"] as number) + 3);
      expect(closing["details"]["noted"]).toBeGreaterThanOrEqual(3);

      // Shutdown is recorded, and the active marker is released.
      expect(records.map((record) => record["event"])).toEqual(
        expect.arrayContaining(["stop", "instance.detached", "close"]),
      );
      expect(readdirSync(logDirectory).filter((name) => name.endsWith(".active"))).toEqual([]);

      // Privacy: no task content, no argument values, no environment.
      for (const forbidden of [
        "prove shared native MCP state",
        "BENCHMARK/native-mcp/**",
        "the other stdio process can read it",
        workspace,
      ]) {
        expect(text, `diagnostics log must not contain ${forbidden}`).not.toContain(forbidden);
      }

      for (const line of harness.stdoutLines) {
        expect(JSON.parse(line)).toMatchObject({ jsonrpc: "2.0" });
      }
    } finally {
      await harness.shutdown();
      rmSync(workspace, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
    }
  }, 30_000);

  it("records an attempt from its start and never logs a call that overlaps it", async () => {
    // A stand-in `claude` on PATH speaks the real stream-json protocol; no model is called.
    const workspace = mkdtempSync(join(tmpdir(), "bridge-log-overlap-"));
    const bin = join(workspace, "bin");
    mkdirSync(bin);
    const fakeCli = join(repoRoot, "claude", "claude-side", "test", "fixtures", "fake-claude-cli.mjs");
    writeFileSync(join(bin, "claude"), `#!/bin/sh\nexec "${process.execPath}" "${fakeCli}" "$@"\n`, { mode: 0o755 });
    const env: NodeJS.ProcessEnv = {
      ...process.env,
      PATH: `${bin}${delimiter}${process.env["PATH"] ?? ""}`,
      FAKE_CLAUDE_MODE: "hang",
      FAKE_CLAUDE_STDERR: "fake runtime warning: upstream slow\n",
      CLAUDE_CODEX_BRIDGE_HOME: workflowHome(),
    };
    const harness = new NativeHarness("codex", "allow", workspace, undefined, repoRoot, env);
    const meta = nativeMeta("thread-overlap");
    try {
      await harness.initialize();
      const root = await harness.callTool("bridge_create_task", { spec: taskSpec() }, meta);
      await harness.callTool("bridge_claim_task", { task_id: root.data.task_id }, meta);
      await harness.callTool("bridge_set_state", { task_id: root.data.task_id, to: "WORKING" }, meta);
      await harness.callTool(
        "bridge_feature_create",
        { feature_id: "F-overlap", parent_task_id: root.data.task_id },
        meta,
      );
      const identity = await bindFeature((name, args) => harness.callTool(name, args, meta), workspace, env["CLAUDE_CODEX_BRIDGE_HOME"]!, "F-overlap");

      // Launch a round and keep it in flight; the client stays free to send other calls.
      const round = harness.callTool(
        "bridge_feature_run",
        {
          feature_id: "F-overlap",
          spec: {
            objective: "write the contract",
            scope: { paths: ["docs/contract/**"] },
            dependencies: [],
            expected_deliverable: "contract",
            verification_criteria: ["node --version runs"],
          },
          deadline_ms: 3_000,
          idempotency_key: "F-overlap:round-1",
          workflow_identity: identity,
        },
        meta,
      );

      // The attempt is correlatable while it runs, not only once the call returns.
      const started = await waitFor(() =>
        logRecords(workspace).find((record) => record["op"] === "attempt" && record["event"] === "started"),
      );
      expect(started).toMatchObject({ task_id: expect.any(String), attempt: 0 });
      expect(started!["details"]).toMatchObject({ agent: "claude", deadline_ms: 3_000, continuation: false });

      // Calls that overlap the running round: a foreign session, invalid metadata and a read.
      // None of them is authorized, so none of them may touch this worktree's state.
      const duringRound = stateFingerprint(workspace);
      const foreign = await harness.callTool("bridge_create_task", { spec: taskSpec() }, nativeMeta("thread-other"));
      expect(foreign.data.error.code).toBe("MANAGER_FOREIGN_THREAD");
      const invalid = await harness.callTool("bridge_create_task", { spec: taskSpec() });
      expect(invalid.data.error.code).toBe("NATIVE_CONTEXT_INVALID");
      expect((await harness.callTool("bridge_manager_status")).isError).toBe(false);
      expect(pick(stateFingerprint(workspace), "logs/")).toEqual(pick(duringRound, "logs/"));

      const result = await round;
      expect(result.data.error.code).toBe("TIMEOUT");
      expect(await harness.terminate()).toBe(0);

      const records = logRecords(workspace);
      const finished = records.find(
        (record) => record["op"] === "attempt" && record["event"] === "finished",
      )!;
      // The executor's deadline, not the MCP client timeout, ended this attempt.
      expect(finished).toMatchObject({ outcome: "error", code: "TIMEOUT", phase: "deadline", attempt: 0 });
      expect(finished["details"]).toMatchObject({ termination_kind: "timeout", deadline_ms: 3_000 });
      // Termination evidence is referenced, never copied.
      const evidence = records.find((record) => record["event"] === "evidence.recorded")!;
      expect(evidence["details"]["file"]).toMatch(/attempt-0\.json$/u);
      expect(JSON.stringify(records)).not.toContain("fake runtime warning");
      expect(JSON.stringify(records)).not.toContain("MANAGER_FOREIGN_THREAD");
      expect(records.some((record) => record["tool"] === "bridge_manager_status")).toBe(false);
      expect(harness.stderr.join("")).toContain("MANAGER_FOREIGN_THREAD");
    } finally {
      await harness.shutdown();
      rmSync(workspace, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
    }
  }, 60_000);

  it("records a refused validation of an authorized call, and reports the gap it cannot see", async () => {
    const workspace = mkdtempSync(join(tmpdir(), "bridge-log-validation-"));
    const harness = new NativeHarness("codex", "allow", workspace);
    const meta = nativeMeta("thread-validation");
    try {
      await harness.initialize();
      expect((await harness.callTool("bridge_create_task", { spec: taskSpec() }, meta)).isError).toBe(false);

      // Product validation runs inside the authorized operation: a scope that escapes the
      // repository passes the MCP schema and is refused by the bridge.
      const traversal = await harness.callTool(
        "bridge_create_task",
        { spec: { ...taskSpec(), scope: { paths: ["../outside/**"] } } },
        meta,
      );
      expect(traversal.isError).toBe(true);
      expect(traversal.data.error.code).toBe("INVALID_ARGUMENT");

      // The MCP schema layer rejects a malformed call before any bridge code runs, so the
      // logger cannot observe it. Documented as a gap rather than claimed as a record.
      const malformed = await harness.request("tools/call", {
        name: "bridge_create_task",
        arguments: { spec: { objective: 42 } },
        _meta: meta,
      });
      expect(malformed.error ?? (malformed.result as { isError?: boolean }).isError).toBeTruthy();
      expect(await harness.terminate()).toBe(0);

      const records = logRecords(workspace);
      const refusedValidation = records.filter(
        (record) => record["event"] === "call.finished" && record["code"] === "INVALID_ARGUMENT",
      );
      expect(refusedValidation).toHaveLength(1);
      expect(refusedValidation[0]).toMatchObject({ tool: "bridge_create_task", outcome: "error", phase: "handler" });
      // The rejected path is an argument value: it is never copied into the log.
      expect(JSON.stringify(records)).not.toContain("../outside/**");
      // Exactly two tool calls reached the bridge; the malformed one never did.
      expect(records.filter((record) => record["event"] === "call.finished")).toHaveLength(2);
    } finally {
      await harness.shutdown();
      rmSync(workspace, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
    }
  }, 30_000);

  it("stops writing when a takeover moves the worktree to another session", async () => {
    const workspace = mkdtempSync(join(tmpdir(), "bridge-log-takeover-"));
    const logDirectory = join(workspace, ".bridge", "logs");
    const first = new NativeHarness("codex", "allow", workspace);
    let second: NativeHarness | undefined;
    try {
      await first.initialize();
      const created = await first.callTool("bridge_create_task", { spec: taskSpec() }, nativeMeta("thread-first"));
      expect(created.isError).toBe(false);
      const ownFile = readdirSync(logDirectory).find((name) => name.endsWith(".jsonl"))!;
      const hash = (): string =>
        createHash("sha256").update(readFileSync(join(logDirectory, ownFile))).digest("hex");

      second = new NativeHarness("codex", "allow", workspace);
      await second.initialize();
      const manager = (await second.callTool("bridge_manager_status")).data.manager;
      const takeover = await second.callTool(
        "bridge_manager_takeover",
        {
          expected_thread_id: manager.native_thread_id,
          expected_epoch: manager.epoch,
          reason: "the operator moved this worktree to another session",
        },
        nativeMeta("thread-second"),
      );
      expect(takeover.isError, JSON.stringify(takeover.data)).toBe(false);
      const afterTakeover = hash();

      // The superseded session is fenced, and its shutdown adds nothing to the log of a
      // worktree that now belongs to another manager (review R1-01).
      const fenced = await first.callTool("bridge_create_task", { spec: taskSpec() }, nativeMeta("thread-first"));
      expect(fenced.isError).toBe(true);
      expect(["MANAGER_FENCED", "MANAGER_FOREIGN_THREAD"]).toContain(fenced.data.error.code);
      expect(await first.terminate()).toBe(0);
      expect(hash()).toBe(afterTakeover);
      expect(first.stderr.join("")).toContain("stopped writing: shutting down without being the active instance");

      // The new owner keeps its own file and records its own authorized call.
      const files = readdirSync(logDirectory).filter((name) => name.endsWith(".jsonl"));
      expect(files.length).toBe(2);
      expect(await second.terminate()).toBe(0);
      const takeoverRecord = logRecords(workspace).find(
        (record) => record["tool"] === "bridge_manager_takeover" && record["event"] === "call.finished",
      )!;
      expect(takeoverRecord).toMatchObject({ outcome: "ok", phase: "handler" });
    } finally {
      await first.shutdown();
      if (second) await second.shutdown();
      rmSync(workspace, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
    }
  }, 30_000);

  it("records the worker runtime's own authorized calls beside the manager's, in its own file", async () => {
    const workspace = mkdtempSync(join(tmpdir(), "bridge-log-worker-"));
    const manager = new NativeHarness("codex", "allow", workspace);
    const worker = new NativeHarness("claude", "deny", workspace);
    try {
      await manager.initialize();
      await worker.initialize();
      const root = await manager.callTool("bridge_create_task", { spec: taskSpec() }, nativeMeta("thread-worker"));
      // The worker role carries no native session; its authority comes from the bound worktree.
      const claimed = await worker.callTool("bridge_claim_task", { task_id: root.data.task_id });
      expect(claimed.isError, JSON.stringify(claimed.data)).toBe(false);
      expect(await manager.terminate()).toBe(0);
      expect(await worker.terminate()).toBe(0);

      const records = logRecords(workspace);
      const byRole = new Map(records.map((record) => [record["role"], record["instance"]]));
      expect([...byRole.keys()].sort()).toEqual(["claude", "codex"]);
      expect(byRole.get("claude")).not.toBe(byRole.get("codex"));
      // Two processes write two files; neither truncates or interleaves with the other.
      expect(
        readdirSync(join(workspace, ".bridge", "logs")).filter((name) => name.endsWith(".jsonl")),
      ).toHaveLength(2);
      const workerCall = records.find(
        (record) => record["role"] === "claude" && record["event"] === "call.finished",
      )!;
      expect(workerCall).toMatchObject({ tool: "bridge_claim_task", outcome: "ok", phase: "handler" });
      expect(workerCall["task_id"]).toBe(root.data.task_id);
    } finally {
      await manager.shutdown();
      await worker.shutdown();
      rmSync(workspace, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
    }
  }, 30_000);

  it("leaves a visible gap when a process ends without shutting down, and cleans it up later", async () => {
    const workspace = mkdtempSync(join(tmpdir(), "bridge-log-eof-"));
    const logDirectory = join(workspace, ".bridge", "logs");
    const first = new NativeHarness("codex", "allow", workspace);
    let second: NativeHarness | undefined;
    try {
      await first.initialize();
      const created = await first.callTool(
        "bridge_create_task",
        { spec: taskSpec() },
        nativeMeta("thread-eof"),
      );
      expect(created.isError).toBe(false);
      // Closing stdin is the wave12-observed path that does not run the shutdown sequence: the
      // log records the facts and simply stops. The missing `stop`/`close` records are the
      // evidence of that gap; nothing here claims a clean close that did not happen.
      expect(await first.shutdown()).toBe(0);

      const afterEof = logRecords(workspace);
      expect(afterEof.some((record) => record["event"] === "call.finished")).toBe(true);
      expect(afterEof.some((record) => ["stop", "close"].includes(String(record["event"])))).toBe(false);
      const staleMarker = readdirSync(logDirectory).filter((name) => name.endsWith(".active"));
      expect(staleMarker).toHaveLength(1);

      // The next authorized process recognises the dead instance's marker and removes it,
      // so a crashed run cannot protect its file from retention forever.
      second = new NativeHarness("codex", "allow", workspace);
      await second.initialize();
      const manager = (await second.callTool("bridge_manager_status")).data.manager;
      await second.callTool(
        "bridge_manager_resume_instance",
        { expected_epoch: manager.epoch, expected_generation: manager.instance_generation },
        nativeMeta("thread-eof"),
      );
      const again = await second.callTool("bridge_create_task", { spec: taskSpec() }, nativeMeta("thread-eof"));
      expect(again.isError, JSON.stringify(again.data)).toBe(false);
      expect(await second.terminate()).toBe(0);

      const markers = readdirSync(logDirectory).filter((name) => name.endsWith(".active"));
      expect(markers).toEqual([]);
      expect(readdirSync(logDirectory).filter((name) => name.endsWith(".jsonl")).length).toBe(2);
    } finally {
      await first.shutdown();
      if (second) await second.shutdown();
      rmSync(workspace, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
    }
  }, 30_000);

  it("adds no state through the logger when a foreign session or a read is refused", async () => {
    const workspace = mkdtempSync(join(tmpdir(), "bridge-log-foreign-"));
    const owner = new NativeHarness("codex", "allow", workspace);
    let stranger: NativeHarness | undefined;
    try {
      await owner.initialize();
      const created = await owner.callTool(
        "bridge_create_task",
        { spec: taskSpec() },
        nativeMeta("thread-owner"),
      );
      expect(created.isError).toBe(false);
      expect(await owner.shutdown()).toBe(0);
      const before = stateFingerprint(workspace);
      expect(Object.keys(before).some((path) => path.startsWith("logs/"))).toBe(true);

      // A different native session in a different process: handshake, read and refused mutation.
      stranger = new NativeHarness("codex", "allow", workspace);
      await stranger.initialize();
      expect((await stranger.callTool("bridge_server_info")).isError).toBe(false);
      const status = await stranger.callTool("bridge_manager_status");
      expect(status.data.manager).toMatchObject({ is_calling_instance: false });
      const refused = await stranger.callTool(
        "bridge_create_task",
        { spec: taskSpec() },
        nativeMeta("thread-stranger"),
      );
      expect(refused.data.error.code).toBe("MANAGER_FOREIGN_THREAD");
      const alsoRefused = await stranger.callTool("bridge_feature_get", { feature_id: "F-none" });
      expect(alsoRefused.isError).toBe(true);
      expect(await stranger.shutdown()).toBe(0);

      expect(stateFingerprint(workspace)).toEqual(before);
    } finally {
      await owner.shutdown();
      if (stranger) await stranger.shutdown();
      rmSync(workspace, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
    }
  }, 30_000);

  it("keeps the logs of two worktrees apart even when their features and tasks share names", async () => {
    const workspaces = [
      mkdtempSync(join(tmpdir(), "bridge-log-ws-a-")),
      mkdtempSync(join(tmpdir(), "bridge-log-ws-b-")),
    ];
    const harnesses = workspaces.map((workspace) => new NativeHarness("codex", "allow", workspace));
    try {
      const taskIds: string[] = [];
      for (const [index, harness] of harnesses.entries()) {
        await harness.initialize();
        const meta = nativeMeta(`thread-parallel-${index}`);
        const root = await harness.callTool("bridge_create_task", { spec: taskSpec() }, meta);
        await harness.callTool("bridge_claim_task", { task_id: root.data.task_id }, meta);
        await harness.callTool("bridge_set_state", { task_id: root.data.task_id, to: "WORKING" }, meta);
        const feature = await harness.callTool(
          "bridge_feature_create",
          { feature_id: "F-same-name", parent_task_id: root.data.task_id },
          meta,
        );
        expect(feature.isError, JSON.stringify(feature.data)).toBe(false);
        taskIds.push(root.data.task_id as string);
        expect(await harness.shutdown()).toBe(0);
      }
      expect(taskIds[0]).not.toBe(taskIds[1]);

      const [first, second] = workspaces.map(logRecords);
      for (const [index, records] of [first!, second!].entries()) {
        const text = JSON.stringify(records);
        expect(records.some((record) => record["feature_id"] === "F-same-name")).toBe(true);
        expect(text).toContain(taskIds[index]!);
        expect(text, "one worktree's log must not mention the other's task").not.toContain(
          taskIds[1 - index]!,
        );
        expect(new Set(records.map((record) => record["workspace"])).size).toBe(1);
      }
      expect(first![0]!["workspace"]).not.toBe(second![0]!["workspace"]);
    } finally {
      for (const harness of harnesses) await harness.shutdown();
      for (const workspace of workspaces) {
        rmSync(workspace, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
      }
    }
  }, 45_000);

  it("recovers a timed-out feature round after a bridge restart in the same runtime session", async () => {
    // A stand-in `claude` on PATH speaks the real stream-json protocol; no model is called.
    const workspace = mkdtempSync(join(tmpdir(), "bridge-timeout-e2e-"));
    const bin = join(workspace, "bin");
    mkdirSync(bin);
    const fakeCli = join(repoRoot, "claude", "claude-side", "test", "fixtures", "fake-claude-cli.mjs");
    const argvFile = join(workspace, "claude-argv.json");
    writeFileSync(join(bin, "claude"), `#!/bin/sh\nexec "${process.execPath}" "${fakeCli}" "$@"\n`, { mode: 0o755 });
    const home = workflowHome();
    const env = (mode: string): NodeJS.ProcessEnv => ({
      ...process.env,
      PATH: `${bin}${delimiter}${process.env["PATH"] ?? ""}`,
      FAKE_CLAUDE_MODE: mode,
      FAKE_CLAUDE_ARGV_FILE: argvFile,
      FAKE_CLAUDE_STDERR: "fake runtime warning: upstream slow\n",
      CLAUDE_CODEX_BRIDGE_HOME: home,
    });
    const db = join(workspace, ".bridge", "bridge.db");
    const first = new NativeHarness("codex", "allow", workspace, db, repoRoot, env("hang"));
    let second: NativeHarness | undefined;
    // Wave10: the published recovery scenario must carry the accepted call-time identity.
    const call = (client: NativeHarness, name: string, args: Record<string, unknown> = {}) =>
      client.callTool(name, args, nativeMeta("thread-timeout-e2e"));
    try {
      await first.initialize();
      const root = await call(first, "bridge_create_task", { spec: taskSpec() });
      await call(first, "bridge_claim_task", { task_id: root.data.task_id });
      await call(first, "bridge_set_state", { task_id: root.data.task_id, to: "WORKING" });
      await call(first, "bridge_feature_create", { feature_id: "F-e2e", parent_task_id: root.data.task_id });
      const identity = await bindFeature((name, args) => call(first, name, args), workspace, home, "F-e2e");
      const round = await call(first, "bridge_feature_run", {
        feature_id: "F-e2e",
        spec: {
          objective: "write the contract",
          scope: { paths: ["docs/contract/**"] },
          dependencies: [],
          expected_deliverable: "contract",
          verification_criteria: ["node --version runs"],
          max_turns: 32,
        },
        deadline_ms: 1_000,
        idempotency_key: "F-e2e:round-1",
        workflow_identity: identity,
      });
      expect(round.isError, JSON.stringify(round.data)).toBe(false);
      expect(round.data.task.state).toBe("FAILED");
      expect(round.data.error.code).toBe("TIMEOUT");
      const taskId = round.data.task.task_id as string;

      const failed = await call(first, "bridge_get_task", { task_id: taskId });
      expect(failed.data.attempts[0]).toMatchObject({ outcome: "TIMEOUT" });
      const [evidence] = failed.data.termination_evidence;
      expect(evidence).toMatchObject({ attempt: 0, termination_kind: "timeout", reason: "deadline" });
      expect(readFileSync(evidence.path, "utf8")).toContain("fake runtime warning");
      expect(JSON.stringify(failed.data)).not.toContain("fake runtime warning");
      expect(await first.shutdown()).toBe(0);

      second = new NativeHarness("codex", "allow", workspace, db, repoRoot, env("ok"));
      await second.initialize();
      // EOF may leave the durable instance active: follow the explicit restart protocol.
      const manager = (await call(second, "bridge_manager_status")).data.manager;
      const rebound = await call(second, "bridge_manager_resume_instance", {
        expected_epoch: manager.epoch, expected_generation: manager.instance_generation,
      });
      expect(rebound.isError, JSON.stringify(rebound.data)).toBe(false);
      expect((await call(second, "bridge_feature_get", { feature_id: "F-e2e" })).data.state).toBe("blocked");
      const request = {
        task_id: taskId,
        recover_timeout: true,
        deadline_ms: 4_500_000,
        max_turns: 120,
        idempotency_key: "F-e2e:timeout-1",
        workflow_identity: identity,
      };
      // R19-C02 through the real launcher: terminal TIMEOUT recovery without the ack is refused
      // before any worker, with the task's own workflow it resumes the same session.
      const { workflow_identity: _ack, ...unacknowledged } = request;
      const refused = await call(second, "bridge_resume_delegated_task", { ...unacknowledged, idempotency_key: "F-e2e:timeout-noack" });
      expect(refused.data.error).toMatchObject({ code: "WORKFLOW_REFUSED", details: { code: "WORKFLOW_ACK_REQUIRED" } });
      const resumed = await call(second, "bridge_resume_delegated_task", request);
      expect(resumed.isError, JSON.stringify(resumed.data)).toBe(false);
      expect(resumed.data).toMatchObject({
        task_id: taskId,
        recovered_attempt: 1,
        resumed_from_attempt: 0,
        same_execution_handle: true,
        recovery_mode: "timeout",
        deadline_ms: 4_500_000,
        state: "DONE",
      });
      const argv = (JSON.parse(readFileSync(argvFile, "utf8")) as { args: string[] }).args;
      expect(argv[argv.indexOf("--resume") + 1]).toBe("11111111-2222-4333-8444-555555555555");
      expect(argv[argv.indexOf("--max-turns") + 1]).toBe("120");

      const replay = await call(second, "bridge_resume_delegated_task", request);
      expect(replay.data.recovered_attempt).toBe(1);
      expect((await call(second, "bridge_feature_get", { feature_id: "F-e2e" })).data)
        .toMatchObject({ state: "awaiting_review", task_ids: [taskId] });
      expect((await call(second, "bridge_get_task", { task_id: taskId })).data.attempts).toHaveLength(2);

      for (const line of [...first.stdoutLines, ...second.stdoutLines]) {
        expect(JSON.parse(line)).toMatchObject({ jsonrpc: "2.0" });
      }

      // The diagnostics log of the same run separates the executor's deadline from the client
      // timeout and names the attempt that was recovered, without any transcript or payload.
      const records = logRecords(workspace);
      const timedOut = records.find(
        (record) => record["tool"] === "bridge_feature_run" && record["event"] === "call.finished",
      )!;
      expect(timedOut).toMatchObject({ outcome: "ok", code: "TIMEOUT", task_id: taskId });
      expect(timedOut["details"]).toMatchObject({ deadline_ms: 1_000, state: "FAILED" });
      const calls = records.filter(
        (record) => record["tool"] === "bridge_resume_delegated_task" && record["event"] === "call.finished",
      );
      // F-W19: the refused call without workflow_identity, then the recovery and its replay.
      expect(calls).toHaveLength(3);
      expect(calls[0]).toMatchObject({ outcome: "error", code: "WORKFLOW_REFUSED" });
      const recovered = calls.slice(1);
      expect(recovered[0]).toMatchObject({ task_id: taskId, attempt: 1 });
      expect(recovered[0]!["details"]).toMatchObject({
        deadline_ms: 4_500_000,
        max_turns: 120,
        recovery_mode: "timeout",
        resumed_from_attempt: 0,
        state: "DONE",
      });
      expect(JSON.stringify(records)).not.toContain("fake runtime warning");
      expect(JSON.stringify(records)).not.toContain("write the contract");
    } finally {
      await first.shutdown();
      const exit = second ? await second.shutdown() : 0;
      rmSync(workspace, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
      expect(exit, `second launcher stderr: ${second?.stderr.join("").slice(-1000) ?? ""}`).toBe(0);
    }
  }, 60_000);
});

for (const oldRuntime of [undefined, ...(process.env["W18_OLD_RUNTIME"] ? [process.env["W18_OLD_RUNTIME"]!] : [])]) {
  const legacy = oldRuntime !== undefined;
  // The old-runtime case is added only when an immutable 0.4.3 fixture is provided.
  it(`W18 ${legacy ? "real 0.4.3 migration" : "current launcher"}: close A then run B, preserve replay and privacy`, async () => {
    const workspace = mkdtempSync(join(tmpdir(), "bridge-close-e2e-"));
    const bin = join(workspace,"bin"); mkdirSync(bin);
    const fakeCli = join(repoRoot,"claude","claude-side","test","fixtures","fake-claude-cli.mjs");
    writeFileSync(join(bin,"claude"),`#!/bin/sh\nexec "${process.execPath}" "${fakeCli}" "$@"\n`,{mode:0o755});
    const env = {...process.env, PATH:`${bin}${delimiter}${process.env["PATH"] ?? ""}`,FAKE_CLAUDE_MODE:"ok",CLAUDE_CODEX_BRIDGE_HOME:workflowHome()};
    const db = join(workspace,".bridge","bridge.db");
    const oldLauncher = oldRuntime ? join(oldRuntime,"scripts","native-bridge-mcp.mjs") : launcher;
    const first = new NativeHarness("codex","allow",workspace,db,repoRoot,env,oldLauncher);
    let current: NativeHarness | undefined; let old: NativeHarness | undefined;
    const call = (client:NativeHarness,name:string,args:Record<string,unknown>={}) => client.callTool(name,args,nativeMeta("thread-close-e2e"));
    try {
      await first.initialize();
      const parent = (await call(first,"bridge_create_task",{spec:taskSpec()})).data.task_id;
      await call(first,"bridge_claim_task",{task_id:parent});
      expect((await call(first,"bridge_feature_create",{feature_id:"F-A",parent_task_id:parent})).isError).toBe(false);
      await call(first,"bridge_feature_wait_user",{feature_id:"F-A",question_id:"q1",question:"PRIVATE-CLOSURE-SENTINEL"});
      await first.terminate();
      current = new NativeHarness("codex","allow",workspace,db,repoRoot,env);
      await current.initialize();
      const args={feature_id:"F-A",outcome:"rejected",reason:"PRIVATE-CLOSURE-SENTINEL",decision_ref:"PRIVATE-CLOSURE-SENTINEL",idempotency_key:"close-A"};
      const closed = await call(current,"bridge_feature_close",args);
      expect(closed.isError,JSON.stringify(closed.data)).toBe(false);
      expect(closed.data.feature).toMatchObject({state:"rejected",question:{answer:null}});
      const next = (await call(current,"bridge_create_task",{spec:taskSpec()})).data.task_id;
      await call(current,"bridge_claim_task",{task_id:next});
      await call(current,"bridge_feature_create",{feature_id:"F-B",parent_task_id:next});
      const identityB = await bindFeature((name,a)=>call(current!,name,a),workspace,env.CLAUDE_CODEX_BRIDGE_HOME,"F-B");
      const run = await call(current,"bridge_feature_run",{feature_id:"F-B",spec:taskSpec(),deadline_ms:5000,idempotency_key:"B1",workflow_identity:identityB});
      expect(run.isError,JSON.stringify(run.data)).toBe(false); expect(run.data.task.state).toBe("DONE");
      expect((await call(current,"bridge_feature_close",args)).data.replayed).toBe(true);
      const status=(await call(current,"bridge_manager_status")).data;
      expect(status.manager.active_feature_id).toBe("F-B");
      expect(JSON.stringify(logRecords(workspace))).not.toContain("PRIVATE-CLOSURE-SENTINEL");
      await current.terminate(); current=undefined;
      if (oldRuntime) {
        old = new NativeHarness("codex","allow",workspace,db,repoRoot,env,oldLauncher);
        try {
          await old.initialize();
          const result = await call(old,"bridge_feature_get",{feature_id:"F-A"});
          expect(result.isError).toBe(true);
          expect(JSON.stringify(result.data)).toMatch(/schema_unsupported|schema 6|newer/);
        } catch (error) {
          expect(old.stderr.join("")+String(error)).toMatch(/schema_unsupported|schema 6|newer/);
        }
        await old.terminate(); old=undefined;
        // The historical library's unsafe initialize is reproduced ONLY on a disposable copy.
        const copy=join(workspace,"unsafe-copy.db"); copyFileSync(db,copy);
        const probe=spawnSync(process.execPath,["--input-type=module","-e",
          'const {SqliteStateStore}=await import(process.argv[1]); const s=new SqliteStateStore({path:process.argv[2],mode:"initialize"}); console.log(s.schemaVersion()); s.close();',
          join(oldRuntime,"shared/control-plane/dist/store/sqlite-store.js"),copy],{encoding:"utf8"});
        expect(probe.status,probe.stderr).toBe(0); expect(probe.stdout.trim()).toBe("5");
      }
    } finally {
      await first.terminate(); if(current) await current.terminate(); if(old) await old.terminate();
      rmSync(workspace,{recursive:true,force:true});
    }
  },30_000);
}
