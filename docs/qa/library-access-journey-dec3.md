# Pāli Library: source access in the phone reader

This feature branch improves the existing reader; it does not activate a new
corpus or publish a hosted app. It starts from accepted development commit
`f1e5c8114680fabe9083bde41d57c34730fd6bcd` and its 394 Apadāna choices.
The [approved product brief](https://github.com/DaniilKi/pali-canon-claude/blob/87b63d4a67a61ab2d647c0a9c6f190645fdec2e1/docs/library-access.md)
guides the change. The separately approved reader-first README and main remain
untouched; this branch changes no README or package identifier.

## Visible change

On a 390×844 browser viewport, the original translation picker devoted much of
the screen to comparison instructions and repeated source names. Its first
Read source button was below the visible screenshot. The revised picker keeps
translator/publisher credit and puts that button within the viewport, ending
at 669.11 CSS pixels in the recorded journey. Comparison remains available in
a disclosure and opens when a comparison checkbox is selected. Its exact edition selectors
and existing scope-consent rules are unchanged.

|Before|After|
|---|---|
|![Original phone source picker](../evidence/library-access-dec3/PHONE_CHOICES_BEFORE.png)|![Revised phone source picker](../evidence/library-access-dec3/PHONE_CHOICES_AFTER.png)|

The Library now shows Canon separately from **Related sections · not canon**,
with direct Commentary and Later works links outside the collapsed finder.
Reading pages identify the source type and **Included** VRI Pāli. English
choices, loaded pages, comparison panels and scope review use **Loads online**.
Existing publisher-only related links use **Open publisher site** and retain
their original destinations. This does not add the proposed Related Reading
catalogue or any new work.

## Source and privacy boundaries

`web/source-access.mjs` supplies presentation labels for existing checked reading
paths. It is not a rights registry or a permission decision. URLs, source names,
licence strings and saved references do not grant a capability. The existing
source engine still decides whether an exact source can be retrieved and
whether partial/shared scope requires consent. A broader per-edition capability
registry remains future architecture work; this small helper does not implement it.

All 27 bundled data files, all three MCP bundles and every `src/` module remain
unchanged. Of the 34 runtime files, only `server/web/reader.js` and
`server/web/reader.css` change. No source words, catalogue entries, permissions,
source hosts, citation formats, saved-data formats or model-facing tools change.
Text still keeps its original attribution, notices and terms. The screenshots
show public source metadata, not personal study data or fetched English bodies.
VRI Pāli remains subject to its noncommercial-with-attribution terms.

Online failures keep the selected source credit, access label and explicit
retry. The Pāli stays open. A late source response does not scroll a user away
from another focused input. No alternative text is invented.

## Checks and their limits

- 11 focused Node tests passed: access labels, fixed reader assets/CSP, exact
  translation selection and ambiguity protections.
- The repeatable browser journey passed keyboard section/citation navigation,
  phone source selection without eager English fetching, comparison selection,
  exact save/fresh-tab reopen, exact copy-link emission, stale-revision refusal,
  publisher-only navigation, delayed failure/focus retention, explicit retry,
  partial-source consent and 320/640 CSS-pixel reflow.
- The optional live-source journey exercised a real ATI MN10 request. This
  worker could not resolve the publisher or any approved mirror (`EAI_AGAIN`).
  The UI reported it honestly. **Successful live English retrieval is unverified.**
- The successful-English/retry UI scenario uses a conspicuously synthetic
  transport fixture in an isolated browser, never server data or a real edition.
  Publisher navigation is intercepted before outside content is fetched. The
  copy test captures a browser clipboard write; it is not native OS acceptance.
- The strict isolated installed-widget audit passed with zero network attempts,
  preserving its exact resource assertions and existing source/cursor checks.
- Physical phones, human screen readers, Firefox/WebKit and actual browser
  zoom controls were not tested. The 640px reflow check represents the layout
  width of a 1280px viewport at 200%; it does not claim a physical zoom test.

Run from a checkout with regular development dependencies and an already-built
server. Python browser checks require Playwright and installed Chromium:

```sh
node --test tests/source-access.test.mjs tests/web-reader.test.mjs tests/translation-selection.test.mjs
node scripts/audit-widget.mjs
python scripts/web-reader-library-access-check.py --url http://127.0.0.1:3001 --evidence-dir /tmp/pali-access-check
```

Add `--live` only for the separate real-provider observation. The browser checker
accepts loopback origins only and uses new profiles. Set `PALI_BROWSER` if the
installed Chromium executable is elsewhere. Public receipts are in the adjacent
[evidence directory](../evidence/library-access-dec3/).

## Try this branch locally

The compiled reader is committed; Node 20 or newer is sufficient to run it.
Use a separate clone/worktree to preserve ongoing work. In Windows PowerShell,
from this branch's checkout:

```powershell
$env:HOST = '127.0.0.1'
$env:PORT = '18766'
node server/http.cjs
```

Then open `http://127.0.0.1:18766/` on that computer. A short entry is
`http://127.0.0.1:18766/#read?uid=dhp183`; the recorded journey uses MN10.
No AI account, npm installation or build is needed for this compiled run.
English requires a reachable approved provider. Included means bundled with
the server, not offline browser/PWA downloads or account sync.

The existing Windows ZIP remains the accepted f1 baseline and does not contain
these UI changes. No new Library upload was attempted. A private Cloud URL
still requires an owner-configured HTTP preview; no public tunnel is used.

## Integration remains separate

This is a feature branch, not dev or production acceptance. All 75 required
exact-candidate release jobs were not run here. Before any dev promotion,
reconcile the protected current runtime inventory for the two reader assets
and the new test inventory without rewriting historical source witnesses or
weakening assertions, then pass the required exact-candidate gates. Preserve
the unrelated prepared 401-choice release and main's separate reader-first
documentation. No dev-to-main merge or deployment follows from this change.
