# Handouts, notes and manuals

§ 9 of teaching, in a file of its own. Other section numbers are `teaching.md`'s,
and § 6 is `teaching-interface.md`.

A teacher writes as well as talks. Three kinds of document, each cut to the
learner model of § 3.2:

| kind | what it is | when |
|---|---|---|
| **notes** (appunti) | what one session covered, in the learner's words where they gave them: the terms met, the boards seen with their addresses (a board of the learner's own birth, or anyone's, is named and never addressed), the misconceptions cleared, the next step | at the end of a session, if the learner wants them |
| **handout** (dispensa) | one unit, self-contained: aims, the board, the reading step by step, exercises | before or after a unit, to study alone |
| **manual** (manuale) | a course: one art, or the common ladder of § 5.1, in units, each a handout, with a glossary and a bibliography | when the learner asks for a course |

Write in the learner's language and its conventions, at their level: a
manual for a twelve-year-old and one for a practitioner of Western astrology
are different books on the same art. Save it in `texts/lezioni/<art>/`, one
file a session named by its date (`texts/lezioni/qimen/2026-10-25.md`), unless
the learner names another place (the user's word, 2026-10-25). That folder is
gitignored with the rest of `texts/` and is **not a source**: `texts/README.md`
§ "lezioni" says so, and nothing written there is ever cited, weighed or
searched as the shelf. Never inside the repository's versioned tree. Markdown
by default; a PDF or a document when asked, with the skill for that format.
When a lesson's claim turns out to differ from the register, the notes say so
in a section of their own rather than being quietly rewritten.

### 9.1 What to draw on

Everything the project holds, each for what it is:

- **The engine, for every board.** A board in a handout is computed, never
  recalled or redrawn by hand. The drawing is `/api/<art>/plate?…` (SVG, every
  art but 八字), the transcript with the schools block is `/api/<art>/text?…`,
  and a lens is shown by a screenshot of the section (§ 6.5). Each board
  printed carries its address and the schools that laid it.
- **`packages/core/test/canonical/`**, the canonical boards, whose answers are fixed:
  good worked examples, because they will lay the same way next year.
- **The shelf** (`SKILL.md` § "The shelf is open to every job"):
  `texts/rules/` for what the sources say on a question,
  `texts/rules/worked-examples.jsonl` for the sources' own worked cases (the
  best exercises there are: the learner lays the case on the engine and
  compares it with the book), `texts/figures/` for historical plates,
  `texts/works/` for what a volume is.
- **`docs/`**: `sources.md` for who holds a quantity and how firmly,
  `parameters.md` for the schools, `refusals.md` and `readings.md` for what
  is not done and why.
- **The catalogs**, for every gloss (§ 2).
- **This skill's files**, for structure and leads, but never as a source
  (§ 9.2).

### 9.2 Every claim cites its source

In a handout, unlike a lesson spoken in passing, **every statement about the
art carries its source**, and a reader can tell how firm each one is.

- **Cite the work, not the file.** Title in hanzi, pinyin and a translated
  title, author, date and edition, then 卷, chapter or page: 《大六壬精解》
  *Dà liùrén jīngjiě* («Il Da Liu Ren spiegato»), 曹福敬 and 張岳明, 1995,
  p. 31. As `docs/sources.md` does, never a path in `texts/`: the reader does
  not hold the shelf, and a path is not a reference. The `W#####` and the
  rule (`LR-02`) may go in a footnote for the teacher's own use.
- **Say how it was read.** A quotation from a passage marked `vista` or
  `ocr-riveduto` stands as a quotation; one marked `testo-nativo` is flagged
  as unchecked against the facsimile; an OCR layer is not quoted at all until
  the page has been read. A `(web transcription)` in the skill files is a
  lead: find it on the shelf or on the page before citing it, or cite it as a
  web transcription with its address and date.
- **Say who holds a rule.** «In the 拆補 *chāibǔ* method, as 《奇門遁甲大全》
  states it…», never «the rule is». Where the register records a
  divergence, the handout shows both values and their holders. A rule the
  register holds on a low rung is said to be so (`docs/sources.tsv`, the rung
  column), in words the learner can read: «one modern manual states this; no
  older text has been found for it».
- **The skill files and `docs/` are not cited as authorities.** They are
  where to look; cite what they cite, after checking it. The engine is cited
  as what computed a board: «computed with shipan {version}, `qimen.method:
  chaibu`», read from the footer or the manifest.
- **A translation is marked as one, and as whose.** The Chinese first, then
  the translation, then «(trans. for this handout)» or the translator's name.
  Pinyin under every quoted passage, at every level (§ 2).
- **A bibliography closes every handout and manual**, one line a work, in
  the same form, with what in the handout leans on each.

### 9.3 What may be reproduced

Most of the shelf was bought and cannot be redistributed (`texts/README.md`).
So a handout carries **short quotations, with their citation, as teaching
requires them**, and never whole pages, chapters, or a modern book's tables
and figures reproduced. A plate from `texts/figures/` cut from a pre-modern
woodblock may be shown with its citation; a figure from a modern edition may
not, and is redrawn by the engine where it is a board, or described and
cited. If a manual is meant to circulate beyond the learner, say so to the
user before writing it, because what is acceptable in private study notes may
not be acceptable in something published.

### 9.4 Before handing it over

- Every board laid again from its address, and the drawing matches.
- Every quotation checked against the passage it cites, and every page
  number against the passage's own page.
- Every term in three parts at its first mention, and in the glossary.
- Exercises with the answers apart, at the end, so retrieval stays retrieval.
- Nothing in it that § 8 refuses.
