# Documentation

**Everything in this directory describes the project as it is now.** How it
got here is in [`history/`](history/README.md); what to do next is in
`TODO.md`. Keeping those three apart is the whole arrangement: a reader —
or an agent — must be able to tell at a glance whether a page binds them.

| | |
|---|---|
| [`architecture.md`](architecture.md) | the packages, what depends on what, and the three absences that are load-bearing |
| [`parameters.md`](parameters.md) | every school divergence as an explicit parameter, with its declared default |
| [`i18n.md`](i18n.md) | the four kinds of string, the catalogs, and what leads in the reader's language |
| [`sources.md`](sources.md) | where every number comes from, what it was checked against, and what the checks disagreed about. The register, with licences |
| [`refusals.md`](refusals.md) | what is deliberately not computed, who asks for it, and why it is not here |
| [`readings.md`](readings.md) | what happens when a board reaches a model: the three kinds, the one-board rule, what a prompt commissions and forbids |
| [`scans.md`](scans.md) | how a photograph of a page becomes evidence: which of the two ways in it takes, what an extract is for and is not, and why a search returning nothing is not a negative |
| [`notes.md`](notes.md) | what this project claims and how the claim is kept honest: the ladder a quantity is weighed on, the corpus that is a finding aid and not the register, derived against written, and the date a written entry shows |
| [`agent-prompt.md`](agent-prompt.md) | the contract a model calling this project has to read first — through MCP or through the REST API |
| [`sources.tsv`](sources.tsv) | the register as a table: one row a quantity, the rung it stands on, what it was checked against, and the section of `sources.md` that argues it |
| [`open.md`](open.md) | every question standing open — what each refused value waits on, the shelf's lines, the leads, surfaces and code — with what would answer it. `TODO.md` orders it |
| [`open-recorded.md`](open-recorded.md) | the divergences the register carries and nothing exposes, and what was asked of a work and not found there. Part of `open.md` |
| [`open-errands.md`](open-errands.md) | the small errands: cells and characters to look at again, the review of 2026-10-23, the lens's leads, a string that is wrong, and catalog strings for the user to read. Part of `open.md` |
| [`provenance.tsv`](provenance.tsv) | every file this project was read off that came from the network: URL, revision, date taken, sha256 |

`CLAUDE.md` at the root holds the rules that bind any change, one line each,
pointing here. `README.md` says what the project is and how to run it.

## One fact, one home

A rule stated in three places drifts in two of them. So each page above owns
its subject outright and everything else links to it: the school parameters
live in `parameters.md` and nowhere else, the prompt discipline in
`readings.md` and nowhere else. `CLAUDE.md` carries the imperative and a line
of reason, never the argument.

Counts written by hand — how many tools, how many endpoints — drift too, and
one of them had. They are asserted against the code by
`apps/web/test/docs.test.ts`.

## Where a new document belongs

Here, when it is **reference**: something a reader returns to and looks things
up in. `sources.md` is consulted whenever a number's provenance is in
question; `agent-prompt.md` is read once before writing a prompt and again
when something goes wrong.

In [`history/`](history/README.md) when it is the **record of a decision** —
what a phase set out to do, what it found, what it got wrong. Those files are
never rewritten to match the present; a phase that reverses an earlier one
says so, and the earlier one stands.

In a comment when it justifies **one piece of code** and nothing else. This
project keeps its arguments next to what they justify.

## The sources themselves are not here

The scans `sources.md` was read off are **not in the repository**: most were
bought and cannot be redistributed. They are held in `texts/`, which
`.gitignore` excludes and whose own README lists the shelf. So `sources.md`
cites by title, edition and chapter, never by path, and every claim in it has
to stand for a reader who has only the citation.

**The shelf's transcriptions are a finding aid and weigh nothing**: a rung moves
when `sources.md` argues it and `sources.tsv` records it ([`notes.md`](notes.md)
§ "The corpus, which is not the register"). `sources.tsv` states nothing
`sources.md` does not; what it adds is the rung, and
`apps/web/test/docs.test.ts` holds each row's `section` to a heading that
exists.

**`provenance.tsv` is the part of the shelf worth sharing.** It reproduces
nothing: it says which URL each retrieved file came from, at which revision, on
which day, and what its bytes hash to, so that somebody else can assemble the
same shelf. Paths point into `texts/`, and a clone that has the files checks
them with:

```sh
awk -F'\t' 'NR>1 && $3 !~ /no longer held/ {print $5 "  " $1}' docs/provenance.tsv | sha256sum -c
```

- A row whose `revision` says the copy is no longer held is a deliberate
  non-holding, kept so that the same upload is not fetched twice; the clause
  keeps it from reading as a hole.
- Volumes that came inside RAR anthologies never had a URL of their own: their
  rows carry the host, the archive member, the file's date and the hash.
- A handful of files have no row, having reached the shelf with no origin
  recorded. `texts/README.md` names them.

A link is not the evidence, the extract is: this is provenance for the copies
and not a substitute for quoting.
