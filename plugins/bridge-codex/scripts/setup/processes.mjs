// Active use of a worktree, from Linux /proc or macOS ps/lsof. Evidence is a live process, never the presence or
// absence of SQLite -wal/-shm files: a crash can leave them behind and a clean close removes them.

import { readFileSync, readdirSync, readlinkSync, realpathSync, statSync } from "node:fs";
import { run } from "./common.mjs";
import { fileURLToPath } from "node:url";
import { randomBytes } from "node:crypto";
import { basename, dirname, isAbsolute, resolve, sep } from "node:path";

function realOrNull(path) {
  try {
    return realpathSync(path);
  } catch {
    return null;
  }
}

function isClient(base, argv) {
  let comm = "";
  try {
    comm = readFileSync(`${base}/comm`, "utf8").trim();
  } catch {
    /* process ended */
  }
  if (comm === "codex" || comm === "claude") return true;
  return argv.length > 1 && basename(argv[0]) === "node" && /(^|\/)codex(\.js)?$/u.test(argv[1]);
}

/** A short, content-free description: prompts in a worker's argv must never be printed. */
const sharedCodex = (argv) => argv.includes("app-server") && !argv.includes("--no-daemon");
const nativeWriter = (path) => /[\/]thread-writer-locks[\/][0-9a-f-]+\.lock$/u.test(path);

function describe(argv) {
  return basename(argv[0]);
}

/**
 * Processes of this user that use `root` now:
 *  - `bridge-mcp`: a bridge launcher whose workspace resolves to the root;
 *  - `client`: a Codex or Claude process whose working directory is the root;
 *  - `state-open`: any process holding a file below `<root>/.bridge/` open.
 *
 * `inspectClientWriters: false` is for plans that intentionally do not block on clients.
 * State holders, bridge processes and unreadable observations are still checked.
 * `supported: false` means observation is unsupported, restricted or incomplete.
 */
export function findActiveUse(root, { env = process.env, proc = "/proc", selfPid = process.pid, platform = process.platform, execute = run, inspectClientWriters = true } = {}) {
  if (env.CODEX_SANDBOX) {
    return { supported: false, reason: "running inside a Codex sandbox, which hides other processes", nextStep: "run the command outside the restricting sandbox on this host", entries: [] };
  }
  const inspection = env.CLAUDE_CODEX_BRIDGE_PROCESS_INSPECTION ?? "native";
  if (!["native", "sudo"].includes(inspection)) return unknown("invalid CLAUDE_CODEX_BRIDGE_PROCESS_INSPECTION", "use native (default) or sudo (Linux read-only observer)");
  if (inspection === "sudo") {
    if (platform !== "linux" || proc !== "/proc" || process.getuid() === 0) return unknown("sudo observation requires a non-root Linux installer using the host procfs");
    return privilegedLinuxObservation(root, { env, selfPid, execute, inspectClientWriters });
  }
  if (platform === "darwin") {
    // Background processes can start/exit between ps and lsof. Retry the entire
    // observation, never turn a partial snapshot into evidence of an idle workspace.
    let result;
    for (let attempt = 0; attempt < 3; attempt += 1) {
      result = findMacActiveUse(root, { env, selfPid, execute, inspectClientWriters });
      if (!result.transient) break;
    }
    const { transient, ...report } = result;
    return report;
  }
  if (platform !== "linux") return unknown(`active-use detection is not supported on ${platform}`, "use a supported Linux or macOS host");
  let names;
  try {
    names = readdirSync(proc).filter((name) => /^\d+$/u.test(name));
  } catch {
    return unknown(`Linux process information at ${proc} is unavailable`, "run outside the restricting sandbox with a readable procfs mount");
  }
  const canonicalRoot = realOrNull(root) ?? resolve(root);
  const stateDirectory = `${canonicalRoot}${sep}.bridge${sep}`;
  const uid = typeof process.getuid === "function" ? process.getuid() : undefined;
  const entries = [];
  let unreadable = 0;
  const clientWriters = [];
  for (const name of names) {
    const pid = Number(name);
    if (pid === selfPid) continue;
    const base = `${proc}/${name}`;
    try {
      if (uid !== undefined && statSync(base).uid !== uid) continue;
    } catch (error) {
      if (error.code !== "ENOENT" && error.code !== "ESRCH") unreadable += 1;
      continue;
    }
    const initialIdentity = linuxProcessIdentity(base);
    let argv;
    try {
      argv = readFileSync(`${base}/cmdline`, "utf8").split("\0").filter((arg) => arg.length > 0);
    } catch (error) {
      if (error.code !== "ENOENT" && error.code !== "ESRCH") unreadable += 1;
      continue;
    }
    if (argv.length === 0) continue;
    let cwd = null;
    try {
      cwd = realpathSync(`${base}/cwd`);
    } catch (error) {
      if (error.code === "EACCES" || error.code === "EPERM") unreadable += 1;
    }
    const kinds = [];
    const writerPaths = [];
    const launcher = argv.findIndex((arg) => basename(arg) === "native-bridge-mcp.mjs");
    if (launcher >= 0 && cwd !== null) {
      const flag = argv.indexOf("--workspace", launcher);
      const workspace = flag > 0 && argv[flag + 1] !== undefined ? resolve(cwd, argv[flag + 1]) : cwd;
      if ((realOrNull(workspace) ?? workspace) === canonicalRoot) kinds.push("bridge-mcp");
    }
    const client = isClient(base, argv);
    if (cwd === canonicalRoot && client) kinds.push("client");
    try {
      for (const fd of readdirSync(`${base}/fd`)) {
        let target;
        try {
          target = readlinkSync(`${base}/fd/${fd}`);
        } catch (error) {
          if (error.code !== "ENOENT" && error.code !== "ESRCH") unreadable += 1;
          continue;
        }
        if (inspectClientWriters && client && sharedCodex(argv) && cwd !== canonicalRoot && nativeWriter(target)) writerPaths.push(target);
        if (target.startsWith(stateDirectory)) {
          if (!kinds.includes("state-open")) kinds.push("state-open");
        }
      }
    } catch (error) {
      if (error.code === "EACCES" || error.code === "EPERM") unreadable += 1;
    }
    if (writerPaths.length) {
      const homes = new Set(writerPaths.map(path => dirname(dirname(path))));
      clientWriters.push({pid, home: homes.size === 1 ? [...homes][0] : null,
        writer_ids: [...new Set(writerPaths.map(path => basename(path, ".lock")))], identity: initialIdentity});
    }
    if (kinds.length > 0) entries.push({ pid, kinds, command: describe(argv) });
  }
  // Resolve procfs visibility first: this lets the updater use the privileged reader,
  // rather than masking permission failures with a shared-writer refusal.
  if (unreadable > 0) return { ...unknown("some same-user process information could not be read", "close project clients; if host procfs remains restricted, authorize sudo -v in your terminal, then rerun with CLAUDE_CODEX_BRIDGE_PROCESS_INSPECTION=sudo (read-only observer; never sudo the installer)"), entries, unreadable };
  if (!attributeLinuxWriters(canonicalRoot, clientWriters, entries, {env, execute, proc}))
    return {...unknownWriter(), entries, unreadable};
  return { supported: true, entries, unreadable };
}


function linuxProcessIdentity(base) {
  try {
    const raw = readFileSync(`${base}/stat`, "utf8");
    const start = raw.slice(raw.lastIndexOf(")") + 2).trim().split(/\s+/u)[19];
    return /^\d+$/u.test(start ?? "") ? `${statSync(base).uid}:${start}` : null;
  } catch { return null; }
}

const writerId = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/u;
function validWriter(writer) {
  return writer && Number.isSafeInteger(writer.pid) && writer.pid > 0 &&
    typeof writer.home === "string" && isAbsolute(writer.home) &&
    Array.isArray(writer.writer_ids) && writer.writer_ids.length > 0 && writer.writer_ids.length <= 1000 &&
    writer.writer_ids.every(id => typeof id === "string" && writerId.test(id));
}

/** Socket RPC stays unprivileged even when procfs needed sudo. No turns or mutations. */
function attributeLinuxWriters(root, writers, entries, {env, execute, proc = "/proc"}) {
  for (const writer of writers) {
    const base = `${proc}/${writer.pid}`;
    if (!validWriter(writer) || !writer.identity || linuxProcessIdentity(base) !== writer.identity) return false;
    let observation, report;
    try {
      observation = execute("python3", ["-I", "-S", fileURLToPath(new URL("./codex-writer-workspaces.py", import.meta.url))],
        {env, input: JSON.stringify({home: writer.home, root, pid: writer.pid, writer_ids: writer.writer_ids}), timeoutMs: 15000});
      report = JSON.parse(observation.stdout);
    } catch { return false; }
    if (observation.error || observation.signal || observation.status !== 0 || observation.stderr?.trim() ||
        report?.supported !== true || typeof report.active !== "boolean" || linuxProcessIdentity(base) !== writer.identity) return false;
    if (report.active) {
      const entry = entries.find(entry => entry.pid === writer.pid);
      if (entry) { if (!entry.kinds.includes("client")) entry.kinds.push("client"); }
      else entries.push({pid: writer.pid, kinds: ["client"], command: "codex"});
    }
  }
  return true;
}

function unknownWriter() {
  return { ...unknown("a shared Codex server outside this worktree has open native conversation writers; its cwd does not establish which worktrees it owns", "finish affected client work and release its conversations normally, then retry; do not delete writer locks or automatically stop a shared daemon"), code: "CLIENT_WORKSPACE_UNKNOWN" };
}

function unknown(reason, nextStep = "run outside the restricting sandbox; ensure process inspection is permitted, then retry") {
  return { supported: false, reason, nextStep, entries: [] };
}

/** ps supplies the completeness baseline; lsof uses NUL fields so spaces are data. */
function findMacActiveUse(root, { env, selfPid, execute, inspectClientWriters }) {
  const uid = process.getuid();
  const probe = (command, args) => execute(command, args, { env, timeoutMs: 15_000 });
  const snapshot = () => {
    const result = probe("/bin/ps", ["-ww", "-axo", "uid=,pid=,comm="]);
    if (result.error || result.status !== 0 || result.stderr.trim()) return null;
    const rows = new Map();
    for (const line of result.stdout.split("\n").filter((line) => line.trim())) {
      const match = /^\s*(\d+)\s+(\d+)\s+(.+)$/u.exec(line);
      if (!match) return null;
      if (Number(match[1]) === uid && Number(match[2]) !== result.pid) rows.set(Number(match[2]), match[3]);
    }
    // An empty or filtered process list is not evidence of an idle worktree.
    return rows.has(selfPid) ? rows : null;
  };
  const before = snapshot();
  if (!before) return unknown("macOS ps could not enumerate processes (permission, sandbox or incomplete output)");
  const files = probe("/usr/sbin/lsof", ["-nP", "-a", "-u", String(uid), "-F0pcfn"]);
  if (files.error || files.status !== 0 || files.stderr.trim()) {
    return unknown("macOS lsof could not inspect process files completely", "run outside the restricting sandbox and ensure /usr/sbin/lsof can inspect this user's processes");
  }
  const parsed = parseMacFiles(files.stdout);
  if (!parsed.records) return parsed;
  const records = parsed.records;
  const after = snapshot();
  if (!after) return unknown("macOS ps could not verify the process snapshot");
  const canonicalRoot = realOrNull(root) ?? resolve(root);
  const stateDirectory = `${canonicalRoot}${sep}.bridge${sep}`;
  const entries = [];
  for (const [pid, command] of after) {
    if (pid === selfPid) continue;
    let info = records.get(pid);
    if (!before.has(pid) || before.get(pid) !== command || !info?.cwd) {
      // Observe late arrivals individually: unrelated background activity need not
      // stop setup, but every surviving PID still needs a complete observation.
      const detail = probe("/usr/sbin/lsof", ["-nP", "-a", "-u", String(uid), "-p", String(pid), "-F0pcfn"]);
      const identity = probe("/bin/ps", ["-ww", "-p", String(pid), "-o", "uid=,pid=,comm="]);
      if (!identity.error && !identity.signal && identity.status === 1 && !identity.stdout.trim() && !identity.stderr.trim()) continue;
      const match = /^\s*(\d+)\s+(\d+)\s+([^\n]+)\n?$/u.exec(identity.stdout);
      if (identity.error || identity.signal || identity.status !== 0 || identity.stderr.trim() ||
          !match || Number(match[1]) !== uid || Number(match[2]) !== pid || match[3] !== command) {
        return { ...unknown(`macOS process ${pid} changed identity during inspection; retry the command`), transient: true };
      }
      if (detail.error || detail.signal || detail.status !== 0 || detail.stderr.trim()) {
        return unknown(`macOS lsof could not inspect surviving process ${pid}`);
      }
      const fresh = parseMacFiles(detail.stdout);
      if (!fresh.records) return fresh;
      info = fresh.records.get(pid);
      if (!info?.cwd) return unknown(`macOS process ${pid} has no readable working directory`);
    }
    const cwd = realOrNull(info.cwd);
    if (!cwd) return unknown("macOS reported a working directory that cannot be resolved");
    const kinds = [];
    const program = basename(command);
    if (inspectClientWriters && /^codex(?:$|-)/u.test(program) && cwd !== canonicalRoot && info.paths.some(nativeWriter)) {
      const args = probe("/bin/ps", ["-ww", "-p", String(pid), "-o", "args="]);
      if (args.error || args.status !== 0 || args.stderr.trim() || !args.stdout.trim()) return { ...unknown("macOS could not identify a native conversation writer; retry the command"), transient: true };
      if (/(?:^|\s)app-server(?:\s|$)/u.test(args.stdout) && !/(?:^|\s)--no-daemon(?:\s|$)/u.test(args.stdout)) {
        const writers = info.paths.filter(nativeWriter);
        const homes = new Set(writers.map(path => dirname(dirname(path))));
        if (homes.size !== 1) return { ...unknownWriter(), entries };
        const input = JSON.stringify({ home: [...homes][0], root: canonicalRoot, pid,
          writer_ids: writers.map(path => basename(path, ".lock")) });
        const observation = execute("python3", ["-I", "-S", fileURLToPath(new URL("./codex-writer-workspaces.py", import.meta.url))],
          { env, input, timeoutMs: 15000 });
        let report;
        try { report = JSON.parse(observation.stdout); } catch { /* fail closed */ }
        if (observation.error || observation.signal || observation.status !== 0 || observation.stderr?.trim() ||
            report?.supported !== true || typeof report.active !== "boolean") return { ...unknownWriter(), entries };
        if (report.active) kinds.push("client");
      }
    }
    if (cwd === canonicalRoot && /^(codex|claude)(?:$|-)/u.test(program)) kinds.push("client");
    if (info.paths.some((path) => path.startsWith(stateDirectory))) kinds.push("state-open");
    if (/^node(?:$|-)/u.test(program)) {
      const args = probe("/bin/ps", ["-ww", "-p", String(pid), "-o", "args="]);
      if (args.error || args.status !== 0 || args.stderr.trim() || !args.stdout.trim()) {
        return { ...unknown("macOS could not read a live Node process's arguments; retry the command"), transient: true };
      }
      const line = args.stdout.replace(/\n$/u, "");
      if (cwd === canonicalRoot && /(?:^|[\s/])codex(?:\.js)?(?:\s|$)/u.test(line)) kinds.push("client");
      if (cwd === canonicalRoot && /(?:^|[\s/])\.bridge-project\/entry\.mjs(?:\s|$)/u.test(line)) kinds.push("bridge-mcp");
      if (/(?:^|[\s/])native-bridge-mcp\.mjs(?:\s|$)/u.test(line)) {
        if (cwd === canonicalRoot) {
          kinds.push("bridge-mcp");
        } else {
          // ps flattens argv. Consider every possible end of each workspace
          // argument. If none resolves here, this bridge cannot use this root.
          // If a whitespace-containing value could point here, refuse to guess.
          for (const workspace of line.matchAll(/(?:^|\s)--workspace (?=([\s\S]+))/gu)) {
            const value = workspace[1];
            const boundaries = [...value.matchAll(/\s/gu)].map((match) => match.index);
            if (boundaries.length > 256) return unknown("macOS bridge arguments are too ambiguous to inspect safely");
            const possible = [...boundaries, value.length].some((end) => {
              const path = resolve(cwd, value.slice(0, end));
              return (realOrNull(path) ?? path) === canonicalRoot;
            });
            if (!possible) continue;
            if (boundaries.length) return unknown("macOS ps cannot unambiguously resolve a bridge workspace argument containing whitespace");
            kinds.push("bridge-mcp");
            break;
          }
        }
      }
    }
    if (kinds.length) entries.push({ pid, kinds, command: program });
  }
  return { supported: true, entries, unreadable: 0 };
}

/** Strict lsof -F0pcfn reader, shared by full and per-PID observations. */
function parseMacFiles(output) {
  if (!output.endsWith("\0\n")) return unknown("macOS lsof returned truncated output");
  const records = new Map();
  let record = null;
  let fd = null;
  for (const raw of output.split("\0")) {
    const field = raw.replace(/^\n/u, "");
    if (!field) continue;
    if (field[0] === "p") {
      if (!/^p\d+$/u.test(field)) return unknown("macOS lsof returned an invalid process record");
      record = { cwd: null, paths: [] };
      records.set(Number(field.slice(1)), record);
      fd = null;
    } else if (field[0] === "f") {
      fd = field.slice(1);
      if (fd === "NOFD") return unknown("macOS lsof could not read a process file descriptor table");
    } else if (field[0] === "n" && record) {
      const path = field.slice(1);
      if (fd === "cwd") record.cwd = path;
      record.paths.push(path);
    } else if (field[0] !== "c") {
      return unknown("macOS lsof returned incomplete or unexpected fields");
    }
  }
  return { records };
}

/** Opt-in only. The privileged interpreter executes a fixed, self-contained reader;
 * npm/git/build/project writes remain in this unprivileged parent. No saved report accepted.
 */
function privilegedLinuxObservation(root, { env, selfPid, execute, inspectClientWriters }) {
  const canonicalRoot = realOrNull(root);
  const uid = process.getuid();
  const nextStep = "close project clients; run sudo -v in your terminal and retry with CLAUDE_CODEX_BRIDGE_PROCESS_INSPECTION=sudo; if inspection is still incomplete, keep the refusal and diagnose host permissions";
  if (!canonicalRoot) return unknown("cannot resolve workspace for process observation", nextStep);
  const nonce = randomBytes(16).toString("hex");
  let result;
  try {
    const code = readFileSync(new URL("./process-observer.py", import.meta.url), "utf8");
    // -I ignores PYTHONPATH/user packages; -S suppresses site startup; absolute binaries
    // and argv (no shell) avoid PATH lookup or workspace/module execution as root.
    result = execute("/usr/bin/sudo", ["-n", "--", "/usr/bin/python3", "-I", "-S", "-c", code,
      String(uid), String(selfPid), canonicalRoot, nonce], { env, cwd: "/", timeoutMs: 15000 });
  } catch {
    return unknown("read-only privileged process observer unavailable", nextStep);
  }
  if (result.error || result.signal || result.status !== 0 || result.stderr.trim() || result.stdout.length > 1024 * 1024) {
    return unknown("read-only privileged process observer failed or needs sudo authorization", nextStep);
  }
  let report;
  try { report = JSON.parse(result.stdout); } catch { return unknown("invalid process observation", nextStep); }
  const kinds = new Set(["bridge-mcp", "client", "state-open"]);
  if (!report || report.format !== "bridge-process-observation/v1" || report.observer_euid !== 0 ||
      report.uid !== uid || report.installer_pid !== selfPid || report.root !== canonicalRoot || report.nonce !== nonce ||
      typeof report.supported !== "boolean" ||
      (report.client_workspace_unknown !== undefined && typeof report.client_workspace_unknown !== "boolean") || !Number.isSafeInteger(report.unreadable) || report.unreadable < 0 ||
      !Array.isArray(report.entries) || report.entries.length > 10000 ||
      report.entries.some(entry => !entry || !Number.isSafeInteger(entry.pid) || entry.pid <= 0 || entry.pid === selfPid ||
        entry.command !== "process" || !Array.isArray(entry.kinds) || entry.kinds.length < 1 || entry.kinds.length > 3 ||
        entry.kinds.some(kind => !kinds.has(kind)))) {
    return unknown("invalid or mismatched process observation", nextStep);
  }
  // The privileged IPC carries only bounded writer metadata. Never expose it in
  // the public result, nor load the socket reader into the root interpreter.
  if (report.client_writers !== undefined && (!Array.isArray(report.client_writers) || report.client_writers.length > 1000 ||
      report.client_writers.some(writer => !validWriter(writer) || writer.pid === selfPid ||
        typeof writer.start_time !== "string" || !/^\d+$/u.test(writer.start_time)) ||
      (report.client_writers.length > 0 && report.client_workspace_unknown !== true)))
    return unknown("invalid or mismatched process observation", nextStep);
  const entries = report.entries.map(({ pid, kinds, command }) => ({ pid, kinds, command }));
  if (!report.supported || report.unreadable !== 0) return { ...unknown("privileged process observation is incomplete", nextStep), entries, unreadable: report.unreadable };
  if (inspectClientWriters && report.client_workspace_unknown) {
    const writers = (report.client_writers ?? []).map(writer => ({...writer, identity: `${uid}:${writer.start_time}`}));
    if (!writers.length || !attributeLinuxWriters(canonicalRoot, writers, entries, {env, execute}))
      return {...unknownWriter(), entries, unreadable: 0};
  }
  return { supported: true, entries, unreadable: 0, observer: "sudo-read-only" };
}
