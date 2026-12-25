# Reading a scan

Most of what this engine stands on was read off a photograph of a page. The
photographs are not here — `texts/` is excluded, and `docs/sources.md` cites by
title and never by path — but **the method is, because a method is the part of
a shelf that is worth sharing.** Somebody who assembles the same files from
`docs/provenance.tsv` gets the paper and would otherwise have to learn all of
this again.

This page owns the procedure. What a particular file turned out to be worth —
this scan is a hundred dots to the inch, this extract loses its branches — is a
fact about that paper and lives beside it, in the shelf's own register. The
split is the one `docs/sources.md` already keeps: the argument here, the
provenance there.

## Two ways in, and a third axis

**A typeset page goes through OCR. A woodblock does not.** That is the whole
first decision and it is not about the language, the century or the direction
of the lines:

- **Typeset, horizontal, simplified** — `ocrmypdf -l chi_sim`. The
  《協紀辨方書》 modern edition and the 《大六壬精解》 both go straight through.
- **Typeset, vertical, traditional** — `ocrmypdf -l chi_tra_vert+chi_tra`.
  This works. Over 311 pages of 1934 movable type it returns about three
  hundred CJK characters to the page with the vocabulary intact, and it is
  what located a lodge table nobody had opened.
- **Woodblock, any direction** — do not run it. The `_vert` models over a
  block-printed 四庫 page return so little that a search against the result is
  evidence of nothing: 觜 was found on no page of a document where it is
  legible by eye on many.
- **More than one book-page to the sheet** — they have to be cut apart first,
  or the reading order is lost: four to the sheet and the two columns of
  book-pages interleave line by line, two to the sheet and a column of one
  lands in the middle of the other. The shelf carries a script for each.

**And the cut is `unpaper`'s, not a line down the middle.** A half sheet
carries the gutter, the facing page's edge and the black band a photocopier
leaves down the fold, and the layout analysis reads all three as columns.
`unpaper --layout double` cuts to the printed frame, deskews and drops the
band: on one page of 中國絕學 第六冊 that is the difference between about half
the characters and about nine in ten. It earns none of that where there is no
band to drop — over 大六壬指南, whose two book-pages are stacked rather than
side by side, its border detection ate the outermost columns and the same page
fell from 330 characters to 110. So: `unpaper` where the sheet was
photographed open, a plain cut where it was not.

**Resolution is a separate axis and it decides what the first choice is
worth.** A page can have the easiest layout on the shelf and still yield an
extract that cannot be quoted. What matters is not the nominal dpi but **how
many pixels a character gets**, since page sizes differ:

| | pixels to a character | what the extract is |
|---|---|---|
| a 1-bit stencil at ~100 dpi | ~25 | four characters in five, and clauses go missing |
| movable type at 300 dpi | ~70 | a usable index; the tables still come out as noise |

Two measurements do not fix a boundary, and the boundary is somewhere between
them. What they do fix is the shape: **below about forty pixels a character the
extract is a finding aid at best, and it can fail in a way the character rate
does not predict.**

Oversampling does not help. `--oversample 300` and `600` on the hundred-dot
scan moved the density of expected terms from 5.6 % to 5.3 % to 5.0 %:
upsampling adds no information the file does not hold.

**And the floor is necessary and not sufficient, which one file settles on its
own.** 中國絕學 第一冊's typeset eighth is a 1-bit stencil at 400 dpi — about
eighty pixels a character, twice the floor and above the movable-type row of
the table — and its extract still comes back at 271 characters to a book-page
on pages that hold half again as many. Where the loss falls is the familiar
place: **祿 scores zero in 30 953 characters**, on pages printing 化祿, 祿存 and
官祿宮 throughout, while 忌 scores 237 beside it; and it does not substitute,
碌 and 綠 together taking seven of the hundreds it should be. One bit throws
away the stroke weight the recogniser needs and the pixel count cannot put it
back, so **a stencil is read as its own row of that table whatever its dpi**.

**And a modern book hands you the denominator, which nothing else on this page
has had.** Every rate above is an extract counted against an *estimate* of what
the page holds. A Chinese book printed after about 1950 states 字數 on its
版權頁: 《中國古代天文與曆法》 says 58 千字, its extract holds 47 515 CJK
characters, and 82 % is therefore measured rather than guessed. Look for the
line before estimating one, and where it is there, quote it.

## An extract locates a passage. It never quotes one.

This is the rule the rest of the page serves. Every line this project has
quoted out of a scan was read off the plate afterwards, including the lines
that were found by searching an extract, and including the ones the extract
appeared to render correctly.

The reason is not the character rate but **where the errors fall**. On the
hundred-dot scan they concentrate on the branches — 巳 · 己 · 已 read for each
other, 亥 as 玄 or 诡, 丑 as 开 or 恬, 辰 as 诬 — and on 占 read as 点, 凶 as 内.
Those are the characters a 六壬 rule is made of. An eighty-per-cent extract of
a domain whose vocabulary lives in the missing fifth is not eighty per cent of
a source.

Recurring confusions to search around, from the shelf's own runs: **孛 reads as
李**, 躔 as 嘿 or 蛀, 戌 as 成 or 皮, 寅 as 賓 or 宇. Search both forms.

**A character can go missing everywhere at once, and 遁 is the case.** In
274 000 characters off 《圖解奇門遁甲大全》, which is printed in simplified
characters, 遁 appears zero times: 通甲 stands where 遁甲 should 560 times and
奇门适甲 105 more, 阴通 216 and 阳通 313 where 阴遁 and 阳遁 should. A search
for the word on the cover of the book returns nothing. The character rate says
nothing about this — the extract is a good one — so the check is to search the
term and then search what it could have become.

**A `.nospace` companion is the one to search.** tesseract puts a space between
Chinese characters often enough that 二十八宿 matches zero times in the raw
extract and twelve times with the spaces stripped.

## A search returning nothing is not a negative

**The failure that matters is silent.** An extract can lose a whole clause, not
merely garble it, and a search that comes back empty then reads as «the text
does not say this» — which is a finished phase, wrongly.

It has happened here, on the sentence a whole phase existed to find.
《大六壬精解》 p. 26 prints 「古來亦有更嚴格地准星之出沒或日之出沒而分晝夜者」,
which is the only attestation on this shelf that the day-and-night division has
a second school. The extract of that page does not contain the clause at all:
`日之出没` scores zero against a page that prints it, on a run whose measured
character rate was four in five.

So a negative result taken from an extract is not a result. **A negative is
established on the plate**, by looking at the pages the search should have
found, or by establishing that the section is not in the file at all — which is
what the next rule is for.

**And a plate can be searched for a character it was forbidden to print.** A
Qing imperial edition observes the reign taboos, so 玄 is set 元 throughout:
《奇門遁甲金鏡寶鑑》 writes 元女 for 玄女, and a sweep of it looking for 玄武 is
looking for a character the block does not carry. The pair was found under the
one-character abbreviation 武 and would have been found in full as 元武. This
costs nothing to check — one known taboo character, read on any leaf — and it
is the difference between a negative and a missed passage, which is the same
failure the rest of this section is about arriving by a different road.

## Reading a plate

Rendering is cheap: `pdftoppm` at 300 dpi runs at about two pages a second,
which is the same order as OCR. **What costs is the reading**, one page to one
look, so the method is about spending those looks well.

**A resolution ladder, because one setting does not do both jobs.** At 110–150
dpi prose is reliable and numerals are not. Findings here turn on a single
character often enough that it is the normal case rather than the exception —
七 against 一 in a calendrical constant, 壬 against 辛 in a verse, 相 against 陰
in a 四化 line, 五 against 九 in a cell of a placement grid — and every one of
them was settled only by **cropping the region and rendering it again at 400 to
600 dpi**. Prose at 130, numbers at 400, and a crop whenever one character
decides something.

**A cell of a table is the densest thing on its page and wants the top of the
ladder.** A grid gives a character a fraction of the space the prose beside it
gets, and the characters it is made of are the ones that confuse: 五 against 九,
午 against 五, 戊 against 戌. On the 南陽堂 block, whose prose reads at 300, two
grid cells had to be cropped and rendered at 600 before either could be
quoted — and the same leaf's verse turned on 歲 against 龍 at the same setting.
This is the pixels-to-a-character rule arriving from the other side: what a page
can support is a question about its densest content, not its nominal
resolution.

**A device printed under the writing is a third thing to read through, and
nothing removes it.** The squared paper 中國絕學 第一冊 is written on carries a
太極 across the middle of its frame, covering about a third of the block with
half of that solid: characters crossing the dark half are gone rather than
faint, and a clause can be lost inside one. `unpaper` cannot help — the band it
drops lies outside the printed frame and this lies inside it — and neither can
resolution, since the ink is not thin but absent. What is left is the sentence's
own grammar, and a heading that also stands in a 目錄 is quoted from the 目錄.
This is the plate's version of the silent failure and the loud one at once: the
device is visible, so a reader at least knows a character is missing.

**A contact sheet is what makes a woodblock affordable.** Eight to twelve pages
rendered small, the heading corner of each cropped, tiled into one image: one
look covers ten pages and answers «what section is this», which is the question
a survey asks. It is how two documented negatives on this shelf were
established. Its limit is exactly its purpose — **it locates approximately**;
a section attributed to a page from a contact sheet was twenty pages out, and
the error appeared the moment the real page was rendered. Locate on the
contact, read on the page.

**And `margin` mode assumes one book-page to the sheet.** It crops the two
outer edges, where a 版心 sits when the leaf is printed alone; a reprint that
stacks two half-leaves on one sheet puts each 版心 in the *middle* of it, and
the crop returns twenty-two blank strips in a row. 大六壬課經集 is the case, and
so is a 四庫 volume, whose leaf is printed flat and whole with the 版心 down its
centre. **`banxin.py` is the tool for that layout** and `contact.py` has no mode
for it. Establish the layout before choosing between them — which is the same
subtraction on the printed page numbers that the section above is about.

**A contact sheet is not always the cheapest way in, and three things decide
it.** Where a book has a 目錄 at the front *in section order*, a 版心 naming the
juan on every leaf, and a block clean enough that the top of it reads at a
hundred dots to the inch, a named section is reached by arithmetic and one
contact sheet rather than by sweeping. The Ming 南陽堂 《紫微斗數全書》 is the
case: 528 pages, and a named verse was landed on in four passes — the 目錄, one
margin crop to fix the juan, one sheet of eight leaves to bracket it, one of
four to land. Check for the three before planning a sweep, because the sweep is
what costs.

**The second case cost less still, and it is why the three are worth checking
first.** 《奇門遁甲金鏡寶鑑》 has all three, and one 目錄 leaf plus five
contact sheets located every section of sixteen juan across 211 pages — the
three-page rhythm of its 局 sections being readable off a full-page contact,
which is what made eighteen headings one errand instead of eighteen.

**And a running title is not something a facsimile owes you.** 遁甲集成 第三冊's
版心 carries only modern hand numbering, so the method that named two works
inside 第六冊 by their running titles cannot be run on it at all. There a
section is identified by the heading of the first table on the leaf — which
names a table and not a work, and is why one finding off that volume carries
its attribution open.

**And where a facsimile does carry one, it need not carry the title on the
title page.** 《奇門遁甲金鏡寶鑑》's 版心 reads 奇門大全 and the juan, on every
leaf of all sixteen. That is what a survey navigates by and it is not what the
work is catalogued as, so a search of the shelf's register for the running
title finds nothing and a reader who trusts the 版心 names the wrong book.
Read both, and let the title page settle what the work is.

## What a file is, before what it says

**A shelf's description of a file is not evidence about the file.** This is the
rule the four readings behind this page produced most expensively, because
checking it costs seconds and not checking it cost a phase its purpose.

The works opened so far that turned out not to be what the shelf recorded, the
first six of them while this page was being written:

| recorded as | what it is |
|---|---|
| 《大六壬精解》, a modern manual | an anthology with a declared bibliography, marking its source per section |
| 《御定星歷考原》, and the second witness for the 神煞 | 卷一 of six, carrying no 神煞 at all |
| 《授時曆故》, 黃宗羲 | a 1982 reprint binding that title with three others |
| 《大六壬指南》, a reprint of the woodblock | a modern typesetting in simplified characters |
| 《御定奇門寶鑑》 第一冊 | one 冊 of **two**, which its title page states. The record page's «全8冊» is the price line for the reprint series' subject group, and the shelf read it as the work's own division — an entry can be wrong about a file *from* the file |
| 《遁甲演義》, a third scanned edition | 卷一 alone, which its closing leaf states |
| 《奇門遁甲秘笈大全》, 故宮珍本叢刊 第427冊 | that work in 二十三卷, and then a second the entry did not name: 《諸葛武侯行兵遁甲金函玉鏡》 in 六卷, a cursive manuscript hand |
| 《遁甲集成》第三冊, «奇門遁甲» | 遁甲符應經 from its p. 1136, and 年家 · 月家 · 日家 tables under no title leaf, dated to the Kangxi reign |
| 《中國絕學》第十冊, three works, one of them 紫微斗數 | 《邵子易數講義》, 郭懿雲 講演, in eleven chapters and an 附錄, and no 紫微斗數 in it at all. Here the set's *own* 目錄 was the thing that was wrong, which is the failure one file down from the record page |
| 《祖傳年家太乙神數》, «a manuscript or private transmission» | 《祖傳年家太乙神數教材》 — a modern teaching handout, photocopied off a handwritten notebook and printed by a named person, in simplified characters, with worked examples for 1984, 2010 and 2044 |
| 《中國絕學》第一冊, handwriting no model reads | handwriting for seven eighths of it and movable type for the first, and the typeset eighth carries the 目錄 that navigates the rest |
| 《遁甲集成》第四冊, 《奇門寶鑑》 六卷 | 故宮 第431冊's 《御定奇門寶鑑》 at its frame and 《奇門遁甲統宗》卷一 at its filling — the 起例, the 超接, the 置閏法 and the 四十格 are the other work, reprinted in its order and word for word |
| 故宮 第429冊, three works | **four**, which its own title page prints: 奇門遁甲 · 奇門遁甲全局 · 奇門遁甲備覽 · 遁甲奇門捷要. The third of them, from about series p. 440, is a day board — one diagram per 日干支, with a 陽局, a 陰局, a 喜神 and a 鶴神 — and had never been looked at |
| 《遁甲集成》第一冊, the 符應經 | that work from its p. 385, and 《遁甲釋要》, 徐昂 1939, opening the volume: the four 家 stated entire at its pp. 9–11. A survey that sampled from p. 20 onward reported the volume silent on them |

**A print can be one work at its frame and another at its filling**, and no
contents leaf says so. 《遁甲集成》第四冊's 《奇門寶鑑》 opens 卷一 on
《御定奇門寶鑑》's 奇門源流 word for word, carries its 釋義四十四則 and its 卷三 to
卷六 — and the four procedural sections its 卷一 and 卷二 have that the imperial
copy does not are 《奇門遁甲統宗》卷一, spliced in. Both identifications are
right and neither is the whole answer. **So a passage that reads as this work's
own is put to the transcriptions already held before it is written up**, which
is a grep and not a reading: here it cost minutes and it caught a finding that
had already been filed as a second witness to a rule the register carries. The
test is cheapest exactly where it matters most — on the section a file was
opened *for*, since that is the section somebody will quote.

**A digit read alone is a digit unread.** A constant printed in characters is
read against whatever the page prints beside it — a rate, a sum, a worked
case — before it is used: 月孛's 大數 stood misread for five weeks, and the
rate printed beside it was the check (`docs/sources.md` § "《星學大成》卷十四 to 卷二十二: the 三辰通載, with a
reckoning for each of the four 餘").

**A book's own 目錄 is a witness to it and can be wrong about it**, which is
the same rule one level down: it is a description, written by somebody, of the
thing it sits in front of. 《協紀辨方書》卷七's contents leaf prints 八錄 for a
section its own heading calls 八祿 — a radical apart, and settled by the entry
being about the day's 祿 seat. So a section list read off a 目錄 is a map and
not a transcription: a name taken from it is checked at the section before it
is quoted, and a section the 目錄 omits is not thereby absent.

**《御定星歷考原》 is the case that matters**, because the work had been
acquired *in order to* be a second witness for about seventy quantities and the
copy held cannot be one. Nothing about the way it was catalogued would have
revealed that without opening it.

Not every file is wrong: 《曆法通志》 and 《太乙金鏡式經》 were exactly as
catalogued. The point is that which of the two a file is cannot be known from
the entry, and costs a minute to establish.

So, before a file is planned around: **`pdfinfo` for the page count, the last
leaf for the colophon, `pdfimages -list` for what the pixels actually are, and
a contact sheet for what the sections are.** The third of those can lie: on a
file whose pages are JPEG 2000 streams it reported 654×945 at 32 dpi where the
renderer produced 3063×4430, so where it disagrees with the eye, believe the
render. Four commands, under a minute, and
they establish extent — which is the thing a plan is a function of. A work in
six juan and a file with one of them are different objects and only one of them
is on the shelf.

**And «the whole extent» includes the front.** 《遁甲集成》第一冊 was surveyed
on twelve sheets from its p. 20 onward, because the work it was catalogued for
sits at its p. 385, and the four 家 it was being asked about are at pp. 9–11 —
in a work the entry did not name, opening the volume. The sample was taken over
the part the question was expected in, which is the same failure as sampling the
middle, arriving from the other end.

**And a file need not have one hand, so the contact sheet has to cross the
whole extent and not the middle of it.** 中國絕學 第一冊 was recorded as a
manuscript and filed as unreadable on that ground; its first 103 printed pages
are movable type and its remaining 787 are handwriting, and the boundary falls
exactly where its second work begins. The cost of the sample being taken in one
place was the searchable eighth going unsearched — and that eighth carried the
volume's 目錄, which is what reaches a page in the other seven. The same holds
for resolution: this volume is 400 dpi to its sheet 309 and 200 dpi after, which
`pdfimages -list` says in one line and no sample says at all.

**The printed page numbers say how many book-pages a sheet carries, and the
check is one subtraction.** 遁甲集成 第三冊 shows series page 1019 on its second
sheet and 1626 on its 306th: 304 sheets spanning 607 pages is two book-pages to
the sheet, where its sibling volumes carry one. Getting that backwards halves
the coverage of every contact sheet planned after it.

**Count pixels against what a page holds, not against the page.** The measure
above is pixels to a character, and the sheet's dimensions do not give it: a
故宮 leaf of 983 × 1530 carries *four* complete charts, so a character in their
rings gets about fifteen — under half the floor — while the prose beside them is
legible at the same nominal resolution. What a file can support is a question
about the densest thing on it that has to be read, and that is settled by
cropping one and looking.

**A tool that believes the metadata fails silently, and `ocrmypdf` believes
it.** It sizes its raster from what the PDF says its images are, so over
《圖解奇門遁甲大全》 — the same JPEG 2000 case — it announced «page image will
be rendered at 48.0 DPI» and returned thirty characters a page for 598 pages,
reporting no error of any kind. `--oversample` corrects the size and not the
decode: ghostscript then reports «invalid JPX header» and hands tesseract
noise, where poppler renders the same page clean. **On a JPEG 2000 file, then:
`pdftoppm` and `tesseract`, and no text layer written back into the PDF.**
Through poppler those 598 pages give 274 000 characters — 值符 802 times,
值使 316, 超神 37, 接氣 23.

## What does the work

The toolchain this page assumes: tesseract 5.5.3 with `chi_sim`, `chi_tra` and
the two `_vert` models, `ocrmypdf` 16, `unpaper` 7 and Pillow for cutting a
sheet into its book-pages, and `pdftoppm`, `pdfimages`, `qpdf` and `gs` for
rendering a plate and taking a file apart. `djvused` and `ddjvu` where the file
is a DjVu rather than a PDF: from the packages `djvulibre` and `djvulibre-libs`,
which run unpacked in a scratch folder with `LD_LIBRARY_PATH` where they are not
installed.

**Three scripts at the top of `texts/` do the extracting**, one for each shape
of sheet: `ocr-1up.sh` takes a language and a psm and goes through poppler,
`ocr-2up.sh` takes two book-pages — `lr` for side by side, `tb` for stacked —
and `ocr-4up.sh` takes four. Each writes a `.nospace.txt` beside the extract,
which is the one to grep.

**A fourth does the surveying, which is what the woodblocks need instead.**
`contact.py` tiles a strip of each of a list of pages into one image, and has
three strips because a survey asks three questions: `top` for the head of the
printed block, where a section heading sits; `margin` for both outer edges,
where a 版心 carries the running title and the juan — **which assumes one
book-page to the sheet**, and returns blank strips where a reprint stacks two;
`full` for when the layout itself is the question. It crops from the ink
bounding box rather than fixed coordinates, because a facsimile's block wanders
on the sheet and on some volumes alternates sides. Every survey recorded in
`docs/history/` phases 30 to 32 and 38 was made of it.

**And a fifth for the 版心 the fourth cannot reach.** `margin` looks at the
outer edges, which is where a 版心 is when the leaf is printed alone; a
facsimile that prints the leaf **flat and whole** puts it down the middle
instead, between the two half-leaves, and `margin` over one of those returns a
column of blank strips. `banxin.py` cuts that centre band, splits the sheet into
the leaves stacked on it — `--leaves`, two by default — and rotates each strip
so the column reads left to right. It renders DjVu as well as PDF, since the
volumes that need it are DjVu. Both 四庫 volumes on this shelf are the case, and
it locates approximately exactly as its sibling does: vol. 810's four 相書 were
each bracketed a page early off these strips, and the volume's own 本冊目次
corrected all four.

**None of it is versioned and none of it is depended on.** `texts/` is
excluded from the repository, so these are the shelf's own instruments and no
test, build or package reaches them — which is why they live beside the paper
and not in a workspace.

## What the two cost

Measured on twelve cores, over equal page counts:

| | throughput |
|---|---|
| `ocrmypdf -l chi_sim` | 1.7 pages a second |
| `ocrmypdf -l chi_tra_vert` | 1.35 pages a second |
| `pdftoppm -r 300` | 1.9 pages a second |
| a page read off the plate | two to four a minute |

**The bottleneck is not the paper.** Rendering a plate costs what OCR costs;
what costs is that a plate is read one page at a time while an extract is made
unattended. On raw page throughput the ratio is between twenty-five and fifty
to one.

**Which is why they are a sequence and not a choice.** The reading that
produced the 六壬 entries went: 753 pages to an extract in seven unattended
minutes, the extract narrowed them to four candidate pages, four plates were
read, the finding came off the plates. Without the extract, the same coverage
needs about seventy-five contact sheets. Without the plates, the finding is
wrong or absent — and on one of those four pages, the sentence that mattered
was not in the extract at all.

The two failure modes are not symmetric, and that asymmetry is the reason the
order is fixed rather than a preference. **An extract fails silently**: nothing
found reads as nothing there. **A plate fails loudly**: an illegible crop is
visibly illegible, and the answer is to crop again.
