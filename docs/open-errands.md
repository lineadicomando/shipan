# Errands

Small doubts the readings left, cells and characters to look at again, the
review of 2026-10-23, the lens's leads, a wrong string, and strings for the
user to read. None
blocks anything. Part of [`docs/open.md`](open.md), held to the code with it.

## Left open by the readings

- Where a 日家 count running at a solstice ends, finished at its 癸亥 or dropped
  on the solstice day as `dayDun: solstice` drops it: the 金函玉鏡's 卷二十 p. 413
  states the anchor and not the boundary, and no other held text is named for it.
- 定限度法's 「以量天尺九難」 in the 集成's 《張果星宗》, likely 尤難, which a second
  copy would settle; and the thirteen at which 《星學大成》卷三 起大限's case opens,
  where the rule gives fourteen.
- In the 符應經, 玉女守門 as two tables in two copies; in the 集成's
  度數所在過宮圖, 井's 分 and 畢's 秒, at the limit of the scan.
- In the 《統宗》: the digit left blank in 卷二's 朔盈差, zero or three, which a
  second copy would settle; the board under 釋擊, p. 68, which is another 局's;
  and whether that work and the 《太乙統宗寶鑑》 are one recension, `taiyitongzong` in `packages/core/src/witnesses.ts` and the
  catalogs carrying the second title and the file on the shelf the first.

## The direction of the 大運 under 春節

`yearBoundary: chunjie` turns it with the year pillar, and no witness states it
(the review of 2026-10-23, otherwise closed: phases 122 and 123).

## The lens elsewhere

Every board but 八字 has one; 八字 last and only if the user wants it, its
relations (合, 沖, the ten gods) being a different lens. Leads, none decided:

- A star against the palace it stands in, on 紫微斗數. Which phase a palace has is
  a divergence first: the 《捷覽》 tabulates twelve that part from the branches' at
  six, and the 全書 works one, 寅, which fits both (`docs/sources.md` § "The five
  phases, which this board reads and does not merely file"). A parameter, whose
  shape and default are the user's.
- On 六壬, 五合 between stems and 刑, 害 and 破 between branches, which 卷一 of the
  《六壬大全》 states beside the two drawn; the day stem by the branch it lodges in; a
  general by its own phase (`docs/open-recorded.md`).
- A pair on 太乙's palaces, in 太乙's numbering.
- The 日家's nine stars and the 紫微 四化 flights, each once it has its row
  (寶鏡圖, the one work here printing an element by a day star, prints its
  gate's: `docs/sources.md` § "《御定奇門大全》卷六十–六十四").

## A note that is true of the defaults alone

`cli.value.ziweiSource` closes every 紫微斗數 board, printed by `format.ts` and by
`ZiweiReading.svelte` whatever the options. It says the seats are the 《全書》's
throughout, and that where its tables part from the modern ones this book is
followed. Under `huoling: hour`, `sihua: zuofu` or `sihua: tianxiang` that is not
so: the first takes 火鈴 back to the hour and the others move one transformation.
The declaration under the pillars names the school in force, so the board
contradicts itself rather than hiding it. Either the note drops the clauses a
parameter can move, or it is printed in parts by the options; the wording is the
user's. Found 2026-12-25.

## Catalog strings owed a look by the user

- Those of phases 102 and 104, listed in
  `docs/history/roadmap-2026-12-24-phase107.md`.
- Those of 0.60.1, the `sihua` strings that say «alcune scuole moderne» and name
  李子陽: described to the user and not read.
- That of 0.61.1, `cli.value.ziweiSource`, which no longer names the 《捷覽》.
