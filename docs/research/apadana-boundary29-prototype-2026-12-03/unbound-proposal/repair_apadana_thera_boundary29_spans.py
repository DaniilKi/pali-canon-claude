"""External unpublished finite29-record canonical repair proposal.

Usage: repair_apadana_thera_boundary29_spans.py CANON.gz COMMENTARY.gz VRI-DIR NEW-CANON.gz
Namespace and whole future oracle must first be independently approved/bound
in the helper source. There is no flag/environment override or input overwrite.
Genuine selected-book PTS annotation is NOT a fresh61-book Builder rebuild.
"""
import copy
import gzip
import hashlib
import json
import os
from pathlib import Path
import sys

import apadana_thera_boundary29_spans as cohort

XML_SHA256 = {36: 'ad566fefab842ddcf02a84b1bda9b9dafcadba2cbb4e81fad1be58c98cc2bed1',
              37: '23e0721c8fe05a6105b56b627ac38291d10e0eab799a082c257466603f0839a1'}
XML_BLOB = {36: 'f37368072aece065d2668f93a74c24b423939f1f',
            37: 'c2a96aed52fb5de3e7fe66442633e5f045cf5bdf'}
COMMENTARY_SHA256 = '8b9c055181913097bb37cbe0046e8c64efcabea884aad49d272a424cd1207461'


def checked_path(value, directory=False, new=False):
    path = Path(value)
    if '..' in path.parts:
        raise ValueError('Repair paths cannot contain traversal components')
    path = path.absolute()
    for node in (path, *path.parents):
        if node.is_symlink():
            raise ValueError('Repair paths cannot contain symlinks; use physical paths')
    if new:
        if path.exists() or not path.parent.is_dir():
            raise ValueError('Output must be new with an existing regular directory')
    elif not (path.is_dir() if directory else path.is_file()):
        raise ValueError('Regular original source directory/input file required')
    return path.resolve(strict=not new)


def _unique_object(pairs):
    result = {}
    for key, value in pairs:
        if key in result:
            raise ValueError('Duplicate JSON key refused')
        result[key] = value
    return result


def _invalid_constant(value):
    raise ValueError('Non-finite JSON value refused: ' + value)


def read_json_gzip(path):
    with gzip.open(path, 'rt', encoding='utf-8') as stream:
        return json.load(stream, object_pairs_hook=_unique_object,
                         parse_constant=_invalid_constant)


def _commentary_guard(commentary):
    if cohort.digest(commentary) != COMMENTARY_SHA256:
        raise ValueError('Exact unchanged whole commentary input required')
    if (type(commentary.get('units')) is not dict
            or type(commentary.get('passages')) is not list
            or any(commentary['units'].get(uid) for uid in cohort.TARGETS)):
        raise ValueError('Target commentary association requires independent review')
    intervals = {bi: set() for bi in cohort.BOOKS}
    for passage in commentary['passages']:
        if type(passage) is not list or len(passage) < 11 or type(passage[3]) is not int:
            raise ValueError('Invalid accepted commentary passage')
        bi = passage[3]
        if bi not in cohort.BOOKS:
            continue
        lo, hi = passage[9:11]
        if (type(lo) is not int or type(hi) is not int
                or not 0 <= lo < hi <= cohort.ROOT_BLOCK_COUNTS[bi]):
            raise ValueError('Invalid accepted commentary root interval')
        if any(component['book'] == bi and lo < component['union'][1]
               and component['union'][0] < hi for component in cohort.COMPONENTS):
            raise ValueError('Accepted commentary evidence intersects a reviewed component')
        intervals[bi].add((lo, hi))
    return intervals


def repair(canon, commentary, source_root):
    cohort._bound()  # Fail before importing project parser/Builder when unbound.
    before = cohort.canon_before_boundary29(canon)
    if (type(canon.get('books')) is not list or len(canon['books']) != 61
            or len(canon['units']) != 8544
            or cohort.digest(before) != cohort.PRE_COHORT_SHA256):
        raise ValueError('Exact full61-book/8544-record source input and inverse required')
    intervals = _commentary_guard(commentary)
    source_root = checked_path(source_root, directory=True)
    # These are genuine project source-parser/Builder imports, deliberately deferred.
    # The independent source/bootstrap closure must authenticate them before use.
    import vri
    from build_canon import Builder

    parsed, proofs = {}, {}
    for bi, filename in cohort.BOOKS.items():
        path = checked_path(source_root / 'romn' / filename)
        raw = path.read_bytes()
        blob = hashlib.sha1(b'blob ' + str(len(raw)).encode() + b'\0' + raw).hexdigest()
        if hashlib.sha256(raw).hexdigest() != XML_SHA256[bi] or blob != XML_BLOB[bi]:
            raise ValueError('Exact pinned original XML required for book' + str(bi))
        parsed[bi] = vri.parse(str(path))
        if path.read_bytes() != raw:
            raise ValueError('Original source changed during parser read')
        compact = cohort.compact_blocks(parsed[bi])
        if (canon['books'][bi].get('file') != filename
                or len(compact) != cohort.ROOT_BLOCK_COUNTS[bi]
                or compact != canon['books'][bi]['blocks']
                or cohort.digest(compact) != cohort.ROOT_BLOCKS_SHA256[bi]):
            raise ValueError('Full original source tuples/notes/pages changed')
        proofs[bi] = {'file': filename, 'xml_sha256': XML_SHA256[bi],
                      'xml_git_blob': blob, 'source_blocks': len(compact),
                      'source_tuple_sha256': cohort.digest(compact)}
    units = copy.deepcopy(canon['units'])
    books = [dict(book, blocks=parsed[index]) if index in parsed else book
             for index, book in enumerate(canon['books'])]
    changed = cohort.apadana_thera_boundary29_spans(books, units)
    by_id = {unit['id']: unit for unit in units}
    expected = cohort.new_units()
    # Use original parsed page_offsets. Do not manufacture them from compact tuples.
    annotation = Builder.__new__(Builder)
    local_books = {bi: index for index, bi in enumerate(cohort.BOOKS)}
    annotation.books = [dict(canon['books'][bi], blocks=parsed[bi]) for bi in cohort.BOOKS]
    annotation.units = []
    for uid in cohort.TARGETS:
        row = dict(by_id[uid], book=local_books[by_id[uid]['book']])
        row.pop('pts', None)  # No old/stored PTS value may mask absent annotation.
        annotation.units.append(row)
    annotation.annotate_pages()
    for uid, annotated in zip(cohort.TARGETS, annotation.units):
        row = by_id[uid]
        if annotated.get('pts') != expected[uid]['pts'] or row.get('pts') != annotated.get('pts'):
            raise ValueError('Genuine selected-source PTS differs from independent vector: ' + uid)
        numbers = [block['n'] for block in parsed[row['book']][row['start']:row['end']] if block['n']]
        if not numbers:
            raise ValueError('Reviewed source target has no VRI labels: ' + uid)
        actual_vri = numbers[0] if len(numbers) == 1 else f'{numbers[0]}–{numbers[-1]}'
        if actual_vri != expected[uid]['vri']:
            raise ValueError('Genuine source VRI label range differs: ' + uid)
    output = dict(canon, units=units)
    if (cohort.cohort_state(units) != 'new'
            or cohort.digest(output) != cohort.POST_COHORT_SHA256
            or cohort.digest(cohort.canon_before_boundary29(output)) != cohort.PRE_COHORT_SHA256):
        raise ValueError('Complete output or strict inverse differs from independent whole oracle')
    report = {
        'schema': 'reviewed-boundary29-canonical-repair-v1',
        'input_sha256': cohort.digest(canon), 'output_sha256': cohort.digest(output),
        'historical_inverse_sha256': cohort.digest(before), 'source_commit': cohort.COMMIT,
        'index_revision': cohort.REVISION, 'changed_units': changed,
        'components': len(cohort.COMPONENTS), 'targets': len(cohort.TARGETS),
        'cuts': sum(len(component['cuts']) for component in cohort.COMPONENTS),
        'original_sources': proofs, 'commentary_sha256': cohort.digest(commentary),
        'accepted_source_root_intervals_checked': {bi: [list(pair) for pair in sorted(rows)]
                                                   for bi, rows in intervals.items()},
        'commentary_changes': 0, 'target_commentary_associations': 0,
        'preserved_source_books': 61, 'preserved_other_units': 8515,
        'previous_AP_revision_records_checked': 44,
        'all_prior_51_tagged_records_preserved_by_exact_full_inverse': True,
        'held_components_unchanged': 5, 'english_activations': 0, 'rights_changes': 0,
        'private_data_accessed': False, 'personal_data_migration': False,
        'selected_original_source_PTS_annotation': True,
        'fresh_full61_book_Builder_rebuild': False,
        'runtime_API_installed_browser_or_release_approval': False,
    }
    canon['units'] = units  # Sole in-memory publication, after every validation.
    return report


def main(argv=None):
    cohort._bound()  # No filesystem output/read or project import before binding.
    argv = list(sys.argv[1:] if argv is None else argv)
    if len(argv) != 4:
        raise ValueError(__doc__)
    ci, ai = checked_path(argv[0]), checked_path(argv[1])
    root, co = checked_path(argv[2], directory=True), checked_path(argv[3], new=True)
    if len({ci, ai, root, co}) != 4 or co.is_relative_to(root):
        raise ValueError('Distinct inputs and new output outside original VRI directory required')
    canon, commentary = read_json_gzip(ci), read_json_gzip(ai)
    report = repair(canon, commentary, root)
    flags = os.O_WRONLY | os.O_CREAT | os.O_EXCL | getattr(os, 'O_NOFOLLOW', 0)
    fd = os.open(co, flags, 0o600)
    # On a write failure, retain the newly created incomplete output for inspection;
    # do not unlink a pathname that could have been replaced by concurrent work.
    # A later attempt must use a new output path. No input is ever overwritten.
    with os.fdopen(fd, 'wb') as output:
        with gzip.GzipFile(filename='', fileobj=output, mode='wb', compresslevel=9, mtime=0) as zipped:
            zipped.write(json.dumps(canon, ensure_ascii=False, separators=(',', ':')).encode('utf-8'))
    print(json.dumps(report, ensure_ascii=False, indent=2))
    return report


if __name__ == '__main__':
    main()
