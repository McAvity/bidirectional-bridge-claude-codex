"""Bind hcom rounds to F-W20 maps; all Git checks are read-only.

This adapter adds no scheduler, state format, checkout creation or permissions.
Dispatch checks the agreed starting checkout; acceptance checks delivered commits.
"""
from pathlib import Path
import re
import sys

sys.dont_write_bytecode = True
import multi_repo as M


class Refusal(ValueError):
    def __init__(self, code, details=None):
        super().__init__(code)
        self.details = details


def require(condition, code, details=None):
    if not condition:
        raise Refusal(code, details)


def load(c):
    """Validate frozen bytes and correlation, without requiring completed/live checkouts."""
    ref = c.get('repo_map')
    require(isinstance(ref, dict) and set(ref) == {'path', 'sha256'} and
            isinstance(ref['path'], str) and Path(ref['path']).is_absolute() and
            isinstance(ref['sha256'], str) and re.fullmatch('[0-9a-f]{64}', ref['sha256']),
            'REPO_MAP_REFERENCE_INVALID')
    try:
        m, _ = M.read_map(ref['path'], ref['sha256'])
    except (M.InputError, OSError, ValueError, TypeError) as e:
        raise Refusal('REPO_MAP_INVALID', str(e)) from e
    p = m['parent']
    require(m['feature'] == c['feature_id'] and m['task'] == c['task_id'] and
            p['root'] == c['workspace'] and p['base'] == c['base_commit'] and
            p['ledger_dir'] == c['ledger_dir'].rstrip('/') + '/', 'REPO_MAP_MISMATCH')
    scopes = p['scope'] + [g for e in m['repos'].values() for g in e.get('scope', [])]
    actual = c['write_scope']
    # The only extra grant is the exact ignored report path in the parent.
    require(all(M.portable(g, M.BOUNDS['glob']) for g in actual) and
            len(set(actual)) == len(actual) and set(scopes) <= set(actual) and
            set(actual) - set(scopes) <= {c['report_path']}, 'REPO_SCOPE_MISMATCH')
    require(all(e.get('git_dir') for e in m['repos'].values() if e['role'] == 'write'),
            'REPO_CHECKOUT_IDENTITY_REQUIRED')
    require(all(e.get('digest') for e in m['repos'].values() if e['role'] == 'read'),
            'REPO_READ_DIGEST_REQUIRED')
    return m


def scope_is_mapped(scope, m):
    """Only a literal child scope gets the alias exception, never a parent wildcard."""
    return any(e['role'] == 'write' and scope in e['scope'] and
               scope.startswith(e['alias'] + '/') for e in m['repos'].values())


def preflight(c):
    m = load(c)
    try:
        result = M.preflight(m)
        failures = []
        if not result['ok']:
            failures.append({'environment': result})
        p = m['parent']
        if M.git_out(p['root'], 'rev-parse', 'HEAD').strip() != p['base']:
            failures.append('parent HEAD differs from the frozen starting base')
        if M.dirt_record(p['root']) != p.get('baseline', {}):
            failures.append('parent dirt differs from the frozen starting baseline')
        for rid, e in m['repos'].items():
            if e['role'] != 'write':
                continue
            if M.git_out(e['realpath'], 'rev-parse', 'HEAD').strip() != e['base']:
                failures.append(f'{rid}: HEAD differs from the frozen starting base')
            if M.dirt_record(e['realpath']) != e.get('baseline', {}):
                failures.append(f'{rid}: dirt differs from the frozen starting baseline')
            # Even a permitted external alias cannot authorize a further escape from that repo.
            for g in e['scope']:
                target = (Path(p['root']) / g).resolve()
                if not M.inside(str(target), e['realpath']):
                    failures.append(f'{rid}: scope resolves outside the mapped repository')
        require(not failures, 'REPO_PREFLIGHT_FAILED', failures)
        return result
    except (M.GitError, OSError) as e:
        raise Refusal('REPO_PREFLIGHT_FAILED', str(e)) from e


def acceptance_issues(c, delivered):
    """Reuse the Git receipt for COMPLETE only; PARTIAL can lack a final sidecar."""
    m = load(c)
    if delivered['status'] != 'COMPLETE':
        return None
    try:
        environment = M.preflight(m)
        result = M.check_receipt(m, delivered['summary'])
        if not environment['ok']:
            result['findings'].append({'environment': environment})
        # F-W20 permits an optional integration record. A hcom COMPLETE multi-repo round
        # must identify the tested set; the parent revision is the local-v1 HEAD.
        lines = delivered['summary'].splitlines()
        sidecar = M.REPOS_RE.fullmatch(lines[1]) if len(lines) > 1 else None
        delivery = M.DELIVERY_RE.fullmatch(lines[0]) if lines else None
        if sidecar and delivery and not result['findings']:
            shown = M.git(m['parent']['root'], 'show', f'{delivery[2]}:{sidecar[1]}')
            errs, manifest = M.validate_manifest(shown.stdout)
            if errs or not manifest or not manifest.get('integration', {}).get('checks'):
                result['findings'].append('multi-repo COMPLETE requires the tested integration set and checks')
        if result['findings'] or result['outcome'] != 'COMPLETE':
            return result
        return None
    except (M.GitError, M.InputError, OSError, ValueError, TypeError) as e:
        return {'findings': [str(e)], 'outcome': 'PARTIAL'}
