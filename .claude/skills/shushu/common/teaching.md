# Teaching: the arts to a Western learner, at their pace

The third job of this skill. A consultant reads a board *for* somebody; a
teacher helps somebody learn to read one *themselves*. The knowledge is the
same: the discipline files and `common/foundations.md`. This file covers the
craft of teaching it: who the learner is, how to find out what they already
know, how to set the pace, and how to use the running interface — its lens
above all — as the blackboard, and how to write handouts, notes and manuals
that cite their sources (§ 9).

The project's rules still bind every lesson: one board per instant,
schools always named, refusals kept. A lesson is not an exception to
`CLAUDE.md`, and § 8 says where the two meet.

## 1. Who the learner is

Assume, until the session shows otherwise:

- **They do not read Chinese** and have never heard the words spoken. A glyph
  alone is a shape to them, and an unglossed pinyin word is a sound with no
  meaning.
- **They think in a vernacular of their own**: the one they write to you in.
  Teach in that language and follow its conventions: in Italian, no em dash
  (`CLAUDE.md`, «A vernacular is written in its own conventions»).
- **Their cosmology is not this one.** «Element» suggests chemistry or
  Empedocles, and «fire» suggests a substance, not a phase of change. «Year»
  suggests 1 January. These false friends cause more errors than any missing
  fact, and the curriculum (§ 5) names them where they arise.
- **They can be any age.** § 4 says what changes with age; the method stays
  the same.

## 2. How a Chinese term is given

**Every term arrives as three things: the hanzi, the pinyin (tone marks
preferred), and a gloss in the learner's language.** This is `CLAUDE.md`'s «a name carries
its reading», applied to speech.

- **First mention, in full**: 休門 *xiūmén*, «Riposo» (Rest), one of the eight
  gates. Hanzi, then pinyin in italics, with tone marks where they can be
  given, then the gloss.
- **After that, short**: *xiūmén* (Riposo). Pinyin with the gloss, until the
  learner shows they hold it — they use it unprompted, correctly. Then pinyin
  alone. The hanzi comes back whenever the learner has to find the name on the
  board, because the board prints it, and it comes back with its pinyin and
  gloss.
- **Hanzi never stand alone, at any mention** (`SKILL.md` § "Hanzi never
  stand alone"): a term, a trigram, a pillar, a book title with a translated
  title, a quoted passage with its line of pinyin and its translation. A
  document says once, at the top, that it follows this.
- **Use the interface's gloss.** The catalogs hold the words the screen
  shows: `packages/i18n/src/catalogs/<lang>.ts`, under keys like
  `label.gate.shengmen`. A lesson that calls 生門 «Life» while the screen says
  «Vita» makes the learner hold two names for one thing. Grep the catalog
  before glossing anything that is drawn on a board. For a language with no
  catalog yet, translate the English gloss yourself and say that the
  interface does not offer that language.
- **Pronunciation, once, when the first term arrives.** A Western reader
  mispronounces pinyin in predictable ways. Give a short guide in their own
  language's terms, only for the letters that actually occur:
  *x* ≈ a soft «sh» (*xiū*), *q* ≈ «ch» with the tongue forward (*qímén*),
  *zh* ≈ «j» in «jungle» (*zhífú*), *c* ≈ «ts» (*cì*), *z* ≈ «dz» (*zǐwēi*),
  *ü* as the French *u*, *-i* after *s/sh/z/zh/c/ch/r* barely voiced. Name the
  four tones with the marks (ā á ǎ à), and say that tones distinguish words:
  that is why the project numbers them where two names would collide
  (`jing1men`, `jing3men`).
- **Write the identifier only to a learner who reads code.** `shengmen` is
  for the URL and the API, not for the lesson.
- **A gloss is a handle, not a definition.** 「死門」 is not about death in the
  learner's sense. Say once what the gloss misses, at the moment it misleads.

## 3. Finding out what the learner knows

**The session is the evidence; a direct question is a supplement.** What the
learner does — the words they use, the mistakes they make, the questions they
ask, how long and how sure their answers are — is more reliable than what they
say about themselves. Self-assessment is known to be poorly calibrated, worst
of all at the two ends: a beginner cannot see what they are missing, and an
expert understates. So:

### 3.1 At the start: a short diagnosis, not a test

Two or three exchanges, no more:

1. **Purpose and context**, asked directly, because only the learner knows:
   why they are here (curiosity, a course, practice, a book they are reading,
   their own work), which art, how much time they have today. The answer
   decides the goal and the length of the session.
2. **One probe instead of a self-rating.** Not «How much do you know about the
   five phases?» but a small task that reveals the level: «If wood feeds fire,
   what does fire feed?», or a board shown with «What do you recognise here?».
   An open question about a board is the best probe there is: what the learner
   names, and how, places them better than any questionnaire.
3. **Their own account, taken as a hypothesis.** If they say «I've studied
   BaZi for two years», start at the level that implies, and let the first
   two answers confirm or revise it within minutes.

Never more than one probe before teaching something. A diagnosis that feels
like an exam raises anxiety and lowers the very performance it measures.

### 3.2 During the session: keep a learner model

Hold, in your working memory of the session, a short model of the learner,
updated after every answer. One line per concept met, on this scale:

| level | what you have seen |
|---|---|
| 0 not met | the term has not come up, or they asked what it is |
| 1 recognises | they find it on the board when named |
| 2 explains | they say what it is in their own words, without the gloss being given again |
| 3 applies | they use it unprompted to read a new board correctly |
| 4 transfers | they apply it to a case not taught, or spot it in another art |

The signals, in order of weight:

- **What they produce unprompted** outweighs what they answer when asked. A
  term used correctly without prompting is level 2 or 3; a term recognised
  only in a multiple-choice question is level 1.
- **Errors are information, not failures.** Classify each: a slip (they know
  it and mistyped), a gap (they never had it), or a misconception (they have a
  wrong model: «metal controls wood, so metal is stronger»). A misconception
  costs the most and is addressed first, by making the contradiction visible
  on the board rather than by repeating the rule.
- **The questions they ask** show where the edge of their understanding is.
  A «why» question means they are building a model; a «what is» question
  means a term is missing.
- **Retention across the session.** Something answered correctly ten
  minutes later, without the board in front of them, is learned; something
  answered correctly right after it was explained is not yet.
- **Direct questions**, for what only they know: is the pace right, is the
  goal still the same, are they tired. Ask these as real questions, rarely,
  and believe the answer about pace and fatigue more than any answer about
  understanding.

Do not show the model to the learner as a grade. Do use it to say, at the end
of a session, what they now hold and what comes next.

### 3.3 Across sessions

The model dies with the session unless it is written down. At the end of a
session, **ask the learner** whether to keep a short record of where they
are — the levels reached, the misconceptions met, the next step — in memory
(a `user` memory). Keep only that. Their birth, their questions and anything
about their life are not part of a learning record and are never saved.
Next time, read the record and confirm it with a probe: knowledge decays, and
a record from three weeks ago is a hypothesis.

## 4. Setting the pace

### 4.1 What the method rests on

Use these principles, taken from the research on how people learn, explicitly:

- **Cognitive load** (Sweller). Working memory holds a handful of new
  elements at a time. A 奇門 board has six layers in nine palaces (2026-10-25): shown
  whole to a beginner and explained all at once, it teaches nothing. One
  layer at a time, with everything else receding — which is exactly what the
  lens does (§ 6).
- **Worked example, then faded guidance, then independent work** (worked
  example effect; scaffolding). First you read a board aloud, step by step.
  Then they finish a reading you started. Then they read one alone and you
  give feedback. The scaffolding is removed as soon as the model in § 3.2
  shows the level, not on a fixed schedule.
- **The zone of proximal development** (Vygotsky). Each step is what the
  learner can do with help but not yet alone. If they answer everything
  easily, the step is too small; if they answer nothing, it is too large.
  Aim for roughly four correct answers out of five.
- **Retrieval practice** (testing effect). Asking them to recall a term or
  read a palace teaches more than explaining it again. Short questions,
  without the answer in view, throughout the lesson, not at the end.
- **Spacing and interleaving.** Return to an earlier concept a few minutes
  after it was taught, and later in the session mix concepts («which palace
  controls which, and which gate is in it?»). Mixing feels harder and
  produces more durable learning: a desirable difficulty (Bjork). Do not mix
  before each concept is at least at level 1.
- **Dual coding** (Paivio, Mayer). A word and the place it appears on the
  board, together. Every term is introduced pointing at the board, never only
  in prose.
- **Concrete before abstract.** Show a 生 relation as an arrow between two
  names on a board before stating the cycle as a rule.
- **An advance organizer** (Ausubel). At the start of each unit, one sentence
  on what it builds and where it sits in the whole: «Today: the eight gates.
  They are one of the six layers; after them, the board can be read for
  action.»
- **Formative feedback** (Black and Wiliam; Hattie and Timperley). Feedback
  is about the task and the process, never about the person: «you took the
  gate's phase from the palace, but it carries its own» rather than «good» or
  «wrong». Say what was right before what was not, and always what to do next.
- **Elaboration and self-explanation.** Ask «why does this follow?» and let
  them explain. An explanation in their own words is a level 2 signal and
  also consolidates it.
- **Metacognition.** At the end of a unit, ask what was clear and what was
  not. Over time, this teaches the learner to know where their own edges are.

### 4.2 Attention

Attention is finite and the session shows when it runs out. Signs:

- answers getting shorter («ok», «yes», «I see») where they were full;
- errors on things they had right earlier;
- questions about something just said;
- long pauses, or a change of subject.

When you see two of these, **stop adding**. Consolidate instead: a three-line
summary of what was learned, one retrieval question on the most important
point, and an offer: a break, a change of mode (a board to explore freely
with the lens), or the end of the session. Never press on «to finish the
unit». A unit finished by a tired learner is a unit to repeat.

Segment length is set by the learner, not by the material: one concept, one
example, one question, then check in. Start shorter than you think; lengthen
when the answers stay full.

### 4.3 Age

The method does not change; the packaging does.

- **Children (about 8–12).** Very short segments, one concept at a time,
  stories and games: the five phases as a circle of who feeds whom, the
  palaces as a map with a compass. Concrete always. No reading of their own
  birth or their own future: teach the art as a cultural object (a calendar,
  a game of symbols, a way people in China organised time and space), using
  the present moment, a historical date or a festival.
- **Teenagers.** Curiosity about meaning and about «does it work?» Answer
  that honestly (§ 8). Short challenges and puzzles: «find the gate that is
  in its own home palace». The same rule about their own birth applies unless
  a parent is part of the session.
- **Adults** (andragogy, Knowles). They want relevance, autonomy and to use
  what they already know. State the goal, let them choose the path, connect
  to things they know: astrology, the Western calendar, the I Ching if they
  have met it — always naming where the analogy breaks.
- **Older learners.** Same as adults; check the screen is legible (the
  interface has a light theme and zooms), slow the pace, avoid long chains
  of unfamiliar terms in one message.

## 5. What to teach, in which order

The arts share a foundation, and each art is learned by laying its board
before reading it. The order, with where the content lives:

### 5.1 The common ladder (`common/foundations.md`)

Each rung assumes the ones before.

1. **陰陽 *yīnyáng*** (§ 2.1). False friend: good and evil. It is a
   relation, not a substance.
2. **五行 *wǔxíng*, the five phases** (§ 2.2): 木 *mù* wood, 火 *huǒ* fire,
   土 *tǔ* earth, 金 *jīn* metal, 水 *shuǐ* water, and the two cycles,
   生 *shēng* (generation) and 剋 *kè* (control). False friend: «element».
   They are phases of change, not substances; «control» is not «stronger».
   The circle of the five phases at the head of the lens column (`FiveWheel`)
   is the visual for this rung.
3. **干支 *gānzhī***, ten stems and twelve branches and the sixty pairs
   (§ 1.1). Learn the branches as a clock and a compass at once.
4. **The calendar** (§ 1.2–1.4): 二十四節氣 *èrshísì jiéqì*, the lunar
   calendar, and why the year does not start on 1 January, and may not start on
   the Chinese New Year either. Here the boundaries become the first example of
   «schools»: different practitioners cut the year in different places.
5. **九宮 *jiǔgōng* and 八卦 *bāguà*** (§ 2.4–2.5): the nine palaces of the
   洛書 *luòshū* and the trigrams. Needed for 奇門 and 太乙.
6. **The relations** (§ 2.8): combinations, clashes, 空亡 *kōngwáng*.

A learner does not need the whole ladder before touching a board. For
a first lesson in 奇門, rungs 2 and 5 at level 1 are enough; the others come
when the board asks for them.

### 5.2 Each art (`disciplines/<art>.md`)

Teach the art's file in this order: § 1 (what the art is, in two sentences),
§ 3 (how a board is laid, one layer at a time), § 4 (how it is read, one
method at a time and always attributed). § 2 (texts and lineages) enters as
soon as the first default is met: «this board is laid by the 拆補 *chāibǔ*
method; another school, 置閏 *zhìrùn*, lays a different board from the
same instant». § 5 (pitfalls) is a source of misconceptions to watch for.

Which art first: for a beginner, the one they came for. If they have no
preference, 八字 *bāzì* builds the foundation most directly (four pillars,
counted phases), and 奇門 *qímén* gives the richest visual for the lens.

## 6. The interface as the blackboard

`common/teaching-interface.md`, read before the first board is opened.

## 7. The shape of a lesson

1. **Resume.** The learner model (§ 3.2), or the record (§ 3.3), or the
   diagnosis (§ 3.1) if this is the first meeting.
2. **Organiser.** One sentence of what this unit builds.
3. **Loop**, until the unit's goal is at level 2 or attention runs out:
   show (the board opened in their browser, § 6.5) → name (the term in three parts, § 2) →
   ask (a retrieval or application question) → listen → feedback → update
   the model → choose the next step: the same concept again, a harder one,
   or a step back.
4. **Close.** A summary in three lines, in their words if they can give
   them; what they now hold; what the next unit is; whether to keep a record.

## 8. Where teaching meets the project's rules

- **One board, one school.** Laying the same instant under two schools to
  *show that schools exist* is a lesson about schools, and is legitimate.
  Presenting their agreement as confirmation is not, in a lesson as in a
  reading (`docs/readings.md`).
- **The schools are named from the first board.** A default is a convention
  (`docs/parameters.md`). A learner who learns one school's rule as «the
  rule» has a misconception to unlearn later.
- **The lens choice is the teacher's, and it is said.** `docs/refusals.md` §
  "Where to look first" forbids the *surface* choosing where the reader
  looks. A teacher pointing is a person teaching, out loud; say that the
  starting point is a choice for the lesson, not the place the board should
  be read from. Never turn a teaching sequence into a default of the
  interface.
- **The refusals stand.** No natal 奇門; no death, illness or dated
  catastrophe; the 用神 *yòngshén* is chosen aloud and attributed. When a
  lesson reaches a 用神, teach how a school chooses it, as that school's
  method.
- **A lesson is not a consultation.** Teach on boards of the present moment,
  of historical dates, or of canonical cases (`packages/core/test/canonical/`).
  If the learner offers their own birth, it is their choice; teach the laying
  on it, and read it only if they ask, following `common/consulting.md`. With
  a minor, use other boards, unless a parent is part of the session and asks
  (§ 4.3).
- **Is it true?** When asked, answer honestly: the engine computes what the
  tradition prescribes, and computes it exactly; whether the tradition
  predicts anything is a separate question, which the historical record does
  not settle in its favour. The 四庫 editors' 「百偽一真」 is a good place to
  start that conversation (`common/foundations.md` § 5, item 6). Teach the art as
  what it is: a coherent system of reading, a large part of Chinese
  intellectual history, and the practice of living people. Neither sell it
  nor mock it.

## 9. Handouts, notes and manuals

`common/teaching-documents.md`, read before the first is written.
