# Pāli Library

**An open-source reader and reference engine for the Pāli Canon and related Theravāda texts.**

Find a passage by name or citation, read the Pāli, compare credited published translations, and explore traditional commentaries and later works. The browser reader needs no AI account. Claude and other compatible clients can connect to the same reference engine through MCP.

- **Read in your browser:** [Run the development reader locally](docs/web-app.md#run-it). A hosted browser version is planned; this branch does not deploy one. The reader and AI integrations do not yet expose identical features.
- **Study your way:** [Browse reader features](#standalone-web-reader), including search, source comparison, notes, reading plans, and Pāli script choices. [Guides in other languages](docs/i18n/README.md) cover Sinhala, Thai, Burmese, Khmer, Lao, Vietnamese, Chinese, and Spanish. The guides are draft translations awaiting native review; changing the Pāli script does not translate the text.
- **Connect your tools:** [Install the MCP integration](#install). The project started as *Pali Canon for Claude*; the repository and package identifiers are unchanged.

## What is available offline?

| Source type | What happens when you read |
|---|---|
| **Bundled** | The server already has the VRI Pāli texts and selected Pāli commentaries and later works. If you run the server on your computer, these work without an internet connection. |
| **Loaded on demand** | For supported English sources, choose a credited translation and select **Read source**. The server loads that edition from an approved source over the internet. The English text is not included in the install. |
| **Link only** | The library helps you find these works, but you read them on the publisher’s site. The reader does not copy the text. |

A bookmark saves a reference, not a copy of the passage. The hosted reader, when available, will use the same source rules; this is not a promise of offline browser downloads or cross-device note sync.

The software is MIT-licensed. Texts keep their own terms. SuttaCentral's own material and individual translations do not all have the same licensing status. We respect [SuttaCentral’s request not to scrape or use its material for generative AI datasets](https://suttacentral.net/licensing?lang=en). See [sources and third-party terms](THIRD_PARTY.md).

---

## Contents

- [Why this exists](#why-this-exists)
- [What it does](#what-it-does)
- [What you can ask it](#what-you-can-ask-it)
- [What's inside](#whats-inside)
- [Our approach](#our-approach)
- [Sources at a glance](#sources-at-a-glance)
- [How accuracy is checked](#how-accuracy-is-checked)
- [Standalone web reader](docs/web-app.md)
- [Install](#install)
- [Using it well](#using-it-well)
- [Typing Pāli on an English keyboard](#typing-pāli-on-an-english-keyboard)
- [What it does not do yet](#what-it-does-not-do-yet)
- [Roadmap](#roadmap)
- [Documentation](#documentation)
- [Contributing, privacy and licence](#contributing-privacy-and-licence)

---

## Why this exists

Theravāda Buddhism is the living tradition of Sri Lanka, Myanmar, Thailand, Cambodia and Laos, with well over 100 million followers worldwide. Its scripture, the **Pāli Canon** (*Tipiṭaka*, "three baskets"), is one of the largest scriptures of any religion: about 2.8 million words of Pāli.

Christians and Muslims already have many AI study tools, from Bible and Quran servers to Sefaria for Jewish texts. When this project started, we found **no Theravāda tool in Claude's connector directory**. Meanwhile, AI models answering questions about the Buddha's teaching often:

- paraphrase from memory and present it as a quotation;
- invent or garble citations ("MN 152" for a passage that is not there);
- confuse the different numbering systems that translators use;
- repeat popular quotes that are not in the texts at all.

**Our mission** is to make Pāli and Theravāda study resources easier to find, read, and verify. The standalone reader is one way in; Claude, Codex, Gemini CLI, and compatible editors are others. Exact references, credited sources, and edition differences belong to the shared library, not to any one app or model.

## Standalone web reader

Browse and read without an AI client. From a fresh checkout, run `npm ci`, `npm run build`, and `npm run serve`, then open **http://localhost:8080/**. The responsive reader has a **Find English sources** catalogue that can be searched without fetching the translations (whole-unit/chapter links, scoped choices, or no indexed link; filter by collection), compact phone find/study disclosures and includes separate canonical, commentary and later-work browsing/search, complete source books with paginated printed-heading browsing and exact whole-file Pāli search, revision-pinned canonical search with separate title/body matches, linked English choices with explicit 2–4-source comparison and independent pagination, a sourced glossary, word-by-word dictionary study, related-text evidence, dated daily verse/discourse readings, four sourced reading plans with bounded Pāli assignments and manual local progress, revision-pinned page navigation and bounded source-position jumps, authoritative later-work chapter navigation and compact source context, citation/name resolution with visible source and ambiguity review, reading preferences and browser-local bookmarks, optional source-aware saved-passage highlighting and in-passage personal notes with protected removal, previewed JSON restore and a one-file study backup with explicit same-source note-conflict review. It is not deployed by this branch and does not yet provide offline browser downloads or account sync. See the [web-reader guide and next priorities](docs/web-app.md) and [development integration checkpoint](docs/evidence/web-reader/DEV_INTEGRATION.md). Browser validation includes a bounded installed Firefox/WebKit study journey alongside the wider Chromium suites; [recorded versions and limits](docs/evidence/web-reader/BROWSER_COMPATIBILITY.md) distinguish automated engine checks from physical-device testing.

Printed Pāli headings now work with screen-reader heading navigation in reading pages and source context, retaining the source’s exact wording. These labels include invocations and colophons; they do not invent a chapter hierarchy. [Accessibility evidence](docs/evidence/web-reader/SOURCE_HEADING_SEMANTICS.md).

Changing the Pāli script also refreshes search results and citation lookups without navigating away. Unfinished search input and personal notes stay local. [Script refresh and privacy checks](docs/evidence/web-reader/SCRIPT_REFRESH.md).

## What it does

With the optional MCP integration installed, you can ask a compatible AI client things like:

| Example question | What the connector can provide |
|---|---|
| "Read me the Satipaṭṭhāna Sutta, MN 10, with a translation." | Claude retrieves the exact Pāli and Ṭhānissaro Bhikkhu's English, and cites the paragraph and the PTS page. |
| "What is on page S v 420 of the PTS edition?" | Claude finds the text that starts on that page (the Buddha's first discourse, SN 56.11). |
| "Compare translations of the Kālāma Sutta." | Claude shows the available English translations side by side against the Pāli, and notes that translators number it differently (AN 3.65 or AN 3.66). |
| "Where does the Buddha talk about *anicca* in the Saṃyutta?" | Claude searches the full Pāli text and reads the passages before answering. |
| "What does *dukkha* mean grammatically?" | Claude looks the word up in the Digital Pāḷi Dictionary. |
| "Is 'holding on to anger is like drinking poison' a Buddha quote?" | Claude searches the texts and tells you what they do and do not contain. |

Claude quotes only what it retrieved, names the translator, and keeps four things separate: **the Pāli text, the translation, the dictionary meaning, and its own explanation**.

## What you can ask it

Pali Canon gives the AI **34 tools**, 4 prompts, 3 reference resources and 5 skills. You do not need to know their names: ask in your own words and the AI picks the right tool. The tool names are shown in `code` for anyone who wants to check. Everything works offline unless marked *(internet)*.

### Study

- **Find and read any text.** Give a citation, a PTS page or a link and get the Pāli with its references (`resolve_reference`, `get_metadata`, `get_text`). Browse the canon book by book (`browse_canon`) or search the whole Pāli text (`search_texts`).
- **Read a complete source book.** `browse_canon` with `node: "books"` lists all 61 VRI root files. Read one with `get_text` using its `book` ID, including headings, invocations and introductory lines that sit outside individual citations. Use the returned `next_offset` to continue. Search the entire file, including passages outside individual citation spans, with `search_source_book`; its hits include exact reading commands. [Reading and citation details](docs/citations.md#complete-vri-source-books).
- **Read the Pāli in your own script.** Sinhala, Thai, Myanmar, Devanagari, Khmer, Lao or Lanna (Tai Tham), transliterated from the VRI edition; you can also type citations and search words in those scripts (`script` on `get_text`, `get_commentary`, `get_post_canonical`, `search_texts`, `search_commentary`, `search_post_canonical` and `resolve_reference`). The hosted reader also accepts script display and distinctly labelled commentary, post-canonical or complete-file selections. Lao and Lanna have no VRI script edition to test against yet.
- **Cite the Thai, Myanmar or VRI printed edition.** "Thai MN 1.103", "Myanmar Dhp 15" or "VRI SN 1.20 (Nidānavaggo)" finds the text on that page, and `get_text` marks where each edition's pages begin. See [citation formats](docs/citations.md).
- **See where the printed editions differ.** VRI's variant notes, split into readings with the editions (Sinhala, Thai, PTS and others) that carry them (`get_text` with `variants: "structured"`).
- **Read and compare translations** *(internet)*. Ṭhānissaro Bhikkhu, the translators on Access to Insight, Ānandajoti Bhikkhu and Jonathan S. Walters, always named and attributed (`get_translation`, `compare_translations`, `search_access_to_insight`, `get_access_to_insight_text`).
- **Look up a Pāli word** in the Digital Pāḷi Dictionary (`lookup_pali`, live, answering from a bundled subset when offline), or **analyse a passage word by word**: split, grammar, root and meaning from the pinned subset (`analyse_passage`). It accepts canonical or post-canonical citations and complete-root-book selections; copy a segment reference from the corresponding reader. Later literature stays labelled as post-canonical, and words outside the subset stay unknown. A pronunciation guide explains how to read Pāli aloud (`pali://pronunciation`).
- **Ask in English or type Pāli without diacritics.** "Find the Satipatthana sutta", "lookup nibbana" or "search mindfulness of breathing" work: names, plain spellings and English words are understood, and the answer always says what was inferred (`glossary`, and every search and lookup tool). See [Typing Pāli on an English keyboard](#typing-pāli-on-an-english-keyboard).
- **Search the commentary.** Search all 47 included VRI commentary books, then open the exact match or its bounded surrounding source (`search_commentary`). The web reader preserves the source revision and can continue from the match in its full commentary book. These positions are not canonical passage numbers; hits do not claim a verified root-text alignment.
- **Read the commentary.** The traditional Pāli commentary (Aṭṭhakathā) on a text, aligned by VRI paragraph and always labelled as commentary, not canon (`get_commentary`, or `get_text` with `commentary: true`).
- **Find parallels and cross-references.** Other texts that share a passage with this one word for word, and texts the traditional commentary cites when explaining it, each link saying where it comes from and how it was matched, plus the SuttaCentral link for parallels in other traditions (`get_parallels`). See [D59](docs/decisions.md).
- **Read later Pāli classics.** The Visuddhimagga ("Vism 1.1", "Vism §19"), the Abhidhammatthasaṅgaha ("Abhidh-s 1.4"), the sub-commentaries (Ṭīkā) and chronicles such as the Mahāvaṃsa, labelled `canonical: false` (`get_post_canonical`, `search_post_canonical`, or `search_texts` with `include_post_canonical`). The web reader opens search matches with source-pinned links and bounded context within the selected passage. Visuddhimagga PTS pages cannot be looked up yet.
- **Ask who or where.** "Who was Anāthapiṇḍika?" lists the texts that name a person or place and links to the Dictionary of Pāli Proper Names (`lookup_name`).
- **Explore by topic or list.** "Texts on anger", "What are the five hindrances?": over 400 topics from Access to Insight's indexes and 37 numbered lists with their source passages (`topic`, `list_topics`, `dhamma_list`). See [topics and lists](docs/topics.md).
- **Abhidhamma and Vinaya.** The matrix (mātikā) of the Dhammasaṅgaṇī (`abhidhamma_matika`), the 24 conditions of the Paṭṭhāna (`patthana_condition`), and any of the 227 monks' rules with a link to the *Buddhist Monastic Code* that explains it (`vinaya_rule`).
- **Find Dhamma talks** *(internet)* by Ṭhānissaro Bhikkhu on a topic or a sutta, as links only (`find_talks`).
- **Study skills.** `study` reads and explains a passage, `compare` compares translations, `pali-word` explains a word in context, and `method` keeps genre, early text, commentary and school differences apart.

### Practice

- **Uposatha and festivals.** Observance days and the dates of Vesak, Āsāḷha Pūjā, the Rains Retreat and more, for Thai Mahānikāya, Thai Dhammayut, Myanmar and Sri Lanka (`uposatha`, `festivals`). The dates are computed and labelled as such; your monastery's calendar decides. See [the calendar guide](docs/calendar.md).
- **Chanting.** Paritta and other commonly recited texts (Maṅgala, Ratana, Karaṇīyamettā and more) in Pāli, with links to English (`paritta`).
- **Daily reading.** A Dhammapada verse or a sutta for the day (`daily_text`), and reading plans such as the Dhammapada in 26 days or the Majjhima Nikāya in a year (`reading_plan`).
- **Learn by heart.** The `memorise` skill (and the `memorise_passage` prompt in Claude Desktop) breaks a passage into short parts, quizzes you with fill-in-the-blanks and suggests when to review.

### Checking quotes and citations

- **"Did the Buddha really say this?"** `verify_quote` checks a quotation. Pāli is checked against the whole canon offline; English against the linked translations *(internet)*, by default the Dhammapada. It compares complete retrieved source versions, explicitly lists versions that could not be compared, and says whether the words were found, closely paraphrased or not found in the texts searched, and it never claims who did or did not say something. You can also choose which linked translation versions to check, including an earlier version from the same translator. See [checking a quotation](docs/verify-quote.md).
- **Check every citation in an essay.** Paste an essay, a talk transcript or a reference list, and `find_citations` finds each citation (MN 10, S v 420, links…) and checks that it points to a real text.

Every tool only reads; none can change anything. The full technical list is in [docs/development.md](docs/development.md#tools), and more example requests are in [docs/examples.md](docs/examples.md).

## What's inside

| Part of the canon | What it is | Texts | English linked |
|---|---|---:|---|
| **Sutta Piṭaka** | Discourses of the Buddha and his disciples: the long, middle-length, connected and numbered collections (DN, MN, SN, AN) and the Khuddaka Nikāya (Dhammapada, Sutta Nipāta, Theragāthā, Jātaka and more) | 6,999 | Discourses and verse collections, including 386 reviewed Apadāna poems and 14 Milindapañha questions; whole-canon totals are given below |
| **Vinaya Piṭaka** | Monastic discipline: the rules for monks and nuns and their origin stories, the Khandhakas and the Parivāra | 443 | Three scoped selections; no whole-chapter translation |
| **Abhidhamma Piṭaka** | Systematic analysis of mind and matter: seven books from the Dhammasaṅgaṇī to the Paṭṭhāna | 1,102 | 4 texts (parts of the Dhammasaṅgaṇī and Vibhaṅga) |
| **Total** | | **8,544** | |

- **The Pāli is complete**, from the Vipassana Research Institute's Chaṭṭha Saṅgāyana edition (the text of the Sixth Council, Yangon, 1954–56): 61 books, bundled and available offline.
- **Page references for the PTS edition** are included: 11,964 page markers, so scholarly citations such as "M i 55" work. Thai, Myanmar and VRI page markers (56,050) are shown and can be cited too.
- **English translations** by Ṭhānissaro Bhikkhu (dhammatalks.org), the many translators on Access to Insight, Ānandajoti Bhikkhu (Ancient Buddhist Texts) and Jonathan S. Walters (40 Therī and 346 reviewed Therā publisher-edition poems) are fetched live. Where approved mirrors exist they can supply the same edition; the Walters source uses only its pinned official Markdown. Its complete publisher-edition poems retain explicit differences from VRI; they are not line-complete VRI translations.
- **Fourteen Milindapañha questions now have English** from John Kelly. Each opens only its verified question, with the translator’s notes, full distribution notice and numbering/paratext caveats. This is not a translation of the whole book. See [the source review](docs/data/milinda-reviewed-questions.md).
- **Twenty numbered mind discourses, AN 1.21–40, now open individually** through their verified publisher anchors. Their older shared-page choice remains separately available with consent. A two-verse Olendzki Milinda selection is also available with partial-source consent; it does not translate the whole question. See [scope, rights and evidence](docs/data/an-mind-and-milinda-medicine.md). Ten more reviewed AN selections now open individually from four existing shared pages: AN 1.45–46, 1.49–52, 2.32–33 and 2.125–126. These improve individual access to existing material; no previously untranslated text is claimed. See [identities and edition differences](docs/data/an-ten-reviewed-selections.md).
- **A Pāli dictionary**: the Digital Pāḷi Dictionary, live, with a bundled subset for word-by-word analysis and offline lookups.
- **The commentaries** (Aṭṭhakathā) aligned to the texts, and **109 post-canonical books** (the Visuddhimagga, Abhidhammatthasaṅgaha, sub-commentaries and chronicles), from the same VRI edition, bundled and always labelled as not canon.

The candidate index has **2,958 whole English links**. Measured CLI indexed coverage is **1,854 directly / 2,277 including inherited links**. The measured public stdio MCP `list_sources` coverage is **1,828 direct / 2,251 including inherited of 8,445**. Its member-aware accounting differs from the CLI index. The full breakdown is in [docs/coverage.md](docs/coverage.md).

## Our approach

1. **Retrieve, never recall.** Claude reads the text from the bundled edition or a named translation every time. Nothing is generated from memory.
2. **Cite precisely.** Every passage carries its standard citation (MN 10), the VRI paragraph, the PTS volume and page, and the translator.
3. **Keep the layers distinct.** Scripture, translation, dictionary gloss, and Claude's own interpretation are always labelled separately.
4. **Be honest about uncertainty.** Different translators number some texts differently, and the canon abbreviates repeated passages. The tool reports both rather than hiding them.
5. **Honour the wishes of sources.** We use sources whose terms allow this use, credit them, and do not use material from people who have asked that their work not be used in AI tools.
6. **Prefer what lasts.** The Pāli is bundled, so it keeps working offline and if websites disappear. Online sources have official mirrors.
7. **Prove it.** Every one of the 8,544 texts is checked automatically before each release (see below).

The reasoning behind each choice is recorded in [docs/decisions.md](docs/decisions.md).

## Sources at a glance

| Source | What we use it for | How | Licence | Link |
|---|---|---|---|---|
| **Vipassana Research Institute (VRI)**, Chaṭṭha Saṅgāyana Tipiṭaka | The complete Pāli text and its page references | Bundled (offline) | Free for non-commercial use, with attribution to VRI | [tipitaka.org](https://www.tipitaka.org) · [data on GitHub](https://github.com/VipassanaTech/tipitaka-xml) |
| **Ṭhānissaro Bhikkhu**, dhammatalks.org | English translations | Fetched live; falls back to his Access to Insight versions | CC BY-NC 4.0 | [dhammatalks.org/suttas](https://www.dhammatalks.org/suttas/) |
| **Access to Insight** (Barre Center for Buddhist Studies) | English translations by many translators, study guides, topic index | Fetched live; falls back to the official GitHub copy and two other mirrors | Varies by page; each page's notice is returned | [accesstoinsight.org](https://www.accesstoinsight.org/) · [mirror](https://github.com/bcbsit/ati) |
| **Ānandajoti Bhikkhu**, Ancient Buddhist Texts | Line-by-line Pāli and English translations (153 links: Udāna, Dhammapada, DN 16 and more) | Fetched live | CC BY-SA 3.0 | [ancient-buddhist-texts.net](https://ancient-buddhist-texts.net/) |
| **Jonathan S. Walters**, Whitman College | 40 Therī and 346 reviewed Therā publisher-edition poems | Fetched live from a pinned official revision; no English bodies or notes bundled | CC BY-NC-SA 4.0 | [Legends of the Buddhist Saints](https://apadanatranslation.com/) |
| **Digital Pāḷi Dictionary** (Bodhirasa Bhikkhu) | Word meanings, grammar, roots, word-by-word analysis | Fetched live; a subset (release v0.4.20261026) is bundled for analysis and offline lookups | CC BY-NC-SA 4.0 | [dpdict.net](https://www.dpdict.net/) |
| **SuttaCentral** | Links only, for parallels and further translations | Not fetched: SuttaCentral asks that its work not be used in AI tools | n/a | [suttacentral.net](https://suttacentral.net/) |
| **Mahāsaṅgīti Pāli** (public domain) | Matching the standard citation numbers to the VRI text, once, when the data was built | Build time only; not shipped | Public Domain Mark 1.0 | [bilara-data](https://github.com/suttacentral/bilara-data) |

Considered and **not used** (with reasons), and the sources **planned** next, are listed in the [source library](docs/sources.md).

## How accuracy is checked

- **Every text, every release.** An automatic audit checks all 8,544 texts: each resolves by its citation, has text, does not overlap its neighbours, and its PTS page leads back to it. Result: 0 failures.
- **Citation metadata cross-check.** The existing audit compares 1,190 Access to Insight canonical page entries and their PTS hints with our mapping. This checks citation metadata, not every English page’s completeness or individual discourse scope; source-level reviews remain necessary.
- **Standalone browser reading.** The bundled HTTP server includes a responsive scripture and study reader, without an AI account. See [how to run it and its source/storage boundaries](docs/web-app.md). Phone and remote access require a reachable host; the documentation site is separate.
- **Shared publisher pages stay separate.** Twelve reviewed ATI pages (eight compilations and four condensed pages) concern 110 actual indexed source records. Some are original Pāli range records, not separate individually translated passages. Explicit consent, complete notices and page-level quotation results preserve that distinction. See [the range review](docs/data/condensed-primary-ranges.md) [Mother/Protectors review](docs/data/family-protectors-review.md) and [seven-page attribution audit](docs/data/iti-range-binding-audit.md).
- **Translations are linked only with strong evidence.** A translation is attached only when its title, number or PTS page matches unambiguously, or an individually reviewed story correspondence establishes its scope. We prefer no link to a wrong link. The candidate index has 2,958 whole-unit link records, including 63 content-based placements. Their recorded evidence and automatic audit are not a complete semantic review of every source page. Unsafe bindings discovered during review are withheld; see [the latest source-scope review](docs/data/eight-individuals-and-feelings-prefix.md).
- **Independent review.** A separate reviewer checked about 110 citations and every PTS lookup in its sample. The problems it found were fixed and are now permanent tests.
- **Outage drills.** We simulate each website going down and confirm that the backups take over and the Pāli still works.

Details: [docs/how-it-works.md](docs/how-it-works.md).

## Evaluation

We measure whether answers cite correctly instead of just saying so. The suite in [`evals/`](evals/) has 189 questions: the kind of thing a user asks, the citations a correct answer must give, and checks that call the server's tools. Categories: citation and PTS-page resolution, numbering traps (AN 7.64 vs AN 7.68; the Kālāma Sutta is AN 3.65 here but AN 3:66 on dhammatalks.org), abbreviated texts, quote checking, edition pages, scripts, variants, the calendar, lists and topics, Vinaya rules, Abhidhamma, reading plans, paritta, translation availability and refusals of invalid citations. Every expected citation is checked against the bundled canon each time the suite runs.

Offline tool checks (`npm run evals`, run by CI on every change), November 2026:

| Result | Questions |
|---|---|
| Passed | 183 (100% of those run) |
| Failed | 0 |
| Skipped | 6: they need the network (`npm run evals -- --live`: all 6 passed on 1 November 2026, including the English misattribution checks, which CI does not run) |

Model-level runs, where Claude or Codex answers the questions with the server connected and must cite the expected texts, are scripted in [`evals/claude-plugin-eval/`](evals/claude-plugin-eval/) (`claude plugin eval`) and [`evals/codex/`](evals/codex/) (`codex exec`). They need a model and are run by hand; their scores will be added here once run.

## Install

Pick the app you use. Every option runs the same server, with the same 34 tools.

### Claude Desktop (easiest)

Full guide: [docs/install/claude-desktop.md](docs/install/claude-desktop.md).

1. Download the latest **`pali-canon-<version>.mcpb`** file from the [Releases page](https://github.com/DaniilKi/pali-canon-claude/releases/latest).
2. Open Claude Desktop → **Settings → Extensions**, and drag the file onto the page (or use **Advanced settings → Install Extension…**).
3. Click **Install** and make sure the extension is switched on.
4. Ask: *"Use Pali Canon to read MN 10 with a translation and cite the PTS page."*

No account, key or extra software is needed. Claude Desktop provides everything the extension needs.

### Claude Code

Install [Node.js 20 or newer](https://nodejs.org/en/download), then type in Claude Code:

```text
/plugin marketplace add DaniilKi/pali-canon-claude
/plugin install pali-canon@pali-canon
```

Start a new session and try the five built-in skills:

```text
/pali-canon:study MN 10
/pali-canon:compare AN 3.65
/pali-canon:pali-word anicca in SN 22.59
/pali-canon:method Kv 1
/pali-canon:memorise Dhp 1
```

Full guide, updating and troubleshooting: [docs/install/claude-code.md](docs/install/claude-code.md).

The skills also work in other AI apps that read `SKILL.md` files (`npx skills add DaniilKi/pali-canon-claude`), but they need the Pali Canon server installed too.

### Codex (CLI and app)

Pali Canon works in OpenAI's Codex as a plugin (tools plus the `$study`, `$compare`, `$pali-word`, `$method` and `$memorise` skills) or as a plain MCP server (tools only). You need [Node.js 20 or newer](https://nodejs.org/en/download).

```sh
# Plugin: add this repository as a marketplace, then run /plugins inside Codex and install "Pali Canon"
codex plugin marketplace add DaniilKi/pali-canon-claude

# Or just the server, from a downloaded copy of this repository
codex mcp add pali-canon -- node /absolute/path/pali-canon-claude/server/index.cjs
```

Full steps and troubleshooting: [docs/install/codex.md](docs/install/codex.md). This setup has not yet been tried in a real Codex install; please tell us how it goes.

### Gemini CLI and Antigravity CLI

Install [Node.js 20 or newer](https://nodejs.org/en/download), then run:

```sh
gemini extensions install https://github.com/DaniilKi/pali-canon-claude
```

Antigravity CLI users can then import it with `agy plugin import gemini`. Full steps: [docs/install/gemini.md](docs/install/gemini.md).

### Code editors and agent apps

[![Add Pali Canon to Cursor](https://cursor.com/deeplink/mcp-install-dark.svg)](https://cursor.com/en/install-mcp?name=pali-canon&config=eyJjb21tYW5kIjoibnB4IiwiYXJncyI6WyIteSIsInBhbGktY2Fub24tbWNwIl19) [![Install in VS Code](https://img.shields.io/badge/VS_Code-Install_Pali_Canon-0098FF?style=flat-square&logo=visualstudiocode&logoColor=white)](https://vscode.dev/redirect?url=vscode%3Amcp%2Finstall%3F%257B%2522name%2522%253A%2522pali-canon%2522%252C%2522type%2522%253A%2522stdio%2522%252C%2522command%2522%253A%2522npx%2522%252C%2522args%2522%253A%255B%2522-y%2522%252C%2522pali-canon-mcp%2522%255D%257D) [![Install in VS Code Insiders](https://img.shields.io/badge/VS_Code_Insiders-Install_Pali_Canon-24bfa5?style=flat-square&logo=visualstudiocode&logoColor=white)](https://vscode.dev/redirect?url=vscode-insiders%3Amcp%2Finstall%3F%257B%2522name%2522%253A%2522pali-canon%2522%252C%2522type%2522%253A%2522stdio%2522%252C%2522command%2522%253A%2522npx%2522%252C%2522args%2522%253A%255B%2522-y%2522%252C%2522pali-canon-mcp%2522%255D%257D)

Cursor, VS Code, Windsurf, Zed, Cline and Goose: step-by-step setup (needs Node.js 20 or newer) is in [docs/install/ide.md](docs/install/ide.md).

> **Note.** The buttons above, and every `npx -y pali-canon-mcp` command, will work once the npm package is published. That has not happened yet. Until then, download this repository and use `node` with the full path to the server instead: `node /path/to/pali-canon-claude/server/index.cjs`. The [editor guide](docs/install/ide.md#without-npm-any-app-today) shows how.

### Local AI models

Running a model on your own computer (LM Studio, Open WebUI, Ollama)? See [Use it with local AI models](docs/install/local-clients.md). The Pāli text, search and citation lookup work fully offline.

### Hosted version and Docker

A web version lets Claude on the web and on phones connect by address, with nothing to install. **It is not online yet:** the code is ready, but it has not been deployed to a hosting service. This section will give the address once it is live.

You can already run your own copy with Docker or Node.js; see [docs/hosting.md](docs/hosting.md). It needs no sign-in and logs no request content.

### Other MCP apps

Technical users can connect any app that supports MCP (the Model Context Protocol). Use the command `npx` with the arguments `-y pali-canon-mcp` once the npm package is published, or today `node /path/to/pali-canon-claude/server/index.cjs`. See [docs/development.md](docs/development.md#connect-any-mcp-client).

### ChatGPT

The hosted version can be added to ChatGPT as an app, with a reading view that shows the Pāli and English side by side, with the citation, PTS page and translator. It is not submitted yet, because it needs the hosted version first. See [docs/listings/chatgpt.md](docs/listings/chatgpt.md).

## Using it well

- **Cite the way you normally would.** MN 10, SN 56:11, AN 3.65, Dhp 183, Snp 1.8, Thag 1.1, Ja 1, Pj 1, Kd 1, PTS pages like M i 55, or a link from SuttaCentral, Access to Insight or dhammatalks.org all work. Every accepted form is listed in the [citation guide](docs/citations.md).
- **Ask for a translator by name**, for example "with Ṭhānissaro's translation", or ask to compare all of them.
- **When the tool reports a numbering difference, keep both numbers** in what you write.
- **Remember it is a library, not a teacher.** It gives you the texts and their translations faithfully. Interpretation, and questions of practice, belong with the tradition and its teachers.

New to the terms? See the [glossary](docs/glossary.md).

## Typing Pāli on an English keyboard

You do not need Pāli letters. Type the way your keyboard lets you, and every answer says what it understood, so nothing is silently changed.

- **No diacritics:** "samyutta", "nibbana", "satipatthana". Search ignores diacritics anyway. A dictionary lookup lists every word spelled with those letters: "nibbana" gives both *nibbāna* (extinguishment) and *nibbana* (desireless), marked `inferred_spelling`.
- **Common English-keyboard spellings:** "sanyutta" (saṃyutta), "nyana" (ñāṇa), "nirvana" (nibbāna, marked as a Sanskrit or English form). When an exact search finds little, the search also tries spellings that differ only in *h* after a consonant, double letters, *ny*/*ñ* or *ṃ*/*n*, and says so (`spelling_note`).
- **Typing schemes:** Velthuis ("sa.myutta", "pa~n~naa", "nibbaana") and Harvard-Kyoto ("saMyutta"). Velthuis dots and tildes never occur in English words, so they are always read. Harvard-Kyoto capitals, doubled vowels and English-keyboard spellings are read only when the result is a word in the canon, so ordinary English ("vacuum", "McDonald", "NASA") is left alone.
- **Sutta names:** "Satipatthana Sutta", "Dhammacakkappavattana", "anapanasati sutta" or an English title such as "Mindfulness of Breathing" find the text (`matched_by: "name"`). When a name belongs to several texts, as the Metta Sutta does (Snp 1.8, Kp 9 and others), you get the list to choose from; the tool never picks one for you. "samyutta 56 11" is read as SN 56.11.
- **Questions in English:** a search such as "mindfulness of breathing" or "suffering" is turned into Pāli words (sati, assāsapassāsa; dukkha…) from the Digital Pāḷi Dictionary's English index, and the answer lists exactly which Pāli words were searched (`expanded_from_english`). Set `english: "off"` to search only what you typed. The `glossary` tool looks words up in both directions. Glossary meanings are dictionary labels for finding words, not translations of the texts.

## What it does not do yet

- Whole-unit English is linked for 2,031 texts, about a fifth of the canon. Twenty-two separately scoped excerpts require explicit partial-source consent. Three cover specific Vinaya passages; the rest of the Vinaya, nearly all of the Abhidhamma and much of the Khuddaka Nikāya still have no indexed English.
- Traditional commentary and post-canonical books have bundled readers. Canonical alignment is limited to the verified passages; English coverage remains incomplete.
- Other scripts are transliterated by this server from the Roman edition, not taken from printed script editions. Lao and Lanna have not yet been checked against a printed edition or by native readers.
- Translations and the dictionary need internet; the Pāli does not.
- The development reader runs on your own computer. A hosted browser version and remote MCP remain separate release steps.

## Roadmap

Fifty issues are planned, under one tracking issue: [Roadmap: parity with Bible and Quran AI tools (#52)](https://github.com/DaniilKi/pali-canon-claude/issues/52). In short:

- **Reach:** putting the hosted version online, Claude's connector directory, ChatGPT, the MCP Registry and community directories, and support in many languages. The Codex, Gemini CLI and code editor packages are done and waiting for hands-on testing.
- **Study:** commentaries, word-by-word analysis, parallels between texts, more translators and other languages. Quote checking, citation finding, topics, numbered lists, people and places, other scripts, edition page citations and structured variants are done. Search by meaning was tested and deferred ([why](docs/semantic-search.md)).
- **Practice:** the uposatha calendar, festivals, chanting texts, daily readings and memorisation are done. Chanting-book layouts and recordings wait on publishers' permission.

How we compare with Bible, Quran and Sefaria tools, and why each item matters: [docs/roadmap.md](docs/roadmap.md).

## Documentation

The [docs site](https://daniilki.github.io/pali-canon-claude/) shows these pages in a browser (it goes live once GitHub Pages is switched on). AI agents can read [llms.txt](llms.txt).

| Document | For | What it covers |
|---|---|---|
| [Coverage](docs/coverage.md) | everyone | Exactly what is included, by collection |
| [Source library](docs/sources.md) | everyone | Every source: used, linked, planned or declined, and why, with links |
| [Citation guide](docs/citations.md) | everyone | Every citation form the tool understands, and the numbering differences |
| [Glossary](docs/glossary.md) | everyone | Pāli and technical terms explained |
| [Examples](docs/examples.md) | everyone | Example requests and the tools that answer them |
| [Checking a quotation](docs/verify-quote.md) | everyone | How `verify_quote` works and what its answers mean |
| [Calendar](docs/calendar.md) | everyone | How uposatha and festival dates are computed, per tradition |
| [Topics and lists](docs/topics.md) | everyone | Looking texts up by subject or numbered list |
| [Other languages](docs/i18n/README.md) | everyone | Machine-drafted guidance in Sinhala, Thai, Burmese, Khmer, Lao, Vietnamese, Chinese and Spanish, awaiting native review. Scripture and citations are never translated |
| [Citation index export](docs/export.md) | researchers | Every citation ID with its VRI paragraph, PTS page and translation links, as JSON and CSV (no scripture text) |
| [Roadmap](docs/roadmap.md) | everyone | Comparison with other traditions' tools, and the plan |
| [How it works](docs/how-it-works.md) | curious readers | How the data was built and checked |
| [Decisions](docs/decisions.md) | contributors | Each major decision and its reasoning |
| Install guides | everyone | Step-by-step setup for [Claude Code](docs/install/claude-code.md), [Codex](docs/install/codex.md), [Gemini](docs/install/gemini.md), [code editors](docs/install/ide.md) and [local models](docs/install/local-clients.md) |
| [Hosting](docs/hosting.md) | self-hosters | Running the web version with Docker, Fly.io or Render |
| [Directory listings](docs/listings/README.md) | maintainers | The MCP Registry entry and the packets for community directories, including the [Claude plugin directory](docs/listings/claude-code-marketplace.md) |
| [Development](docs/development.md) | developers | Building, testing, releasing, connecting other clients |
| [AGENTS.md](AGENTS.md) | AI agents | Full working context for agents working on this repository |
| [THIRD_PARTY.md](THIRD_PARTY.md) | everyone | Licences of the texts and dependencies |
| [PRIVACY.md](PRIVACY.md), [TERMS.md](TERMS.md) | everyone | Privacy policy and terms of use |
| [SECURITY.md](SECURITY.md), [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) | contributors | Reporting security problems; community standards |
| [HANDOFF.md](HANDOFF.md) | maintainers | Every task left for a person to do |

## Contributing, privacy and licence

- **Found a wrong citation or a broken link?** Please [open an issue](https://github.com/DaniilKi/pali-canon-claude/issues) with the citation you used, what you expected (ideally with a PTS page) and what you got. Translators, scholars, monastics and native speakers of Sinhala, Thai, Burmese, Khmer and Lao are especially welcome. See [CONTRIBUTING.md](CONTRIBUTING.md).
- **Privacy:** there are no accounts, analytics or stored questions. The Pāli is read on your computer. Translation and dictionary requests go to those public sites or their mirrors, which may keep ordinary web logs. See the [privacy policy](PRIVACY.md) and [terms of use](TERMS.md).
- **Security problems:** please report them privately; see [SECURITY.md](SECURITY.md). Everyone taking part follows our [code of conduct](CODE_OF_CONDUCT.md).
- **Licence:** the software is [MIT](LICENSE). **The texts are not:** each keeps its own terms, which are mostly non-commercial. Do not sell content retrieved with this tool. See [THIRD_PARTY.md](THIRD_PARTY.md).

### Acknowledgements

With gratitude to the Vipassana Research Institute; Ṭhānissaro Bhikkhu and Metta Forest Monastery; the Barre Center for Buddhist Studies and John Bullitt for Access to Insight; Bodhirasa Bhikkhu and the Digital Pāḷi Dictionary team; the Pali Text Society; and SuttaCentral, whose numbering we follow and whose wishes we respect.

*Sabbadānaṃ dhammadānaṃ jināti*: the gift of the Dhamma surpasses all gifts (Dhp 354).

The [Dasabala follow-up](docs/data/dasabala-commentary-and-subparagraph.md) restores SN12.21’s own short commentary and provides SN12.22’s concluding exhortation as an exact, consent-scoped substring. At D209, nine verse excerpts plus this prose excerpt made ten partial sources; none adds whole-unit English coverage.

The [four-page Walshe review](docs/data/walshe-excerpt-batch.md) replaces four whole-discourse claims with precise, consent-scoped selections. That batch brought the catalogue to fourteen partial sources/eight partial-only units. The [MN54 dream selection](docs/data/dt-excerpts-and-potaliya.md) brought it to fifteen/nine. The [AN2.47 cross-questioning selection](docs/data/an347-and-cross-questioning.md) brought it to sixteen/ten. The [AN8.59 prose and SN36.15 opening selections](docs/data/eight-individuals-and-feelings-prefix.md) brought it to eighteen/twelve. The [first two Vinaya selections](docs/data/vinaya-first-partials.md) brought it to twenty/fourteen. The [Upatissa prose/verse selection](docs/data/upatissa-vinaya-partial.md) brought it to twenty-one/fifteen, with no whole-Khandhaka translation claimed. The [Milinda medicine poem](docs/data/an-mind-and-milinda-medicine.md) brings it to twenty-two/sixteen; only two of its question’s 96 segments are translated. Original publisher numbering, complete BPS notices and unchanged Pāli remain available.

<details>
<summary>Development intake history and evidence</summary>

**Eight-source development intake:** publisher411/412/414–419 add the exact canonical sources `tha-ap413`, `tha-ap414` and `tha-ap416`–`tha-ap421`. The source-enabled metadata builder checks **394 Apadāna choices** (40 Therī,354 Therā), preserving all386 previous full objects and their order. The original179 presentation paragraphs and183 notes retain their numbering differences, local-only stanzas and incomplete quotations. English remains live-only under the specific Walters/Whitman **CC BY-NC-SA4.0** terms. This is complete publisher-edition coverage, not line-complete VRI translation. Source approval and runtime fingerprints are separate from executed API, installed-reader, browser and exact-commit CI acceptance; use the actual Git ref and its receipts. This intake does not publish main or production. [Finite source scope](docs/data/thera411-419-eight-intake.md) · [Current validation roles](docs/qa/current-apadana-validation.md). Earlier intake paragraphs below are historical snapshots.

**Four-source development intake:** publisher394 (Madhudāyaka),397 (Girimānanda),406 (Nanda) and407 (Hemaka) add canonical `tha-ap396`, `tha-ap399`, `tha-ap408` and `tha-ap409`. The metadata builder reports **386 Apadāna choices** (40 Therī,346 Therā) and **2,969 whole-unit translation links**. All382 earlier profile/link objects and their registry order, canonical words and locators remain exact. The original121 body paragraphs and141 notes retain their edition differences and uncertainties; Hemaka’s Pāli-only recitation marker has no invented English counterpart. English remains live-only under the specific Walters/Whitman **CC BY-NC-SA4.0** grant. Focused source/API checks passed. Installed-reader, browser and cross-platform CI results must be checked against the exact Git commit; this development intake does not publish main or production. [Finite scope and validation](docs/data/thera394-407-four-intake.md).

**Previous two-source intake:** publisher401 (Tissametteyya) and402 (Puṇṇaka) add canonical `tha-ap403` and `tha-ap404`, bringing the local metadata to **382 Apadāna choices** (40 Therī,342 Therā) and **2,965 whole-unit translation links**. All380 earlier profile/link objects, canonical words and locator revisions are preserved. The original36 translator notes, ten speaker-prefix paragraphs and combined4–5 stanza remain intact; publisher401’s unnoted chapter heading stays separate. English remains live-only under the specific Walters/Whitman **CC BY-NC-SA4.0** grant. Source re-verification and the metadata builder passed; package, installed-reader and exact-candidate CI acceptance remain separate. [Finite scope and validation](docs/data/thera401-402-pair-intake.md).


**Two-record boundary correction:** the reviewed correction separates `tha-ap389` and `tha-ap390` at their original VRI boundary and gives saved positions a distinct locator revision. All source words and all 380 English choices are preserved. Ambiguous older saved positions require explicit review; notes and bookmarks are never silently moved. Runtime, installed-reader and exact-candidate CI evidence have separate scopes. [Correction, compatibility and acceptance](docs/data/thera389390-boundary-work-in-progress.md).

**Accepted 380-choice baseline:** dev commit `40d27f3` passed all 75 required exact-candidate checks before integration. It contains 40 Therī and 340 Therā choices and 2,963 whole-unit translation links, including publisher poems 381 and 383–386. The published incomplete parenthesis in poem 384 note 4 is retained and disclosed. This is complete publisher-edition coverage for those poems, not line-complete VRI coverage or a production release. [Five-source scope](docs/data/thera381-386-five-intake.md) · [Exact-candidate checks](https://github.com/DaniilKi/pali-canon-claude/actions/runs/46084118422). Use the actual current Git ref and its check results for later integration status. Capsules below are historical snapshots.

**Previous seven-source intake:** the candidate has **375 Apadāna choices** (40 Therī, 335 Therā) and **2,958 whole-unit translation links**. Seven first indexed English choices preserve all368 earlier full objects and every canonical locator. The source/API checks and focused macOS process checks have passed; installed-browser acceptance and full candidate CI are separate requirements. Use the actual branch ref and exact-commit checks for integration status; this paragraph does not publish main or production. [Source scope, evidence and remaining acceptance](docs/data/thera371-378-seven-intake.md). Older development capsules below are historical snapshots.

**Previous nine-source intake:** publisher poems 351–357 and 359–360 add nine independently reviewed complete publisher-edition English choices: **368 Apadāna choices** (40 Therī, 328 Therā), **2,951 whole links**, CLI indexed **1,847 direct / 2,270 including inherited**, and public stdio MCP member-aware **1,821 / 2,244 of 8,445**. Publisher 358 (`tha-ap360`) remains held for an unresolved edition conflict. All 359 previous full profile/link objects, 8,544 canonical records, 61 books, locator revisions and private-study formats remain unchanged. The additions retain 38 notes and a separately owned chapter summary; publisher-edition completeness does not imply line-complete VRI translation or whole-chapter approval. Source, parser parity, build and all 13 source-enabled client checks passed locally. Runtime inventory, installed/browser acceptance, final source closure and exact-commit CI have separate receipts; use actual Git refs and those receipts for dev-integration status. Main and production are outside scope. Older capsules below describe historical snapshots. [Finite scope and validation](docs/data/thera351-360-nine-intake.md).

**Current English16 local component:** publisher 335–350 add sixteen independently reviewed complete publisher-edition poems, bringing Apadāna to **359 choices** (40 Therī, 319 Therā) and **2,942 whole links**. Measured CLI index coverage is **1,838 direct / 2,261 including inherited**; the actual public stdio MCP member-aware report is **1,812 / 2,235 of 8,445**. All 343 previous full profile/link objects, all 8,544 canonical records and 61 books, locator revisions and private-study formats remain unchanged. All 191 original poem notes, 165 physical stanza entries and two separately owned summaries are preserved. Publisher-edition completeness is not line-complete VRI coverage. This is an isolated local candidate; required behavioral and exact-commit CI evidence, dev promotion and production publication are distinct. Older capsules below record historical states. [Finite scope and remaining acceptance](docs/data/thera335-350-intake.md).

**Current local four-source intake:** publisher 331–334 add four first English choices for corrected `tha-ap333–336`, bringing Apadāna to **343 choices** (40 Therī, 303 Therā), **2,926 whole links**, and measured CLI coverage **1,822 direct / 2,245 including inherited**. All 339 earlier full profile/link objects, canonical/source data, citation safeguards and local-only private study data are preserved. The 23 original notes comprise 22 poem notes and one separately owned chapter-preface note; three poems retain global-only labels. These complete publisher-edition poems are not line-complete VRI translations. Measured public stdio MCP member-aware coverage is 1,796 direct / 2,219 including inherited of 8,445; its accounting differs from the CLI index. [Finite scope and validation limits](docs/data/thera331-334-intake.md). This remains a local candidate until final Git/CI receipts establish integration; older capsules below retain their historical scope.

Four adjacent Apadāna citation boundaries (`tha-ap333–336`) now have an explicit mapping version. Old numeric links refuse rather than show different text; saved notes and exports are preserved without automatic migration. [What changed and how to review old references](docs/data/apadana-four-boundaries.md).

**D266 six-source intake:** publisher 321,323–326 and 329 add six first indexed English choices, bringing Apadāna to **339 choices** (40 Therī, 299 Therā), **2,922 whole links**, and CLI indexed coverage **1,818 direct / 2,241 including inherited**. Point-in-time public stdio MCP member-aware coverage is 1,792/ 2,215 of 8,445; this differs from CLI index accounting. All 333 previous full profile/link objects, canonical Pāli and private study data are preserved. Complete publisher-edition poems are not line-complete VRI translations. [Finite scope, evidence and pending validation](docs/data/thera321-329-intake.md). Full check, installed acceptance and exact-commit remote CI remain pending; earlier capsules retain their historical scope.

**Latest development intake:** eight further independently reviewed publisher-edition poems (312–319) bring Apadāna access to **333 choices**: 40 Therī and 293 Therā. Earlier text objects, canonical Pāli and private study data are preserved. These are complete poems in the publisher edition, with explicit edition differences. [Scope, source evidence and validation limits](docs/data/thera312-319-intake.md). Current development refs and exact-commit checks determine integration; older local capsules below are historical.

**Current local unpublished D263:** eight independently approved publisher-edition poems, 301–305 and 308–310, extend the preserved 317-choice base to **325 choices** (40 Therī, 285 Therā), **2,908 whole links**, CLI indexed **1,804/2,227** direct/including inherited and actual member-aware **1,778/2,201 of 8,445**. Only these eight sources are added; previous objects, canon and source-note data remain unchanged. See [the finite guide](docs/data/thera301-310-local-intake.md) for latest local acceptance. Earlier capsules remain historical; local integration is not remote publication.

**Current local unpublished D262:** seven independently approved publisher-edition poems, 292–296 and 298–299, extend the preserved 310-choice base to **317 choices** (40 Therī, 277 Therā), **2,900 whole links**, CLI indexed **1,796/2,219** direct/including inherited and actual member-aware **1,770/2,193 of 8,445**. Only these seven sources are added; previous objects, canon and the source-note sidecar remain unchanged. See [the finite guide](docs/data/thera292-299-local-intake.md) for latest local acceptance. Earlier capsules remain historical; local integration is not remote publication.

**Current local unpublished D261:** two independently approved publisher-edition poems, 287–288, extend the preserved 308-choice base to **310 choices** (40 Therī, 270 Therā), **2,893 whole links**, CLI indexed **1,789/2,212** direct/inherited and actual member-aware **1,763/2,186 of 8,445**. Only these two sources are added; prior objects and canonical data remain unchanged. See [the finite guide](docs/data/thera287-288-local-intake.md) for latest local acceptance. Historical capsules keep their original scope; local integration is not remote publication.

**Current local unpublished D260:** five independently approved publisher-edition poems281–285 extend the preserved303-choice base to308choices(40Therī,268Therā),2,891whole links,CLI indexed1,787direct/2,210inherited and actual member-aware1,761/2,184of8,445. Only these five sources are added; all303prior objects and canonical data remain unchanged. See [the finite intake guide](docs/data/thera281-285-local-intake.md) for latest local acceptance. Earlier capsules retain their historical scope; local integration is not remote publication.

**Current local unpublished D259:** eighteen approved publisher-edition poems (261–265,267–279 only) add first English choices locally: 303 Apadāna choices (40 Therī,263 Therā), 2,886 whole links and 1,782/2,205 indexed direct/inherited coverage. Actual `listSources` member-aware coverage is 1,756/2,179 of 8,445; its accounting differs from indexed CLI totals. Remote dev at intake start is `2449…` with 285 choices; local `d31757b…` contains an unpublished fix, and diagnostic `348…` is excluded. All 285 earlier profile/link objects remain exact. Client/v34 integration and focused/package checks are complete locally; the linked intake guide records full-check and independent final acceptance. Remote CI and publication remain separate. Earlier capsules below retain their historical scopes. [Finite intake and validation status](docs/data/thera261-280-local-intake.md).

**Current local work (D258):** the 285-choice translation stack is locally approved and committed at `ff798f6…`; remote dev remains `a9755d2`. One exact original VRI edition note is now implemented locally as separately labelled Roman Pāli apparatus. Source/API, client and compatibility checks passed; it adds no English coverage and preserves canonical words and saved locations. [The finite source-note review](docs/data/sariputta-source-note.md) records evolving full-check, browser, package and remote CI acceptance. No publication or push approval is implied.

**Current local unpublished D257:** publisher poem 234 (`tha-ap236`) now has independent source/normalization approval and finite local integration, preserving all 284 preceding choices. Measured local totals are 285 choices (40 Therī, 245 Therā), 2,868 whole links and 1,764/2,187 indexed direct/inherited units. Member-aware 1,738/2,161 awaits actual metadata verification. The 39-choice local stack remains unpublished; remote dev is `a9755d2` (246 choices). Focused/full/package/browser/final review and remote CI gates remain pending; no push is authorized. Earlier D254–D256 counts and hold statements retain their historical intake scope. [Current scope and separate holds](docs/data/thera-held-cases-review.md).

**Current local D256 candidate intake:** two separately reviewed source groups contain eighteen candidates over preserved local `cdbefd514164a559bc5aaab631c267f3084e31a6` (266 choices). Separate formal source gates now approve the exact A/B scopes; measured local coverage is 284 choices (40 Therī, 244 Therā), 2,867 whole links, 1,763/2,186 indexed direct/inherited and 1,737/2,160 actual member-aware units. The 38-choice local stack remains unpublished; combined validation gates are recorded separately below. Remote dev stays `a9755d2` (246 choices); no push while prior macOS CI is unresolved. Earlier D254/D255 statements below retain their historical scopes. [D256 finite scope and gates](docs/data/thera-remaining-lowrisk-intake.md).

**Local unpublished D255:** ten further complete publisher-edition poems (221–230) build on the preserved D254 local work. Remote dev remains `a9755d2` (246 choices), with no push authorized until prior exact macOS CI is reconciled. Independent source and normalization review covers these ten. Measured local coverage is 266 Apadāna choices (40 Therī, 226 Therā), with 2,849 whole English links overall covering 1,745 units directly and 2,168 including inherited links. The local D254+D255 stack adds 20 unpublished choices over remote dev. Focused/full/package/browser/final review and remote CI acceptance remain separate pending gates; D254 receipts and historical claims below retain their original scope. [D255 scope and gates](docs/data/thera221-230-local-intake.md).

**Local unpublished work (D254):** ten further Therā publisher-edition poems (241–250) are being prepared in an isolated checkout. The scope and validation gates are recorded in [the local intake](docs/data/thera241-250-local-intake.md). The remote dev baseline and totals below remain at `a9755d2`; this is not a release or a claim of line-complete VRI translation coverage.

</details>
