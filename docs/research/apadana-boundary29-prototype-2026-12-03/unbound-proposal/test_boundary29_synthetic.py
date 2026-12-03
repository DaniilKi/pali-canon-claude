"""Own bounded stdlib tests only: tiny invented sources; no project execution.

All temporary bindings below are synthetic test-local values. They never bind
or derive a future actual canonical oracle and are never written to the helper.
"""
import copy
import contextlib
import io
import gzip
import hashlib
import importlib.util
import json
from pathlib import Path
import sys
import tempfile
import unittest
from unittest.mock import patch

sys.dont_write_bytecode = True
HERE = Path(__file__).parent

def load(name, filename):
    spec = importlib.util.spec_from_file_location(name, HERE / filename)
    module = importlib.util.module_from_spec(spec)
    sys.modules[name] = module
    spec.loader.exec_module(module)
    return module

c = load('apadana_thera_boundary29_spans', 'apadana_thera_boundary29_spans.py')
r = load('boundary29_external_repair', 'repair_apadana_thera_boundary29_spans.py')

def sha(value):
    return hashlib.sha256(json.dumps(value, ensure_ascii=False, separators=(',', ':')).encode()).hexdigest()

def record(uid, book, start, end, page=1):
    return {'id': uid, 'book': book, 'start': start, 'end': end, 'title': 'SYNTHETIC_' + uid,
            'collection': 'ap', 'acronym': uid, 'vri': str(start + 1) + '–' + str(end),
            'pts': {'volume': 1, 'page': page, 'end_page': page}}

def toy():
    books = []
    for bi, count in enumerate((5, 7)):
        blocks = [{'rend': 'bodytext', 'n': str(i + 1), 'text': 'SYNTHETIC_BLOCK_' + str(i),
                   'notes': [], 'pages': {'P': [(1, i + 1)]}, 'page_offsets': {'P': [0]}}
                  for i in range(count)]
        books.append({'file': 'synthetic' + str(bi) + '.xml', 'blocks': blocks})
    compact = [[[b['rend'], b['n'], b['text'], b['notes'], {'P': [f'1.{i + 1}']}]
                for i, b in enumerate(book['blocks'])] for book in books]
    old = {'a': record('a', 0, 0, 2), 'b': record('b', 0, 2, 4),
           'c': record('c', 1, 0, 2), 'd': record('d', 1, 2, 4), 'e': record('e', 1, 4, 6)}
    new = {'a': record('a', 0, 0, 1), 'b': record('b', 0, 1, 4, 2),
           'c': record('c', 1, 0, 1), 'd': record('d', 1, 1, 5, 2), 'e': record('e', 1, 5, 6)}
    held = record('held', 0, 4, 5)
    prior = dict(record('prior', 1, 6, 7), index_revision='synthetic-prior-v1')
    components = (
        {'book': 0, 'uids': ('a', 'b'), 'union': (0, 4), 'tuple_count': 4,
         'union_sha256': sha(compact[0][:4]), 'cuts': (('a', 'b', 2, 1),)},
        {'book': 1, 'uids': ('c', 'd', 'e'), 'union': (0, 6), 'tuple_count': 6,
         'union_sha256': sha(compact[1][:6]), 'cuts': (('c', 'd', 2, 1), ('d', 'e', 4, 5))})
    old_rows = list(copy.deepcopy(old).values()) + [held, prior]
    new_rows = [dict(copy.deepcopy(new[uid]), index_revision=c.PROPOSED_REVISION) for uid in old] + [copy.deepcopy(held), copy.deepcopy(prior)]
    old_canon = {'source': {'commit': 'SYNTHETIC_SOURCE'}, 'books': copy.deepcopy(compact), 'units': copy.deepcopy(old_rows)}
    new_canon = {'source': {'commit': 'SYNTHETIC_SOURCE'}, 'books': copy.deepcopy(compact), 'units': copy.deepcopy(new_rows)}
    bindings = {'REVISION': c.PROPOSED_REVISION, 'COMMIT': 'SYNTHETIC_SOURCE',
                'PRE_COHORT_SHA256': sha(old_canon), 'POST_COHORT_SHA256': sha(new_canon),
                'COHORT_COMPONENT_COUNT': 2, 'COHORT_TARGET_COUNT': 5, 'COHORT_CUT_COUNT': 3,
                'BOOKS': {0: 'synthetic0.xml', 1: 'synthetic1.xml'},
                'ROOT_BLOCK_COUNTS': {0: 5, 1: 7},
                'ROOT_BLOCKS_SHA256': {0: sha(compact[0]), 1: sha(compact[1])},
                'COMPONENTS': components, 'TARGETS': tuple(old), 'OLD_UNITS': old,
                'PROPOSED_UNITS': new, 'PRESERVED_RECORDS': {'held': held, 'prior': prior},
                'HELD_COMPONENTS': (('held',),)}
    return books, old_rows, new_rows, old_canon, new_canon, bindings

class SyntheticCohort(unittest.TestCase):
    def setUp(self):
        self.books, self.rows, self.expected, self.old_canon, self.new_canon, bindings = toy()
        self.binding = patch.multiple(c, **copy.deepcopy(bindings))
        self.binding.start()
        self.addCleanup(self.binding.stop)

    def refusal(self, books=None, rows=None):
        books = self.books if books is None else books
        rows = self.rows if rows is None else rows
        before = copy.deepcopy(rows)
        with self.assertRaises((ValueError, TypeError, KeyError)):
            c.apadana_thera_boundary29_spans(books, rows)
        self.assertEqual(rows, before, 'No first-component mutation before a later refusal')

    def test_exact_atomic_apply_preserves_non_targets(self):
        prior = copy.deepcopy(self.rows[-2:])
        self.assertEqual(c.apadana_thera_boundary29_spans(self.books, self.rows), list(c.TARGETS))
        self.assertEqual(self.rows, self.expected)
        self.assertEqual(self.rows[-2:], prior)
        self.assertEqual(c.cohort_state(self.rows), 'new')

    def test_exact_new_state_is_idempotent(self):
        self.assertEqual(c.apadana_thera_boundary29_spans(self.books, self.expected), [])
        self.assertEqual(self.expected, self.new_canon['units'])

    def test_real_preannotation_phase_retains_absence_of_pts(self):
        for row in self.rows:
            row.pop('pts')
        c.apadana_thera_boundary29_spans(self.books, self.rows)
        self.assertTrue(all('pts' not in row for row in self.rows))
        self.assertEqual(c.cohort_state(self.rows, before_annotation=True), 'new')
        with self.assertRaises(ValueError): c.cohort_state(self.rows)

    def test_every_partial_component_or_cohort_refuses(self):
        for index in range(5):
            with self.subTest(index=index):
                rows = copy.deepcopy(self.rows); rows[index] = copy.deepcopy(self.expected[index])
                self.refusal(rows=rows)

    def test_missing_and_duplicate_targets_refuse(self):
        self.refusal(rows=self.rows[:-3] + self.rows[-2:])
        self.refusal(rows=self.rows + [copy.deepcopy(self.rows[0])])

    def test_foreign_namespace_and_typed_metadata_refuse(self):
        for field, value in [('index_revision', 'foreign'), ('start', False), ('pts', {'volume': True, 'page': 1, 'end_page': 1})]:
            rows = copy.deepcopy(self.rows); rows[0][field] = value; self.refusal(rows=rows)
        rows = copy.deepcopy(self.expected); rows[0]['index_revision'] = 'foreign'; self.refusal(rows=rows)

    def test_mixed_pts_phase_refuses(self):
        rows = copy.deepcopy(self.rows); rows[0].pop('pts'); self.refusal(rows=rows)
        rows = copy.deepcopy(self.rows)
        for row in rows[:5]: row.pop('pts')
        self.refusal(rows=rows)  # preserved records cannot silently be in another phase

    def test_wrong_words_notes_pages_and_second_component_refuse_before_mutation(self):
        for field, value in [('text', 'CHANGED'), ('notes', ['CHANGED']), ('pages', {'P': [(9, 9)]})]:
            books = copy.deepcopy(self.books); books[1]['blocks'][3][field] = value; self.refusal(books=books)

    def test_wrong_union_pin_refuses(self):
        components = copy.deepcopy(c.COMPONENTS); components[1]['union_sha256'] = '0' * 64
        with patch.object(c, 'COMPONENTS', components): self.refusal()

    def test_missing_duplicate_or_relocated_source_book_refuses(self):
        self.refusal(books=self.books[:1])
        self.refusal(books=list(reversed(self.books)))
        self.refusal(books=self.books + [copy.deepcopy(self.books[0])])

    def test_compact_tuples_and_fabricated_missing_offsets_refuse(self):
        with self.assertRaises(ValueError): c.compact_blocks([['body', '1', 'SYNTHETIC', [], {}]])
        blocks = copy.deepcopy(self.books[0]['blocks']); blocks[0].pop('page_offsets')
        with self.assertRaises(ValueError): c.compact_blocks(blocks)

    def test_outsider_overlap_and_bool_bounds_refuse(self):
        rows = copy.deepcopy(self.rows); rows.append(record('outsider', 0, 0, 1)); self.refusal(rows=rows)
        rows = copy.deepcopy(self.rows); rows[-1]['book'] = True; self.refusal(rows=rows)

    def test_group_and_shared_dependencies_refuse(self):
        for key in ('group', 'parent', 'members', 'shares_passage_with'):
            rows = copy.deepcopy(self.rows); rows[-1][key] = {'nested': ['a']}; self.refusal(rows=rows)

    def test_earlier_namespace_neighbor_and_held_record_drift_refuse(self):
        for index in (-1, -2):
            rows = copy.deepcopy(self.rows); rows[index]['title'] += '_CHANGED'; self.refusal(rows=rows)

    def test_bad_declarative_member_or_cut_refuses(self):
        for key, value in [('uids', ('c', 'd', 'held')), ('cuts', (('c', 'd', 2, 2), ('d', 'e', 4, 5)))]:
            comps = copy.deepcopy(c.COMPONENTS); comps[1][key] = value
            with patch.object(c, 'COMPONENTS', comps): self.refusal()

    def test_old_and_new_strict_inverse_preserve_inputs(self):
        for value in (self.old_canon, self.new_canon):
            before = copy.deepcopy(value); inverse = c.canon_before_boundary29(value)
            self.assertEqual(inverse, self.old_canon); self.assertEqual(value, before)

    def test_strict_inverse_rejects_unrelated_mutation(self):
        value = copy.deepcopy(self.new_canon); value['units'][-1]['title'] += '_CHANGED'
        with self.assertRaises(ValueError): c.canon_before_boundary29(value)

    def test_commentary_baseline_no_intersection_positive(self):
        value = {'units': {}, 'passages': [['synthetic', 0, 0, 0, 0, 0, 0, 0, 0, 4, 5]]}
        with patch.object(r, 'COMMENTARY_SHA256', sha(value)):
            self.assertEqual(r._commentary_guard(value), {0: {(4, 5)}, 1: set()})

    def test_commentary_association_interval_and_hash_mutations_refuse(self):
        values = [{'units': {'a': [0]}, 'passages': []},
                  {'units': {}, 'passages': [['synthetic', 0, 0, 1, 0, 0, 0, 0, 0, 2, 3]]},
                  {'units': {}, 'passages': [['synthetic', 0, 0, True, 0, 0, 0, 0, 0, 0, 1]]}]
        for value in values:
            with patch.object(r, 'COMMENTARY_SHA256', sha(value)):
                with self.assertRaises(ValueError): r._commentary_guard(value)
        with self.assertRaises(ValueError): r._commentary_guard({'units': {}, 'passages': []})

class PublicationGates(unittest.TestCase):
    def test_unbound_source_entrypoints_and_cli_refuse(self):
        self.assertIsNone(c.REVISION); self.assertIsNone(c.POST_COHORT_SHA256)
        for call in (c.new_units, lambda: c.cohort_state([]), lambda: c.apadana_thera_boundary29_spans([], []),
                     lambda: c.canon_before_boundary29({}), lambda: r.repair({}, {}, HERE), lambda: r.main([])):
            with self.assertRaisesRegex(ValueError, 'unbound'): call()
        self.assertNotIn('build_canon', sys.modules)
        self.assertNotIn('vri', sys.modules)

    def test_cli_paths_refuse_overwrite_alias_and_parent_traversal(self):
        with tempfile.TemporaryDirectory(dir=HERE) as tmp:
            p = Path(tmp); f = p / 'existing'; f.write_bytes(b'SYNTHETIC')
            self.assertEqual(r.checked_path(f), f)
            with self.assertRaises(ValueError): r.checked_path(f, new=True)
            with self.assertRaises(ValueError): r.checked_path(p / '..' / 'x')
            alias = p / 'alias'; alias.symlink_to(f)
            with self.assertRaises(ValueError): r.checked_path(alias)
            self.assertEqual(f.read_bytes(), b'SYNTHETIC')

    def test_synthetic_cli_output_is_new_deterministic_gzip_without_input_overwrite(self):
        with tempfile.TemporaryDirectory(dir=HERE) as tmp:
            p = Path(tmp); source = p / 'raw'; source.mkdir()
            ci, ai, co = p / 'canon.gz', p / 'commentary.gz', p / 'new.gz'
            ci.write_bytes(gzip.compress(b'{"synthetic":1}')); ai.write_bytes(gzip.compress(b'{"synthetic":2}'))
            originals = (ci.read_bytes(), ai.read_bytes())
            with patch.object(c, '_bound', lambda: None), patch.object(r, 'repair', return_value={'synthetic': True}), contextlib.redirect_stdout(io.StringIO()):
                self.assertEqual(r.main([str(ci), str(ai), str(source), str(co)]), {'synthetic': True})
                self.assertEqual(gzip.decompress(co.read_bytes()), b'{"synthetic":1}')
                self.assertEqual(co.read_bytes()[4:8], b'\0' * 4)
                with self.assertRaises(ValueError): r.main([str(ci), str(ai), str(source), str(co)])
            self.assertEqual((ci.read_bytes(), ai.read_bytes()), originals)

    def test_synthetic_cli_write_failure_retains_only_new_partial_output(self):
        with tempfile.TemporaryDirectory(dir=HERE) as tmp:
            p = Path(tmp); source = p / 'raw'; source.mkdir()
            ci, ai, co = p / 'canon.gz', p / 'commentary.gz', p / 'new.gz'
            ci.write_bytes(gzip.compress(b'{"synthetic":1}')); ai.write_bytes(gzip.compress(b'{"synthetic":2}'))
            originals = (ci.read_bytes(), ai.read_bytes())
            with patch.object(c, '_bound', lambda: None), patch.object(r, 'repair', return_value={}), patch.object(r.json, 'dumps', side_effect=ValueError('SYNTHETIC_WRITE_FAILURE')):
                with self.assertRaisesRegex(ValueError, 'SYNTHETIC_WRITE_FAILURE'):
                    r.main([str(ci), str(ai), str(source), str(co)])
            self.assertTrue(co.is_file())
            self.assertEqual((ci.read_bytes(), ai.read_bytes()), originals)

    def test_cli_duplicate_nonfinite_and_valid_json(self):
        with tempfile.TemporaryDirectory(dir=HERE) as tmp:
            p = Path(tmp) / 'source.gz'
            for value in (b'{"x":1,"x":2}', b'{"x":NaN}'):
                p.write_bytes(gzip.compress(value))
                with self.assertRaises(ValueError): r.read_json_gzip(p)
            p.write_bytes(gzip.compress(b'{"synthetic":1}'))
            self.assertEqual(r.read_json_gzip(p), {'synthetic': 1})

if __name__ == '__main__':
    unittest.main(verbosity=2)
