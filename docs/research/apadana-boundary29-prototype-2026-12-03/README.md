# Apadāna boundary29: validated local repair prototype

This research branch preserves concrete repair code, independently frozen expected
metadata and local evidence. **It is not activated in the study app or accepted
development branch.** Accepted dev remains394 publisher-edition English choices;
the separate prepared401-choice release is still unaccepted. These29 Pāli record
corrections add no English translations and do not lift any source/rights hold.

The repair contains13 connected components,29 records and16 internal cuts in the
two already pinned original Apadāna books. Five commentary-dependent components
(15 records) remain excluded. No source word, note or page marker is rewritten.
All8,515 other records,61 book objects and51 prior revision-tagged records remain
exactly unchanged. The prior English profiles, choices and rights holds remain.

## What was actually checked

- An independent reviewer froze exact old/new records before the implementation
  or its output was used. The base logical source hash is
  `883d62fbf6cbb7333f9968ee1a906a34ae337024ee1e0cab47e7fc69beb8350a`;
  the independently computed future reference is
  `7860d0e779902a633fb4deb2a54136228be83b2003b1ded52ede5acb87c9dc28`.
- The actual project parser and `Builder.annotate_pages` reproduced old and new
  references from the two genuine cached original XML files:16 PTS objects change,
  13 remain equal. Original `page_offsets` were used, never manufactured.
- The bound, guarded CLI ran against the genuine whole canonical/commentary
  inputs, using the exact original2d source books. Its entire output matches the
  independent future reference. Strict inverse restores the original source
  byte for byte; the unchanged older389/390 inverse remains strict and works
  only after the new finite inverse. Idempotence and eight genuine refusal/
  overwrite controls passed. The execution took26.927s on one Linux environment.
- The author ran24 small synthetic tests; a separate reviewer ran31 independent
  extracted-function toy controls. These are different scopes, not55 genuine
  corpus executions or a full release suite.
- A separate finite locator source proposal adds exactly29 registered owners,
  keeping all24 existing registry entries and original policy functions. Its
  63 own-module/synthetic tests pass. These do not prove caller/runtime behavior.

`unbound-proposal/` preserves the exact initial code and its synthetic tests.
`targeted-validated/` differs only in the two independently reviewed helper
literals; its CLI is unchanged. Do not combine the unbound-publication tests
with the bound helper: the former deliberately assert no namespace is bound.
No environment variable or command flag bypasses the bound helper's hash guards.

## Reproduce the small, portable checks

From this directory, with ordinary Python and Node available:

```sh
python -B unbound-proposal/test_boundary29_synthetic.py
node policy-proposal/policy.test.mjs
```

The actual CLI requires the authenticated original source inputs and parser/
Builder dependencies from the prepared fix5e368e8 checkout, not generated
expected values. Its command shape is:

```sh
PYTHONPATH=/path/to/prepared-checkout/scripts/canon python -B targeted-validated/repair_apadana_thera_boundary29_spans.py BASE-CANON.gz UNCHANGED-COMMENTARY.gz ORIGINAL-VRI-DIR NEW-OUTPUT.gz
```

Verify the repository split-file manifests when materializing the compressed
inputs. The output must be a new path outside the original VRI source directory.
Never apply this to private notes or bookmarks. Full corpus bodies and the
original local binding/private-witness reports are deliberately not included.

## Still required before any app activation

The namespace/data and finite locator policy must land together, with genuine
API, word-study, widget, search, quote, historical citation, bookmark/export,
fresh-installed reader and browser checks. Preserve the strict packaged widget
audit and all existing acceptance assertions. The separate analysis-order patch
is only a proposal: canonical segments currently materialize before its locator
guard, while returned-segment selection is already after that guard; no data
exposure or runtime bypass was demonstrated by the synthetic model.

The actual targeted preannotation hook also passed semantically on the genuine
two-book source. A known serialization distinction remains: after PTS is removed
for annotation, the Builder reinserts that key after `index_revision`; the
annotated CLI vector orders it before that key. This does not affect the tested
CLI output or semantic values, but **fresh full-Builder byte parity is not
proved**. The original full61-book/Bilara alignment replay is also unperformed:
56 original source filenames were not found locally and the original Bilara
commit is unpinned. Do not relabel this targeted repair as a fresh full rebuild
or normalize the independent whole-source hash to conceal that distinction.

No native75-gate release approval, physical-device, human screen-reader or
signed-in assistant-host acceptance follows. The current ARM Mac diagnostic
retry did not acquire a runner; it executed no tests. Main and production remain
untouched. Offline/PWA and account sync remain unsupported, and the live monthly
refresh was not run.

## Source attribution and rights

Vipassana Research Institute, Chaṭṭha Saṅgāyana Tipiṭaka,
https://www.tipitaka.org ; pinned original XML:
https://github.com/VipassanaTech/tipitaka-xml/tree/2d134ff9ef60f70a1eb03c9370580228811a3070 .
Retain the established noncommercial-with-attribution source/apparatus terms.
This export contains metadata/code proposals, not a new source-text grant.
The existing [source rights notice](../apadana-2026-12-03/RIGHTS.md) and all
English attribution, noncommercial/share-alike terms and holds still apply.

Original packets retain their frozen preparation wording. Their hashes are
listed as origin receipts; the public export manifest lists only files actually
present here. Local evidence, native validation and release acceptance are
separate claims.
