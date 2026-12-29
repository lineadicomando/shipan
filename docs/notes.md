# What this project claims, and how the claim is kept honest

There is a section of the interface whose reader did not come to cast anything.
They came to check: to find out what is computed here, what each number stands
on, and what is deliberately absent. This page is what that section is built
out of — the ladder a quantity is weighed on, the line between what is derived
and what is written, and the one thing a written entry must always show.

It binds the section rather than waiting on it. `docs/sources.tsv` already
carries a `rung` for every quantity, and a column of numbers whose meaning
lived in a phase file would be a column nobody could read: `docs/history/` is
never normative, so what a rung *means* has to be here.

## The ladder of evidence

Not everything checked was checked against something equally good, and a
register that records what each quantity stands on still leaves a reader
unable to weigh one against another. These are the rungs, **strongest first**.

| | | |
|---|---|---|
| **0** | **Measured, not transmitted.** An ephemeris answer: the sky is asked and the answer is read off | the solar terms, the lunar date, the places of the seven governors |
| **1** | **A runnable independent reference**, run over the domain rather than sampled | the pillars against `lunar-javascript` over two centuries |
| **2** | **Two independent texts carrying the same reading**, each a check on the other's transcription | the eleven pairings of 十干克應; what each of the eight gates is chosen for |
| **3** | **Over-determination** — a structure with more constraints than it has freedom, so a wrong answer breaks many things at once and the right one breaks none | the 宿 frame; the direction the twelve 人事宮 are counted in |
| **4** | **A single text that checks itself** — one witness, exhaustive or redundant about the thing in question | 返吟; 太乙's 立成 of 864 cells; each 德 confirmed by its own 五合 |
| **5** | **A single text with no check available** | 年命; `xishenHour: wushu` |
| **—** | **Nothing registered.** The engine carries the quantity and no source stands behind it | the 奇門 centre's stem left in the fifth palace, which is what the engine laid before `centreStem` existed |

**Rung 0 is this page's addition to the five, and the five are unchanged.**
The ladder as first drawn ordered the evidence for a *rule handed down*, and
every example on it was one. A quantity read off the sky is not on that ladder
at all: filed under rung 1 it would claim a second implementation that may not
exist, and filed at the bottom it would be described as «one source, nothing
to check it against» — true of the check and false of the fact. Zero says what
it is, and it sits above rung 1 because the ladder descends.

**A rung is the strongest check actually run**, not the best that could be
imagined and not the weakest that also applies. Where two rungs could be
argued for the *same* check, the register takes the weaker: 四德 is rung 4 for
the 合 partner that confirms it exactly, and not rung 1 for a comparison that
leaves an unexplained residue on 0.7 % of the days.

**A rung is the reading of today's evidence and not a property of the
quantity.** It moves when the shelf does, in either direction, and
`docs/sources.md` § "When a source arrives later" says what moves with it: a
source that only confirms is the difference between rung 5 and rung 2, and one
that contradicts turns a settled answer into a divergence rather than into an
error.

**And a rung is not a verdict.** 觜宿一's place is 50.5″ from the Qing
catalogue's, which is over-determined evidence and rung 3, and the top rung
would not have made it righter — the frame is asked for degrees and the worst
residual is a seventieth of the narrowest question it ever answers. Rung 0 is
not a boast either: it says the sky was asked, and asking the sky is what an
ephemeris is for. What the ladder orders is **what could go wrong unnoticed**,
which is a different thing from how wrong anything is.

**And a rung does not rank a reading against its alternative.** It weighs how
well one reading was taken down, and two readings of one divergence are
weighed apart. So a default can stand on a lower rung than the value beside
it, and does: `daxian: adjacent` is one work in three copies and `daxian:
ming` is two works agreeing; `huoling: fixed` is a text checking itself and
`huoling: hour` was run against a reference over its whole domain. Neither
pair says which reading to follow, and a reader choosing between two schools
is not helped by comparing their rungs. Who holds a reading is declared beside
it and is not on this ladder.

**What the rung does not carry is what agreement means.** A runnable reference
for a contested tradition is one author's reading of it: agreeing with
`qimen-dunjia` is *consistent with a common implementation*, never *verified*,
and `docs/sources.md` § "The three tiers" is where that distinction lives. The
register's `checked_against` column says what was run and how far, so that a
reader who wants the difference has it in the row; the argument is in the
section the row's last column names.

**Those tiers are not this ladder, and the two numberings run opposite ways.**
`docs/sources.md` is built in three tiers — a published fact, a runnable
reference, a transmitted text — which say what *kind* of check was available at
all, and they are that file's chapters as well as its vocabulary. The rungs here
say how strong the check actually run was, strongest first. Tier 1 is the strong
end where rung 1 is the second, so a tier number is never a rung and neither is
written in place of the other: what the register carries, and what a page owes a
reader weighing one quantity against another, is the rung.

**And it does not carry whether the text is sound, which is the other thing
that can go wrong.** The ladder orders one risk: that a reading was taken down
wrongly and nothing would show it. A second witness to the *same* text answers
a different one — that the copy is corrupt, or misread at the character the
rule turns on — and it answers it for a quantity at any rung. It inherits
whatever its archetype got wrong, where an independent work does not. So a collation is not a rung and is not
on this ladder at all, for the reason rung 0 is not one of the five: filed as a
rung it would claim an independence it does not have, and filed nowhere it is
what the register cannot say about the several arguments in `sources.md` that
turn on a single character. It travels in `checked_against`, in words, and moves
no rung by itself. [`sources.md`](sources.md) § "What a second copy of one text
buys" is the argument, and it says when an edited edition counts as that second
witness.

**And it does not carry whose the rule is, which is the third thing that can go
wrong.** Every transmitted quantity says «this line carries it, and here it is
transcribed», and the ladder weighs the second half alone. Whether a reading
is one line's or many's is no part of how well it was read, and being one
line's is not a risk. The ladder cannot order whose a rule is, for the reason it cannot order a collation — filed as a rung it
would claim a kind of check it does not have — and it does not need to. The two
ways such a value goes wrong are that the lineage is misnamed and that the table
is miscopied, and both are answered by naming the school and quoting the text,
at whatever rung the transcription itself stands on. So attribution travels
declared beside the quantity and moves no rung by itself.
[`sources.md`](sources.md) § "What a value named for a school must show" is what
the shelf owes such a value, and [`parameters.md`](parameters.md) § "What a
school value must show" is the criterion for declaring one.

## The register

`docs/sources.tsv` — one row a quantity, seven columns, tab-separated, sitting
beside `docs/provenance.tsv` and readable the same way.

| | |
|---|---|
| `board` | which layer it belongs to: a board, `pillars` for the calendrical layer under all of them, `almanac`, `nianming` |
| `quantity` | the thing computed, as a reader would ask for it |
| `school` | the declared value the quantity stands under, written as a caller passes it — `sihua: zuofu`, `huoling: fixed` — several joined by `; ` where it stands under more than one, `recorded` where a divergence is known and carries no parameter, or `—` where none is known |
| `rung` | one of the values above |
| `stands_on` | what the engine derives it from, or the text that states the rule |
| `checked_against` | what it was actually measured against, and how far — counts, spans, percentages |
| `section` | the heading in `docs/sources.md` where the whole argument is written out |

**The register does not replace `docs/sources.md` and cannot.** That file is
where a claim is argued, quoted and dated; this is an index over it that can
be sorted, counted and printed. The `section` column is the join, and
`apps/web/test/docs.test.ts` asserts every one of them is a heading that
exists — a row pointing at an argument that has been renamed is a row a reader
cannot follow.

**`school` is the column attribution travels in, and it is not a rung.** The
paragraph above says why: whose a rule is fails in ways the ladder does not
order, so it is recorded beside the rung rather than inside it. What goes in
the cell is the parameter and the value in the grammar a caller passes, because
that is the one name the engine, the address and this file can all be held to —
a school named in prose here and as a value there would be two names for one
commitment. `apps/web/test/docs.test.ts` holds every cell to a value
`packages/core/src/parameters.ts` declares, on the board the row belongs to.

Most cells read `—`, and that is a claim rather than a blank: no divergence is
known for the quantity among the texts that were asked. It is a negative about
that shelf, as every negative here is, and an arrival reopens it. A row that
should say a school and says `—` is the register describing a choice as a fact,
which is the failure `docs/parameters.md` opens by refusing.

**A quantity added without a row is a quantity nobody can weigh.** That is
`CLAUDE.md`'s standing rule about the register, and it now has two halves: the
entry in `docs/sources.md`, which is the argument, and the row here, which is
what a surface can read.

## The corpus, which is not the register

The shelf now carries a second thing beside the paper: passages transcribed out
of it and filed **by the question they answer** as well as by the volume they
came out of. Each carries the citation whole, the leaf in the facsimile, and
the method by which it was established — read on the plate, corrected against
it, or taken from an archive's digital text and read by nobody. It comes with
the worked examples the texts print for themselves and with a map of the names
that mean one thing and the names that mean several.

**It is a finding aid, and this file is what a quantity stands on.** The corpus
says which texts speak to which rule and how firmly each passage was
established. It does not say what the engine claims, and a passage transcribed
is a witness *located*, not a witness weighed. What moves a rung is what the
section above says moves one: the argument written into `sources.md` and the
row added here. Until both are written the rung is what it was.

**A divergence recorded there is not a parameter.** The corpus flags a rule
where two readings were found, which is a fact about the texts;
[`parameters.md`](parameters.md) asks for something else — a divergence
*between practitioners*, with attribution and transcription — and its criterion
is unchanged. Between the two stand the species a flag cannot tell apart: a
disagreement between witnesses to one text, which the register settles once and
never names for a recension, and a difference that changes what is read without
changing what is built.

**And it is off the repository, which is the point.** The shelf is gitignored,
most of it cannot be redistributed, and a register that could not be read
without it would be one nobody else could check. So nothing here leans on it:
every claim in `sources.md` stands on a citation naming an edition and a leaf,
which a reader who holds neither the corpus nor the shelf can still follow.

What the corpus is good for is knowing where to look next, and it answers that
by joining itself to this register: which rows a text now speaks to, which
parameter a divergence already travels under, and which quantities at the
bottom of the ladder have gained a witness since they were weighed. That join
is on the shelf and is rerun when either side moves.

## Derived beats written

What changes when a board lands must not be written at all.

The list of boards, their parameters, the defaults, the schools those values
name, the counts, the spans the pillars were checked over, the references the
layout was compared against — all of that is data the engine already declares,
and a page that says it should read it. `packages/core/src/parameters.ts` is
that declaration for the school divergences; this register is that declaration
for the evidence.

**When a new board makes somebody want to hand-write a paragraph, that is the
signal that a descriptor is missing a field**, and the fix is upstream of the
page and never on it.

What stays written is what does not move when a board lands: the standard, the
refusals, the shape of an argument, the discipline of a reading. That half is
kept small deliberately — everything derived is identifiers, hanzi, pinyin and
numbers out of the engine, with the catalog supplying only glosses it already
owns, and everything written doubles with every language. See
[`i18n.md`](i18n.md) § "Who is reading": a gloss beside a name costs a new
language one line, and a paragraph of argument costs it a translator who has
to follow the argument.

## Every written entry shows the date it was last checked

Shown to the reader, not recorded in a comment.

A note lags because somebody has to remember to change it, and the reader who
opens this section is the one person here who came to check rather than to
read — which is exactly the reader a stale paragraph misinforms. That is not
answered by a resolution to be careful. It is answered by making the staleness
legible to the one reader equipped to discount it, who is the same reader it
would otherwise mislead.

A date beside a paragraph makes the paragraph a weaker claim. Weaker is what
it should be.
