# The interface as the blackboard

§ 6 of teaching, in a file of its own: starting the project, writing an address,
laying the lens from it. Other section numbers are `teaching.md`'s.

### 6.1 Starting the project locally

Check before starting, in this order:

```sh
node --version                         # ≥ 22
ls node_modules >/dev/null || npm install
ls packages/geo/data/geonames.db      # location search
```

- **No `geonames.db`**: run `npm run geo:fixture -w @shipan/geo`, which writes
  four places, enough for a lesson, or ask the user before running
  `npm run geo:import -w @shipan/geo` (it downloads about 215 MB). Without
  location search, a board can still be laid from `latitude`, `longitude` and
  `timezone`.
- **No ephemeris files**: nothing to do; the engine falls back to Moshier.

Then check whether a dev server is already running, and start one only if
not:

```sh
curl -s -o /dev/null -w '%{http_code}' http://localhost:5173/en   # 200: already up
npm run dev -w @shipan/web    # in the background; ready when /en answers 200
```

`predev` builds the four packages first, so the first start takes a while.
Run it in the background and poll for the 200, then tell the learner the
address. **Do not stop or reuse anything you did not start**: port 3000 may be
a production copy, and another server on 5173 may be the user's. **At the end
of the session, stop the server you started.**

Where the session has no shell, the MCP tools still lay and draw a board
(`compute_*`, then `draw_qimen_chart` or `draw_liuren`), but without a lens.

### 6.2 Addresses

A section is laid again from its query string: `/<lang>/<art>?…`, with
`<lang>` a catalog's locale (`en` and `it` as of 2026-10-25), and `<art>` one of `qimen`, `liuren`, `taiyi`,
`qizheng`, `ziwei`, `bazi`. Always **pin the moment** in the address, so the
learner and you are looking at the same board:

```
http://localhost:5173/it/qimen?date=2026-10-25&time=10:00&locationId=3169070
```

`locationId` comes from `/api/locations?q=Roma` (the GeoNames `id`). A birth
art adds its own parameters (`gender` for 紫微斗數 and the 大運 of 八字), and
太乙 wants only `year`. Every board's divergences are query parameters named
for the board (`qimen.method=zhirun`): see `docs/parameters.md`.

### 6.3 The lens, and how to lay it from an address

The lens (`docs/architecture.md` § "What the lens does") recedes everything but what the reader picks, and draws the
relations the engine computed. It lives in the **fragment** after `#`, which is
never sent to the server, so a teacher can write a link that opens the board
with the lens already laid. Three ways, one at a time, and a fourth on 紫微斗數 and 七政四餘:

| way | what the learner sees | fragment |
|---|---|---|
| one kind or one phase | only the gates, or only what is wood | `#layers=gate` · `#phases=mu` |
| one name and the rest | how every other name of the chosen kinds stands to it | `#focus=gate.shengmen&toward=gate` |
| two palaces | how the names pressed in one stand to those in the other | `#pair=1,9&chosen=1:gate:shengmen,9:gate:simen` |
| one palace, on 紫微斗數 and 七政四餘 | everything the palace holds, said in words beside the board, which stays whole | `#open=zi`, and on 紫微斗數 with its 三方四正 `#extended=1&open=zi&links=sanfang,duigong`, on 七政四餘 with who is at home in it `#extended=1&open=zi&links=guiyuan` |

Add `extended=1` for the extended mode («Estesa»), which keeps several kinds
or phases at once (`layers=gate,star`) and adds the board's own relations to
a focus or a pair: `#extended=1&pair=1,9&links=duigong,wuhe` on 奇門. The phases are `mu huo tu jin shui`. The basic
mode is the one the page opens in, and the one for a beginner.

**The names a fragment may use are the board's own**, and anything unknown is
dropped silently, so read them from the API before writing a link:

```sh
curl -s 'http://localhost:5173/api/qimen?date=2026-10-25&time=10:00&locationId=3169070' \
  | python3 -c 'import json,sys; l=json.load(sys.stdin)["lens"]; print(l["layers"], l["pairSeats"], l["linkIds"]); print([(t["seat"],t["layer"],t["id"]) for t in l["things"]])'
```

As checked on 2026-10-25, 紫微斗數 and 八字 on 2026-12-25:

| board | layers | pair seats | links |
|---|---|---|---|
| `qimen` | heaven, earth, palace, spirit, star, gate; the centre's stem stands in the palace that hosts it too, `earth.yi.2` beside `earth.yi.5` (checked 2026-12-25) | the palaces `1`–`9` | duigong, wuhe |
| `qimen` with `qimen.system=rijia` | palace, star, gate | the palaces `1`–`9` | duigong |
| `qimen` with `qimen.system=nianjia` or `yuejia` | as the hour's, checked 2026-11-08 | the palaces `1`–`9` | duigong, wuhe |
| `liuren` | general, heaven, earth, upper, lower, branch, stem | the twelve branches `zi`…`hai` | wuhe, from `1:upper` to `1:lower` on one board of each day's twelve and never in a pair; zhihe, zhichong, zhixing, zhihai, zhipo, of which zhihe, zhichong and zhihai from the day stem too, `1:lower`, by its lodging; neizhan and waizhan, between a general and the branch under it, on the ring and the transmissions, from a focus on the branch and never in a pair (checked 2026-12-25) |
| `qizheng` | palace, governor, remainder, house, lodge, motion | the twelve branches | guiyuan |
| `ziwei` | rings, star, minor, ground, house | the twelve branches | sanfang, duigong; hualu, huaquan, huake, huaji, from `ground` to a star, a school's and not in a pair |
| `taiyi` | eye, number, taiyi, general, seat, god | the nine palaces, `qian li gen zhen zhong dui kun kan xun`, and not the rim; `chosen` takes `taiyi` and `general`, as `gen:taiyi` and `dui:general:hostGeneral` (checked 2026-12-25) | none |
| `bazi` | stem, branch, hidden; the seats are `year`, `month`, `day`, `hour` | none: no pair way | wuhe, liuhe, sanhe (whole triads only), liuchong, sanxing, zixing, liuhai: every pair, none weighed |

On 奇門 the pillars over the board take the same lens: put `board=bazi` first and
use the names of the `bazi` row, `#board=bazi&focus=stem.yi&toward=stem`. The lens
is on one of the two boards at a time (checked 2026-12-25).

Only the phased layers can be a focus, be `toward`, or be `chosen` (`phased`
in the descriptor the curl above prints). On the hour, year and month 奇門
that is every layer, `spirit` included unless `qimen.spiritPhase: none`; on 六壬 every layer but
`general`; on 七政四餘 `governor` and `remainder`; on 太乙 `taiyi`, `general`
and `god`; on 紫微斗數 `star`, `minor` and `ground`, the
last related only to the stars standing on it and never `chosen` in a pair
(`seatbound`); on 八字 all three; on the day 奇門 `palace`, `star` and `gate`.

### 6.4 A reading as a sequence of lenses

The lens shows relations, not the laying of the board. So a lesson uses two
tools:

- **The laying** (§ 3 of the art's file) is shown by **stepping the moment**
  in the bar above the board: one hour on, and the heaven plate turns while the
  earth plate stays. Show the board, step, and ask what moved. For the laying
  in figures, the API's JSON and `npm run cli -w @shipan/core -- <art>` give
  every intermediate quantity (the 局 number, the 旬 head, the 值符).
- **The reading** (§ 4 of the art's file) is shown as a **sequence of lens
  links**, one per step of the method, each with the question the learner
  should answer looking at it. For example, a first 奇門 lesson:

  1. the whole board, no fragment: «what do you see; how many layers?»
  2. `#layers=palace`: the nine palaces and the compass;
  3. `#layers=gate`: the eight gates, one at a time;
  4. `#phases=jin`: everything metal, and why it is scattered;
  5. `#focus=gate.shengmen&toward=gate`: how the other gates stand to 生門
     *shēngmén*, with the arrows of 生 and 剋;
  6. `#pair=1,9`, then the learner presses one name in each palace.

Each step is one segment of § 4.2: a link, one sentence of what to look at, a
question, the learner's answer, feedback.

**Prefer the learner's hand to yours.** Open the first lens of each kind (§ 6.5);
afterwards, describe the gesture («press the ground of two palaces») and let
them lay it. The press is a stronger act of learning than following a link,
and it is also the gesture they will use alone.

### 6.5 Opening the board for them, and seeing what they see

**Open each step's address in the browser yourself, rather than handing the
learner a link to click** (the user's word, 2026-10-25). With the Chrome
DevTools MCP tools, `navigate_page` to the address on the page the learner is
watching, then take a screenshot and look at it before describing it, so that
what you say matches what is on the screen (the colours, which names receded,
the arrows). Write the address in the message too, short, so the step can be
found again; the gesture the learner is asked to make (§ 6.4) is still theirs.

If the Chrome DevTools server cannot start because another session's browser
holds its profile, do not stop that browser: open the address in the user's
own browser with `xdg-open` (Linux) or `open` (macOS), and say that you
cannot see the screen this time, so the description comes from the API and
not from a screenshot. Never describe a board from memory or from the JSON
alone when a screenshot is available: the learner is looking at the drawing.
