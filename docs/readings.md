# Handing a board to something that will read it

The refusals of `docs/refusals.md` have a consequence: somebody who wants a
reading takes the date to a model, and **a model handed a date and a place
casts the chart from memory and gets it wrong**. A wrong chart read well is
the worst thing this project can produce, because nothing downstream catches
it — it looks exactly like a right one.

So **a board travels computed, and never as a date.** The builders in
`packages/core/src/prompt.ts` put the board inside a fence and
`docs/agent-prompt.md` around it. Handing the chart over without that would be
this project outsourcing in a paragraph what it declines to do in code.

## One board, never two of one instant

A consultation takes **one** instrument, chosen before the press and at no
point after it. A control that switched boards over a standing answer would
either cast again, at an instant nobody asked at, or show one laid for a
moment nobody asked at.

The reason is not tidiness, and it does **more** work now that there are six
boards rather than less. A Qi Men chart and a 六壬 board share the day pillar,
the 旬, the 空亡, the 遁干 and five of the eight 八神; the twelve 宮 of a
七政四餘 board *are* the ring a 六壬 board's 月將 is seated on; and a 八字 is the
substrate the others are built from, so beside any of them it is the same four
pillars a second time. **Where two boards agree it is frequently one fact
printed twice**, and a model reading that as corroboration counts one datum as
two with complete confidence.

No transmitted rule combines the 三式 — they were read separately and compared.
That comparison is still available in the sections that are addresses, where
nothing is being asked.

**太乙 overlaps none of the other five and the rule holds for it anyway**, on
the first half rather than the second: a model handed a board of a year beside
a board of a person reads the year onto the person, which is the one thing
that board's prompt spends a paragraph refusing.

## Three kinds, and the kind decides what is asked for

`apps/web/src/lib/instruments.ts` holds the registry. `needs` is the field
that settles it — and also settles the address, and whether a moment comes
back at all.

| Kind | Instruments | `needs` | What the reader supplies |
|---|---|---|---|
| 卜 | 奇門, 六壬 | `question` | a question. The instant of asking is the instant cast |
| 命 | 八字, 七政四餘, 紫微斗數 | `birth` | a birth. No question is asked |
| 天 | 太乙 | `year` | a year, and a **matter**. No question, no person, no place, no hour |

**Under 卜 the question comes before the casting** or it is a caption on a
board that was already there. That is why the date and the time sit under the
options and empty, and empty is the press.

**Under 命 the instant is not now.** The board is laid on a birth and the
fields ask for that instead.

**Under 天 there is no person.** `MomentForm` is absent altogether and the
whole of the form is one number. Empty there is the year being lived: an empty
year is everybody's answer where an empty birth is nobody's. A 歲計 board has
no moment, so reading `castMoment` unguarded is an exception in the middle of
a successful cast.

## The question never reaches the server

A prompt endpoint is told `asked=true` and nothing more, and the prompt ends
on the line that introduces a question for the browser to append. What
somebody asks a chart is theirs, and a query string is written into every log
along the way.

Under 命 or 天 there is nothing to withhold — nothing is asked of those boards
— and the line the prompt ends on is not there either. Under 天 that is what
makes `/api/taiyi/prompt` the one prompt endpoint cacheable `public`: a 歲計
board and its instructions are a pure function of a year and hold nobody's
data. 太乙's boards of a day and of an hour are functions of a date, which may be
somebody's birth, so they are `private`, and neither has a prompt. Everything else is `private`, never `public`: a chart is a pure function
of its URL, but the key of a shared cache would hold somebody's date, time and
place of birth. The solar terms are `public`; they are about the sky.

**A matter travels as a question does.** `--about`, `about=true`, a required
field in the consultation: a boolean to the server, the text appended by the
browser, never in a query string.

## The consultation is the only surface that builds a prompt

`/[lang]` — the root of a language, the section the nav lists first — is the
one place here where the answer is not in the address: the board is cast by
`fetch` and held in the component, and only the setup travels in the URL. **A
prompt is an asking and belongs where the asking is.** The sections that are
addresses show boards and their transcripts, and asking there is navigating.

This project talks to no model, holds no key and sends nothing anywhere. The
prompt goes to a clipboard.

**The consultation prints from the page and never from a route of its own**,
for the same reason: a route would have to be told the question.

## A prompt cites the section of its own art

Every transcript and every prompt ends on «the board is at {url}», which is a
claim and has to be true. It is true of a **section**: `/[lang]/liuren` reads
the instant, the place and the divergences out of the query string and lays
the board again, so anybody handed the reading can go and see whether the
board says what was claimed of it. It is not true of the consultation, which
lays nothing until somebody presses the button, and which opens on whichever
instrument the address names.

**The address says what the board is a function of, even where the request did
not.** An instant for the boards that have one, a year, a date or an instant for 太乙: a request
that leaves it out means «now», and an address as silent as the request lays a
different board every time it is followed. The consultation pins the instant it
cast rather than the fields it cast from, so a prompt copied there has always
carried one; a request made straight to the API need not, and the address is
fixed for both. The birth stays out — see `pageAddress`, which is where both
halves are written.

**A section hands its own address over too, and the browser must not read it
off the bar.** The row of buttons a board leaves behind offers the link beside
the transcript and the sheet, and `pageLink` builds it from the query string
the page cast with — the same one its drawing and its transcript are asked for.
The address in the bar is not that string: a reader who opened `/it/qimen` bare
is looking at this hour, and the bar says nothing about which. Copying it would
hand on a link to whenever it is followed, under the same words. Only `lang`
comes out, because the path already says it; `pageAddress` and this make the
same promise from the two ends of the wire.

**What leaves the address is a birth put inside somebody else's board, not a
parameter the section might not read.** The 年命 of a 奇門 chart — `born` with
its hour, its zone and the count its 行年 steps by — belongs to the section
that asked for it and is written out in words in the transcript the link
travels inside. Everything the board is a function of stays, including the
divergences a reader moved. `gender` is the one name with both readings: half
of that birth under 奇門, and a parameter of the board itself under 八字 and
紫微斗數, where it runs the 大運 and the 大限. Dropped there, the address opened
a board two kilobytes smaller than the one it was cited under.

**`genderBelongsToBoard` tells the two apart, for every surface that asks.**
The address a prompt cites, and the setup the nav carries from one section to
the next: a reader going from 八字 to 紫微斗數 meets the board they asked for
rather than the field they already filled, and one going to 奇門 carries no
half of a birth. Towards the consultation the nav names the board of 命 a birth
was laid under (`carriedSearch`), since `date=` alone reads there as the instant
of a question; towards 奇門, 六壬 and every other section not of 命 it leaves the
date and the hour behind, and they open on the present. `genderBelongsToBoard`
reads `takesBirth` and `takesGender` together rather than standing as a third
column, which could contradict the two it comes from.

The property is asserted rather than the list: **the address lays the board the
message printed**, checked per art in `apps/web/test/api.test.ts`, with the
年命 the one declared difference. A list holds until somebody adds a parameter
to one of the six boards and to nothing else.

## The school travels with the board

A board cast by a school and handed over without saying so is the failure
`docs/refusals.md` describes from the other end: a model told this is *the*
board of an instant reasons about it as though no choice had been made, and a
reader holding the transcript has no way back to what produced it.

So the value in force on every parameter with more than one implemented value
is written into the transcript, inside the fence, with the board — the default
included, because a default nobody moved is still the school the board was laid
by. It is named as the parameter's own name and the value's, the way everything
else here is named, and it is **derived from the declaration rather than
written per board**: a school that lands gains its line without anybody
remembering to add one. `docs/parameters.md` § "A declared default is not a
hidden school" is the rule; this is where it reaches a prompt.

**And a prompt carries one school as it carries one board.** Two boards of one
instant are refused because their agreement is one fact printed twice; two
schools of one art are refused for the sharper form of the same reason, since
what they share is not most of a reading but nearly all of it.

## What a 卜 prompt commissions

A chart **withholds the 用神** and says so: which palace bears on the question
is the reader's choice, and the prompt requires it declared. A 六壬 board hands
its 三傳 over already drawn, by procedure, and the prompt says not to re-derive
them — while which of the four courses to read from is still the reader's.

**奇門's board of the day withholds nothing and asks for a direction**
(`dayReadingPrompt`). It has no plate of stems from which a palace could stand for
a matter, and what its texts read it for is setting out: the palace is the one in
the direction the person is taking, which they bring with the errand. Where the
question names none, the prompt has the model ask and stop. It never looks for the
best palace, compares nothing it was not asked to compare, and reads an hour only
where the person names one.

Three things travel signed in it. That the gate weighs more than the star is the
rule of one compilation of 1998, given as that book's; the scale the book builds
on it, from 大吉方位 down, stays out. The fortunes of gates and stars are the
texts' and the board prints none. And the texts part on two of the nine stars, 天符
and 招搖, which the prompt has the model say. `docs/sources.md` § "The 金函玉鏡's
own 日家, read on the plate" is where the three are compared.

The consultation offers the board of the hour and of the day, in the open and
above the question, because the choice changes what the question has to say. Under
the day no birth is taken. The boards of the month and of the year have no prompt
and are not offered.

## What a 命 prompt commissions

The subject is **the person the board was laid on**.
`prompt.ming.configuration` opens on who they are, and `mingClosing` lays the
reply out in six steps:

1. the disclaimer;
2. the birth situated in the model's own words;
3. the board read whole, from a centre;
4. the themes of a life, in short sections titled **for a theme and never for
   a factor** (`prompt.ming.sections`): temperament, the forces in conflict,
   the work on oneself, undertakings as functions, the ties;
5. the per-board inspection list those sections draw on;
6. an ending that opens.

**Every choice travels signed.** Which seat, god or element carries a theme is
said as it is made, and a school's method arrives named as that school's: the
seats of 七政四餘 are read by their transmitted names
(`prompt.qizheng.houses`), the ten gods' readings toward a life arrive as
named teachings (`prompt.bazi.gods`), and the favourable element stays
uncomputed and is chosen aloud (`prompt.bazi.yongshen`).

The bounds are in `prompt.ming.limits` and `prompt.ming.register`, and they
are the refusals of `docs/refusals.md` said to a model that will never read
that file. Beside them, four disciplines that are about *how* rather than
*what*:

- a tension is never handed back as a defect (`prompt.ming.tension`);
- a bound is named **where it bites** and never as an opening section
  (`prompt.ming.rulesStayOut`);
- the transcript is never recited back (`prompt.ming.noRecital`);
- every term is explained at first use (`prompt.ming.explain`).

## What a 天 prompt commissions

**A reading is for a matter, and the matter is not a question.** A matter names
what is being *looked at*: a field of view with two sides in it — two
organisations, two parties to a negotiation — which is what the two counts are
counts of. A question asks what will happen and puts the reader inside a
figure they are not in.

Without a matter the prompt reads the figure and **says the assignment was
never made**, rather than sending a model to invent a pair of parties. That is
what the first cut of this register got wrong, and what its first output
showed: with the doctrine refused and nobody on the board, a prompt made of
bounds alone produced a precise account of a figure that never says «and so?».

The register is **descriptive and never predictive**. Its sections are titled
for parts of a figure — where 太乙 stands, the two eyes, the two counts, the
conditions, the longer circuits — and never for anything in the world.

One thing every surface printing this board must say, and it is the numbering:
its **nine palaces are numbered one seat off the 洛書** (卷二: 九宮皆差一位), so
一宮 is the north-west here and the north in a chart. A reader holding a chart
beside this board reads all eight one seat wrong otherwise. It is inside the
transcript, so every surface carries it without remembering to; the prompt
states it a second time among its rules, because there it is not a caption on
the data but an instruction governing every position below it.

## What stays out of a prompt

**How sure each number is stays in `docs/agent-prompt.md`**, for an agent that
can look it up. In the pasted prompt it was a paragraph the model recited
unasked, beside a disclaimer that already says what this is and what it is not.

**The exception is a bound on a quantity the prompt is already telling a model
how to read.** The direction the twelve 人事宮 are numbered in travels inside
the 七政四餘 prompt, and so does the frame the 宿 are cut by, because that
prompt spends a paragraph saying those seats are names and not assignments —
and a caution about a quantity, arriving with the instruction that governs it,
is part of the instruction rather than a recital beside it.

**The test is whether removing the line would leave an instruction a model
could follow confidently and wrongly.** A general account of how this engine
knows things fails that test and stays where it was.

The one exception in the other direction is 太乙's evidence line — that the
board is checked against the text that states it, and the one program run against
it types most of that text's tables in.
It rides inside the fence because a transcript travels to where no notes page
follows it.

## The disclaimer travels

The prompt carries the disclaimer the site's footer carries, as an instruction
to say it: this is a space for inner enquiry and personal enrichment, it is no
substitute for professional advice on anything, and the power over a person's
choices and their path stays theirs. **A prompt travels, and a disclaimer left
behind on the page it was copied from was written for somebody who is no longer
there.**
