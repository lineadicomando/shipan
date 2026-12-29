# The shape of the thing

One **pure engine** and the **adapters** that expose it. The engine computes;
it does not localise, does not interpret, and does not know it is being called
over HTTP. Everything a surface adds — a language, a picture, a route, a
prompt — is added outside it.

npm workspaces monorepo, npm scope `@shipan/*`, Node ≥ 22, ESM,
TypeScript, AGPL-3.0-or-later.

## The packages

| | Depends on | |
|---|---|---|
| `packages/i18n` | nothing | message catalogs and locale negotiation. A leaf |
| `packages/geo` | `i18n` | location lookup over a local GeoNames dataset (SQLite) |
| `packages/core` | `i18n` | the calculation engine and the `shipan` command |
| `packages/plate` | nothing | the drawings: SVG, and PNG at a separate entry point |
| `packages/mcp` | `core`, `geo`, `i18n`, `plate` | MCP server, stdio transport |
| `apps/web` | all of them | SvelteKit: the interface and the REST API |

Four of the edges above are absences, and each is load-bearing.

**`core` does not depend on `geo`.** The engine is handed a place already
resolved — coordinates, a zone, and the options that were chosen — and never
looks one up: turning a name into a place is a decision with a person in it,
which is why it belongs to a surface and to `docs/refusals.md`. The CLI takes
`--lat`, `--lon` and `--tz` for the same reason, and the ninety megabytes of
place names stay where only the surfaces that offer a search can reach them.

**`plate` imports nothing from `core`, not even types.** It redeclares the
shape it needs — of a chart, of a 六壬 board, of a 太乙 grid alike — and
`packages/plate/test/types.test.ts` asserts the copies still agree. A drawing
package that could reach the engine would end up computing; and the absence is
what keeps the natural direction available, since the day the CLI prints a
drawing it is `core` that imports `plate` and nothing has to be untangled
first.

**The PNG lives at `@shipan/plate/png`**, a separate entry point, because
it pulls a native module that must never reach the browser. It also needs a
CJK font *and* `fontconfig` — the glyphs are the content, and without either
the drawing comes out an empty grid, silently. `png.ts` refuses to draw when
it detects it, and the runtime image installs both.

**The client imports only types from `core`.** A value import would drag the
ephemerides and a native module into the browser bundle.

### What the dev server is looking at

Every package above resolves to its `dist/`, and `vite dev` does not build
them: a message edited in `packages/i18n/src` reaches the page only once
compiled, and until then the last build stands there looking like a change that
did not work. So `npm run dev -w @shipan/web` runs `predev` first and builds the
four packages the app depends on, in seconds. Two things it leaves out on purpose:

- it does not watch, so a package edited *during* a session wants a build and a
  restart;
- it does not alias the packages to their sources: the browser bundle would read
  `src` while `core`, external to the SSR bundle, went on reading `dist`, and the
  two halves of one page could print two versions of one message.

`npm test` builds along the way, and a test that reads a catalog reads the source.

**Checking a page by hand** has three traps. A dev server started before a
package was rebuilt does not see the change until it is restarted (`pkill -f
"node.*vite"`, never `pkill -f vite`, which matches the shell running it). A
board's SVG is cached `private` for a day, so check on another minute or year.
And a section's lens is laid for a check by its fragment alone, e.g.
`#extended=1&focus=governor.jinxing&toward=governor`.

**Paper is checked by printing**, in both browsers, since they break sheets
differently: `google-chrome --headless=new --no-pdf-header-footer
--virtual-time-budget=8000 --print-to-pdf=out.pdf` against the server, and
Firefox through whatever drives it. A drawing alone is seen with `firefox --headless
--no-remote --profile <empty dir> --screenshot out.png <address of the plate>`;
Inkscape and ImageMagick read none of its CSS variables and print it black. The consultation lays nothing until a press,
so there the form is filled and pressed first, over the DevTools protocol.

### Running the checks

`npm ci` if there is no `node_modules`, then `npm run build`: the MCP and web
suites and the shelf's scripts import `dist`. Then `npm test`,
`npm run typecheck` and `node texts/todo-check.mjs`, which holds the backticked
names of `TODO.md` and the open-question files to the code (it needs the local
shelf).

To save time the suites can run side by side, within two limits. **Share the
cores out**, `npx vitest run --maxWorkers=N` in each package: six default pools
at once slow the heaviest tests past vitest's five seconds, which is why `core`
and `web` allow twenty. **Keep
`npm run typecheck` apart from any suite**: it rebuilds `i18n`, and a suite
reading a half-written `dist` fails on missing Italian. With everything built,
`npm run typecheck --workspaces --if-present` writes nothing and can run beside
them. On twelve cores, after a build, this ends in about half a minute:

```sh
for p in packages/core:3 apps/web:3 packages/mcp:2 packages/plate:2 packages/i18n:1 packages/geo:1; do
  (cd ${p%:*} && npx vitest run --maxWorkers=${p#*:} 2>&1 | grep -E 'Tests |FAIL|Error:' | sed "s|^|${p%:*} |") &
done; wait
```

A suite that fails on a timeout alone is run again by itself. `node
texts/docs-check.mjs`, local too, holds the documents and the skills to the code:
paths, section names, and a value called refused that is laid. Its lines are leads
to look at.

### What a value added to the engine has to reach

Three lists are written by hand and held to the declaration by tests, which
fail until the value is there: the MCP schemas in `packages/mcp/src/`,
`apps/web/src/lib/parameters.ts`, and `PATTERN_IDS` with `STEM_PAIR_TABLES`. A
criterion only one school can lay goes in `layableUnder`, or the scan form
offers it in silence. **A field added to a board** reaches `packages/plate`'s own
types and the boards its tests write by hand, and the canonical boards: read the
diff, then rewrite them with `npx vitest run test/canonical.test.ts -u` in
`packages/core`. A configuration may carry no fortune (`Pattern.valence`
is optional), and a surface prints its mark without one. 太乙's board of a year
is cached `public` for a week, so a change to its shape reaches a returning
reader late.

## Inside `core`

```
packages/core/src/
├── time.ts             local → UT (luxon + IANA)
├── true-solar.ts       equation of time and the longitude correction
├── solar-terms.ts      the 24 節氣, from sweph.solcross_ut
├── lunar.ts            new moons, lunar months, the intercalary month
├── ganzhi.ts           the sexagenary cycles of year, month, day, hour
├── pillars.ts          the four pillars, the substrate of everything else
├── zhirun.ts           the 置閏 term drift, kept apart from the layout
├── bazi/               八字: hidden stems, 納音, ten gods, luck, distribution
├── lens.ts, *-lens.ts  what a lens may relate on each board (two in their folders)
├── branch-relations.ts 合, 沖, 刑 and 害 between branches
├── dunjia/             the Qi Men chart: ju, palaces, plates, patterns, …
├── liuren.ts           大六壬
├── qizheng.ts          七政四餘
├── ziwei.ts, ziwei/    紫微斗數
├── taiyi.ts            太乙神數
├── almanac.ts          曆注, beside a chart rather than inside one
├── nianming.ts         年命: a birth placed inside a chart of a moment
├── scan.ts             every chart over an interval
├── purposes.ts         what each gate is chosen for — and what it refuses
├── format.ts           the dense rendering, for the CLI and for agents
├── prompt.ts           the prompt builders, one per board
├── labels.ts           identifier → hanzi → pinyin
├── types.ts            the options, and every board's input type
└── cli.ts              the `shipan` command
```

`solar-terms.ts` is the pivot. The 24 terms are the instants at which the
Sun's apparent longitude crosses a multiple of 15°; from them follow the year
boundary, the month pillar, the ju number and the luck cycles. New moons have
no dedicated function in `sweph` and are found by iterative search on
Sun–Moon elongation.

**The calendrical layer is where nearly all the technical risk sits**, and it
is why `docs/sources.md` exists. See it before touching any of the four files
above the boards.

## The surfaces

| | |
|---|---|
| CLI | `shipan`, nine commands: `qimen` `liuren` `qizheng` `taiyi` `bazi` `ziwei` `terms` `calendar` `scan` |
| REST | 26 GET endpoints under `/api`. Six boards × (board, `plate`, `text`, `prompt`), plus `/api/locations`, `/api/terms`, `/api/moments` — and `/api/bazi` has no `plate` |
| Web | eight sections at `/en` and `/it`: two acts, six instruments. See `apps/web/src/lib/navigation.ts`. Under the footer, six notes pages and a privacy page, which are not sections and are not addressed by an art; and a page nothing links to, `/[lang]/offline` |
| MCP | 12 tools and 4 reference resources, stdio. See `packages/mcp/src/server.ts` |

Those four counts are asserted against the code by
`apps/web/test/docs.test.ts`, because a number written by hand in a document
drifts and the last one did.

**A section is addressed by the art it lays out, and so is its endpoint.**
`/api/qimen` answers a `qimen`, `/api/liuren` a `liuren`. The one exception is
the consultation, which has no art of its own because it takes any of them,
and therefore keeps `/[lang]` — the root of a language. `/[lang]/consult` is
the *name* of that section rather than a second address for it, and redirects
there carrying the setup.

## Two measures on a section page, and no more

The drawing has one of its own and everything read off it has the page's.

`--board` in `app.css` is the first, and it is **a height before it is a
width**: the window, less the bar the board is stepped from (`--above`),
divided by how much taller than wide the drawing is (`--aspect`). A board is
read by stepping it, and the steps are in the bar above it, so a board taller
than the window under that bar is read by scrolling up to step and down to
look, every time. **Every drawing asked for `bare` is a square**, so the five
drawn boards are one height and one width both: what 六壬 and 七政四餘 carry
beside their ring stands inside it, and 太乙's cells are wider than tall by what
its two eyes take over the grid. One line may still lengthen a sheet, 六壬's under
a rule nothing could check, and that board comes out narrower. The proportion is read
off each drawing when it arrives, since what a board holds under its ring
moves its height, and each section declares it on its wrapper, which carries
`board-measure` so the measure is worked out there. The column bounds it too,
and 40rem is its floor, under which the words in a palace stop being legible:
a board that cannot fit above that floor is scrolled. The caption under a
drawing takes the same measure — `wide` in `ChartReading` — because the plate
of four pillars inside it is derived from the drawing's own geometry.

`.reading`, beside it, is the second: no measure at all. The caption, the
tables, the notes and the line naming the schools run from one wall of the
shell to the other, which is where the heading and the form above them already
stood. It carries the dressing of the tables with it — the cell, the rule under
a row, the heading over one — so that six components reading six boards out are
not six copies of one table drifting apart in the padding.

A reading never caps itself at a width of its own: boxes of different widths
centred inside one another have no edge in common, and the page gains a left
margin for each.

**The slack a table has left over goes to one column, never shared out among
them.** A table told to fill the shell spreads its columns to do it, which puts
a name at one edge of the screen and the word rendering it at the other. The
last column takes it by default, since that is where the phrases usually are;
a board whose widest column is not the last says so where its own table is
dressed, and a table whose columns already fill the page says that.

Prose is not what any of this sets. What a reading holds is a caption, a table
and a note — lines read at a glance, and columns. The one block on a section
page read through is the introduction over the form, and it keeps a measure by
being in two columns.

## The bench

**A board is bounded by the window's height, and never by its width.** On any
screen that lies on its side the square runs out of height first, so the width
beside it is free, and a page that stacks its controls over the board moves it
down for every line they grow by: the two cannot be seen at once.

So every board stands on a bench: in its section, in the consultation, and
enlarged in the dialog where a scan opens one hour (`PlateDialog`). 八字's board
is a grid in the page's type; the others are drawings, asked for `bare`. The
rules are `.bench`, `.side` and `.under` in `app.css`, once.

- **On the left, the whole board at `--board`. On the right, a column at
  `--side`** holding what is used on the board in view: the circle of the five
  phases first, where nothing that grows under it can move it, then the lens
  and the key to its arrows. It scrolls with the page, being the board's
  companion, and nothing pressed in it can move the board.
- **In one column, what a palace holds opens directly under the board**
  (`LensSeat`, first in the column there and last beside the board), and what
  follows moves down for it. Under the circle and the controls it would be off a
  telephone's screen, and pressing a palace would show nothing.
- **The steps of the moment stay in the bar above, with the date**: they choose
  which board is laid, and the column holds how it is looked at.
- **Under the board, the key to its names** (`.under`, on three boards the sheet's
  alone: below), in the second row of a
  grid the column spans. That row is `1fr`, so the key is placed by the board
  alone: set in the column, it moved with every press.
- **The page grows only for the board**: the shell is 72rem, and wider, up to
  96, by what a board needs to stand as tall as the window beside its column
  (`--shell`), the seal keeping its margin. Below 64rem, or on a window standing upright, the column goes
  under the board, for the reason it is not over it.
- What is read off the board, the relations in words, the tables and the
  schools, stays under the bench at the page's measure.

**奇門 alone sets something over its board**: the Four Pillars' plate of the
instant (`PillarPlate`, whole: the gods, the stages, what the branches
conceal), at the width of the drawing's frame, 0.96 of the paper (`margin -
compass.band` in `geometry.ts`), and the pairs nowhere else on the page. Its
board starts lower than its column, so the column is held under the top of the
window while the pillars scroll past, and let go where the frame reaches it
(`lead` in the section's page).

**The key to a board's names is set in type under the board, not in the
drawing.** A band of it under the figure made each drawing nearly twice as tall
as wide, which no window holds. So a section asks for its board `bare`, which
leaves the band out (`band: false`).

- **The key is read off the drawing's own numbering**, by `taiyiKey`,
  `qizhengKey`, `ziweiKey` and `liurenReadings`, so the two cannot disagree.
  Three endpoints hand it over with the board. 太乙's page works its own out
  (`taiyiKeyOf` in `lib/key.ts`), because that endpoint is told no language and
  its year is cached publicly; so does 奇門's (`qimenKeyOf`), whose key numbers
  nothing. Such a key is set several pairs to a line, never a name parted from
  its reading.
- **On 紫微斗數, 七政四餘 and 太乙 the numerals and their key are for the sheet**
  (`numerals=false` on screen, `keyOnPaper` in `instruments.ts`, `.on-paper` in
  `app.css`). On the first two a press says every name of a palace whole, a
  pointer says one (a lodge of 七政四餘 is said by its tip), and the table under
  the board says them all, so on screen the list was a fourth telling. On 太乙
  each name has its word in its cell, and the tip or a press says its reading: no
  table lists the sixteen gods, and the numerals of the palaces stay, being the
  board's own. A sheet can be neither pressed nor pointed at: its copy of the
  board is drawn with them in every scheme.
- **A palace of 七政四餘 says its names on its face**: the word for the 次 under it,
  and beside each body its own, up to six bodies. A palace fuller than that
  sets them in two columns without a word, the rows in the middle glossing all
  eleven (`GLOSSED` in `qizheng-svg.ts`).
- **`bare` leaves out what the page sets in type**: the band, the lines naming
  the schools, 太乙's conditions and the line on how its palaces are numbered,
  七政四餘's two lines on the remainders and the frame.
- **What a board was laid on is one line under the drawing** (`.laid`), and a
  bare drawing has no heading: a line over the board is height taken from every
  name on it.
- **What the lens points at stays drawn whatever the page repeats**, 六壬's
  lessons and transmissions and the rows over the 七政四餘 ring: a seat taken
  out of the drawing is one the lens can no longer show.
- **A drawing fetched on its own keeps its band**, the PNG, what the MCP server
  hands over, an address without `bare`: it travels with no page to key it.

**Where the key is on screen, under 六壬 and 奇門, it follows the lens.** Its
entries carry the word beside the hanzi and the reading, supplied by the page
(`liurenKeyOf`, `qimenKeyOf`), and those for the names the lens keeps in view
stay as they are while the rest recede, matched on the hanzi (`inView` in
`HeldLens`). Nothing is added to the column for it: a list growing there would
move the controls about to be pressed.

Paper takes the bench as a block: the board, what the column held, the key. The
lens stays off it and nothing in the key recedes. The key to the marks of
strength is under the 奇門 board on screen and on paper alike.

## Paper is the fourth appearance

Not light: light is a paper-*coloured* screen, set against a lit surface.
Paper is its own target.

`@media print` in `app.css` resets the properties for white, **at the
specificity of `[data-color-scheme='dark']`**, so a reader who picked dark does
not print a page of toner. Each component says whether it belongs on a sheet,
and the table of palaces drops its scrolling frame — a frame that still clips
on paper prints three palaces of nine and gives no sign of the other six.

The board is the exception the CSS cannot reach: an `<img>` carries its
colours in its address, so every page draws a second copy at `scheme=light`,
hidden on screen and warmed as soon as the board is laid, since `beforeprint`
cannot wait for a picture. Where the sheet has numerals the screen has not, the
copy is drawn in every scheme; elsewhere, only where the screen is not light.

**A drawing on paper does not fill the sheet.** One measure for every board,
`--paper-board` in `app.css`, and beside it, in what is left of the width, the
line on what the board was laid on and the keys to how a seat is set (`.leaf`).
It is what lets 奇門's pillars and board share the first sheet, on A4 and on
Letter. Beside the pillars' plate stands what the page says of them further down,
moved and not repeated: on 奇門 the 局, the calendar, the chief and the horses, on
八字 the day master, the five elements counted and the calendar. The reading
components render that share of themselves under `side`, in `.facts`, and mark
the same thing `.on-side` where the screen has it, which a sheet leaves out.
A sheet says which moment its board is of, in `.cast-at` or in `.laid`.
**Nothing may be wider than a sheet**: the browser shrinks every sheet to fit
the widest table, so a table that may not wrap on screen wraps on paper
(`.eyes` in `TaiyiReading`).

**What breaks across sheets is laid as blocks**, since a grid that does not fit
is carried whole to the next sheet, or cut through a line by its tracks. Firefox
ignores `break-after: avoid`, so a heading is kept with what it heads by a box
around both with `break-inside: avoid` (`.whole` in `TaiyiReading`), or, where
that is longer than what a sheet has left, by a heading that reserves the room of
the first rows, a padding under it taken back by a negative margin:
紫微斗數's table of twelve seats, its rows whole, its key (`.long` in `NameKey`)
and a long list of schools (`.long` in `Schools`). The line that closes the
schools reserves the foot of the page in the same way, so the foot is never
alone on a sheet.
A picture is sliced by Firefox, which does not read `break-inside` on it either:
a board that does not open its sheet stands in a box that has it (`.paper` on
奇門's section and in the consultation, `.leaf` around every one).

**The consultation prints from the page and never from a route of its own**,
because a route would have to be told the question. See `docs/readings.md`.

## A board the page can point into

### The marks on a drawing

The drawing marks what it draws and does nothing with it, in one vocabulary
for every board (`packages/plate/src/marks.ts`): the `<svg>` carries
`data-board`; each seat — a palace, a lesson, a row — is a group carrying
`data-unit` and `data-seat`; each name in it a group carrying `data-layer` and
`data-id`. A renderer that knows nothing of them ignores them, so the PNG and
what the MCP server hands over are the same drawing. Which boards mark, and
with which layers and units, is `LAYERS` and `UNITS` in that file and nowhere
else.

**A seat is named in its board's terms**, and the unit travels beside it
because one identifier can name two kinds of seat on one board. A Qi Men
palace is its Luoshu number; 太乙's palaces, numbered one seat off the 洛書, go
by an identifier rather than a number a reader would take for the Luoshu's. No
mark carries hanzi or pinyin.

**An identifier is unique in its kind and not across kinds**: 戊 and 午 are
both `wu`. Where a layer holds a stem or a branch, as the ground of a 六壬
lesson does, the board says which (`lowerIsStem`, or the first lesson), and
the identifier alone never does.

### How the page holds the drawing

`InlineBoard.svelte`: the server sends the `<img>`, so the board is there
before any script runs, and the same address is then fetched as text — out of
the cache the picture just filled — and set in a **shadow root**, because the
drawing carries its sheet and two boards in two schemes on one page would
colour each other. That is also why the palette is declared on `svg` and not
on `:root`, which matches nothing in a shadow root. `spotOf` in `lib/board.ts`
reads the marks back off an event and is the one place that knows their names;
what is done with a spot is the page's. The copy for paper stays a picture.

**The first thing done with a spot is saying its layer**
(`label.register.<board>.<layer>`, through `sayLayer`), or where the drawing
leaves more to say, the name whole (`tipAt` in `LensWords`), over the name while a
mouse rests on it or after a tap, because the drawing says it by position
alone. The keys are scoped by board because one word names different things on
two boards. The cursor is a link's hand, since a name is pressed to lay the
lens from it; a question mark read as a doubt about the board. In print the
same words are set once, as an empty seat under the board (`LayerLegend`).

**The four pillars carry the same marks and are no drawing.** `PillarPlate` is a
grid of the page, so there is nothing to fetch and no shadow root: a cell is its
seat and its name at once, `PillarBoard` lays the overlay on it, and a relation is
drawn to the name inside the cell, two cells that touch leaving an arrow no
length. Over the 奇門 board the same plate answers the
board's lens; in the consultation the bare pairs answer none.

### What the lens does

On every board, in its section and in the consultation alike, the reader
keeps a kind of name or a phase and the rest recedes, presses a name and is
shown how the rest stands to it, or presses the ground of two palaces and
compares the names pressed inside them. On 紫微斗數 and 七政四餘 the reader also
presses a palace and reads all it holds. The rule it carries out is
`docs/refusals.md` § "Where to look first".

- **A pair is held in the board's order and drawn as a flow**, from what
  generates or controls to what is generated or controlled, so neither palace
  is made the asker's. Nothing is compared until a name is pressed in each, and
  a palace with nothing to compare is said to be so (`emptySeats`).
- **A palace is read beside the board** where its drawing cannot say all it holds:
  on 紫微斗數 and 七政四餘, whose words give `contents` (`LensWords`). The rows of a
  七政四餘 board are no palaces, and a press there starts from the body. It is framed and
  nothing recedes, since a palace is read against the others. A press on a star
  or a body with one phase starts the lens at once (`startsAt`); on the rest of
  the palace, a name without a single phase included, it opens the palace, also
  while the lens is on a name. In the ways «two palaces» and «one phase» a press
  does what the way says. In the column a name with a phase
  starts the lens too, which gives the palace back when the name is let go, and
  «compare with another palace» makes it the first of a pair. In the extended
  mode it is joined by the relations with a seat at one end (`offeredToSeat`: 三方
  and 對宮 to other palaces on 紫微斗數, 歸垣 to the governor at home in it on
  七政四餘), whatever stands in it, and the column names what it reaches; still
  nothing recedes.
- **On 奇門 the pillars over the board answer the same lens**, which is on one of
  the two at a time (`beside` in `HeldLens`). A press on a seat of the other
  puts away what was laid and starts there, keeping the mode, and `LensBoards`
  at the head of the column says which board it is on and moves it. The board it
  is not on stays whole. No arrow joins the two: `core` relates no pillar to a
  palace, and the board is laid from the pillars.
- **Two modes, named for what each offers and not for who might use it.**
  «Base», which the page opens in, keeps one kind or one phase and draws the
  five relations of the phases alone. «Estesa» combines them and adds the
  board's own relations: 對宮 and 五合 on 奇門; 五合, 支合, 支沖, 支刑, 支害, 支破, 內戰 and
  外戰 on 六壬; 歸垣 on 七政四餘; 三方, 對宮 and the 四化 a palace's stem sends out on
  紫微斗數; 五合, 六合, 三合, 六沖, 三刑, 自刑 and 六害 on 八字; none on 太乙.
- **On 紫微斗數 a star is related to the ground of its own palace**, by the phase
  `palacePhase` gives it, and to no other ground (`Lens.seatbound`).
- **The two cycles are coloured**, `--lens-sheng` and `--lens-ke` in `app.css`,
  hues the phases do not use, since colour on a board is the phase's. Each
  relation keeps its stroke as well (`dashOf`, `doubled` in `LensLinks`, shared
  with the key).
- **An arrow is straight where a straight line is clear and curved where it is
  not** (`layArrows` in `lib/arrows.ts`): the gentlest clear bend, the shortest
  arrows first; arrows leaving one name may meet at it.
- **Putting it away is always at hand**: «whole board», which stays in its place
  and is disabled when there is nothing to put away; a press outside the seats
  or on the page's own ground; Escape. A press in the bar, in the column, in
  what is read off the board or on anything that does something of its own
  keeps it, and so does a step of the hour.
- The circle of the phases (`FiveWheel`) stands over the controls, its sentence
  its accessible name, and under it the mode (`LensMode`).
- Paper gets the whole board, and the relations drawn are said in words under
  it for a reader who does not see them.

### Where the lens lives

**The relations are the engine's.** Each board's endpoint answers with `lens`
beside the chart, because the client imports only types from `core`: a `Lens`
(`packages/core/src/lens.ts`), the one descriptor every board fills. Its fields
are documented there; these are easy to miss:

| field | |
|---|---|
| `pairSeats` | the seats a pair may be laid on: on 六壬 the ring and not the lessons, on 八字 none, and the page then offers two ways and not three. Their order is the one a pair is held in: on 太乙 the board's own numbering |
| `pairOn` | the kind of seat and the layers a pair is laid on, where two kinds share a name: 太乙's palaces, four of them named as the corners of the rim are |
| `crowded` | the layers in which a seat holds several names, keyed by identifier as well: on 奇門 the plates that carry the centre's stem to its host |
| `lodged`, on a thing | a name of another seat read here too, 奇門's centre in the palace that hosts it. Its relations are drawn to both places, and it has none with itself |
| `seatbound` | the layers related only to what shares their seat, which no pair compares: the ground of a 紫微斗數 palace |
| `directed` | the board's own relations that run one way, from `a` to `b`: 支刑, 內戰 and 外戰 on 六壬, 三刑 on 八字, the four 四化 on 紫微斗數. The page says which way from the name pressed; two things that hold it each way are two links |
| `through`, on a link | what its `a` holds it by where that is not itself: the branch 六壬's day stem lodges in, the stem hidden over that day stem, the stem of a 紫微斗數 palace. Named from either end (`sayRelation`) |
| `ofSchool` | the relations that are one school's method; the panel names the school wherever it offers them (`lens.school.<board>`) |
| `weighed` | the relations a school asks of whether they take effect: every pair of 八字. The panel says the lens does not (`lens.weighed.<board>`) |

| | |
|---|---|
| the descriptors | `qimenLens` (hour, year, month) and `dayLens` in `dunjia/lens.ts`; `liuren-lens.ts`, `qizheng-lens.ts`, `taiyi-lens.ts`, `ziwei/lens.ts`, `bazi/lens.ts`; the tables of branches two of them share, `branch-relations.ts` |
| the state and what it leaves lit | `lib/lens.ts`, which knows no board |
| the press and the fragment | `HeldLens` in `lib/held-lens.svelte.ts` |
| the panel, and what is read under the board | `LensSide` (`LensBar`, `LensMode`, `FiveWheel`, `LensSeat`); `LensReading` (`LensRelations`, `LensPair`) |
| the arrows and the tip | `BoardOverlay`, over a drawing (`InlineBoard`) and over the four pillars (`PillarBoard`, in their section and over 奇門's board) alike; `LensLinks` |
| how a name and a seat are said | `lib/lens-words.ts`, one function a board |

**It is drawn in the browser and never by `plate`**, which name somebody pressed
being nothing the server is told: the receding is an attribute on the marks and
the relations a layer over them. **It lives in the fragment**, `#focus=…`, the
mode with it, and in no storage. On a page of two boards `board=` names the
second, and a fragment without it is of the first.

**A name pressed is held by what it is**, so a step of the hour follows it;
where the board says it twice in one layer, the seat pressed is held too
(`focusOn`) and is the third part of `focus=`. A palace being read is `open=`,
and follows its branch across a step. On 紫微斗數 the buttons the keyboard reaches
open the palace whatever way is chosen.

### What a new relation reaches

After its row in `docs/sources.tsv` and its line in `docs/sources.md` § "What a
lens relates":

- the board's descriptor (`linkIds`, `links`, `names`, and `directed`,
  `ofSchool` or `weighed` where it is one) and its test, against the text's own
  cases;
- `label.relation.<id>` and `lens.relation.<id>` in both catalogs, and
  `lens.school.<board>` or `lens.weighed.<board>` where the board has none;
- a stroke in `LensLinks`;
- the table in the `shushu` skill's `common/teaching-interface.md`, and the
  art's file there.

The panel, the key, the arrows and the words under the board follow from the
descriptor. The endpoint answers differently, so the second term of the version
moves.

## Found by a search, and what may never be found

The interface is public and meant to be found. What is on it is not: an
address here is frequently a board cast for somebody, with the date, the time
and the place of birth written into the query string.

**Two rules, in two files, failing closed in opposite directions.**
`lib/cacheable.ts` decides what a browser may write to disk and its guard is a
*prefix* — nothing under `/api`, ever, so a seventh board is refused the day it
lands rather than the day somebody remembers. `lib/indexable.ts` decides what a
crawler may put in an index and its guard is an *allowlist*: an address is
indexable only when it is a page the registries declare and carries no query at
all. There the danger was a hole; here it is a leak, and «closed» is not the
same word.

| | |
|---|---|
| a section, a note, the privacy page | canonical, the full set of `hreflang`, a description, a card, one piece of structured data |
| the same address carrying a question | `noindex, follow`, and none of the above |
| anything under `/api` | `Disallow` in `robots.txt`, and `X-Robots-Tag: noindex` from `hooks.server.ts` |
| `/[lang]/offline` | absent from the sitemap: an apology for a page nobody asked for is not a destination |

A `noindex` page carries **no** canonical and no alternates. The two together
are a contradiction a search engine resolves by guessing, and what it would be
guessing about is an address with a birth in it. For the same reason
`robots.txt` deliberately leaves those addresses crawlable: a crawler told not
to fetch one never reads the refusal on it, and stays free to index the address
from a link alone.

**`/robots.txt` and `/sitemap.xml` are routes and not files in `static/`.**
Both have to name an absolute address, and this project holds no domain
anywhere — the origin arrives with the request. In production that means
`ORIGIN` must be set, which is what `adapter-node` builds `event.url` from
behind a proxy; `compose.yaml` sets it. Set it wrong and the canonical points
at the wrong site, which is the one failure here that is invisible from the
inside.

The sitemap is derived from `SECTIONS` and `NOTE_PAGES`, so a board that lands
in the nav is listed the same day. It carries no `lastmod`, `changefreq` or
`priority`: nothing in this repository knows when a page's content changed, and
the other two are ignored.

**What a page says it is lives in `lib/meta.ts`** — a title, a description, and
the two paragraphs a section opens with, set in two columns above the form
where the heading is not. That file is *written* rather than derived, which is
the exception `docs/notes.md` allows: what may never be written is what changes
when a board lands, and an account of what 六壬 is for, addressed to somebody
who has never heard of it, is not a fact about the computation.
`apps/web/test/meta.test.ts` holds it to the addresses in both directions.

## Installed, and what an installed copy cannot do

The site can be installed: a manifest, an icon, its own window. **It is not the
work carried offline, and nothing here is arranged as though it could be.**

**No board can be laid without a network, and that is architecture rather than
an omission.** A chart is computed from the Swiss Ephemeris, a native module
and ninety megabytes of place names — the three things `vite.config.ts` marks
`ssr.external` precisely so that they never reach a browser. The client imports
only types from `core`. An installed copy is therefore the way in: it starts
from disk, it survives a bad connection on the way to a chart, and when there
is no connection it says so.

**`/[lang]/offline` is where it says so, and it says the true thing.** One
prerendered page per language — the only prerendered pages here, everything
else being a chart of somebody's instant — telling the reader that a chart is
computed elsewhere and that no wait will bring it here. It stands outside the
language layout, because `SectionsNav` reads `page.url.search` to carry the
moment between sections and a prerendered page has no query string; that
collision arrived as a build error and was the right answer, a header of links
to charts that cannot load being a worse page than one live sentence.

**The manifest is served per language and is not under `/api`.** It holds a
name, a description and a language, and the vernacular in it lives in the
catalogs like every other; a file in `static/` would have had to keep a second
copy of two strings somewhere `docs/i18n.md` forbids. Its **scope is `/` and
not the language** — the switch is in the header of every page, and a narrower
scope would put the reader in a browser tab the first time they pressed `IT`.
Which language was installed is said by `id`, `lang` and `start_url`.

**`display: standalone`, and the cost is paid knowingly.** In an installed
window there is no address bar, and on this site the address *is* the chart:
somebody who wants to share the board in front of them has to go through the
system menu to reach its URL. The remedy, if it ever becomes one, is an
affordance on the page rather than a weaker display mode.

**The service worker keeps the site and nothing that was asked of it.** It
precaches what the build produced — the client bundle, the icons and the two
offline pages, about 215 KiB over the wire — and `addAll` at install is the
only write it ever makes. Nothing under `/api` is touched, and no page is ever
written back: both are somebody's date, time and place of birth, which on this
site are in the address. **That rule lives in `lib/cacheable.ts` and not in the
worker**, because a service worker is a module no test can import — worker
globals, listeners at the top level, no exports — and the privacy note makes a
promise in two languages that must not depend on somebody remembering it.

**There is no notification of any kind**, and that too is a decision: no push,
no `showNotification`, no background sync. This site is asked a question when
somebody has one and has nothing to tell anybody first, so a permission prompt
for a capability it would never use would be asked in bad faith.
`apps/web/test/service-worker.test.ts` holds both halves.

## The one thing here that is not the work

A button in the header — 雨, beside the one for the appearance — and a rain of
glyphs falls behind the page. A press steps it through its settings, as the
appearance button steps through its own: off, the page's own ink, then each of
the five phases' inks in their generating order (`lib/rain.svelte.ts`). The
label says where it stands and where a press takes it, and the face of the
button takes the colour the rain is falling in. The phases are the plate's
`elementInk`, repeated in `app.css` as `--element-ink-*` beside the tints and
held to the plate by `apps/web/test/palette.test.ts`. The colour is the
reader's choice and never the glyph's, since a rain that coloured each name by
its phase would be a lesson running behind the page. One setting is not in
the round: pressed with Ctrl or ⌘ while the rain is off, it starts in the
page's ink and moves to the next of the six lit colours every seven seconds,
until a press puts it away (`rain.turning`).

**The glyph is a mark and not a name.** Everywhere else here a hanzi arrives
with a gloss and a reading, because it is something the engine computed with
and the reader has to be able to say it; this one stands for what the button
does, the way the circle beside it stands for how much light the page has.
What a reader operates it from is `rain.switch`, in their own language on the
tooltip and to a screen reader.

**It falls in the engine's own vocabulary and in nothing else.** The names are
in `apps/web/src/lib/glyphs.ts` — the stems and branches, the twenty-four
terms, the palaces, gates, stars and spirits, the twelve generals, the stars
of 紫微, the sixteen gods of 太乙, the lodges and officers, the bodies and
stations of 七政四餘 — and `apps/web/test/glyphs.test.ts` holds that list to
the engine's registries, art by art, so a board landing with names of its own
fails the test rather than quietly missing the rain.

**Not read off `texts/`, and it could not be.** That shelf is gitignored, most
of it was bought and cannot be redistributed under this licence, and
`texts/README.md` states that nothing in the repository refers to it by path.
A clone lacks it and must lack nothing. What the names below the rain have in
common is that this project owns them outright, because it computes with them.

Three things it does not do. It does not print — whatever else it is, it is
not something to put on a sheet. It does not move for a reader who asked for
`prefers-reduced-motion`, who gets the picture drawn once and no loop at all.
And it is not remembered: **the privacy note enumerates what is kept in the
browser, and this does not join the list.** The appearance is stored because a
reader who wants a dark page wants it before the first paint; so is a folded
introduction, because a reader who has read a section's two paragraphs once
should not have to fold them again on every visit (`lib/intro.ts`, applied
before the paint by `app.html` for the same reason as the appearance). This is
one press away in the header on every page, and a reload puts it back the way
the page ships. The list is three entries long — the appearance, the sections
whose introduction a reader folded, and the site's own code once it has been
installed — and the test of anything proposing to join it is the one applied
here: whether a reader would have to be told.

It draws in `--ink` and `--edge`, read back out of the stylesheet each frame,
so it follows the reader from light to dark without holding a colour of its
own — and the shell takes a ground twenty per cent short of opaque while it
falls, which leaves the glyphs perceptible under the text and plainly visible
in the margins outside it.

### The snow, for the days around the new year

From 21 December to 6 January, both included, snow falls behind the page in the
rain's place, and a flake stands to the left of 雨 to put it away
(`Snow.svelte`, `SnowToggle.svelte`). **It starts lit**, where the rain waits
for a press; outside those days neither it nor its button is rendered.

The two days are `PUBLIC_SNOW_FROM` and `PUBLIC_SNOW_TO`, `MM-DD`, read per
request like the address of the source, and passed to the container by
`compose.yaml`. `lib/season.ts` decides, in `Europe/Rome` for every reader: the
server and the browser each render the page, and on two clocks they would
disagree at either end of the season.

**One thing falls at a time.** Lighting the snow puts the rain away, its turning
included, and any press on 雨 puts the snow away (`lib/rain.svelte.ts`). It is
not remembered, for the rain's reason, and what that costs is larger here: a
reader who put it away meets it again on a reload.

The rest is the rain's: no print, one still picture under
`prefers-reduced-motion`, the same veil under the text. Its colour is `--snow`,
a light blue of its own on a light page, where white would not show and water's
ink, drawn half transparent, turns to ash; on a dark page it is the page's own
ink.

## `geo`, and the dataset it stands on

Location search matches by **range, never with `LIKE`**: SQLite cannot use an
index for `LIKE 'prefix%'` under the default collation and falls back to
scanning every name in the table. See `prefixUpperBound` in `geo/search.ts`
and the query-plan test that guards it.

Measured from a full `allCountries` import on 2026-08-04, kept so the decision
does not have to be re-measured:

| | `cities500` | `allCountries`, class P |
|---|---|---|
| download | ~215 MB | ~620 MB |
| places | 235 073 | 5 048 805 |
| searchable names | 1 217 417 | 12 404 962 |
| database | 90 MB | 1256 MB |

At the larger size a two-letter prefix matches 334 848 name rows over 192 314
distinct places, and ranking them costs 644 ms because every candidate follows
a rowid into the large table. Copying `population` and `country_code` into
`location_names` fixes it — the index then covers the ranking and only the
surviving rows are read — but that is the cost of entry, not an optional
refinement.

## Reproducibility

A chart is a pure function of its input **and of the options that produced
it**, which it carries in its own output. No function in `core` reads a global
default. `tzdata` is pinned, the GeoNames snapshot is versioned, and a place
is stored resolved — coordinates, timezone, options — rather than as an
identifier alone.

See `docs/parameters.md` for the options themselves, `docs/i18n.md` for what
crosses the language boundary, and `docs/refusals.md` for where the engine
stops.

## The licence asks for an address, not a sentence

AGPL-3.0-or-later, imposed by Swiss Ephemeris, and §13 is the clause a website
answers to: somebody who interacts with this over a network is owed the
Corresponding Source of **the copy they are talking to**. That is more than
naming the licence. The footer's third line names it and links it, on every
page under `[lang]`, and the sentence the catalogs already held — «Source code
under AGPL-3.0», «Codice sorgente sotto licenza AGPL-3.0» — is the label of
the link rather than a new string, so a third vernacular costs nothing here.

The address is written once, in `apps/web/src/lib/source.ts`, and read from
`PUBLIC_SOURCE_URL` per request. **Per request because of forks.** A copy
deployed with changes owes its readers *its own* source, and a footer pointing
at this repository is a host in violation until it is corrected — which should
be a variable to set, not a build to redo. Unset, it falls back to this
project's repository, the true answer for every unmodified copy, and
`compose.yaml` hands the container the value from `.env`: an offer that
vanishes when a variable is missing is the outcome the licence does not allow.
Nothing carrying the footer is prerendered, which is what leaves a per-request
read available at all — `[lang]/offline` is built ahead of time and wears none.

**On paper the anchor stops being an offer**, so the print rules set the
address after it. A printed chart travels furthest from the page that cast it,
and it is the copy most likely to be read by somebody who never had the site.

`apps/web/test/source.test.ts` holds all of it: the variable, the fallback,
the anchor, and the address appearing in no second place.

## A link that leaves

Two do today — the source in the footer, and the issue tracker the notes send
an error to — and the rule is written once,
in `apps/web/src/lib/external.ts`, so that the second one inherits it rather
than repeating it. `EXTERNAL` is spread onto the anchor: `target="_blank"` and
`rel="noopener noreferrer"`.

**Beside the page and not over it.** A reader here is looking at a board cast
for a moment they chose, or at a prompt they are part-way through assembling.
Nothing on this site is a step in a flow somebody should be taken out of, and
what a replaced page costs on the way back is the scroll position they left.

**`noreferrer` is the rule the rest of the site already obeys, applied on the
way out.** An address in this interface is frequently somebody's date, time and
place of birth in a query string — the reason a chart is cacheable `private`
and refused an index. A referrer hands that whole address to whoever is at the
other end of the link. Browsers today send only the origin across sites, and
«today» is not what a person's birth should rest on.

`apps/web/test/external.test.ts` derives the list rather than keeping one: an
external address is a constant in `lib/` holding an absolute `http(s)` address —
**or one built from such a constant**, which is what `ISSUES_URL` is, since
`SOURCE_URL` with a path on the end carries no literal address of its own — and
every anchor naming one is held to the spread. A hand-kept list of links is
right until somebody adds the twelfth.

## The version, and the tag that repeats it

**One number for the repository**, in the `version` field of every manifest,
and a release is that number with a `v` in front of it: `0.1.0` is tagged
`v0.1.0`. The tag records the release and does not define it — a checkout
happens in a tarball, in an image and in a fork, none of which carry tags, and
a version derived from `git describe` would say nothing in exactly the copies a
reader is most likely to be talking to. **No tag triggers anything.** Nothing
here is published to a registry, so the tag is a mark in the history and not a
build.

**Nothing writes the number twice.** `apps/web/src/lib/version.ts` imports it
from `apps/web/package.json`, which Vite resolves at build time;
`packages/mcp/src/version.ts` reads its own manifest at startup, and the MCP
handshake announces that.

**Alpha is derived, not declared.** `PRERELEASE` is a leading zero, since a flag
beside the number could disagree with it. The footer prints the byline, the name
and the number on one line (`lineadicomando · shipan 0.1.20 (alpha)`), with the
parenthesis while the zero holds, and the notes page shows what an alpha is free
to change for exactly as long: no page is edited when the state ends.

**Who wrote this and which copy answered are one line**, each being a fact about
the page. The handle stands without «written by», the name living in `author.ts`
and never in the catalogs. The version is a link to `#release` on
`[lang]/notes`: what this release is, what one before 1.0.0 may change under a
saved link or a script, and where an error is reported.
`apps/web/test/version.test.ts` holds every workspace to the one number, the two
constants to their manifests, and the footer to that paragraph.

### Which term moves, and the three questions that settle it

**The number is about answers and not about work.** `#release` promises that
before 1.0.0 an update may change a parameter, move an address, alter an API
answer or rearrange the site, and the version says *when it happened*. A session
that read a thousand pages and changed no answer has not moved it; one that
changed a single palace has. Three questions, in this order, and the first «yes»
takes it, so a session that does both moves the second term:

| | | |
|---|---|---|
| 1 | **Does an address that answered before answer differently?** A different value, a field that appeared or went, a different status | the **second** term |
| 2 | **Does something ship that no existing address answered for?** A section, an endpoint, a parameter an address did not take, a row in the register, a sentence a reader reads, a change to the page alone | the **third** |
| 3 | **Does nothing ship?** A comment, a test, a file under `texts/` | **nothing moves** |

**The first term is the state and not a size.** It moves once, 0 to 1, when the
four freedoms above end, and `PRERELEASE` stops deriving an alpha from the
leading zero on the same day. A large release is not a major one; the end of the
alpha is.

**Question 1 is answered by the machine.** `packages/core/test/canonical/`
holds six files, one an art, each with two boards on fixed inputs: the canonical
instant, and one chosen to sit on the branch that art turns on and the instant
misses. 奇門's carries three more, the day's, the month's and the year's. **A diff
to one of them is question 1 answered, printed rather than judged.**
`packages/core/test/canonical.test.ts` writes them, pinned to the Moshier
ephemeris so that no download moves a fixture, and asserts that Swiss Ephemeris,
where present, agrees to under an arc-second. A drawing is not in them: `plate`
answers for itself. Nor do they replace the suites beside them, each of which
checks a rule over its domain; they catch the change nobody thought to assert.

**The bump rides with the change that earned it**, never in a commit of its own.
There is no changelog: what changed is `docs/history/`'s subject and what holds
is `docs/`'s.

### Releasing

The number goes into the `version` field of every `package.json` — the root
and the six workspaces — and into `package-lock.json`, which repeats it eight
times, in the commit that earns it. **What follows is done on the user's word
only**: the annotated tag `v<version>`, whose message is `shipan <version> —
<commit subject>`; `git push origin main` and then the tag; `ssh -tt
shipan.deploy`, which builds and restarts `origin/main` and nothing local; and
last the footer of https://shipan.it, which has to read the new number.
Then `TODO.md` § "Where it stands" says so, in a commit of its own: «Says that
<version> is what the site reads».
