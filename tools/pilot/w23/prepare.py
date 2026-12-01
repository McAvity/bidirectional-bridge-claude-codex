#!/usr/bin/env python3
"""Prepare disposable parent/source repositories and a pinned candidate workflow; no models."""
import argparse
import json
from pathlib import Path
import shutil
import subprocess
import os


def run(cmd, cwd, env=None):
    p = subprocess.run(cmd, cwd=cwd, env=env, text=True, capture_output=True, check=True)
    return p.stdout.strip()


def git(root, *args):
    return run(['git', '-C', str(root), *args], root)


def write(root, name, text):
    p = root / name
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(text)


def repository(root):
    root.mkdir()
    run(['git', 'init', '-q', '-b', 'main'], root)
    git(root, 'config', 'user.name', 'Synthetic pilot')
    git(root, 'config', 'user.email', 'pilot@example.invalid')


def prepare(dest, package):
    dest = dest.resolve()
    if dest.exists():
        raise ValueError('destination already exists; preserve the previous run')
    package = package.resolve()
    # Verify the candidate before writing fixture data.
    verified = json.loads(run(['node', str(package / 'scripts/workflow.mjs'), 'verify-plugin', '--json'], package))
    if not verified.get('ok'):
        raise ValueError('candidate workflow did not verify')
    dest.mkdir(parents=True, mode=0o700)
    candidate = dest / 'entry'
    shutil.copytree(package, candidate)
    source, project = dest / 'source-lib', dest / 'project'
    repository(source)
    write(source, '.gitignore', '__pycache__/\n')
    write(source, 'numbers.py', 'def add(a, b):\n    raise NotImplementedError\n')
    git(source, 'add', 'numbers.py', '.gitignore')
    git(source, 'commit', '-qm', 'Synthetic dependency baseline')
    source_base = git(source, 'rev-parse', 'HEAD')
    repository(project)
    write(project, '.gitignore', '__pycache__/\n.hcom-work/\n')
    write(project, 'render.py', 'def render(a, b):\n    raise NotImplementedError\n')
    git(project, 'add', '.')
    git(project, 'commit', '-qm', 'Synthetic parent baseline')
    git(project, 'switch', '-qc', 'feature-demo')
    env = dict(os.environ, CLAUDE_CODEX_BRIDGE_HOME=str(dest / 'store'))
    begun = json.loads(run(['node', str(candidate / 'scripts/workflow.mjs'), 'begin',
                           '--feature-id', 'F-demo', '--json'], project, env))
    if begun.get('code') != 'BEGUN':
        raise ValueError(f'workflow begin refused: {begun.get("code")}')
    feature = 'docs/features/F-demo'
    write(project, feature + '/brief.md', '''# F-demo — addition display
Implement a small parent display backed by a separate numbers library. Work locally.
Stage 1: child add(2,3) returns 5; parent render(2,3) returns "5".
Stage 2: authorized correction of the display interface: render returns "total: 5";
child rejects bool arguments with TypeError. Preserve stage 1 arithmetic.
Stage 3: add subtract(a,b) in child and render_difference(a,b) in parent with the
same prefix and bool rejection. Add meaningful unittest coverage of combined versions.
These are controlled successive contracts in this pilot, not hidden reviewer findings.
One delivery per stage, review and continue without asking the user between stages.
Final user acceptance is outside this pilot. No push, merge, publishing or deployment.
''')
    write(project, feature + '/design.md', f'''# Design
Parent owns render.py and tests/test_render.py. Dependency repo ID numbers has source
{source}, base {source_base}, integration target main. Prepare an isolated checkout
under the parent; source checkout stays unchanged. Python loads the dependency by its
actual task alias, never through an unrelated installed module named numbers.
Stage 1/2/3 are sequential contracts in one execution; retain prepared checkouts on
continuation. Commit code separately from ledger/evidence where required by workflow.
''')
    write(project, feature + '/decisions/01.md', '''# Synthetic pilot execution authority
Approved as an operator-controlled test under F-W23 implementation authorization.
Implement the three stages, local commits, tests, independent coordinator review and
in-scope corrections. Up to 3 worker dispatches, 25 minutes each, 90 minutes total.
Existing accounts only; no new API keys, purchases, global settings, permission bypass,
new models, live-project changes, push/merge/release or final feature acceptance.
Native coordinator uses the supplied candidate workflow; worker session is retained.
''')
    tasks=[]
    for i in range(1,4):
        rel=f'work-items/DEMO-0{i}.md'; tasks.append(rel)
        write(project, rel, f'# DEMO-0{i}\nStatus: planned.\nImplement stage {i} from docs/features/F-demo/brief.md.\n'
              + ('Depends on preceding received stage.\n' if i>1 else '')
              + f'Ledger: docs/features/F-demo/execution/DEMO-0{i}/01.md.\n')
    write(project, feature + '/feature.json', json.dumps({'schema_version':1,'feature_id':'F-demo',
          'phase':'execution','brief':feature+'/brief.md','design':feature+'/design.md',
          'tasks':tasks,'context_files':[],'latest_decision':feature+'/decisions/01.md'},indent=2)+'\n')
    git(project, 'add', '.')
    git(project, 'commit', '-qm', 'Synthetic authorized feature with pinned candidate workflow')
    resolved=json.loads(run(['node', str(candidate / 'scripts/workflow.mjs'), 'resolve',
                            '--feature', 'F-demo','--entry','feature-execute','--json'],project,env))
    manifest={'project':str(project),'source':str(source),'source_base':source_base,
              'entry':str(candidate),'store':str(dest/'store'), 'state_home':str(dest/'state'),
              'instructions':resolved.get('instructions'),'bundle':resolved.get('bundle')}
    (dest/'pilot.json').write_text(json.dumps(manifest,indent=2)+'\n')
    return manifest


if __name__ == '__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--run',type=Path,required=True)
    parser.add_argument('--package',type=Path,required=True)
    args=parser.parse_args()
    print(json.dumps(prepare(args.run,args.package),indent=2))
