# shipan 式盤

`shipan` is the identifier, 式盤 the name, shìpán the reading: the three-part
shape every named thing in the engine has. A **pure engine** (`packages/core`)
and **adapters** that expose it on different surfaces.

**This file is the rules, and `docs/` is their argument.** Read the page a rule
points at before changing anything the rule covers: the reasoning is what stops
a correct-looking fix from being wrong. Grep a heading and read that section;
`docs/sources.md` is too large to open whole.

| | |
|---|---|
| [`TODO.md`](TODO.md) | how to resume and what to do next; open questions are [`docs/open.md`](docs/open.md) |
| [`docs/`](docs/README.md) | the project as it is now |
| [`docs/history/`](docs/history/README.md) | how it got here. Never normative, never rewritten to match the present |
| [`README.md`](README.md), [`design/logo/`](design/logo/README.md) | for somebody arriving; the name and the marks |

## Map

| | |
|---|---|
| `packages/i18n` | message catalogs and locale negotiation. Depends on nothing |
| `packages/geo` | location lookup over a local GeoNames dataset (SQLite) |
| `packages/core` | the engine and the `shipan` CLI: calendar, 八字, 奇門, 六壬, 紫微斗數, 七政四餘, 太乙, 曆注, scanning an interval |
| `packages/plate` | the drawings: SVG, and PNG at a separate entry point. Imports nothing from `core` |
| `packages/mcp` | MCP server, stdio |
| `apps/web` | SvelteKit: the interface at `/en` and `/it`, the REST API under `/api` |

npm workspaces, Node ≥ 22, ESM, TypeScript. → [`docs/architecture.md`](docs/architecture.md)

## Commands

```sh
npm run build                           # first: some suites import dist
npm test                                # every workspace; -w @shipan/core for one
npm run typecheck                       # rebuilds i18n: never beside a suite
npm run cli -w @shipan/core -- qimen    # or `shipan qimen` once built
npm run dev -w @shipan/web              # http://localhost:5173
npm start -w @shipan/web                # http://localhost:3000, after build
```

`npm run geo:import -w @shipan/geo` downloads **~215 MB**: once, and only when
location search does not work. `geo:fixture` writes a four-place stand-in,
enough for every suite. `npm run ephe:download -w @shipan/core` (~2 MB) is
optional: without it the engine falls back to Moshier.

## The rules

### Language → [`docs/i18n.md`](docs/i18n.md)

- **English is the language of the source**: code, comments, identifiers, error
  codes, documentation, commits. Vernaculars live in the catalogs only; the one
  exception is a catalog comment defending a wording, written in the language
  of that wording.
- **The engine does not localise.** `core` returns identifiers, hanzi, pinyin
  and numbers. Its printers (`labels.ts`, `format.ts`, `prompt.ts`) are handed
  a `Translator` and never choose a language; the CLI, a surface, may.
- **Hanzi are not a locale, and a name carries its reading.** Both travel in
  the output always, except in a `prompt.` message, whose reader is a model;
  the catalog supplies only the gloss. Identifiers are toneless pinyin, with a
  tone number only where they would collide (`jing1men`, `jing3men`).
- **Errors carry a `code` and `params`, never a sentence**; `message` is
  English for logs. Over HTTP they cross as `code` + `messageKey` + `params`
  (`GeoError`, `lib/server/errors.ts`).
- **How many vernaculars there are is a state.** English and Italian today;
  never write as though the set were closed at two.
- **The reader does not read Chinese.** Hanzi stand beside a gloss and a
  reading; whatever is operated or decided from leads in the reader's language,
  and a `title` does not rescue a glyph or an option reading `zishi`. A face
  that names nothing (an arrow, a printer) carries its word as an accessible
  name only.
- **A vernacular follows its own conventions**: no `—` and no `–` in `it.ts`.
- **Copy a reader reads is read once**, and **a limit is named as a property of
  the instrument**, never as an apology. Before touching the catalogs,
  `lib/meta.ts` or `README.md`, load the `reader-copy` skill. It does not
  govern `docs/`; a `prompt.` message keeps its prohibitions.

### What the engine says → [`docs/refusals.md`](docs/refusals.md)

- **The engine answers no question.** It carries an attribute the sources hand
  down concordantly when it belongs to the configuration (`Pattern.valence`),
  as an identifier and a glyph, never as prose. It stops at the 用神, ranking,
  ordering hours, dating an outcome, advising.
- **A school's doctrine travels quoted or not at all**: the source's words, a
  clause, glossed, attached to something computed.
- **An art natively about a life gets a board of its own, never dunjia's, and
  a birth enters a chart, never the other way about.** No natal Qimen.
- **The five elements arrive counted**, zeroes included, and the count is not a
  verdict: strong or weak is a method's step, signed in a prompt.
- **A reading arises in the person looking.** A board opens whole and alike;
  emphasis follows an act of the reader's and recedes the rest; a relation
  shown is one `core` computed, named and never glossed into a consequence;
  where somebody looked travels nowhere.
- **A place is an identifier, or coordinates, or an identifier refined by
  coordinates, and never a name.** Half a pair is refused. What a form sends is
  what departs from the chosen place (`refines` in `lib/moment.ts`,
  `readPlace`, `resolvePlace`, `LocationSearch.svelte`).
- **The longitude moves a board; the latitude enters no calculation.**
  `minggong: ascendant` alone would read it, and is refused. Said in the
  documentation, not in the form.

### Schools → [`docs/parameters.md`](docs/parameters.md)

- **No school is implicit, and a chart carries the options that produced it.**
  Every divergence between practitioners is a parameter with a declared
  default; an unimplemented value is refused, never substituted; no function
  in `core` reads a global default.
- **A school can be followed; an edition can only be preferred.** A
  disagreement between witnesses to one text is settled once in the register,
  and no value is named for a recension.
- **A school is axes and never a bundle.** Where a parameter has more than one
  implemented value, the one in force is stated wherever the board is, moved
  or not. A default claims no priority. A preset may fill a form and never
  travels.
- **A school value must show attribution and transcription**, not two agreeing
  witnesses, and attribution is not a rung. A line's manual is its witness at
  any age; a summary, an extract and a program that runs are not. A value is
  named for its rule. How many schools there are is a state.
- **A board's parameter travels under the board's name** (`qimen.method`,
  `ziwei.yearBoundary`); only a layer's is bare.

### Evidence → [`docs/sources.md`](docs/sources.md), [`docs/notes.md`](docs/notes.md), [`docs/scans.md`](docs/scans.md)

- **Verify against an independent implementation, not against memory.**
  Recalled almanac values were wrong more often than not.
- **A quantity owes an entry in `docs/sources.md` and a row in
  `docs/sources.tsv`**: the argument, and the rung it stands on.
- **A transmitted quantity says who carries it, never what the art's rule is.**
  Two works parting are two readings; «the answer» is only what was measured or
  derived.
- **An arriving source moves four things at once**: the argument, the row and
  its rung (which may fall), the `implemented` flag, the date shown. Confirming
  counts as much as contradicting; nothing is quietly rewritten.
- **A second copy of one text settles the text and never the doctrine**: three
  things move, never the rung.
- **A negative is about the shelf that was asked.** Put an arrival to the open
  questions and to the negatives already closed, and to nothing else.
- **An extract locates a passage and never quotes one, and a search returning
  nothing is not a negative**: read the plate. Settle what a file is before
  planning around it.
- **A transcribed corpus is a finding aid**: a rung moves only when the register
  does, and nothing in `docs/` leans on a shelf a reader may not hold.
- **What changes when a board lands is derived, not written.** An unavoidable
  paragraph shows the date it was last checked against the engine.
- **The lunar calendar is reckoned on 120°E, never on the chart's zone**; the
  civil day, which the day pillar reads, follows the chart's zone.

### The surfaces → [`docs/architecture.md`](docs/architecture.md)

- **A chart is cacheable `private`, never `public`**: its URL holds somebody's
  birth. `public` are the solar terms and a 太乙 歲計 board with its prompt.
- **An installed copy keeps the site and nothing asked of it.** The service
  worker never touches `/api` and never writes a page back
  (`lib/cacheable.ts`); no notification of any kind.
- **An address carrying a question gets `noindex` and nothing else**; the bare
  section address gets the canonical, the alternates and a card. `robots.txt`
  forbids `/api` and not the chart addresses (`lib/indexable.ts`).
- **A page says what it is in `lib/meta.ts` and nowhere else**, kept short.
- **Two measures on a section page**: the drawing and its caption at `--board`,
  everything read off it at `.reading`, wall to wall. No component invents a
  third. Slack in a table goes to one column.
- **A board is bounded by the window's height, and what is used on it stands
  beside it** at `--side`, under it on a narrow screen, never over it. Nothing
  pressed there moves the board or anything under it; what chooses the board
  stays in the bar above. The key is set in type under a `bare` drawing, read
  off its own numbering, and recedes with the lens.
- **Paper is the fourth appearance**, not light: each component says whether it
  belongs on a sheet.
- **A link that leaves** spreads `lib/external.ts`: a new tab, no referrer.
- **Licence AGPL-3.0-or-later**, imposed by Swiss Ephemeris: every dependency
  must be compatible, and the footer links the source (`lib/source.ts`,
  `PUBLIC_SOURCE_URL`).
- **The repository is one version**, in every manifest; the tag repeats it and
  `PRERELEASE` is derived from the leading zero.
- **Which term moves**: an address that answers differently moves the second;
  something shipping that no address answered for moves the third; shipping
  nothing moves neither; the first ends the alpha. The bump rides in the commit
  that earned it. The canonical boards in `packages/core/test/canonical/`
  answer the first question.

### Handing a board over → [`docs/readings.md`](docs/readings.md)

- **A board reaches a model computed, never as a date.**
- **One board to a prompt, and one school**: two boards of an instant, or two
  schools of an art, agree on what neither disputed, and a model reads that as
  corroboration. The transcript says which school, derived from the
  declaration.
- **The question never reaches the server.** The endpoint is told `asked=true`,
  or `about=true` for 太乙's matter; the browser appends the text.
- **The consultation, `/[lang]`, is the only surface that builds a prompt**, and
  the only section whose answer is not in its address. 卜 takes a question, 命 a
  birth, 天 a year and a matter (`needs` in `instruments.ts`).
- **A section and its endpoint are addressed by the art** (`/api/qimen`).
- **A prompt cites the section of its own art, with everything the board is a
  function of in the address** (`pageAddress` on the server, `pageLink` in the
  browser), and leaves out a birth put inside somebody else's board
  (`genderBelongsToBoard`).
- **A 命 prompt asks for a reading of the person**: themes titled for a theme
  and never a factor, a method signed as its school's, the 用神 chosen aloud.
- **Nobody is on a 太乙 board**: its subject is a year, and `--ask` is refused.
  Its palaces are numbered **one seat off the 洛書**, and every surface printing
  it says so.
- **How sure the numbers are stays in `docs/agent-prompt.md`**, unless it bounds
  a quantity the prompt tells a model how to read.

## Style

Commit messages in English, third person present, saying what the code does and
not what was done. No conventional prefixes. «Finds the twenty-four solar
terms», «Exposes the chart over HTTP».

**On `main`, one commit a session**, however many surfaces it crossed: the
subject says what the change does, the body takes a paragraph a movement. **On
any other branch, one commit a step**, each standing alone. The session may say
otherwise.

Domain identifiers are toneless pinyin where the domain is Chinese (`ganzhi`,
`zhifu`, `xiumen`); everything else is English.

## Writing documentation

- **One fact, one home.** `docs/` owns the subject; this file carries the
  imperative and a pointer.
- **`docs/` is the present, `docs/history/` the past.** A later phase says it
  revises an earlier one, and the earlier file stands.
- **Do not write counts by hand.** `apps/web/test/docs.test.ts` asserts the ones
  that exist.
- **Say what holds, not what changed.** «It used to be X» belongs in a phase
  file.
- **Where a rule points at the code, it names the code**: `minggong: ascendant`,
  with the paraphrase beside it and never instead of it.

## Skills

`new-feature` for a calculation that has to cross the surfaces; `reader-copy`
for prose a reader reads; `shushu` for consulting, teaching, or judging a source
as a practitioner; `review` for auditing what is already there.
