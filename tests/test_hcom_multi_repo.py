"""hcom contract/receipt CLI over disposable real Git repositories; no model calls."""
import copy
from datetime import datetime, timezone
import hashlib
import json
from pathlib import Path
import subprocess
import sys
from types import SimpleNamespace
import unittest
from unittest.mock import patch

import test_multi_repo as M

SCRIPTS = Path(__file__).resolve().parents[1] / '.agents/skills/feature-execute/scripts'
HELPER = SCRIPTS / 'hcom_state.py'


class HcomMultiRepoTests(M.Delivers, M.World):
    def setUp(self):
        super().setUp()
        self.c = copy.deepcopy(self.standard())
        self.base = self.c['parent']['base']
        self.state = self.root / 'state'
        self.hw = self.parent / '.hcom-work'
        self.hw.mkdir()
        exclude = Path(M.out(self.parent, 'rev-parse', '--git-path', 'info/exclude'))
        with exclude.open('a') as f:
            f.write('/.hcom-work/\n')
        self.worker = self.root / 'bundle/claude'
        (self.worker / 'skills/feature-execute').mkdir(parents=True)
        (self.worker / 'skills/feature-execute/SKILL.md').write_text('Synthetic fixture')
        self.session = self.root / 'session.json'
        self.refresh_session()
        self.hc = {'feature_id': M.FEATURE, 'task_id': M.TASK, 'round': 1,
                   'workspace': str(self.parent), 'workflow_identity': 'sha256:' + 'a' * 64,
                   'worker_root': str(self.worker), 'workflow_bundle': str(self.worker.parent),
                   'base_commit': self.base, 'objective': 'Change parent and children',
                   'write_scope': self.map_scope(),
                   'checks': [{'id': 'integration', 'command': 'python3 check.py'}],
                   'ledger_dir': M.LEDGER_DIR.rstrip('/'), 'report_path': '.hcom-work/report-1.json'}
        self.set_map()
        self.cli('init', '--workflow-identity', self.hc['workflow_identity'], '--worker-root', str(self.worker))
        self.cli('bind', '--session-file', str(self.session))

    def refresh_session(self):
        self.session.write_text(json.dumps({'name': 'worker-one', 'session_id': 'native-one',
            'directory': str(self.parent), 'tool': 'claude', 'status': 'listening',
            'hooks_bound': True, 'process_bound': True,
            'workflow_readiness': {'checked_at': datetime.now(timezone.utc).isoformat(),
                'terminal': {'ready': True, 'prompt_empty': True, 'input_text': ''}}}))

    def map_scope(self):
        return self.c['parent']['scope'] + [g for e in self.c['repos'].values() for g in e.get('scope', [])]

    def set_map(self, name='map-1.json'):
        path = self.hw / name
        path.write_text(json.dumps(self.c))
        self.hc['repo_map'] = {'path': str(path), 'sha256': M.file_sha(path)}

    def cli(self, command, *args, ok=True):
        p = subprocess.run([sys.executable, str(HELPER), command, '--workspace', str(self.parent),
            '--feature', M.FEATURE, '--state', str(self.state), *args], env=M.ENV,
            capture_output=True, text=True, timeout=30)
        result = json.loads(p.stdout)
        self.assertEqual(p.returncode, 0 if ok else 2, (p.stdout, p.stderr))
        self.assertEqual(result['ok'], ok)
        return result

    def save_contract(self):
        path = self.hw / f'contract-{self.hc["round"]}.json'
        path.write_text(json.dumps(self.hc))
        return path

    def stateless(self, action, ok=True, *extra):
        path = self.save_contract()
        return self.cli(action, '--contract', str(path), '--contract-sha256', M.file_sha(path), *extra, ok=ok)

    def prepare(self, ok=True):
        self.refresh_session()
        return self.cli('prepare', '--contract', str(self.save_contract()), '--session-file', str(self.session), ok=ok)

    def report(self, summary, status='COMPLETE'):
        return {k: self.hc[k] for k in ('feature_id', 'task_id', 'round', 'workflow_identity')} | {
            'summary': summary, 'status': status, 'blocker': None if status == 'COMPLETE' else 'Dependency unavailable',
            'changed_scope': ['app/x.txt'], 'remaining_risks': [],
            'verification_results': [{'check_id': 'integration', 'result': 'passed' if status == 'COMPLETE' else 'not_run'}]}

    def write_report(self, report):
        path = self.parent / self.hc['report_path']
        path.write_text(json.dumps(report))
        return path

    def receipt(self, report, decision='accepted', ok=True):
        return self.cli('receipt', '--report', str(self.write_report(report)), '--decision', decision,
                        '--note', 'Independent fixture check', ok=ok)

    def test_prepare_and_explicit_worker_preflight_then_complete_receipt_and_close(self):
        self.assertTrue(self.stateless('preflight')['preflight']['ok'])
        self.assertTrue(self.prepare()['dispatch_permitted'])
        self.cli('sent', '--event-id', '1')
        summary, _ = self.deliver()
        report = self.report(summary)
        self.assertIn('report', self.stateless('report-template'))  # not a dispatch HEAD check
        path = self.write_report(report)
        self.assertTrue(self.stateless('validate-report', True, '--report', str(path))['acceptable'])
        self.receipt(report)
        self.assertTrue(self.cli('close-check', '--session-file', str(self.session))['shutdown_permitted'])

    def test_prepare_refuses_stale_parent_base_and_preserves_no_round(self):
        M.commit(self.parent, {'app/x.txt': 'later parent'})
        self.assertEqual(self.prepare(ok=False)['code'], 'REPO_PREFLIGHT_FAILED')
        self.assertEqual(self.cli('status')['state']['rounds'], [])

    def test_prepare_refuses_child_dirt_branch_and_later_head(self):
        child = self.parent / self.c['repos']['child-a']['alias']
        M.write(child / 'src/dirty.txt', 'dirt')
        self.assertEqual(self.prepare(ok=False)['code'], 'REPO_PREFLIGHT_FAILED')
        (child / 'src/dirty.txt').unlink()
        M.git(child, 'checkout', '-b', 'foreign')
        self.assertEqual(self.prepare(ok=False)['code'], 'REPO_PREFLIGHT_FAILED')
        M.git(child, 'checkout', 'design/x')
        M.commit(child, {'src/later.txt': 'later'})
        self.assertEqual(self.prepare(ok=False)['code'], 'REPO_PREFLIGHT_FAILED')

    def test_map_must_correlate_all_contract_fields(self):
        original = copy.deepcopy(self.c)
        for mutate in [lambda c: c.update(feature='F-other'), lambda c: c.update(task='W-other'),
                       lambda c: c['parent'].update(root=str(self.main)),
                       lambda c: c['parent'].update(base='0' * 40),
                       lambda c: c['parent'].update(ledger_dir='other/')]:
            self.c = copy.deepcopy(original)
            mutate(self.c)
            self.set_map()
            self.assertEqual(self.prepare(ok=False)['code'], 'REPO_MAP_MISMATCH')

    def test_map_hash_and_scope_union_are_frozen(self):
        self.hc['write_scope'].append('other/**')
        self.assertEqual(self.prepare(ok=False)['code'], 'REPO_SCOPE_MISMATCH')
        self.hc['write_scope'] = self.map_scope()[:-1]
        self.assertEqual(self.prepare(ok=False)['code'], 'REPO_SCOPE_MISMATCH')
        self.hc['write_scope'] = self.map_scope() + [self.hc['report_path']]
        self.assertTrue(self.stateless('preflight')['preflight']['ok'])
        Path(self.hc['repo_map']['path']).write_text(json.dumps(self.c) + '\n')
        self.assertEqual(self.prepare(ok=False)['code'], 'REPO_MAP_INVALID')

    def test_complete_rejects_clean_parent_dirty_child_and_missing_manifest_entry(self):
        self.prepare()
        summary, _ = self.deliver(mutate=lambda m: m['repos'].pop())
        result = self.receipt(self.report(summary), ok=False)
        self.assertEqual(result['code'], 'REPORT_NOT_ACCEPTABLE')
        self.assertIn('multi_repo', result['details'])
        self.assertIsNone(self.cli('status')['state']['rounds'][0]['receipt'])

    def test_clean_parent_does_not_hide_uncommitted_child_work(self):
        self.prepare()
        summary, _ = self.deliver()
        M.write(self.parent / self.c['repos']['child-a']['alias'] / 'src/dirty.txt', 'unfinished')
        self.assertEqual(M.out(self.parent, 'status', '--porcelain'), '')
        self.assertEqual(self.receipt(self.report(summary), ok=False)['code'], 'REPORT_NOT_ACCEPTABLE')

    def test_per_commit_scope_and_read_dependency_mutation_rejected(self):
        child = self.parent / self.c['repos']['child-a']['alias']
        self.prepare()
        M.commit(child, {'private.txt': 'out of scope'})
        M.git(child, 'rm', 'private.txt')
        M.git(child, 'commit', '-qm', 'undo')
        summary, _ = self.deliver()
        self.assertEqual(self.receipt(self.report(summary), ok=False)['code'], 'REPORT_NOT_ACCEPTABLE')
        M.write(self.dep / 'dist/generated.txt', 'ignored shared write')
        self.assertEqual(self.receipt(self.report(summary), ok=False)['code'], 'REPORT_NOT_ACCEPTABLE')

    def test_changed_map_after_prepare_cannot_be_accepted_or_shutdown(self):
        self.prepare()
        self.cli('sent', '--event-id', '1')
        summary, _ = self.deliver()
        self.receipt(self.report(summary))
        Path(self.hc['repo_map']['path']).write_text('{}')
        self.assertEqual(self.cli('close-check', '--session-file', str(self.session), ok=False)['code'], 'REPO_MAP_INVALID')

    def test_partial_child_commit_without_sidecar_remains_blocked_and_resumable(self):
        self.prepare()
        self.cli('sent', '--event-id', '1')
        child = self.parent / self.c['repos']['child-a']['alias']
        child_head = M.commit(child, {'src/partial.txt': 'preserve me'})
        parent_head = M.commit(self.parent, {M.LEDGER: 'Partial; child-a committed, dependency unavailable'})
        summary = (f'DELIVERY=local-v1 BASE={self.base} HEAD={parent_head} LEDGER={M.LEDGER} '
                   'OUTCOME=PARTIAL WORKTREE=clean\nChild delivery incomplete; no sidecar yet.')
        report = self.report(summary, 'PARTIAL')
        path = self.write_report(report)
        self.assertFalse(self.stateless('validate-report', True, '--report', str(path))['acceptable'])
        state = self.receipt(report, 'blocked')['state']
        receipt = copy.deepcopy(state['rounds'][0]['receipt'])
        sys.path.insert(0, str(SCRIPTS))
        try:
            import hcom_lifecycle as L
            args = SimpleNamespace(key='resume-1', reason='Dependency available', decision_ref='decisions/02.md')
            with patch.object(L.startup, 'empty_terminal'):
                L.resume(state, self.state, args, json.loads(self.session.read_text()), [], {})
        finally:
            sys.path.remove(str(SCRIPTS))
        self.assertEqual(state['rounds'][0]['receipt'], receipt)
        self.assertEqual(M.out(child, 'rev-parse', 'HEAD'), child_head)
        self.c['parent']['base'] = parent_head
        self.c['repos']['child-a']['base'] = child_head
        self.hc.update(round=2, base_commit=parent_head, report_path='.hcom-work/report-2.json')
        self.set_map('map-2.json')
        next_state = self.prepare()['state']
        self.assertEqual(next_state['rounds'][0]['receipt'], receipt)
        self.assertEqual(next_state['session'], state['session'])
        self.assertEqual(len(next_state['rounds']), 2)

    def test_verified_external_alias_uses_only_its_mapped_scope(self):
        entry = self.c['repos']['child-a']
        alias = self.parent / entry['alias']
        external = self.root / 'external-child'
        M.git(self.src['child-a'], 'worktree', 'move', str(alias), str(external))
        alias.symlink_to(external, target_is_directory=True)
        entry.update(kind='existing', realpath=str(external),
                     git_dir=M.out(external, 'rev-parse', '--absolute-git-dir'))
        self.set_map()
        self.assertEqual(self.prepare(ok=False)['code'], 'REPO_PREFLIGHT_FAILED')
        entry['external_access_verified'] = True
        self.set_map()
        self.assertTrue(self.stateless('preflight')['preflight']['ok'])
        self.assertTrue(self.prepare()['dispatch_permitted'])

    def test_mapped_child_scope_cannot_escape_through_another_symlink(self):
        entry = self.c['repos']['child-a']
        link = self.parent / entry['alias'] / 'src/escape'
        link.symlink_to(self.dep)
        entry['scope'] = [entry['alias'] + '/src/escape/**']
        # Preserve its explicitly recorded dirt; the actual refusal concerns the escape.
        sys.path.insert(0, str(SCRIPTS))
        try:
            import multi_repo
            entry['baseline'] = multi_repo.dirt_record(entry['realpath'])
        finally:
            sys.path.remove(str(SCRIPTS))
        self.hc['write_scope'] = self.map_scope()
        self.set_map()
        result = self.prepare(ok=False)
        self.assertEqual(result['code'], 'REPO_PREFLIGHT_FAILED')
        self.assertIn('scope resolves outside', json.dumps(result))

    def test_complete_rejects_read_only_ignored_mutation(self):
        self.prepare()
        summary, _ = self.deliver()
        M.write(self.dep / 'dist/generated.txt', 'ignored shared write')
        result = self.receipt(self.report(summary), ok=False)
        self.assertEqual(result['code'], 'REPORT_NOT_ACCEPTABLE')
        self.assertIn('read-only', json.dumps(result))

    def test_complete_requires_integration_set_and_checks(self):
        self.prepare()
        summary, _ = self.deliver(mutate=lambda m: m.pop('integration'))
        result = self.receipt(self.report(summary), ok=False)
        self.assertEqual(result['code'], 'REPORT_NOT_ACCEPTABLE')
        self.assertIn('tested integration set', json.dumps(result))

    def test_post_delivery_child_head_drift_is_not_mistaken_for_bad_starting_base(self):
        self.prepare()
        summary, _ = self.deliver()
        M.commit(self.parent / self.c['repos']['child-a']['alias'], {'src/later.txt': 'later integration'})
        # Existing F-W20 receipt reviews the recorded delivery, identifies drift separately.
        self.receipt(self.report(summary))

    def test_copied_bundle_runs_without_mutating_immutable_helper_files(self):
        bundle = self.root / 'copied-helper-bundle'
        bundle.mkdir()
        for name in ('hcom_state.py', 'hcom_multi_repo.py', 'multi_repo.py'):
            (bundle / name).write_bytes((SCRIPTS / name).read_bytes())
        before = M.snapshot(bundle)
        path = self.save_contract()
        command = [sys.executable, str(bundle / 'hcom_state.py'), 'preflight',
                   '--workspace', str(self.parent), '--feature', M.FEATURE,
                   '--contract', str(path), '--contract-sha256', M.file_sha(path)]
        p = subprocess.run(command, env=M.ENV, text=True, capture_output=True)
        self.assertEqual(p.returncode, 0, (p.stdout, p.stderr))
        self.assertTrue(json.loads(p.stdout)['preflight']['ok'])
        self.assertEqual(M.snapshot(bundle), before)

    def test_unknown_preparation_never_grants_new_round(self):
        self.prepare()
        self.hc['round'] = 2
        self.assertEqual(self.prepare(ok=False)['code'], 'PREVIOUS_ROUND_UNSETTLED')
        self.assertEqual(len(self.cli('status')['state']['rounds']), 1)

    def test_unmapped_escape_is_not_authorized_by_parent_scope(self):
        alias = self.parent / 'escape'
        alias.symlink_to(self.dep)
        self.c['parent']['scope'].append('escape/**')
        self.hc['write_scope'] = self.map_scope()
        self.set_map()
        self.assertEqual(self.prepare(ok=False)['code'], 'PATH_OUTSIDE_WORKSPACE')


if __name__ == '__main__':
    unittest.main()
