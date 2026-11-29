import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { afterEach, describe, expect, it } from 'vitest';
// @ts-expect-error native launcher is a standalone JavaScript entry
import { readSourceIdentity } from './native-bridge-mcp.mjs';

const roots: string[] = [];
function root() {
  const path = mkdtempSync(join(tmpdir(), 'bridge-source-info-'));
  roots.push(path);
  writeFileSync(join(path, 'package.json'), JSON.stringify({ version: '8.4.2' }));
  return path;
}
afterEach(() => { for (const path of roots.splice(0)) rmSync(path, { recursive: true, force: true }); });

describe('loaded runtime source identity', () => {
  it('reports the installed manifest commit rather than inferring it from a name', () => {
    const path = root(), commit = 'a'.repeat(40);
    writeFileSync(join(path, 'runtime-manifest.json'), JSON.stringify({ runtime_id: '8.4.2-aaaaaaaaaaaa', source: { commit } }));
    expect(readSourceIdentity(path)).toEqual({ packageVersion: '8.4.2', runtimeId: '8.4.2-aaaaaaaaaaaa', sourceCommit: commit });
  });
  it('leaves installation identity unknown in a development checkout or with an unreadable manifest', () => {
    const path = root();
    const expected = { packageVersion: '8.4.2', runtimeId: null, sourceCommit: null };
    expect(readSourceIdentity(path)).toEqual(expected);
    writeFileSync(join(path, 'runtime-manifest.json'), '{broken');
    expect(readSourceIdentity(path)).toEqual(expected);
  });
});
