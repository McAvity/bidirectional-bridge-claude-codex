"""Planned upgrade tests use real verifier/store and disposable SQLite databases."""
from contextlib import closing
import json
import os
from pathlib import Path
import shutil
import sqlite3
import subprocess
import sys
import unittest
from unittest.mock import patch

import test_hcom_upgrade as baseline
U = baseline.U
import hcom_upgrade_planned as P


class PlannedUpgradeTests(unittest.TestCase):
    write = baseline.UpgradeTests.write
    cleanup = baseline.UpgradeTests.cleanup
    refusal = baseline.UpgradeTests.refusal

    def setUp(self):
        baseline.UpgradeTests.setUp(self)
        (self.state / 'state.json').unlink()
        self.args.pre_execution = True
        self.args.session_file = None
        self.feature_doc['phase'] = 'planning'
        self.write(self.feature / 'feature.json', self.feature_doc)
        env = patch.dict(os.environ, {'XDG_STATE_HOME': str(self.temp / 'xdg')})
        env.start()
        self.addCleanup(env.stop)

    def database(self, records):
        path = self.workspace / '.bridge/bridge.db'
        path.parent.mkdir(exist_ok=True)
        with closing(sqlite3.connect(path)) as db:
            db.execute('CREATE TABLE features(feature_id TEXT PRIMARY KEY,json TEXT)')
            db.executemany('INSERT INTO features VALUES (?,?)', records)
            db.commit()
        return path

    def test_read_only_plan_apply_history_and_replay(self):
        before = {str(p): p.read_bytes() for p in self.temp.rglob('*') if p.is_file()}
        self.assertEqual(U.run(self.args)['code'], 'PLAN_READY')
        self.assertFalse(self.home.exists())
        self.assertEqual(before, {str(p): p.read_bytes() for p in self.temp.rglob('*') if p.is_file()})
        self.args.yes = True
        result = U.run(self.args)
        self.assertEqual(result['code'], 'UPGRADED')
        self.assertFalse(result['launch_authorized'])
        self.assertFalse((self.state / 'state.json').exists())
        lock = U.H.read_json(self.feature / 'workflow.lock.json')
        self.assertEqual(lock['history'][:-1], self.lock['history'])
        self.assertEqual(lock['generation'], 2)
        self.assertEqual(U.run(self.args)['code'], 'ALREADY_UPGRADED')
        self.assertEqual(U.node('verify', {'bundle': result['bundle']})['manifest']['identity'],
                         self.manifest['identity'])

    def test_all_commit_points_replay_and_drift_refused(self):
        original = U.atomic
        self.args.yes = True
        for fail_at in (1, 2, 3):
            with self.subTest(write=fail_at):
                shutil.rmtree(self.state / 'planned-upgrades', ignore_errors=True)
                self.write(self.feature / 'workflow.lock.json', self.lock)
                count = 0
                def fail(path, content):
                    nonlocal count
                    original(path, content)
                    count += 1
                    if count == fail_at:
                        raise OSError('simulated power loss')
                with patch.object(U, 'atomic', side_effect=fail):
                    with self.assertRaises(OSError):
                        U.run(self.args)
                self.assertIn(U.run(self.args)['code'], ('UPGRADED', 'ALREADY_UPGRADED'))
                self.assertFalse((self.state / 'state.json').exists())
        lock = U.H.read_json(self.feature / 'workflow.lock.json')
        lock['history'][0]['at'] = '2000-01-01T00:00:00Z'
        self.write(self.feature / 'workflow.lock.json', lock)
        with self.refusal('UPGRADE_REPLAY_DRIFT'):
            U.run(self.args)

    def test_custom_path_cannot_hide_canonical_execution(self):
        canonical = U.H.default_state(str(self.workspace), 'F-1')
        canonical.mkdir(parents=True)
        self.write(canonical / 'state.json', self.old)
        with self.refusal('PRE_EXECUTION_STATE_PRESENT'):
            U.run(self.args)

    def test_every_private_artifact_blocks_including_unknown_and_symlinks(self):
        for name in ('state.json', 'history.json', 'startup-stop-intent.json', 'rounds', 'unknown'):
            with self.subTest(name=name):
                path = self.state / name
                path.write_text('{}')
                with self.refusal('PRE_EXECUTION_STATE_PRESENT'):
                    U.run(self.args)
                path.unlink()
        (self.state / 'state.json').symlink_to(self.temp / 'missing')
        with self.refusal('PATH_REDIRECTED'):
            U.run(self.args)

    def test_phase_transport_reference_and_execution_ledger_guards(self):
        for field, value, code in [('phase', 'execution', 'PRE_EXECUTION_PHASE_REQUIRED'),
                                   ('phase', 'accepted', 'PRE_EXECUTION_PHASE_REQUIRED'),
                                   ('execution', {'transport': 'bridge'}, 'HCOM_TRANSPORT_REQUIRED'),
                                   ('bridge', {}, 'PRE_EXECUTION_BRIDGE_REFERENCE')]:
            self.write(self.feature / 'feature.json', dict(self.feature_doc, **{field: value}))
            with self.refusal(code):
                U.run(self.args)
        self.write(self.feature / 'feature.json', self.feature_doc)
        (self.feature / 'execution/T-1').mkdir(parents=True)
        (self.feature / 'execution/T-1/01.md').write_text('prior execution')
        with self.refusal('PRE_EXECUTION_EVIDENCE_PRESENT'):
            U.run(self.args)

    def test_db_same_feature_and_binding_under_other_id_block(self):
        path = self.database([('F-1', json.dumps({'feature_id': 'F-1', 'state': 'accepted'}))])
        before = path.read_bytes()
        with self.refusal('PRE_EXECUTION_BRIDGE_REFERENCE'):
            U.run(self.args)
        self.assertEqual(path.read_bytes(), before)
        path.unlink()
        self.database([('F-other', json.dumps({'feature_id': 'F-other', 'state': 'accepted',
                         'workflow': {'lock_path': 'docs/features/F-1/workflow.lock.json'}}))])
        with self.refusal('PRE_EXECUTION_BRIDGE_REFERENCE'):
            U.run(self.args)

    def test_unrelated_historical_bridge_features_allowed_read_only(self):
        path = self.database([('F-old', json.dumps({'feature_id': 'F-old', 'state': 'accepted',
                              'workflow': {'lock_path': 'docs/features/F-old/workflow.lock.json'}}))])
        before = path.read_bytes()
        self.assertEqual(U.run(self.args)['code'], 'PLAN_READY')
        self.assertEqual(path.read_bytes(), before)

    def test_malformed_database_and_records_fail_closed(self):
        for raw in ('invalid', '{}', '[]', '{"feature_id":"F-old","state":"unknown"}'):
            path = self.database([('F-old', raw)])
            with self.refusal('BRIDGE_FEATURE_STATE_UNKNOWN'):
                U.run(self.args)
            path.unlink()
        path.write_bytes(b'not a database')
        with self.refusal('BRIDGE_FEATURE_STATE_UNKNOWN'):
            U.run(self.args)

    def test_init_lock_and_late_execution_artifact(self):
        with U.H.locked(self.state):
            self.args.yes = True
            with self.refusal('STATE_BUSY'):
                U.run(self.args)
        original = U.H.locked
        from contextlib import contextmanager
        @contextmanager
        def racing(root):
            with original(root):
                if root == self.state:
                    self.write(root / 'state.json', self.old)
                yield
        with patch.object(U.H, 'locked', racing):
            with self.refusal('PRE_EXECUTION_STATE_PRESENT'):
                U.run(self.args)
        self.assertEqual(U.H.read_json(self.feature / 'workflow.lock.json'), self.lock)

    def init_result(self, identity):
        worker = self.temp / 'test-worker/claude'
        skill = worker / 'skills/feature-execute/SKILL.md'
        skill.parent.mkdir(parents=True, exist_ok=True)
        skill.write_text('Synthetic test worker instructions; no model is started.')
        result = subprocess.run([
            sys.executable, str(baseline.SCRIPTS / 'hcom_state.py'), 'init',
            '--workspace', str(self.workspace), '--feature', 'F-1', '--state', str(self.state),
            '--workflow-identity', identity, '--worker-root', str(worker)],
            text=True, capture_output=True)
        return json.loads(result.stdout)

    def test_metadata_does_not_prevent_later_real_state_init(self):
        self.args.yes = True
        U.run(self.args)
        self.assertEqual(self.init_result(self.old['workflow_identity'])['code'],
                         'WORKFLOW_BINDING_MISMATCH')
        self.assertFalse((self.state / 'state.json').exists())
        self.assertTrue(self.init_result(self.manifest['identity'])['ok'])
        self.assertIsNone(U.H.read_json(self.state / 'state.json')['session'])
        with self.refusal('PRE_EXECUTION_STATE_PRESENT'):
            U.run(self.args)

    def test_pending_upgrade_blocks_real_init_until_replayed(self):
        original = U.atomic
        self.args.yes = True
        def fail(path, content):
            original(path, content)
            if path.parent.name == 'planned-upgrades':
                raise OSError('crash after intent before lock')
        with patch.object(U, 'atomic', side_effect=fail):
            with self.assertRaises(OSError):
                U.run(self.args)
        self.assertEqual(self.init_result(self.old['workflow_identity'])['code'],
                         'WORKFLOW_UPGRADE_PENDING')
        self.assertFalse((self.state / 'state.json').exists())
        self.assertEqual(U.run(self.args)['code'], 'UPGRADED')
        self.assertTrue(self.init_result(self.manifest['identity'])['ok'])

    def test_plan_review_phase_supported(self):
        self.write(self.feature / 'feature.json', dict(self.feature_doc, phase='plan-review'))
        self.assertEqual(U.run(self.args)['code'], 'PLAN_READY')

    def test_redirected_parent_and_escape_refused(self):
        self.args.state = str(self.temp / 'other/../private')
        with self.refusal('PATH_REDIRECTED'):
            U.run(self.args)
        alias = self.temp / 'alias'
        alias.symlink_to(self.state, target_is_directory=True)
        self.args.state = str(alias / 'missing')
        with self.refusal('PATH_REDIRECTED'):
            U.run(self.args)

    def test_source_change_after_publish_and_generation_conflict(self):
        self.args.expected_generation = 2
        with self.refusal('GENERATION_CONFLICT'):
            U.run(self.args)
        self.args.expected_generation = 1
        self.args.yes = True
        original = U.node
        def change(action, data):
            result = original(action, data)
            if action == 'publish':
                self.write(self.feature / 'feature.json', dict(self.feature_doc, note='changed'))
            return result
        with patch.object(U, 'node', side_effect=change):
            with self.refusal('UPGRADE_SOURCE_CHANGED'):
                U.run(self.args)
        self.assertEqual(U.H.read_json(self.feature / 'workflow.lock.json'), self.lock)


if __name__ == '__main__':
    unittest.main()
