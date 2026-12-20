"""Lock-only migration for a genuinely unstarted hcom feature (no model calls)."""
import copy
from contextlib import closing, ExitStack
import hashlib
import json
import os
from pathlib import Path
import sqlite3

import hcom_upgrade as U

H = U.H
FORMAT = 'feature-workflow.hcom-planned-upgrade/v1'


def namespace(root, journal_path=None):
    U.guarded(root)
    U.guarded(root / '.lock')
    if not root.exists():
        return
    H.require(root.is_dir(), 'PRE_EXECUTION_STATE_PRESENT')
    for child in root.iterdir():
        U.guarded(child)
        if child.name == '.lock':
            H.require(child.is_file(), 'PRE_EXECUTION_STATE_PRESENT')
            continue
        H.require(child.name == 'planned-upgrades' and child.is_dir(),
                  'PRE_EXECUTION_STATE_PRESENT')
        for entry in child.iterdir():
            U.guarded(entry)
            H.require(entry.is_file() and entry.suffix == '.json', 'PRE_EXECUTION_STATE_PRESENT')
            value = H.read_json(entry)
            H.require(value.get('format') == FORMAT, 'PRE_EXECUTION_STATE_PRESENT')
            H.require(entry == journal_path or value.get('status') == 'done',
                      'WORKFLOW_UPGRADE_PENDING')


def bridge_absent(workspace, feature, feature_dir):
    H.require(feature.get('bridge') is None, 'PRE_EXECUTION_BRIDGE_REFERENCE')
    database = U.guarded(workspace / '.bridge/bridge.db')
    for suffix in ('-wal', '-shm', '-journal'):
        U.guarded(Path(str(database) + suffix))
    if not database.exists():
        return
    H.require(database.is_file(), 'BRIDGE_FEATURE_STATE_UNKNOWN')
    try:
        with closing(sqlite3.connect(database.as_uri() + '?mode=ro', uri=True)) as db:
            H.require(db.execute('PRAGMA quick_check').fetchall() == [('ok',)],
                      'BRIDGE_FEATURE_STATE_UNKNOWN')
            rows = db.execute('SELECT feature_id,json FROM features').fetchall()
        for key, raw in rows:
            record = json.loads(raw)
            H.require(isinstance(record, dict) and H.text(key) and
                      record.get('feature_id') == key and record.get('state') in
                      ('ready', 'running', 'awaiting_review', 'waiting_user', 'blocked',
                       'accepted', 'rejected', 'cancelled'), 'BRIDGE_FEATURE_STATE_UNKNOWN')
            H.require(key != feature['feature_id'], 'PRE_EXECUTION_BRIDGE_REFERENCE')
            binding = record.get('workflow')
            if binding is not None:
                H.require(isinstance(binding, dict) and H.text(binding.get('lock_path')),
                          'BRIDGE_FEATURE_STATE_UNKNOWN')
                path = Path(binding['lock_path'])
                resolved = (workspace / path).resolve()
                H.require(resolved != feature_dir / 'workflow.lock.json',
                          'PRE_EXECUTION_BRIDGE_REFERENCE')
    except H.Refusal:
        raise
    except (sqlite3.Error, ValueError, TypeError):
        raise H.Refusal('BRIDGE_FEATURE_STATE_UNKNOWN')


def scope(args, workspace, feature_dir, roots, journal_path):
    for root in roots:
        namespace(root, journal_path)
    feature_path = U.guarded(feature_dir / 'feature.json')
    raw = feature_path.read_text()
    feature = json.loads(raw)
    H.require(feature.get('feature_id') == args.feature, 'FEATURE_MISMATCH')
    H.require(feature.get('execution', {}).get('transport') == 'hcom', 'HCOM_TRANSPORT_REQUIRED')
    H.require(feature.get('phase') in ('design', 'planning', 'plan-review', 'review'),
              'PRE_EXECUTION_PHASE_REQUIRED')
    # The standard execution ledger/report tree is evidence even if phase is stale.
    execution = U.guarded(feature_dir / 'execution')
    if execution.exists():
        H.require(execution.is_dir(), 'PRE_EXECUTION_EVIDENCE_PRESENT')
        for entry in execution.rglob('*'):
            U.guarded(entry)
            H.require(entry.is_dir(), 'PRE_EXECUTION_EVIDENCE_PRESENT')
    bridge_absent(workspace, feature, feature_dir)
    return raw


def outcome(journal, code, applied=False):
    return U.result(dict(journal, recovery_required=False), applied, code) | {
        'format': FORMAT, 'pre_execution': True, 'private_state_created': False}


def run(args, workspace):
    H.require(not args.session_file, 'PRE_EXECUTION_SESSION_FORBIDDEN')
    canonical = U.guarded(H.default_state(str(workspace), args.feature))
    root = U.guarded(Path(args.state)) if args.state else canonical
    roots = sorted(set((root, canonical)), key=str)
    for item in roots:
        H.require(not H.inside(item, workspace), 'STATE_INSIDE_WORKSPACE')
    feature_dir = U.guarded(workspace / 'docs/features' / args.feature)
    lock_path = U.guarded(feature_dir / 'workflow.lock.json')
    H.require(lock_path.is_file(), 'UPGRADE_SOURCE_MISSING')
    bundle = U.guarded(Path(args.bundle))
    checked = U.node('verify', {'bundle': str(bundle)})
    manifest, target = checked['manifest'], U.guarded(Path(checked['target']))
    request = {'workspace': str(workspace), 'feature': args.feature, 'identity': manifest['identity'],
               'expected_generation': args.expected_generation, 'reason': args.reason,
               'decision_ref': args.decision_ref}
    key = hashlib.sha256(json.dumps(request, sort_keys=True).encode()).hexdigest()[:24]
    journal_dir = U.guarded(root / 'planned-upgrades')
    journal_path = U.guarded(journal_dir / (key + '.json'))

    def inspect():
        feature_bytes = scope(args, workspace, feature_dir, roots, journal_path)
        U.guarded(lock_path)
        lock_bytes = lock_path.read_text()
        lock = json.loads(lock_bytes)
        U.node('lock', {'lock': lock})
        H.require(lock['feature']['feature_id'] == args.feature, 'FEATURE_MISMATCH')
        if journal_path.exists():
            journal = H.read_json(journal_path)
            H.require(journal.get('format') == FORMAT and journal.get('request') == request and
                      journal.get('root') == str(root) and journal.get('target') == str(target) and
                      journal.get('status') in ('pending', 'done'), 'UPGRADE_REPLAY_MISMATCH')
            H.require(feature_bytes == journal['feature_bytes'] and
                      lock_bytes in (journal['before_lock'], journal['after_lock']), 'UPGRADE_REPLAY_DRIFT')
            if journal['status'] == 'done':
                H.require(lock_bytes == journal['after_lock'], 'UPGRADE_REPLAY_DRIFT')
            U.node('verify', {'bundle': str(target)})
            return journal, True
        H.require(lock['generation'] == args.expected_generation, 'GENERATION_CONFLICT')
        H.require(lock['workflow']['identity'] != manifest['identity'], 'ALREADY_SELECTED')
        new_lock = copy.deepcopy(lock)
        new_lock['workflow'] = {k: manifest[k] for k in ('version', 'identity', 'workflow_id', 'kind')}
        new_lock['generation'] += 1
        new_lock['origin'] = {'kind': 'switch', 'from_identity': lock['workflow']['identity']}
        new_lock['history'].append({'generation': new_lock['generation'], 'op': 'switch',
                                   'version': manifest['version'], 'identity': manifest['identity'],
                                   'origin': 'switch', 'at': H.now()})
        U.node('lock', {'lock': new_lock})
        return {'format': FORMAT, 'status': 'pending', 'request': request,
                'root': str(root), 'target': str(target), 'from_identity': lock['workflow']['identity'],
                'feature_bytes': feature_bytes, 'before_lock': lock_bytes,
                'after_lock': U.encoded(new_lock)}, False

    journal, replay = inspect()
    if not args.yes:
        return outcome(journal, 'REPLAY_AVAILABLE' if replay else 'PLAN_READY')
    with ExitStack() as stack:
        # Same locks as hcom_state init, including canonical namespace when overridden.
        for item in roots:
            U.guarded(item / '.lock')
            stack.enter_context(H.locked(item))
        current, replay = inspect()
        H.require(current['feature_bytes'] == journal['feature_bytes'] and
                  current['before_lock'] == journal['before_lock'], 'UPGRADE_SOURCE_CHANGED')
        if replay:
            journal = current
        else:
            published = U.node('publish', {'bundle': str(bundle)})
            H.require(published['path'] == str(target) and published['identity'] == manifest['identity'],
                      'WORKFLOW_IDENTITY_MISMATCH')
            # Publication may be slow: recheck every guard before recording intent.
            latest, exists = inspect()
            H.require(not exists and latest['feature_bytes'] == journal['feature_bytes'] and
                      latest['before_lock'] == journal['before_lock'], 'UPGRADE_SOURCE_CHANGED')
            journal_dir.mkdir(mode=0o700, exist_ok=True)
            U.atomic(journal_path, U.encoded(journal))
        # Persist newly created namespace/directory entries before changing the lock.
        for parent in journal_dir.parents:
            descriptor = os.open(parent, os.O_RDONLY)
            try:
                os.fsync(descriptor)
            finally:
                os.close(descriptor)
        if journal['status'] == 'done':
            return outcome(journal, 'ALREADY_UPGRADED')
        if lock_path.read_text() != journal['after_lock']:
            U.atomic(lock_path, journal['after_lock'])
        journal['status'] = 'done'
        U.atomic(journal_path, U.encoded(journal))
        return outcome(journal, 'UPGRADED', True)
