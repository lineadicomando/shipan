import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { GET as qimen } from '../src/routes/api/qimen/+server';
import { GET as plate } from '../src/routes/api/qimen/plate/+server';
import { GET as prompt } from '../src/routes/api/qimen/prompt/+server';
import { GET as text_ } from '../src/routes/api/qimen/text/+server';
import { GET as bazi } from '../src/routes/api/bazi/+server';
import { GET as liuren } from '../src/routes/api/liuren/+server';
import { GET as liurenPlate } from '../src/routes/api/liuren/plate/+server';
import { GET as liurenPrompt } from '../src/routes/api/liuren/prompt/+server';
import { GET as liurenText } from '../src/routes/api/liuren/text/+server';
import { GET as baziPrompt } from '../src/routes/api/bazi/prompt/+server';
import { GET as baziText } from '../src/routes/api/bazi/text/+server';
import { GET as qizheng } from '../src/routes/api/qizheng/+server';
import { GET as qizhengPlate } from '../src/routes/api/qizheng/plate/+server';
import { GET as qizhengPrompt } from '../src/routes/api/qizheng/prompt/+server';
import { GET as qizhengText } from '../src/routes/api/qizheng/text/+server';
import { GET as ziwei } from '../src/routes/api/ziwei/+server';
import { GET as ziweiPlate } from '../src/routes/api/ziwei/plate/+server';
import { GET as ziweiPrompt } from '../src/routes/api/ziwei/prompt/+server';
import { GET as ziweiText } from '../src/routes/api/ziwei/text/+server';
import { GET as taiyi } from '../src/routes/api/taiyi/+server';
import { GET as taiyiPlate } from '../src/routes/api/taiyi/plate/+server';
import { GET as taiyiPrompt } from '../src/routes/api/taiyi/prompt/+server';
import { GET as taiyiText } from '../src/routes/api/taiyi/text/+server';
import { GET as terms } from '../src/routes/api/terms/+server';
import { GET as locations } from '../src/routes/api/locations/+server';
import { GET as moments } from '../src/routes/api/moments/+server';
import { INSTRUMENTS, type InstrumentId } from '../src/lib/instruments';
import { DIVERGENCES, wire } from '../src/lib/parameters';
import type { ScannedMoment } from '../src/lib/moment';
import { SPIRIT_IDS } from '../src/lib/vocabulary';

/**
 * The endpoints are called as SvelteKit calls them, with a URL and a request.
 * What is asserted is the contract a client depends on: the shape of the
 * answer, the cache header, and the shape of a failure.
 */
type Handler = (event: never) => Response | Promise<Response>;

interface Called {
  status: number;
  headers: Record<string, string>;
  body: unknown;
  text: string;
}

async function call(handler: Handler, query: string, accept = 'en'): Promise<Called> {
  const url = new URL(`http://localhost/api?${query}`);
  const headers: Record<string, string> = {};
  const event = {
    url,
    request: new Request(url, { headers: { 'accept-language': accept } }),
    setHeaders: (values: Record<string, string>) => Object.assign(headers, values),
  };

  try {
    const response = await handler(event as never);
    const text = await response.text();
    return {
      status: response.status,
      headers: { ...headers, ...Object.fromEntries(response.headers) },
      body: text.startsWith('{') ? JSON.parse(text) : undefined,
      text,
    };
  } catch (thrown) {
    // `error()` throws; what it throws is the response the client will see.
    const failure = thrown as { status: number; body: Record<string, unknown> };
    return { status: failure.status, headers, body: failure.body, text: '' };
  }
}

const MOMENT = 'date=2024-06-15&time=14:00&timezone=Asia/Shanghai&trueSolarTime=false&dayBoundary=midnight';

describe('GET /api/taiyi', () => {
  it('lays the board of a year and takes nothing else', async () => {
    const { status, body } = await call(taiyi, 'year=724');
    const answer = body as {
      taiyi: {
        year: number;
        sui: { hanzi: string };
        ju: number;
        taiyi: { palace: { number: number; hanzi: string }; year: number };
        gods: unknown[];
        host: { count: number };
        guest: { count: number };
      };
    };

    // 開元十二年甲子, the year 《太乙金鏡式經》 anchors its own epoch on and
    // checks itself against four times over.
    expect(status).toBe(200);
    expect(answer.taiyi.year).toBe(724);
    expect(answer.taiyi.sui.hanzi).toBe('甲子');
    expect(answer.taiyi.ju).toBe(49);
    expect(answer.taiyi.taiyi.palace.hanzi).toBe('乾');
    expect(answer.taiyi.taiyi.palace.number).toBe(1);
    expect(answer.taiyi.gods).toHaveLength(16);
    expect(answer.taiyi.host.count).toBe(24);
    expect(answer.taiyi.guest.count).toBe(25);
  });

  it('lays the board of a day under its own register, and keeps it private', async () => {
    const { status, body, headers } = await call(taiyi, 'taiyi.ji=riji&date=1561-06-23');
    expect(status).toBe(200);
    expect(body).toMatchObject({
      taiyi: { date: '1561-06-23', day: { hanzi: '庚寅' }, dun: 'yin', ju: 27, host: { count: 29 } },
    });
    // It holds nobody's place, and a date is still what a birth is.
    expect(headers['cache-control']).toBe('private, max-age=86400');
    for (const surface of [taiyiText, taiyiPlate]) {
      const answer = await call(surface, 'taiyi.ji=riji&date=1561-06-23&lang=en');
      expect(answer.headers['cache-control']).toBe('private, max-age=86400');
      expect(answer.text).toContain('1561-06-23');
    }
    const { headers: ofToday } = await call(taiyi, 'taiyi.ji=riji');
    expect(ofToday['cache-control']).toBe('no-store');
  });

  it('lays the board of an hour on an instant and a place, and keeps it private', async () => {
    const hour = 'taiyi.ji=shiji&date=2026-10-13&time=04:00&timezone=Europe/Rome&trueSolarTime=false';
    const { status, body, headers } = await call(taiyi, hour);
    expect(status).toBe(200);
    expect(body).toMatchObject({
      moment: { input: { date: '2026-10-13', time: '04:00' } },
      taiyi: { day: { hanzi: '庚申' }, hour: { hanzi: '戊寅' }, dun: 'yin', ju: 27 },
    });
    expect(headers['cache-control']).toBe('private, max-age=86400');
    for (const surface of [taiyiText, taiyiPlate]) {
      const answer = await call(surface, `${hour}&lang=en`);
      expect(answer.headers['cache-control']).toBe('private, max-age=86400');
      expect(answer.text).toContain('2026-10-13');
      expect(answer.text).toContain('戊寅');
    }
    expect((await call(taiyi, 'taiyi.ji=shiji')).headers['cache-control']).toBe('no-store');
    expect(await call(taiyi, 'taiyi.ji=shiji&year=2026')).toMatchObject({
      status: 400,
      body: { code: 'REGISTER_WANTS_HOUR' },
    });
    expect(await call(taiyi, `${hour}&taiyi.dayTable=yang`)).toMatchObject({
      status: 400,
      body: { code: 'OPTION_NOT_READ_BY_REGISTER' },
    });
    expect((await call(taiyiPrompt, hour)).status).toBe(501);
  });

  it('refuses a year for the board of a day, and a prompt for it', async () => {
    expect(await call(taiyi, 'taiyi.ji=riji&year=2026')).toMatchObject({
      status: 400,
      body: { code: 'REGISTER_WANTS_DATE' },
    });
    expect(await call(taiyiPrompt, 'taiyi.ji=riji&date=2026-12-24')).toMatchObject({
      status: 501,
      body: { code: 'OPTION_NOT_IMPLEMENTED' },
    });
    expect((await call(taiyi, 'taiyi.ji=yueji')).status).toBe(501);
    for (const surface of [taiyi, taiyiPrompt])
      expect(await call(surface, 'year=2026&date=2026-12-24')).toMatchObject({
        status: 400,
        body: { code: 'REGISTER_WANTS_YEAR' },
      });
    expect(await call(taiyi, 'year=2026&taiyi.dayTable=yang')).toMatchObject({
      status: 400,
      body: { code: 'OPTION_NOT_READ_BY_REGISTER', params: { option: 'taiyi.dayTable' } },
    });
  });

  it('is the one board here that may be cached in public', async () => {
    // Every other endpoint is a pure function of its URL too, and every other
    // one is `private`, because the key of a shared cache would hold somebody's
    // date, time and place of birth. A 歲計 board holds nobody's data: it is a
    // function of the year, like the solar terms and for the same reason.
    const { headers } = await call(taiyi, 'year=2026');
    expect(headers['cache-control']).toContain('public');
    expect(headers['cache-control']).not.toContain('private');
  });

  it('never says which party is host and which is guest', async () => {
    const { text } = await call(taiyiText, 'year=2026&lang=en');

    expect(text).toContain('the host’s count');
    expect(text).toContain('the guest’s count');
    // Naming the two parties is the reader's first act, for the reason
    // choosing a 用神 is, and nothing here does it for them.
    expect(text).not.toMatch(/favou?rs|advantage|wins/i);
  });

  it('says on its own face that its palaces are not a chart’s', async () => {
    const { text } = await call(taiyiText, 'year=2026&lang=en');
    expect(text).toContain('one seat from the Luoshu');
    expect(text).toContain('kintaiyi');
  });

  /**
   * Every circuit prints how far into its period it stands, and the three bases
   * are the ones that did not. The count alone is unreadable in a way that does
   * not look unreadable: 民基 moves a fief a year, so its number is always 1 —
   * and read beside a sovereign at 23 it was taken for a base newly begun,
   * which is a fact nobody computed. `1/1` cannot be read that way.
   */
  it('prints the period of each base beside its count', async () => {
    const { text } = await call(taiyiText, 'year=2026&lang=en');

    expect(text).toContain('23/30');
    expect(text).toContain('2/3');
    expect(text).toContain('1/1');
  });

  it('draws a grid with an empty middle and sixteen seats round it', async () => {
    const { status, headers, text } = await call(taiyiPlate, 'year=724&lang=en');

    expect(status).toBe(200);
    expect(headers['content-type']).toContain('image/svg+xml');
    // Twenty-five cells: nine palaces and the sixteen of the border.
    expect([...text.matchAll(/class="cell"/g)]).toHaveLength(25);
    // 太乙不入中宮 — the middle is drawn and left empty, and the emptiness is
    // content rather than a gap.
    expect(text).toContain('>中<');
    expect(text).toContain('one seat from the Luoshu');
  });

  it('refuses a year outside what an address here can write', async () => {
    const { status } = await call(taiyi, 'year=999999');
    expect(status).toBe(400);
  });

  it('answers an address that names no year at 立春, as the command does', async () => {
    const { body } = await call(taiyi, '');
    const { taiyi: board } = body as { taiyi: { year: number } };

    // The civil year and the counted year part company between New Year and
    // 立春, and the two surfaces used to part with them: the command cut the
    // year at 立春 and the endpoints at midnight on the first of January.
    const now = new Date();
    const civil = now.getUTCFullYear();
    const beforeLichun = now.getUTCMonth() === 0 || (now.getUTCMonth() === 1 && now.getUTCDate() <= 4);
    expect(board.year).toBe(beforeLichun ? civil - 1 : civil);
  });

  it('keeps a named year for a week and an unnamed one for an hour', async () => {
    // Both public — a 歲計 board holds nobody's data either way. What differs
    // is the keeping: with no year in the address the answer is a function of
    // the server's clock, and one cached for a week goes on serving the old
    // board through the first week of the new year.
    const named = await call(taiyi, 'year=2026');
    expect(named.headers['cache-control']).toBe('public, max-age=604800');

    const unnamed = await call(taiyi, '');
    expect(unnamed.headers['cache-control']).toBe('public, max-age=3600');
  });

  it('varies on the header only where the address does not say the language', async () => {
    // `Accept-Language` is very nearly a fingerprint, so keying a shared cache
    // on it makes a public entry per browser configuration. Every link this
    // site emits carries `lang`, and there the header decided nothing.
    const told = await call(taiyiText, 'year=2026&lang=en');
    expect(told.headers['vary']).toBeUndefined();

    const untold = await call(taiyiText, 'year=2026');
    expect(untold.headers['vary']).toBe('Accept-Language');
  });

  /**
   * Phase 20 shipped this board without a `/prompt` on the ground that what it
   * would be handed over *for* had not been designed. Phase 21 designed it, and
   * what is asserted here is the shape of the endpoint rather than the wording:
   * the transcript is inside the fence, there is no question anywhere, and the
   * whole thing can be cached in public because none of it is anybody's.
   */
  it('hands the board over with the conditions for reading it', async () => {
    const { status, headers, text } = await call(taiyiPrompt, 'year=2026&lang=en');
    const { text: transcript } = await call(taiyiText, 'year=2026&lang=en');

    expect(status).toBe(200);
    expect(headers['content-type']).toContain('text/plain');
    // The same rendering the CLI prints and the section shows, inside a fence.
    expect(text).toContain(transcript.slice(0, transcript.indexOf('The board is at')).trimEnd());
    expect(text).toContain('```');
    // The two things a reading of this board is wrong without.
    expect(text).toContain('is **not** below and never will be');
    expect(text).toContain('dynastic');
  });

  it('takes no question, and can be cached in public because of it', async () => {
    const { text, headers } = await call(taiyiPrompt, 'year=2026&lang=en&asked=true');

    // `asked` is not a parameter here and naming it changes nothing: there is
    // no line for a browser to append a question to, because nobody is on this
    // board to ask on behalf of. Which is also why there is nothing to keep out
    // of a shared cache — the first prompt on this site that is `public`.
    expect(text).not.toContain('The question asked is:');
    expect(headers['cache-control']).toContain('public');
    expect(headers['cache-control']).not.toContain('private');
  });

  /**
   * `about` is what a question is not. A matter names what is being looked at,
   * which is what tells a reader which side is 主 and which is 客 — the
   * assignment the prompt has always asked for and, until this parameter, named
   * without any caller being able to supply.
   *
   * It is a boolean and never the text, exactly as `asked` is: a matter is
   * somebody's own, and one in a query string is one written into every log
   * along the way. Which is also what keeps this response cacheable — a boolean
   * varies it, a matter would have varied the key.
   */
  it('ends on the line a matter lands on, and never carries the matter', async () => {
    const { text, headers } = await call(taiyiPrompt, 'year=2026&lang=en&about=true');

    expect(text.trimEnd().endsWith('What is being looked at this year is:')).toBe(true);
    expect(text).toContain('it is at the end of this message');
    expect(headers['cache-control']).toContain('public');

    // Without it the prompt refuses to invent the pair rather than pointing at
    // a matter that is not in the message.
    const { text: alone } = await call(taiyiPrompt, 'year=2026&lang=en');
    expect(alone).not.toContain('What is being looked at this year is:');
    expect(alone).toContain('**No matter was given here**');
  });

  it('keeps the boolean out of the link back to the board', async () => {
    const { text } = await call(taiyiPrompt, 'year=2026&lang=en&about=true');

    // The link exists so the board can be seen again. A section address
    // carrying `about=true` would say the section knows what somebody was
    // looking at, which it does not and must not. See `pageAddress`.
    expect(text).toContain('/en/taiyi?year=2026');
    expect(text).not.toContain('about=true');
  });
});

describe('GET /api/qizheng', () => {
  it('places the eleven and numbers the twelve', async () => {
    const { status, body } = await call(qizheng, MOMENT);
    const answer = body as {
      qizheng: {
        governors: { body: { hanzi: string }; lodge: { hanzi: string }; lodgeDegree: number }[];
        remainders: unknown[];
        houses: unknown[];
        minggong: { palace: { hanzi: string } };
      };
    };

    expect(status).toBe(200);
    expect(answer.qizheng.governors).toHaveLength(7);
    expect(answer.qizheng.governors[0]?.body.hanzi).toBe('太陽');
    // Both frames on every row: the 宿 and the degrees past its 距星.
    expect(answer.qizheng.governors[0]?.lodge.hanzi).toBeTruthy();
    expect(answer.qizheng.governors[0]?.lodgeDegree).toBeGreaterThanOrEqual(0);
    expect(answer.qizheng.houses).toHaveLength(12);
    expect(answer.qizheng.minggong.palace.hanzi).toBeTruthy();
  });

  it('carries four remainders, the fourth with a margin', async () => {
    const { body } = await call(qizheng, MOMENT);
    const answer = body as {
      qizheng: {
        remainders: { body: { hanzi: string }; resolution: string }[];
      };
    };

    expect(answer.qizheng.remainders.map((one) => one.body.hanzi)).toEqual([
      '羅睺',
      '計都',
      '月孛',
      '紫氣',
    ]);
    expect(answer.qizheng.remainders[3]?.resolution).toBe('degree');
  });

  it('lays 紫氣 by the Ming count when the address says so', async () => {
    const place = async (query: string) =>
      ((await call(qizheng, query)).body as { qizheng: { remainders: { longitude: number }[] } })
        .qizheng.remainders[3]?.longitude as number;
    const ahead = (await place(`${MOMENT}&qizheng.ziqi=datong`)) - (await place(MOMENT));
    expect((ahead + 360) % 360).toBeGreaterThan(9);
    expect((ahead + 360) % 360).toBeLessThan(13);
  });

  it('drops 紫氣 alone when the address switches it off', async () => {
    const { body } = await call(qizheng, `${MOMENT}&qizheng.ziqi=off`);
    const answer = body as { qizheng: { remainders: { body: { hanzi: string } }[] } };

    expect(answer.qizheng.remainders.map((one) => one.body.hanzi)).toEqual([
      '羅睺',
      '計都',
      '月孛',
    ]);
  });

  it('swaps the two nodes when the address says which law', async () => {
    const kept = (await call(qizheng, MOMENT)).body as {
      qizheng: { remainders: { longitude: number }[] };
    };
    const flipped = (await call(qizheng, `${MOMENT}&qizheng.luohou=ascending`)).body as {
      qizheng: { remainders: { longitude: number }[] };
    };

    expect(flipped.qizheng.remainders[0]?.longitude).toBeCloseTo(
      kept.qizheng.remainders[1]?.longitude as number,
      9,
    );
  });

  it('is cacheable by the browser that asked, and by nothing else', async () => {
    // More so than the others, if anything: a 命 art is asked with a birth.
    expect((await call(qizheng, MOMENT)).headers['cache-control']).toBe('private, max-age=86400');
    expect((await call(qizheng, 'timezone=Asia/Shanghai')).headers['cache-control']).toBe(
      'no-store',
    );
  });

  it('carries the options that produced it', async () => {
    const { body } = await call(qizheng, MOMENT);

    expect((body as { qizheng: { options: unknown } }).qizheng.options).toMatchObject({
      xiudu: 'juxing',
      ziqi: 'yinianyisu',
      luohou: 'descending',
      minggong: 'yuejiang',
    });
  });

  it('says it in words at /text, in the form the terminal prints', async () => {
    const { status, text, headers } = await call(qizhengText, MOMENT);

    expect(status).toBe(200);
    expect(headers['content-type']).toContain('text/plain');
    expect(text).toContain('太陽');
    expect(text).toContain('命宮');
    // The two things the page owes a reader who counts: what the fourth
    // remainder is worth, and where the lodges begin.
    expect(text).toMatch(/紫氣.*\d+\.\d\d°/);
    expect(text).toMatch(/determinative stars/i);
  });
});

/**
 * The moment, reachable on every board — which is what the consultation needs
 * and what it silently did not have.
 *
 * Four of the five hand the moment over beside the board; `/api/qimen` keeps it
 * inside the chart, because a chart carries its own. `/api/taiyi` is the sixth
 * and is not here at all: a 歲計 board is laid on a year and has no instant to
 * yield, which is why the consultation guards `castMoment` rather than reading
 * it. The consultation
 * read `body.moment` alone from the day a second board arrived, so every Qi Men
 * press threw on the line after the fetch and was reported as a board that could
 * not be laid — on the section the site opens with, for a year of commits,
 * while the other instrument worked. Nothing here asserted it, which is why
 * this is asserted here and not in the page: the contract is the endpoint's.
 *
 * **The table below is the whole of «every».** It listed four while there were
 * five, and the missing row was 紫微斗數 — a board endpoint that does hand its
 * moment over, in a suite named for every one of them. A count in the sentence
 * above is what a reader checks the table against, so it is kept true.
 */
describe('every board endpoint yields the instant it was laid for', () => {
  const BIRTH = 'date=1968-03-12&time=14:30&timezone=Asia/Shanghai&trueSolarTime=false';

  it.each([
    ['qimen', qimen, MOMENT],
    ['liuren', liuren, MOMENT],
    ['qizheng', qizheng, BIRTH],
    ['bazi', bazi, BIRTH],
    ['ziwei', ziwei, BIRTH],
  ])('%s', async (key, handler, query) => {
    const { body } = await call(handler as Handler, query);
    const answer = body as Record<string, { moment?: { input: { date: string } } }> & {
      moment?: { input: { date: string } };
    };

    // The board is under its own name, which is the convention `Instrument.api`
    // is a single field because of. Asserted before the moment rather than
    // only through it: read with `?.`, a board that had gone missing under the
    // name it answers with would have left this test measuring nothing.
    expect(answer[key], `/api/${key} should answer with a ${key}`).toBeDefined();

    // Exactly how the consultation reads it: beside the board, or inside it.
    const moment = answer.moment ?? answer[key]?.moment;
    expect(moment?.input.date).toBeTruthy();
  });

  /**
   * The convention has two halves, and only the server's was ever asserted.
   *
   * A client has to read the same name. The consultation reads
   * `body[instrument.api]` and cannot drift from it; `PlateDialog` names the
   * key outright, which is fair — the scan lays Qi Men charts and only those —
   * and that is the copy that went stale. When `/api/chart` became
   * `/api/qimen` the path moved and the payload key moved with it, and that
   * line went on asking for `body.chart`. It was typed `any`, so nothing
   * between the fetch and `found.palaces` had a shape to check it against, and
   * the dialog's whole reading came out `undefined`.
   */
  it('is read under that name by the one client that hardcodes it', async () => {
    const source = readFileSync(
      fileURLToPath(new URL('../src/lib/components/PlateDialog.svelte', import.meta.url)),
      'utf8',
    );
    const taken = /body\.(\w+) as QimenChart/.exec(source);
    expect(taken, 'PlateDialog should take the board off the body under one name').not.toBeNull();

    const { body } = await call(qimen, MOMENT);
    expect(Object.keys(body as object)).toContain(taken?.[1]);
  });
});

/**
 * Two of the three boards of 命, handed over. 紫微斗數 is the third and is
 * exercised under `/api/ziwei` below, beside the rest of its endpoint.
 *
 * What is asserted is the one thing that parts the three of them from the two
 * boards of 卜: nothing is asked of them, so there is no question machinery to
 * leave empty — and each carries the instructions its own already-printed
 * names are read by.
 */
describe('the prompts for a board of 命', () => {
  const BIRTH = 'date=1968-03-12&time=14:30&timezone=Asia/Shanghai&trueSolarTime=false';

  it('carries the 七政四餘 board and how its twelve seats are read', async () => {
    const { status, headers, text } = await call(qizhengPrompt, `${BIRTH}&lang=en`);

    expect(status).toBe(200);
    expect(headers['content-type']).toMatch(/text\/plain/);
    // The board itself, and not an instruction to compute one.
    expect(text).toContain('太陽');
    expect(text).toContain('命宮');
    expect(text).toContain('what the tradition reads at that seat');
    // The two bounds that travel with the instruction they govern.
    expect(text).toContain('one witness and a check');
    expect(text).toContain('The nearest printed one agrees with it');
  });

  /**
   * The rule a prompt endpoint is easiest to break: it lays its own board, so
   * an option it forgets to read hands a model a board the reader is not
   * looking at, described by a rule that does not fit it.
   */
  it('lays the board the address asked for, and says the count it laid', async () => {
    const four = await call(qizhengPrompt, `${BIRTH}&lang=en`);
    const three = await call(qizhengPrompt, `${BIRTH}&qizheng.ziqi=off&lang=en`);

    expect(four.text).toContain('four and four are printed');
    expect(four.text).toContain('紫氣');
    expect(three.text).toContain('four and three are printed');
    expect(three.text).toContain('Do not supply it');
  });

  it('renders the same board at /text, with the same count', async () => {
    const three = await call(qizhengText, `${BIRTH}&qizheng.ziqi=off&lang=en`);

    expect(three.text).toMatch(/three, not four/i);
    expect(three.text).not.toContain('the purple vapour');
  });

  it('carries the four pillars and the element it withholds', async () => {
    const { status, text } = await call(baziPrompt, `${BIRTH}&gender=male&lang=en`);

    expect(status).toBe(200);
    expect(text).toContain('用神');
    expect(text).toContain('this engine does not choose');
    // The decades are there, so the rule that bounds them is too.
    expect(text).toContain('大運');
    expect(text).toContain('not a timeline of events');
  });

  it('drops the rule for the decades when there are none', async () => {
    const { text } = await call(baziPrompt, `${BIRTH}&lang=en`);

    expect(text).not.toContain('大運');
  });

  /**
   * The flag the two boards of 卜 answer to does nothing here, and that has to
   * be asserted rather than assumed: a prompt that honoured it would end on a
   * dangling line introducing a question nobody is going to append.
   */
  it('has no question machinery for `asked` to reach', async () => {
    for (const handler of [qizhengPrompt, baziPrompt]) {
      const plain = await call(handler, `${BIRTH}&lang=en`);
      const flagged = await call(handler, `${BIRTH}&lang=en&asked=true`);

      expect(plain.text).toBe(flagged.text);
      expect(plain.text).not.toContain('The question asked is');
      expect(plain.text).toContain('none is needed');
    }
  });

  it('says the four pillars in words, as the terminal prints them', async () => {
    const { status, headers, text } = await call(baziText, `${BIRTH}&gender=male&lang=en`);

    expect(status).toBe(200);
    expect(headers['content-type']).toMatch(/text\/plain/);
    expect(text).toContain('1968-03-12');
    // The pillars, and what is read off them rather than only the ganzhi.
    expect(text).toContain('戊申');
    expect(text).toMatch(/day master/i);
    // No rules around it: a transcript is the board said, and nothing more.
    expect(text).not.toContain('用神');
  });
});

describe('GET /api/qimen', () => {
  it('casts a chart from the query string alone', async () => {
    // 茅山, which is the school the verified reading of this instant belongs
    // to. → `docs/history/40-the-default-was-maoshan.md`
    const { status, body } = await call(qimen, `${MOMENT}&qimen.method=maoshan`);
    const answer = body as { qimen: { ju: unknown; palaces: unknown[] } };

    expect(status).toBe(200);
    expect(answer.qimen.ju).toMatchObject({ yang: true, number: 9, yuan: 'xia' });
    expect(answer.qimen.palaces).toHaveLength(9);
  });

  it('is cacheable by the browser that asked, and by nothing else', async () => {
    // The key of a shared cache would be an address holding somebody's date,
    // time and place of birth.
    const { headers } = await call(qimen, MOMENT);

    expect(headers['cache-control']).toBe('private, max-age=86400');
  });

  it('carries the options that produced it', async () => {
    const { body } = await call(qimen, MOMENT);

    expect((body as { qimen: { options: unknown } }).qimen.options).toMatchObject({
      method: 'chaibu',
      trueSolarTime: false,
      dayBoundary: 'midnight',
    });
  });

  it('needs nothing at all', async () => {
    // No date, no time, no place: the present moment, in the server's zone.
    expect((await call(qimen, '')).status).toBe(200);
  });

  it('is not cacheable at all when the address does not say when', async () => {
    // Without a date the question is "now", which is a different question
    // every hour: an answer kept for a day would be yesterday's chart. A time
    // alone does not fix it either — the day it falls in is still today's.
    expect((await call(qimen, 'timezone=Asia/Shanghai')).headers['cache-control']).toBe('no-store');
    expect((await call(qimen, 'time=14:00')).headers['cache-control']).toBe('no-store');
  });

  it('reads a date given without a time as noon on that date', async () => {
    // Filling the time from the server's clock would make the same address
    // answer with a different chart every time it was asked, which is the one
    // thing a chart may never do. Noon fixes the instant — so the answer is
    // stable, and now cacheable like any other fixed moment.
    const bare = 'date=2024-06-15&timezone=Asia/Shanghai&trueSolarTime=false';
    const first = await call(qimen, bare);
    const again = await call(qimen, bare);
    const answer = first.body as { qimen: { moment: { input: { time: string } } } };

    expect(answer.qimen.moment.input.time).toBe('12:00');
    expect(first.text).toBe(again.text);
    expect(first.headers['cache-control']).toBe('private, max-age=86400');
  });

  it("carries the almanac's page for the day across HTTP", async () => {
    // 曆注. It rides on the moment, so every answer that carries a moment
    // carries it — and it is reckoned on 120°E, which is why it is reported
    // with its own ganzhi rather than left to be read off the day pillar.
    const answer = (
      await call(qimen, 'date=2024-06-15&timezone=Asia/Shanghai&trueSolarTime=false')
    ).body as { qimen: { moment: { almanac: { officer: { id: string }; day: { hanzi: string }; doubled: boolean; lodge: { id: string; planet: { hanzi: string } }; god: { id: string; valence: { id: string } } } } } };

    expect(answer.qimen.moment.almanac.officer.id).toBe('ding');
    expect(answer.qimen.moment.almanac.day.hanzi).toBe('庚戌');
    expect(answer.qimen.moment.almanac.doubled).toBe(false);
    // The lodge is a count of days, so it carries its 七政 — which is what
    // ties it to a weekday and lets a reader catch an epoch that ever slipped.
    expect(answer.qimen.moment.almanac.lodge.id).toBe('wei4');
    expect(answer.qimen.moment.almanac.lodge.planet.hanzi).toBe('土');
    // The god carries its fortune the way a configuration does, and nothing
    // about what the day is said to suit.
    expect(answer.qimen.moment.almanac.god.id).toBe('tianxing');
    expect(answer.qimen.moment.almanac.god.valence.id).toBe('xiong');
  });

  it('leaves the longitude correction at zero when given only a timezone', async () => {
    // The stand-in meridian must come from the offset at the chart's moment:
    // read from today's clock, a winter chart requested in summer would carry
    // a spurious hour of correction. One of the two dates catches it in
    // whichever season this test runs.
    for (const date of ['2024-01-15', '2024-07-15']) {
      const { body } = await call(qimen, `date=${date}&time=10:00&timezone=Europe/Rome`);
      const answer = body as { qimen: { moment: { solar: { longitudeMinutes: number } } } };

      expect(answer.qimen.moment.solar.longitudeMinutes).toBe(0);
    }
  });

  it('fails with a code and parameters, not with prose', async () => {
    const { status, body } = await call(qimen, 'date=15/06/2024');

    expect(status).toBe(400);
    expect(body).toMatchObject({
      code: 'INVALID_DATE',
      messageKey: 'core.error.INVALID_DATE',
      params: { date: '15/06/2024' },
    });
  });

  it('refuses half a set of coordinates', async () => {
    expect((await call(qimen, 'latitude=39.9')).status).toBe(400);
  });

  it('refuses coordinates given as empty strings', async () => {
    // `?latitude=&longitude=` passed the presence check, and `Number('')` is
    // 0: a chart for the Gulf of Guinea, looking exactly like the one asked
    // for.
    const { status, body } = await call(qimen, 'date=2024-06-15&latitude=&longitude=');

    expect(status).toBe(400);
    expect(body).toMatchObject({
      code: 'INVALID_NUMBER',
      messageKey: 'web.error.INVALID_NUMBER',
      params: { parameter: 'latitude', value: '' },
    });
  });

  it('refuses a coordinate that does not read as a number', async () => {
    // `Number('abc')` is NaN, which serializes as `null` and was served 200.
    const { status, body } = await call(qimen, 'date=2024-06-15&latitude=39.9&longitude=abc');

    expect(status).toBe(400);
    expect(body).toMatchObject({
      code: 'INVALID_NUMBER',
      params: { parameter: 'longitude', value: 'abc' },
    });
  });

  it('accepts coordinates with a sign and a fraction', async () => {
    const southern =
      'date=2024-06-15&time=14:00&latitude=-33.8688&longitude=151.2093&timezone=Australia/Sydney';
    const { status, body } = await call(qimen, southern);

    expect(status).toBe(200);
    expect((body as { qimen: { palaces: unknown[] } }).qimen.palaces).toHaveLength(9);
  });

  it('lets coordinates refine a named place without taking its clock', async () => {
    // Rome is 12.5113°E in the dataset. A degree further east is a place the
    // search does not know and somebody may well have been born in, and what
    // it moves is the correction to true solar time: four minutes to a
    // degree, exactly. The zone stays Europe/Rome, which is the half the
    // coordinates cannot carry and the identifier is there for.
    const at = 'date=2024-06-15&time=14:00&locationId=3169070';
    const solar = async (query: string) =>
      (
        (await call(qimen, query)).body as {
          qimen: { moment: { input: { timezone: string }; solar: { longitudeMinutes: number } } };
        }
      ).qimen.moment;

    const town = await solar(at);
    const hamlet = await solar(`${at}&latitude=41.8919&longitude=13.5113`);

    expect(hamlet.input.timezone).toBe('Europe/Rome');
    expect(hamlet.solar.longitudeMinutes - town.solar.longitudeMinutes).toBeCloseTo(4, 3);
  });

  it('says both halves of a refined place, never the name alone', async () => {
    // A sheet reading «Rome» over a board laid fifty kilometres away says
    // something untrue, and nothing further on could tell.
    const { body } = await call(
      qimen,
      'date=2024-06-15&time=14:00&locationId=3169070&latitude=41.8919&longitude=13.5113',
    );

    expect((body as { place: string }).place).toBe('Rome, Lazio, Italy · 41.8919, 13.5113');
  });

  it('says where a board with no named place was laid, and on which clock', async () => {
    const { body } = await call(
      qimen,
      'date=2024-06-15&time=14:00&latitude=41.8919&longitude=12.5113&timezone=Europe/Rome',
    );

    expect((body as { place: string }).place).toBe('41.8919, 12.5113 (Europe/Rome)');
  });

  it('takes the zone from the named place and not from the address', async () => {
    // A zone beside an identifier decides nothing: the place already answered
    // it. Honouring it instead would let an address name Rome and read its
    // hour on a Shanghai clock, which is a chart of neither.
    const { body } = await call(
      qimen,
      'date=2024-06-15&time=14:00&locationId=3169070&timezone=Asia/Shanghai',
    );
    const answer = body as { qimen: { moment: { input: { timezone: string } } } };

    expect(answer.qimen.moment.input.timezone).toBe('Europe/Rome');
  });

  it('refuses half a pair beside a named place too', async () => {
    // Without the refusal the longitude would be Rome's and the latitude the
    // one somebody typed: a place that exists nowhere and was asked for by
    // nobody.
    expect((await call(qimen, 'date=2024-06-15&locationId=3169070&latitude=41.8919')).status).toBe(
      400,
    );
  });

  it('casts by the method the address chooses', async () => {
    // The same instant under the two schools, and not even the dun survives:
    // 15 June 2024 is ten days into 芒種, lower yuan of a yang chart under
    // chaibu — but its 庚戌 day stands in a block already serving 夏至, six
    // days before the Sun gets there (超神), and 夏至 opens the yin half.
    const { body } = await call(qimen, `${MOMENT}&qimen.method=zhirun`);
    const answer = body as { qimen: { ju: Record<string, unknown>; options: { method: string } } };

    expect(answer.qimen.options.method).toBe('zhirun');
    expect(answer.qimen.ju).toMatchObject({ yang: false, number: 9, yuan: 'shang' });
    expect(answer.qimen.ju['term']).toMatchObject({ id: 'xiazhi' });
  });

  it('refuses a method it has never heard of', async () => {
    // Ignoring it instead would cast a chaibu chart under whatever name the
    // address misspelt, and it would look exactly like the chart asked for.
    const { status, body } = await call(qimen, `${MOMENT}&qimen.method=zhirn`);

    expect(status).toBe(400);
    expect(body).toMatchObject({
      code: 'UNKNOWN_IDENTIFIER',
      params: { parameter: 'qimen.method', value: 'zhirn' },
    });
  });

  it('casts 茅山 when the address asks', async () => {
    // 1999-01-06 stands in the middle of a futou stretch and in the first
    // five days of 小寒: the term is the same under both methods and the yuan
    // is not, which is the whole of what parts them.
    const at = 'date=1999-01-06&time=12:00&timezone=Asia/Shanghai&trueSolarTime=false';
    const ju = async (query: string) =>
      (
        (await call(qimen, query)).body as {
          qimen: { ju: Record<string, unknown>; options: { method: string } };
        }
      ).qimen;

    expect((await ju(at)).ju).toMatchObject({ yang: true, number: 8, yuan: 'zhong' });

    const maoshan = await ju(`${at}&qimen.method=maoshan`);
    expect(maoshan.options.method).toBe('maoshan');
    expect(maoshan.ju).toMatchObject({ yang: true, number: 2, yuan: 'shang' });
    expect(maoshan.ju['term']).toMatchObject({ id: 'xiaohan' });
  });

  /**
   * The hole the declaration closed: a value the engine declares and does not
   * compute used to be **ignored** where nothing read it. An address asking
   * for 飛盤 was answered with a 轉盤 chart, under a URL that said otherwise —
   * a substitution in silence, which is the one thing this project's rule on
   * parameters forbids outright.
   */
  it('refuses every declared value it does not compute, and not only the two it reads by hand', async () => {
    for (const [parameter, value] of [
      ['qimen.system=yuejia&qimen.monthYuan', 'yuejian'],
      ['qimen.strengths', 'star'],
    ] as const) {
      const { status, body } = await call(qimen, `${MOMENT}&${parameter}=${value}`);

      expect(status, parameter).toBe(501);
      expect(body, parameter).toMatchObject({ code: 'OPTION_NOT_IMPLEMENTED' });
    }
  });

  it('lays 飛盤 now that it is computed, and says so under the board', async () => {
    const { status, body } = await call(qimen, `${MOMENT}&qimen.plate=fei`);
    expect(status).toBe(200);
    const { qimen: board } = body as {
      qimen: { options: object; palaces: { palace: { number: number }; gate?: unknown }[] };
    };
    expect(board.options).toMatchObject({ plate: 'fei' });
    // The centre is never given a gate under 飛盤.
    expect(board.palaces.find((p) => p.palace.number === 5)?.gate).toBeUndefined();
  });

  it('answers the board of a day under the same name, with a shape of its own', async () => {
    type Day = {
      qimen: {
        options: Record<string, string>;
        ju?: unknown;
        palaces: { gate?: unknown; star?: unknown; earth?: unknown }[];
      };
      laidBy?: unknown;
    };
    const answered = await call(qimen, `${MOMENT}&qimen.system=rijia`);
    const status = answered.status;
    const body = answered.body as Day;

    expect(status).toBe(200);
    expect(body.qimen.options).toMatchObject({ system: 'rijia', dayGates: 'fei' });
    // Eight gates and nine stars, and no plate of stems under them.
    expect(body.qimen.palaces).toHaveLength(9);
    expect(body.qimen.palaces.filter((cell) => cell.gate)).toHaveLength(8);
    expect(body.qimen.palaces.every((cell) => cell.star)).toBe(true);
    expect(body.qimen.ju).toBeUndefined();
    expect(body.qimen.palaces[0]?.earth).toBeUndefined();
    expect(body.laidBy).toBeDefined();

    // The two readings of the gates part, and the hour moves neither.
    const turned = await call(qimen, `${MOMENT}&qimen.system=rijia&qimen.dayGates=zhuan`);
    expect((turned.body as Day).qimen.options.dayGates).toBe('zhuan');
  });

  it('answers the board of a year under the same name, privately, in its words and drawn', async () => {
    type Year = {
      qimen: {
        options: Record<string, string>;
        year: { hanzi: string };
        yuan: { id: string; opened: number };
        ju: { yang: boolean; number: number };
        palaces: { starStrength?: unknown; spirit?: unknown }[];
        patterns?: unknown;
      };
      lens: unknown;
    };
    // 2024 is 甲辰, in the 下元 that opened in 1984: 陰遁七局 under 一四七.
    const answered = await call(qimen, `${MOMENT}&qimen.system=nianjia`);
    const body = answered.body as Year;
    expect(answered.status).toBe(200);
    expect(answered.headers['cache-control']).toMatch(/^private/);
    expect(body.qimen.options).toMatchObject({ system: 'nianjia', yearYuan: 'yisiqi' });
    expect(body.qimen.year.hanzi).toBe('甲辰');
    expect(body.qimen.yuan).toMatchObject({ id: 'xia', opened: 1984 });
    expect(body.qimen.ju).toEqual({ yang: false, number: 7 });
    // Nothing weighed and nothing named: its holders lay neither.
    expect(body.qimen.palaces.every((cell) => cell.starStrength === undefined)).toBe(true);
    expect(body.qimen.patterns).toBeUndefined();
    // The hour board's lens, over the same six layers, the spirits phased by
    // `spiritPhase`'s default.
    expect(body.lens).toMatchObject({ board: 'qimen', linkIds: ['duigong', 'wuhe'] });
    expect((body.lens as { phased: string[] }).phased).toContain('spirit');

    const other = await call(qimen, `${MOMENT}&qimen.system=nianjia&qimen.yearYuan=yiqisi`);
    expect((other.body as Year).qimen.ju.number).toBe(4);

    const words = await call(text_, `${MOMENT}&qimen.system=nianjia&lang=en`);
    expect(words.status).toBe(200);
    expect(words.text).toContain('Qi Men board of the year');
    expect(words.headers['cache-control']).toMatch(/^private/);

    const drawn = await call(plate, `${MOMENT}&qimen.system=nianjia&lang=en`);
    expect(drawn.status).toBe(200);
    expect(drawn.text.startsWith('<svg')).toBe(true);
    expect(drawn.text).toContain('甲辰');
  });

  it('answers the board of a month the same way, on the month pillar', async () => {
    type Month = {
      qimen: {
        options: Record<string, string>;
        month: { hanzi: string };
        year: { hanzi: string };
        yuan: { id: string; opened: number; opener: { hanzi: string } };
        ju: { yang: boolean; number: number };
      };
      lens: unknown;
    };
    // 2024-06-15 is in the month 庚午 of 甲辰, a year that opens its own five
    // on 辰: 下元, 陰遁七局 under the 統宗's order and 四局 under the 演義's.
    const answered = await call(qimen, `${MOMENT}&qimen.system=yuejia`);
    const body = answered.body as Month;
    expect(answered.status).toBe(200);
    expect(answered.headers['cache-control']).toMatch(/^private/);
    expect(body.qimen.options).toMatchObject({ system: 'yuejia', monthYuan: 'ziwu' });
    expect(body.qimen.month.hanzi).toBe('庚午');
    expect(body.qimen.yuan).toMatchObject({ id: 'xia', opened: 2024, opener: { hanzi: '甲辰' } });
    expect(body.qimen.ju).toEqual({ yang: false, number: 7 });
    expect(body.lens).toMatchObject({ board: 'qimen', linkIds: ['duigong', 'wuhe'] });

    const other = await call(qimen, `${MOMENT}&qimen.system=yuejia&qimen.monthYuan=yinshen`);
    expect((other.body as Month).qimen.ju.number).toBe(4);

    const words = await call(text_, `${MOMENT}&qimen.system=yuejia&lang=en`);
    expect(words.status).toBe(200);
    expect(words.text).toContain('Qi Men board of the month');

    const drawn = await call(plate, `${MOMENT}&qimen.system=yuejia&lang=en`);
    expect(drawn.status).toBe(200);
    expect(drawn.text).toContain('庚午');
  });

  it('refuses an option of the other family by the name it travels under', async () => {
    const day = await call(qimen, `${MOMENT}&qimen.system=rijia&qimen.plate=xingfei`);
    expect(day.status).toBe(400);
    expect(day.body).toMatchObject({
      code: 'OPTION_NOT_READ',
      params: { option: 'qimen.plate', system: 'rijia' },
    });

    const hour = await call(qimen, `${MOMENT}&qimen.dayGates=zhuan`);
    expect(hour.status).toBe(400);
    expect(hour.body).toMatchObject({
      code: 'OPTION_NOT_READ',
      params: { option: 'qimen.dayGates', system: 'shijia' },
    });
  });

  it('keeps a birth for the hour board, and says the family when asked for both', async () => {
    const { status, body } = await call(qimen, `${MOMENT}&qimen.system=rijia&born=1990-06-01`);

    expect(status).toBe(400);
    expect(body).toMatchObject({
      code: 'FAMILY_WANTED',
      params: { system: 'rijia', wanted: 'shijia' },
    });
  });

  it('refuses a method it has never heard of', async () => {
    const { status, body } = await call(qimen, `${MOMENT}&qimen.method=chaib`);

    expect(status).toBe(400);
    expect(body).toMatchObject({
      code: 'UNKNOWN_IDENTIFIER',
      params: { parameter: 'qimen.method', value: 'chaib' },
    });
  });

  it('no longer honours qimen.yuan, which named a method', async () => {
    // It offered `term`, and `term` was 茅山 declared as a divergence inside
    // 拆補. An address that still carries it is told no parameter is called
    // that, rather than being answered under a school it did not choose.
    // → `docs/history/40-the-default-was-maoshan.md`
    const { status, body } = await call(qimen, `${MOMENT}&qimen.yuan=futou`);

    expect(status).toBe(400);
    expect(body).toMatchObject({
      code: 'UNKNOWN_IDENTIFIER',
      params: { parameter: 'qimen.yuan', value: 'futou' },
    });
  });
});

describe('GET /api/ziwei', () => {
  it('counts the twelve seats', async () => {
    const { body } = await call(ziwei, `${MOMENT}&gender=male`);
    const answer = body as {
      ziwei: { palaces: { house: { id: string }; majorLimit: unknown }[]; bureau: { id: string } };
    };

    expect(answer.ziwei.palaces).toHaveLength(12);
    expect(answer.ziwei.palaces[0]!.house.id).toBe('ming');
    expect(answer.ziwei.bureau.id).toMatch(/ju$/);
    expect(answer.ziwei.palaces[0]!.majorLimit).toBeTruthy();
  });

  it('leaves the limits and the rings out without a gender, and keeps the seats', async () => {
    const { body } = await call(ziwei, MOMENT);
    const answer = body as {
      ziwei: { palaces: { majorLimit: unknown; boshi: unknown; stars: unknown[] }[] };
    };

    expect(answer.ziwei.palaces.every((seat) => seat.majorLimit === null)).toBe(true);
    expect(answer.ziwei.palaces.every((seat) => seat.boshi === null)).toBe(true);
    expect(answer.ziwei.palaces.some((seat) => seat.stars.length > 0)).toBe(true);
  });

  it('is private in a cache and never public: the address holds a birth', async () => {
    const { headers } = await call(ziwei, MOMENT);

    expect(headers['cache-control']).toBe('private, max-age=86400');
  });

  it('carries the options that produced it', async () => {
    const { body } = await call(ziwei, MOMENT);

    expect((body as { ziwei: { options: { sihua: string } } }).ziwei.options.sihua).toBe('quanshu');
  });

  /**
   * The one divergence of this board a reader can move, and the reason it is
   * spelt with the board's name in front of it.
   *
   * 1983 cut at 立春 on 4 February and at 正月初一 on the 13th, so a birth
   * between the two dates belongs to 癸亥 by one reckoning and to 壬戌 by the
   * other — and the year stem is what seats the four transformations, 祿存,
   * 天魁 and 天鉞. A control that could not move this would be a control that
   * decides nothing; a bare `yearBoundary` would move the pillars instead.
   */
  it('cuts its own year where the address says, and not where the pillars are cut', async () => {
    const between = 'date=1983-02-08&time=09:00&timezone=Asia/Shanghai&gender=male';
    const year = async (query: string) =>
      (
        (await call(ziwei, query)).body as {
          ziwei: { yearPillar: { hanzi: string }; options: { yearBoundary: string } };
        }
      ).ziwei;

    const lunar = await year(between);
    const solar = await year(`${between}&ziwei.yearBoundary=lichun`);

    expect(lunar.options.yearBoundary).toBe('chunjie');
    expect(solar.options.yearBoundary).toBe('lichun');
    expect(lunar.yearPillar.hanzi).not.toBe(solar.yearPillar.hanzi);

    // And the pillars printed beside the board are cut where the pillars are
    // cut: two questions, two parameters, one of them not this one.
    const pillars = (await call(ziwei, between)).body as { moment: { pillars: { year: { hanzi: string } } } };
    expect(pillars.moment.pillars.year.hanzi).toBe(solar.yearPillar.hanzi);
  });

  it('refuses a boundary it has never heard of', async () => {
    const { status, body } = await call(ziwei, `${MOMENT}&ziwei.yearBoundary=liqiu`);

    expect(status).toBe(400);
    expect(body).toMatchObject({
      code: 'UNKNOWN_IDENTIFIER',
      params: { parameter: 'ziwei.yearBoundary', value: 'liqiu' },
    });
  });

  it('says the board in words, with the line that places it', async () => {
    const { text, headers } = await call(ziweiText, MOMENT);

    expect(text).toContain('卷二');
    expect(headers['content-type']).toContain('text/plain');
  });

  it('draws the board as a grid, with the branches in fixed corners', async () => {
    const { text, headers } = await call(ziweiPlate, `${MOMENT}&gender=male`);

    expect(headers['content-type']).toContain('image/svg+xml');
    // Twelve seats plus the sheet's own ground.
    expect(text.match(/<rect /g)).toHaveLength(13);
    // Private in a cache like every other address holding a birth.
    expect(headers['cache-control']).toBe('private, max-age=86400');
  });

  it('builds a prompt that forbids the sky, and takes no question', async () => {
    // No `asked`, for the reason /api/bazi/prompt has none: nothing is asked
    // of a board of 命, so there is no line to append a question to.
    const { text } = await call(ziweiPrompt, `${MOMENT}&asked=true`);

    expect(text).toContain('Nothing on this board is in the sky');
    expect(text).not.toContain('The question');
  });

  // The path a reader actually copies from. The gender reaches the board here
  // — it turns the 大限 round — and until it reached the *page* too, a model
  // was left to guess who it was writing to.
  it('carries the gender through to the transcript it hands over', async () => {
    const { text } = await call(ziweiPrompt, `${MOMENT}&gender=male`);
    expect(text).toMatch(/gender\s+male/);

    const { text: plain } = await call(ziweiPrompt, MOMENT);
    expect(plain).not.toMatch(/gender\s+male/);
  });
});


/**
 * No board answers under a reading its address did not ask for.
 *
 * **Derived, because listing it is what let it drift.** 奇門 had this closed
 * and the other four did not: each read its own options inline and read only
 * the parameters with a second implemented value, so a value the engine
 * declares and does not compute was passed over and the board came back on the
 * default — 六壬 turned at the 中氣 under an address naming the 節氣, 太乙 in
 * the 歲計 under one naming the 月計. A refused value has to come back refused,
 * and a table of examples would only ever cover the boards somebody remembered.
 *
 * `bazi` and `nianming` carry no unimplemented value today, so the loop finds
 * nothing to ask of them and the count below is what says so.
 */
describe('every board refuses the values it declares and does not compute', () => {
  const ADDRESSES: [string, Handler, string][] = [
    ['qimen', qimen, MOMENT],
    ['liuren', liuren, MOMENT],
    ['qizheng', qizheng, MOMENT],
    ['bazi', bazi, MOMENT],
    ['ziwei', ziwei, MOMENT],
    ['taiyi', taiyi, 'year=2026'],
  ];

  const refused = ADDRESSES.flatMap(([board, handler, query]) =>
    DIVERGENCES.filter((row) => row.board === board).flatMap((row) =>
      row.values
        .filter((value) => !row.implemented.includes(value))
        .map((value): [string, Handler, string] => [
          `${wire(row)}=${value}`,
          handler,
          // Asked of the family that reads it, or it is refused as the other's.
          `${query}${typeof row.family === 'string' && row.family !== 'shijia' ? `&qimen.system=${row.family}` : ''}&${wire(row)}=${value}`,
        ]),
    ),
  );

  it('has something to ask of every board that declares one', () => {
    const asked = new Set(refused.map(([asking]) => asking.split('.')[0]));
    expect(asked).toEqual(new Set(['qimen', 'liuren', 'qizheng', 'ziwei', 'taiyi']));
  });

  it.each(refused)('%s', async (_asking, handler, query) => {
    const { status, body } = await call(handler, query);

    expect(status).toBe(501);
    expect(body).toMatchObject({ code: 'OPTION_NOT_IMPLEMENTED' });
  });

  it.each(ADDRESSES)('%s refuses a name nobody declares', async (board, handler, query) => {
    const { status, body } = await call(handler, `${query}&${board}.yuan=futou`);

    expect(status).toBe(400);
    expect(body).toMatchObject({ code: 'UNKNOWN_IDENTIFIER' });
  });
});

describe('GET /api/bazi', () => {
  it('reads the pillars out', async () => {
    const { body } = await call(bazi, `${MOMENT}&gender=male`);
    const answer = body as { bazi: { pillars: unknown[]; luck?: unknown } };

    expect(answer.bazi.pillars).toHaveLength(4);
    expect(answer.bazi.luck).toBeTruthy();
  });

  it('carries the lens beside the pillars, every pair marked as one a school weighs', async () => {
    const { body } = await call(bazi, MOMENT);
    const { lens } = body as { lens: { board: string; linkIds: string[]; weighed: string[] } };

    expect(lens.board).toBe('bazi');
    expect(lens.linkIds).toContain('wuhe');
    expect(lens.weighed).toEqual(lens.linkIds);
  });

  it('leaves the cycles out without a gender', async () => {
    const { body } = await call(bazi, MOMENT);

    expect((body as { bazi: { luck?: unknown } }).bazi.luck).toBeUndefined();
  });

  it('reads a date given without a time as noon on that date', async () => {
    // As for the chart, and it matters most here: the hour pillar turns on
    // the time, and one read from the clock would hand a different birth
    // chart to every visit. Noon is what the answer to `time=12:00` says.
    const bare = 'date=2024-06-15&timezone=Asia/Shanghai&trueSolarTime=false';
    const first = await call(bazi, bare);
    const again = await call(bazi, bare);
    const atNoon = await call(bazi, `${bare}&time=12:00`);

    expect(first.text).toBe(again.text);
    expect((first.body as { bazi: unknown }).bazi).toEqual((atNoon.body as { bazi: unknown }).bazi);
    expect(first.headers['cache-control']).toBe('private, max-age=86400');
  });

  it('refuses a count of cycles that does not read as a number', async () => {
    // `Number('abc')` is NaN and NaN clamps through: the luck loop would
    // never run, and the cycles would come back silently empty —
    // indistinguishable from a birth none were asked for.
    const { status, body } = await call(bazi, `${MOMENT}&gender=male&cycles=abc`);

    expect(status).toBe(400);
    expect(body).toMatchObject({
      code: 'INVALID_NUMBER',
      messageKey: 'web.error.INVALID_NUMBER',
      params: { parameter: 'cycles', value: 'abc' },
    });
  });
});

describe('GET /api/terms', () => {
  it('lists twenty-four terms', async () => {
    const { body } = await call(terms, 'year=2024&timezone=Asia/Shanghai');

    expect((body as { terms: unknown[] }).terms).toHaveLength(24);
  });

  it('may be cached anywhere, unlike a chart', async () => {
    // A year's terms are a published fact about the sky, not about a person.
    const { headers } = await call(terms, 'year=2024');

    expect(headers['cache-control']).toMatch(/^public/);
  });

  it('refuses a year that does not read as one', async () => {
    // `Number('abc')` is NaN and NaN slides through every clamp: unchecked,
    // this was a 500 — or garbage served `public` for a week.
    for (const year of ['abc', '20x4', '999999']) {
      const { status, body } = await call(terms, `year=${year}`);

      expect(status).toBe(400);
      expect(body).toMatchObject({
        code: 'INVALID_NUMBER',
        messageKey: 'web.error.INVALID_NUMBER',
        params: { parameter: 'year', value: year },
      });
    }
  });
});

describe('GET /api/locations', () => {
  it('returns candidates and chooses none of them', async () => {
    const { body } = await call(locations, 'q=Rome');
    const results = (body as { results: { countryCode: string }[] }).results;

    expect(results.length).toBeGreaterThan(1);
    expect(new Set(results.map((place) => place.countryCode)).size).toBeGreaterThan(1);
  });

  it('searches every language and answers in the one asked for', async () => {
    const { body } = await call(locations, 'q=Munich&lang=it');
    const first = (body as { results: { name: string }[] }).results[0];

    expect(first?.name).toBe('Monaco di Baviera');
  });

  it('reports an empty query rather than returning everything', async () => {
    const { status, body } = await call(locations, 'q=');

    expect(status).toBe(400);
    expect(body).toMatchObject({ code: 'EMPTY_QUERY' });
  });

  it('finds a place by identifier, in the shape a search answers in', async () => {
    // An address carries the identifier and not the name: this is what lets a
    // form reopen with the place still chosen.
    const { body } = await call(locations, 'q=Rome');
    const rome = (body as { results: { id: number; name: string }[] }).results[0];

    const again = await call(locations, `id=${rome.id}`);
    const results = (again.body as { results: { id: number; name: string }[] }).results;

    expect(results).toHaveLength(1);
    expect(results[0]).toMatchObject({ id: rome.id, name: rome.name });
  });

  it('answers an identifier in the language asked for', async () => {
    const { body } = await call(locations, 'q=Munich&lang=it');
    const munich = (body as { results: { id: number }[] }).results[0];

    const { body: italian } = await call(locations, `id=${munich.id}&lang=it`);

    expect((italian as { results: { name: string }[] }).results[0]?.name).toBe(
      'Monaco di Baviera',
    );
  });

  it('refuses a limit that does not read as a number', async () => {
    // NaN through the clamp in `geo` reached SQLite's `LIMIT ?`, and the
    // SqliteError came back as a 500 in prose.
    const { status, body } = await call(locations, 'q=Rome&limit=abc');

    expect(status).toBe(400);
    expect(body).toMatchObject({
      code: 'INVALID_NUMBER',
      messageKey: 'web.error.INVALID_NUMBER',
      params: { parameter: 'limit', value: 'abc' },
    });
  });

  it('honours a limit that does', async () => {
    const { body } = await call(locations, 'q=Rome&limit=1');

    expect((body as { results: unknown[] }).results).toHaveLength(1);
  });

  it('says a place is unknown with a code, not with an empty list', async () => {
    const { status, body } = await call(locations, 'id=0');

    expect(status).toBe(404);
    expect(body).toMatchObject({
      code: 'UNKNOWN_LOCATION',
      messageKey: 'web.error.UNKNOWN_LOCATION',
      params: { id: '0' },
    });
  });
});

/**
 * The scan's answer is a set of hours, and which hours they are is a function
 * of the school: 拆補 and 茅山 disagree about three hours in five. It came back
 * with the interval, the place, the criteria and the hours, and nothing saying
 * who laid them — under a URL a reader shares.
 */
describe('GET /api/moments', () => {
  const INTERVAL =
    'from=2026-09-01&to=2026-09-03&latitude=39.9075&longitude=116.3972' +
    '&timezone=Asia/Shanghai&trueSolarTime=false&dayBoundary=midnight';

  it('carries the options every chart of the interval was laid from', async () => {
    const { body } = await call(moments, `${INTERVAL}&gate=kaimen`);

    expect((body as { options: Record<string, unknown> }).options).toMatchObject({
      method: 'chaibu',
      trueSolarTime: false,
      dayBoundary: 'midnight',
    });
  });

  it('says the method it was asked for, and answers different hours under it', async () => {
    const { body: chaibu } = await call(moments, `${INTERVAL}&gate=kaimen`);
    const { body: maoshan } = await call(moments, `${INTERVAL}&gate=kaimen&qimen.method=maoshan`);

    const said = (body: unknown): unknown => (body as { options: { method: string } }).options.method;
    const hours = (body: unknown): unknown[] => (body as { moments: unknown[] }).moments;

    expect(said(chaibu)).toBe('chaibu');
    expect(said(maoshan)).toBe('maoshan');
    expect(hours(maoshan)).not.toEqual(hours(chaibu));
  });
});

describe('a board drawn bare', () => {
  it.each([
    ['qimen', plate, MOMENT],
    ['qimen of the day', plate, `${MOMENT}&qimen.system=rijia`],
    ['liuren', liurenPlate, MOMENT],
    ['qizheng', qizhengPlate, MOMENT],
    ['ziwei', ziweiPlate, `${MOMENT}&gender=male`],
    ['taiyi', taiyiPlate, 'year=2026'],
  ])('is a square, so every section draws it at one width: %s', async (_, endpoint, query) => {
    for (const lang of ['en', 'it']) {
      const { status, text } = await call(endpoint, `${query}&lang=${lang}&bare=true`);
      expect(status).toBe(200);
      expect(text).toMatch(/viewBox="0 0 900 900"/);
    }
  });
});

describe('a board without its numerals', () => {
  it.each([
    ['ziwei', ziweiPlate],
    ['qizheng', qizhengPlate],
    ['taiyi', taiyiPlate],
  ])('leaves out the rings alone, and keeps every name and mark: %s', async (_, endpoint) => {
    const query = `${endpoint === taiyiPlate ? 'year=2026' : `${MOMENT}&gender=male`}&lang=it&bare=true`;
    const sheet = (await call(endpoint, query)).text;
    const screen = (await call(endpoint, `${query}&numerals=false`)).text;
    const marks = (svg: string) => svg.match(/data-(?:seat|layer|id)="[^"]+"/g);
    expect(sheet).toContain('class="ring"');
    expect(screen).not.toContain('<circle');
    expect(marks(screen)).toEqual(marks(sheet));
  });
});

describe('GET /api/qimen/plate', () => {
  it('returns an SVG', async () => {
    const { status, headers, text } = await call(plate, `${MOMENT}&size=400`);

    expect(status).toBe(200);
    expect(headers['content-type']).toMatch(/image\/svg\+xml/);
    expect(text.startsWith('<svg')).toBe(true);
  });

  it('draws the board bare for a page that sets the rest in type', async () => {
    const whole = await call(plate, `${MOMENT}&lang=en`);
    const bare = await call(plate, `${MOMENT}&lang=en&bare=true`);

    // The grid stays: the names in the palaces.
    expect(bare.text).toContain('休門');
    // What the page says under the drawing is gone from it: the ju, how the
    // names are said, the chief along the foot, the schools.
    expect(whole.text).toMatch(/dun \d/);
    expect(bare.text).not.toMatch(/dun \d/);
    expect(whole.text).toContain('How the names are said');
    expect(bare.text).not.toContain('How the names are said');
    expect(bare.text).not.toMatch(/chief gate/);
    expect(bare.text).not.toContain('拆補');
    // And the paper is the square, where the whole drawing grows downward.
    expect(bare.text).toMatch(/viewBox="0 0 900 900"/);
    expect(whole.text).not.toMatch(/viewBox="0 0 900 900"/);
  });

  it('writes the palaces in the language it was asked for', async () => {
    const english = await call(plate, `${MOMENT}&lang=en`);
    const italian = await call(plate, `${MOMENT}&lang=it`);

    // The word leads, in the reader's own language — but the drawing carries
    // both, as the table does: 休門 is what the gate is called, and a reader
    // who knows the subject looks for it in the picture too.
    expect(english.text).toContain('Rest');
    expect(italian.text).toContain('Riposo');
    expect(english.text).toContain('休門');
    // Down to the pillars along the top and the chief along the foot. Cast
    // under the default, so the chief is the one 拆補 puts there.
    expect(english.text).toMatch(/chief Pillar 天柱 — chief gate Shock 驚門/);
  });

  /**
   * The drawing's school lines are built from two bags — the board's options
   * and the layer's — and the layer's used to be read out of a whole `Moment`
   * handed in beside them. Handed the wrong object the block does not fail:
   * every layer value comes back `undefined`, falls to its declared default,
   * and the picture states a school nobody asked for while looking right.
   */
  it('names the layer values in force and not their defaults', async () => {
    const moved = await call(plate, `${MOMENT}&lang=en&yearBoundary=chunjie`);
    const standing = await call(plate, `date=2024-06-15&time=14:00&timezone=Asia/Shanghai&lang=en`);

    expect(moved.text).toContain('正月初一');
    expect(moved.text).not.toContain('立春');
    expect(standing.text).toContain('立春');
  });

  it('frames the drawing with the directions, in the language it was asked for', async () => {
    const english = await call(plate, `${MOMENT}&lang=en`);
    const italian = await call(plate, `${MOMENT}&lang=it`);

    // West is W in English and O in Italian, from `ovest`: the abbreviation
    // is not the word cut short, which is why it has a key of its own.
    expect(english.text).toContain('>W<');
    expect(italian.text).toContain('>O<');
    // And the branches beside them, which are the same in either.
    expect(english.text).toContain('>子<');
    expect(italian.text).toContain('>子<');
  });

  it('resolves to one appearance when asked, and carries both when not', async () => {
    // A page that knows what its reader picked asks for that one; a drawing
    // dropped anywhere else carries both behind a media query, because an
    // `<img>` resolves those against the system and not against the page.
    const auto = await call(plate, MOMENT);
    const dark = await call(plate, `${MOMENT}&scheme=dark`);

    expect(auto.text).toContain('prefers-color-scheme');
    expect(dark.text).not.toContain('prefers-color-scheme');
  });

  it('refuses a size that does not read as a number', async () => {
    // NaN through the clamp came out as `width="NaN"`, served 200.
    const { status, body } = await call(plate, `${MOMENT}&size=abc`);

    expect(status).toBe(400);
    expect(body).toMatchObject({
      code: 'INVALID_NUMBER',
      messageKey: 'web.error.INVALID_NUMBER',
      params: { parameter: 'size', value: 'abc' },
    });
  });

  it('is cacheable by the browser that asked, and by nothing else', async () => {
    expect((await call(plate, MOMENT)).headers['cache-control']).toBe('private, max-age=86400');
    expect((await call(plate, 'timezone=Asia/Shanghai')).headers['cache-control']).toBe('no-store');
  });
});

describe('GET /api/qimen/text', () => {
  it('says the chart in words, in the language it was asked for', async () => {
    const { status, headers, text } = await call(text_, `${MOMENT}&lang=en`);

    expect(status).toBe(200);
    expect(headers['content-type']).toMatch(/text\/plain/);
    expect(text).toContain('yang dun');
    expect(text).toContain('休門');
    expect((await call(text_, `${MOMENT}&lang=it`)).text).toContain('Riposo');
  });

  it('says where the chart can be cast again', async () => {
    // The page and the API read the same query string, so the address of one
    // is the address of the other with the section's path.
    const { text } = await call(text_, `${MOMENT}&lang=it`);

    expect(text).toContain('http://localhost/it/qimen?date=2024-06-15&time=14%3A00');
    expect(text).not.toContain('lang=it');
  });

  it('is cacheable by the browser that asked, and by nothing else', async () => {
    expect((await call(text_, MOMENT)).headers['cache-control']).toBe('private, max-age=86400');
    expect((await call(text_, 'timezone=Asia/Shanghai')).headers['cache-control']).toBe('no-store');
  });
});

describe('GET /api/qimen/prompt', () => {
  it('carries the chart and the rules for reading it', async () => {
    const { status, headers, text } = await call(prompt, `${MOMENT}&lang=en`);

    expect(status).toBe(200);
    expect(headers['content-type']).toMatch(/text\/plain/);
    // The chart itself, and not merely an instruction to cast one: a model
    // given a date casts it from memory and gets it wrong.
    expect(text).toContain('yang dun');
    expect(text).toContain('用神');
    expect(text).toContain('Do not rank the palaces');
  });

  /**
   * The question is somebody's own, and a query string is written into every
   * log between the browser and this handler. So the server is told only that
   * one exists, and the prompt ends on the line the browser appends it to.
   */
  it('is told that a question exists, and never what it is', async () => {
    const without = await call(prompt, `${MOMENT}&lang=en`);
    const with_ = await call(prompt, `${MOMENT}&lang=en&asked=true`);

    expect(without.text).toContain('No question was asked');
    expect(with_.text.endsWith('The question asked is:\n')).toBe(true);
  });

  /**
   * The board of a day has instructions of its own, and the address it cites
   * lays that board. A birth is the hour board's, and so is the refusal.
   */
  it('hands over the board of a day, read for a direction', async () => {
    const day = `${MOMENT}&qimen.system=rijia&lang=en`;
    const { status, headers, text } = await call(prompt, `${day}&asked=true`);

    expect(status).toBe(200);
    expect(headers['cache-control']).toMatch(/^private/);
    expect(text).toContain('Reading a Qi Men board of the day');
    expect(text.endsWith('The question asked is:\n')).toBe(true);
    const address = /http:\/\/localhost\/en\/qimen\?\S+/.exec(text)?.[0] ?? '';
    const cited = new URL(address).search.slice(1);
    expect(cited).toContain('qimen.system=rijia');
    expect((await call(qimen, cited)).body).toEqual((await call(qimen, day)).body);

    expect((await call(prompt, day)).text).toContain('No question was asked');
    for (const refused of [
      `${day}&born=1990-06-01`,
      `${MOMENT}&qimen.system=nianjia`,
      `${MOMENT}&qimen.system=yuejia`,
    ]) {
      const { status: code, body } = await call(prompt, refused);
      expect(code, refused).toBe(400);
      expect(body).toMatchObject({ code: 'FAMILY_WANTED' });
    }
  });

  it('leaves the parameters only the API answers to out of the address it cites', async () => {
    const { text } = await call(prompt, `${MOMENT}&lang=en&asked=true`);

    expect(text).toContain('http://localhost/en/qimen?date=2024-06-15');
    expect(text).not.toContain('asked=true');
  });

  /**
   * 年命: the birth looked up inside the chart of the moment. The chart does
   * not move for it, it sits inside the fence with the chart, and the prompt
   * says what it is not — which palace stands for which part of a life is the
   * doctrine this project declines to carry, here as everywhere.
   */
  it('places a birth inside the fence when one is given', async () => {
    const { text } = await call(prompt, `${MOMENT}&lang=en&asked=true&born=1990-06-01`);

    expect(text).toContain('本命');
    expect(text).toContain('not a chart of a birth');
    expect(text).toContain('which palace stands for which part of a life');
    // And it is an addition to a consultation, not a mode replacing it.
    expect(text).toContain('用神');
    expect(text.endsWith('The question asked is:\n')).toBe(true);
  });

  it('places the year being lived only when the direction of the count is given', async () => {
    // Read inside the fence: the instruction above it names both pairs
    // whatever was placed, and what is asserted here is what was computed.
    const fenced = (text: string) => text.slice(text.indexOf('```'), text.lastIndexOf('```'));
    const without = await call(prompt, `${MOMENT}&lang=en&born=1990-06-01`);
    const both = await call(prompt, `${MOMENT}&lang=en&born=1990-06-01&gender=male`);

    expect(fenced(without.text)).toContain('本命');
    expect(fenced(without.text)).not.toContain('行年');
    expect(fenced(both.text)).toContain('行年');
  });

  it('says nothing of a birth when none was given', async () => {
    const { text } = await call(prompt, `${MOMENT}&lang=en&asked=true`);

    expect(text).not.toContain('本命');
    expect(text).not.toContain('niánmìng');
  });

  it('keeps the birth out of the address it cites', async () => {
    // The link is there so the chart can be cast again and checked, and the
    // chart is the chart of its moment. A date of birth in it would put
    // somebody's birthday into whatever the reading is pasted into.
    const { text } = await call(prompt, `${MOMENT}&lang=en&born=1990-06-01&gender=male`);

    expect(text).toContain('http://localhost/en/qimen?date=2024-06-15');
    expect(text).not.toContain('born=');
    expect(text).not.toContain('gender=');
  });

  it('refuses a birth it cannot read rather than dropping it', async () => {
    const { status, body } = await call(prompt, `${MOMENT}&born=01/06/1990`);

    expect(status).toBe(400);
    expect(body).toMatchObject({ code: 'INVALID_DATE' });
  });

  it('fails with a code and parameters, as every other endpoint does', async () => {
    const { status, body } = await call(prompt, 'date=15/06/2024');

    expect(status).toBe(400);
    expect(body).toMatchObject({ code: 'INVALID_DATE' });
  });

  it('is cacheable by the browser that asked, and by nothing else', async () => {
    expect((await call(prompt, MOMENT)).headers['cache-control']).toBe('private, max-age=86400');
    expect((await call(prompt, 'timezone=Asia/Shanghai')).headers['cache-control']).toBe('no-store');
  });
});


describe('GET /api/moments by the day', () => {
  const DAYS = 'from=2027-02-14&to=2027-03-14&locationId=1816670&trueSolarTime=false&dayBoundary=midnight&qimen.system=rijia';

  it('answers with days, each named by an instant that lays its own board', async () => {
    const { status, body, headers } = await call(moments, `${DAYS}&gate=xiumen&towards=n`);
    expect(status).toBe(200);
    expect(headers['cache-control']).toMatch(/^private/);
    const answer = body as { scanned: number; moments: { at: string; palaces: unknown[] }[] };
    expect(answer.scanned).toBe(28);
    expect(answer.moments.map(({ at }) => at.slice(0, 16))).toEqual([
      '2027-02-14T12:00', '2027-02-15T12:00', '2027-02-16T12:00',
      '2027-03-10T12:00', '2027-03-11T12:00', '2027-03-12T12:00',
    ]);
  });

  it('refuses a criterion of the other board by its name', async () => {
    for (const [query, option] of [
      ['spirit=zhifu', 'spirit'], ['stem=yi', 'stem'], ['minStrength=wang', 'minStrength'],
      ['without=kongwang', 'without'], ['with=menpo', 'with'], ['born=1990-06-01', 'born'],
    ]) {
      const { status, body } = await call(moments, `${DAYS}&${query}`);
      expect(status, query).toBe(400);
      expect(body).toMatchObject({ code: 'OPTION_NOT_READ', params: { option, system: 'rijia' } });
    }
    const hour = await call(moments, `${DAYS.replace('&qimen.system=rijia', '')}&xishen=true`);
    expect(hour.body).toMatchObject({ code: 'OPTION_NOT_READ', params: { option: 'xishen' } });
    const cut = await call(moments, `${DAYS}&clearOf=suipo,jielu`);
    expect(cut.body).toMatchObject({ code: 'OPTION_NOT_READ', params: { option: 'clearOf=jielu', system: 'rijia' } });
    const star = await call(moments, `${DAYS}&star=tianxin`);
    expect(star.body).toMatchObject({ code: 'UNKNOWN_IDENTIFIER' });
    const year = await call(moments, DAYS.replace('rijia', 'nianjia'));
    expect(year.body).toMatchObject({ code: 'FAMILY_WANTED' });
  });
});

describe('GET /api/moments', () => {
  const INTERVAL =
    'from=2026-09-01&to=2026-09-03&latitude=39.9075&longitude=116.3972&timezone=Asia/Shanghai&trueSolarTime=false&dayBoundary=midnight';

  it('leaves out what the almanac holds against an hour or a bearing, and says it did', async () => {
    const { status, body: answered } = await call(moments, `${INTERVAL}&clearOf=suipo,jielu`);
    const body = answered as { criteria: unknown; scanned: number; moments: ScannedMoment[] };
    expect(status).toBe(200);
    expect(body.criteria).toEqual({ clearOf: ['suipo', 'jielu'] });
    expect(body.moments.length).toBeLessThan(body.scanned);
    for (const { hour, palaces } of body.moments) {
      expect(['ren', 'gui']).not.toContain(hour.stem.id);
      // 2026 is 丙午: 歲破 stands on 子, in the north.
      expect(palaces.map((cell) => cell.palace.direction)).not.toContain('n');
    }
    const unknown = await call(moments, `${INTERVAL}&clearOf=taisui`);
    expect(unknown.body).toMatchObject({ code: 'UNKNOWN_IDENTIFIER', params: { parameter: 'clearOf' } });
  });

  it('narrows the palaces of an hour, not the hours themselves, when given a gate', async () => {
    const { status, body } = await call(moments, `${INTERVAL}&gate=kaimen`);
    const answer = body as { scanned: number; moments: { start: string; palaces: unknown[] }[] };

    expect(status).toBe(200);
    expect(answer.scanned).toBeGreaterThan(20);

    // Naming a gate removes no hour: the open gate stands somewhere in every
    // chart. What it does is say where — one palace of the nine.
    expect(answer.moments).toHaveLength(answer.scanned);
    for (const moment of answer.moments) {
      expect(moment.start).toMatch(/^2026-09-0[12]T/);
      expect(moment.palaces).toHaveLength(1);
    }
  });

  it('removes hours only when what is asked can be absent from one', async () => {
    const { body: all } = await call(moments, `${INTERVAL}&gate=kaimen`);
    const { body: south } = await call(moments, `${INTERVAL}&gate=kaimen&towards=se,s`);

    const count = (answer: unknown): number => (answer as { moments: unknown[] }).moments.length;
    expect(count(south)).toBeGreaterThan(0);
    expect(count(south)).toBeLessThan(count(all));
  });

  it('carries the direction, which is half the answer', async () => {
    const { body } = await call(moments, `${INTERVAL}&gate=kaimen`);
    const [first] = (body as { moments: { palaces: { palace: { direction: string } }[] }[] }).moments;

    expect(first?.palaces[0]?.palace.direction).toMatch(/^(n|ne|e|se|s|sw|w|nw)$/);
  });

  it('cuts the chart down to what was asked about, and says nothing of the rest', async () => {
    const { body } = await call(moments, `${INTERVAL}&gate=kaimen`);
    const [first] = (body as { moments: { palaces: unknown[]; patterns: { palace?: number }[] }[] })
      .moments;
    const number = (first?.palaces[0] as { palace: { number: number } }).palace.number;

    // Configurations of the palace that answered, or of the whole board.
    for (const pattern of first?.patterns ?? []) {
      if (pattern.palace !== undefined) expect(pattern.palace).toBe(number);
    }
  });

  it('is private and never public: the address holds a place and a calendar', async () => {
    const { headers } = await call(moments, INTERVAL);

    expect(headers['cache-control']).toContain('private');
    expect(headers['cache-control']).not.toContain('public');
  });

  it('refuses an interval longer than it will walk', async () => {
    const { status, body } = await call(
      moments,
      'from=2026-01-01&to=2026-12-01&timezone=Asia/Shanghai',
    );

    expect(status).toBe(400);
    expect((body as { code: string }).code).toBe('INTERVAL_TOO_LONG');
  });

  it('refuses an identifier the engine has never heard of', async () => {
    // Left unchecked it would match nothing, which reads exactly like an
    // arrangement that never occurred.
    const { status, body } = await call(moments, `${INTERVAL}&gate=kaimen1`);

    expect(status).toBe(400);
    expect((body as { code: string; params: { value: string } }).code).toBe('UNKNOWN_IDENTIFIER');
    expect((body as { params: { value: string } }).params.value).toBe('kaimen1');
  });

  it('takes every gate and every spirit a form offers', async () => {
    // 白虎 and 玄武 were refused while the list read was the yang half's eight.
    // One day: what is asked is whether the name is taken, thirteen times over.
    const day = INTERVAL.replace('to=2026-09-03', 'to=2026-09-02');
    for (const id of SPIRIT_IDS) {
      expect((await call(moments, `${day}&spirit=${id}`)).status, id).toBe(200);
    }
    const nine = '&qimen.plate=fei&qimen.gateSeats=nine&qimen.spiritRing=nine';
    for (const criterion of ['gate=zhong', 'spirit=taichang']) {
      const { status, body } = await call(moments, `${day}${nine}&${criterion}`);
      expect(status, criterion).toBe(200);
      expect((body as { moments: unknown[] }).moments.length, criterion).toBeGreaterThan(0);
    }
  });

  it('answers with nothing rather than with the nearest thing', async () => {
    const { status, body } = await call(
      moments,
      `${INTERVAL}&gate=kaimen&star=tianpeng&spirit=zhifu&minStrength=wang`,
    );

    expect(status).toBe(200);
    // Whatever it found, it found by the question as asked.
    for (const moment of (body as { moments: { palaces: any[] }[] }).moments) {
      expect(moment.palaces[0].gate.id).toBe('kaimen');
      expect(moment.palaces[0].star.id).toBe('tianpeng');
    }
  });

  it('carries no verdict about any hour it reports', async () => {
    const { text } = await call(moments, `${INTERVAL}&gate=kaimen`);

    for (const word of ['lucky', 'favourable', 'auspicious', 'best', 'avoid', 'score']) {
      expect(text.toLowerCase()).not.toContain(word);
    }
  });
});

/**
 * The sentence a transcript and a prompt both end on is «the board is at
 * {url}», and it is a claim about an address rather than a courtesy.
 *
 * Two things have to hold for it to be true, and neither of them held for the
 * two boards of 卜. **The address has to be the section that lays this art** —
 * `/[lang]/liuren` reads the instant, the place and the divergences out of the
 * query string and lays the board again, where `/[lang]` is the consultation
 * and lays nothing until somebody presses the button, on whichever instrument
 * the address named. **And it has to say what the board is a function of**,
 * even where the request did not: `/api/liuren/prompt?locationId=3169070`
 * means now, and an address as silent as the request lays a different board
 * every time it is followed.
 *
 * Written as a table over the registry rather than as a case per endpoint, and
 * the last test here is why: a seventh art fails this file until its two
 * endpoints are in it. The four that were wrong were wrong because nothing
 * asserted the rule — `/api/liuren/text` and `/api/liuren/prompt` had no test
 * of any kind.
 */
describe('the address every board cites', () => {
  const AN_INSTANT = 'date=2024-06-15&time=14:00&timezone=Asia/Shanghai';
  const A_BIRTH = 'date=1968-03-12&time=14:30&timezone=Asia/Shanghai';
  /** The same request with the instant left out, which is what «now» is. */
  const OPEN = 'timezone=Asia/Shanghai';

  /**
   * The one address in the message. Asserted on rather than on the whole
   * text, which is full of dates a bare `toContain('date=')` would meet
   * halfway.
   */
  function cited(text: string): string {
    const found = /http:\/\/localhost\S*/.exec(text);
    expect(found, 'the message cites no address at all').not.toBeNull();
    return (found as RegExpExecArray)[0];
  }

  /**
   * The board without the person looked up inside it — the one thing the
   * address is meant to drop. Everything else has to match.
   */
  function withoutNianming(body: unknown): unknown {
    const { nianming: _dropped, ...answer } = body as Record<string, unknown>;
    return answer;
  }

  const CITED: {
    id: InstrumentId;
    /** The section the board is read in, which the address has to name. */
    slug: string;
    handlers: Handler[];
    /** A request that fixes what the board is a function of. */
    fixed: string;
    /** The same one leaving it open, and the parameter the address must pin. */
    open: { query: string; pins: string };
    /** The endpoint that lays the board, for laying it again at the address. */
    board: Handler;
    /**
     * Everything this board reads beyond the instant — the divergences a
     * reader may move, and the sex where it is the board's own. All of it has
     * to survive into the address, or the address names a smaller board.
     */
    reads: string;
  }[] = [
    {
      id: 'qimen',
      slug: 'qimen',
      handlers: [text_, prompt],
      fixed: AN_INSTANT,
      open: { query: OPEN, pins: 'date=' },
      board: qimen,
      // The one thing an address is meant to lose: a birth looked up inside
      // somebody else's chart. The chart is the chart of its moment either
      // way, and the 年命 is written out in the transcript this link travels
      // inside — so the comparison below drops it from both sides.
      reads: 'qimen.method=maoshan&born=1990-06-01&gender=male',
    },
    {
      id: 'liuren',
      slug: 'liuren',
      handlers: [liurenText, liurenPrompt],
      fixed: AN_INSTANT,
      open: { query: OPEN, pins: 'date=' },
      board: liuren,
      reads: 'liuren.guiren=wei',
    },
    {
      id: 'taiyi',
      slug: 'taiyi',
      handlers: [taiyiText, taiyiPrompt],
      fixed: 'year=2026',
      // A 歲計 board has no instant under it at all: an address that names no
      // year is the year being lived, and it is the year that gets pinned.
      open: { query: '', pins: 'year=' },
      board: taiyi,
      reads: '',
    },
    {
      id: 'qizheng',
      slug: 'qizheng',
      handlers: [qizhengText, qizhengPrompt],
      fixed: A_BIRTH,
      open: { query: OPEN, pins: 'date=' },
      board: qizheng,
      reads: 'qizheng.luohou=ascending',
    },
    {
      id: 'ziwei',
      slug: 'ziwei',
      handlers: [ziweiText, ziweiPrompt],
      fixed: A_BIRTH,
      open: { query: OPEN, pins: 'date=' },
      board: ziwei,
      reads: 'gender=female',
    },
    {
      id: 'bazi',
      slug: 'bazi',
      handlers: [baziText, baziPrompt],
      fixed: A_BIRTH,
      open: { query: OPEN, pins: 'date=' },
      board: bazi,
      reads: 'gender=female',
    },
  ];

  for (const board of CITED) {
    it(`names the section that holds a ${board.id} board`, async () => {
      for (const handler of board.handlers) {
        const { text } = await call(handler, `${board.fixed}&lang=en`);

        // The consultation holds no board, so a root address here — which is
        // what the two boards of 卜 cited — is the sentence being false.
        expect(cited(text).startsWith(`http://localhost/en/${board.slug}?`)).toBe(true);
      }
    });

    /**
     * The property the two tests above are halves of, and the one worth
     * asserting on its own: **the address lays the board the message printed**.
     *
     * Not that it names the right section, not that it carries some parameter
     * somebody remembered — that the board at the other end is this board.
     * `gender` is why this exists: it left every address on the argument that
     * it is half of a birth, which is true under 奇門 and false under 八字 and
     * 紫微斗數, where it runs the 大運 and the 大限. The link opened a board
     * two and a half kilobytes smaller than the one it was cited under, and
     * every test then written passed, because each one checked a parameter
     * somebody had thought of.
     *
     * The one difference allowed is declared, and it is the 年命: a birth put
     * inside the chart of another instant leaves the address on purpose, and
     * the transcript writes it out in words instead.
     */
    it(`lays the same ${board.id} board at the address it cites`, async () => {
      const asked = [board.fixed, board.reads, 'lang=en'].filter(Boolean).join('&');
      const address = new URL(cited((await call(board.handlers[0], asked)).text));

      const printed = await call(board.board, asked);
      const again = await call(board.board, address.search.slice(1));

      expect(again.status).toBe(200);
      expect(withoutNianming(again.body)).toEqual(withoutNianming(printed.body));
    });

    it(`fixes what a ${board.id} board is a function of, where the request did not`, async () => {
      for (const handler of board.handlers) {
        const query = board.open.query ? `${board.open.query}&lang=en` : 'lang=en';
        const address = cited((await call(handler, query)).text);

        expect(address.startsWith(`http://localhost/en/${board.slug}?`)).toBe(true);
        expect(address).toContain(board.open.pins);
      }
    });
  }

  it('has a row for every instrument the interface offers', () => {
    expect(CITED.map((board) => board.id).sort()).toEqual(
      INSTRUMENTS.map((instrument) => instrument.id).sort(),
    );
  });
});

/**
 * Who lays the combination a board stands on, beside the board.
 *
 * `docs/parameters.md` § "A declared default is not a hidden school": axes are
 * independent in the engine and lines hold them together, so an answer says
 * whether a text lays the values it was laid on. It is a statement about the
 * shelf and travels beside the board, never inside it — a saved board must not
 * move when a text is read.
 */
describe('who lays the combination', () => {
  it('names 陳公獻 and the 經緯 for a default 六壬 board, outside the board itself', async () => {
    // His 增注 grades 涉害 by palace; his 125 cases lay the rest.
    const { body } = await call(liuren, MOMENT);
    const answer = body as { laidBy: { state: string; by: { id: string }[] }; liuren: object };
    expect(answer.laidBy.state).toBe('together');
    expect(answer.laidBy.by.map((witness) => witness.id)).toEqual(['jingwei', 'zhinan']);
    expect(answer.liuren).not.toHaveProperty('laidBy');
  });

  it('says no text lays it where none holds every value', async () => {
    // The table that stands 甲 apart is the 直指's, which does not reach 涉害.
    const { body } = await call(liuren, `${MOMENT}&liuren.guiren=wei&liuren.shehai=depth`);
    expect((body as { laidBy: { state: string } }).laidBy.state).toBe('apart');
  });

  it('names the text holding every value once 涉害 is counted its way', async () => {
    const { body } = await call(liuren, `${MOMENT}&liuren.shehai=depth&liuren.shehaiFrom=seat`);
    const answer = body as { laidBy: { state: string; by: { id: string }[] } };
    expect(answer.laidBy.state).toBe('together');
    expect(answer.laidBy.by.map((witness) => witness.id)).toEqual(['jingjie']);
  });

  it('says a value is a convention where no text is named for it', async () => {
    // 紫微斗數's year boundary: the book says nothing either way.
    const { body } = await call(ziwei, MOMENT);
    const answer = body as { laidBy: { state: string; attributed: boolean; by: { id: string }[] } };
    expect(answer.laidBy.state).toBe('unattributed');
    expect(answer.laidBy.attributed).toBe(true);
    expect(answer.laidBy.by.map((witness) => witness.id)).toEqual(['quanshu']);
  });

  it('writes a witness out, title and year, so a caller need not look it up', async () => {
    const { body } = await call(liuren, `${MOMENT}&liuren.shehai=depth&liuren.shehaiFrom=seat`);
    const [witness] = (body as { laidBy: { by: Record<string, unknown>[] } }).laidBy.by;
    expect(witness).toMatchObject({
      kind: 'modern',
      name: { hanzi: '大六壬精解', pinyin: 'dàliùrénjīngjiě' },
      year: 1995,
    });
  });

  it('closes the block of schools in a transcript with the same statement', async () => {
    const { text } = await call(liurenText, `${MOMENT}&liuren.shehai=depth&liuren.shehaiFrom=seat`);
    expect(text).toContain('This combination of values is laid as one by 大六壬精解');
  });
});

/**
 * The declaration put to the endpoints whole, because the hole this closes was
 * a value the engine had, the form offered, and the reader of the address did
 * not know: 冬至 came back as 立春 under a 200.
 */
describe('every value the form offers is the one the board is laid on', () => {
  const BOARDS: Partial<Record<string, Handler>> = { qimen, liuren, bazi, qizheng, ziwei };

  /** What every `options` object in an answer holds under one name. */
  const stated = (node: unknown, id: string, inside = false): unknown[] => {
    if (node === null || typeof node !== 'object') return [];
    return Object.entries(node).flatMap(([key, value]) => [
      ...(inside && key === id ? [value] : []),
      ...stated(value, id, key === 'options'),
    ]);
  };

  for (const row of DIVERGENCES) {
    const boards = row.board === 'pillars' ? Object.keys(BOARDS) : [row.board];
    for (const board of boards) {
      const handler = BOARDS[board];
      if (!handler) continue;
      it(`${board}: ${wire(row)}`, async () => {
        const family = [row.family ?? []].flat()[0];
        const under = family && row.id !== 'system' ? `&qimen.system=${family}` : '';
        for (const value of row.implemented) {
          const asked = `date=2024-06-15&time=14:00&timezone=Asia/Shanghai&gender=male${under}&${wire(row)}=${value}`;
          const { status, body } = await call(handler, asked);
          expect(status, value).toBe(200);
          expect(stated(body, row.id), value).toContain(value);
        }
      });
    }
  }

  it('opens the year at 冬至 when the address asks', async () => {
    // 《命理新論》's worked case: 己巳, where 立春 still has 戊辰.
    const at = 'date=1928-12-31&time=16:00&timezone=Asia/Shanghai';
    expect((await call(baziText, `${at}&yearBoundary=dongzhi`)).text).toContain('己巳');
    expect((await call(baziText, at)).text).not.toContain('己巳');
  });

  it.each(['yearBoundary', 'dayBoundary', 'trueSolarTime'])('refuses a %s nobody declares', async (parameter) => {
    const { status, body } = await call(bazi, `date=2024-06-15&timezone=Asia/Shanghai&${parameter}=bogus`);
    expect(status).toBe(400);
    expect(body).toMatchObject({ code: 'UNKNOWN_IDENTIFIER', params: { parameter, value: 'bogus' } });
  });
});

describe('a place the address half names', () => {
  const at = 'date=2024-06-15&time=14:00';
  it.each([
    ['longitude=9', 'INCOMPLETE_COORDINATES'],
    ['latitude=45', 'INCOMPLETE_COORDINATES'],
    ['longitude=9&locationId=1816670', 'INCOMPLETE_COORDINATES'],
    ['locationId=999999999', 'UNKNOWN_LOCATION'],
  ])('refuses %s as what it is', async (place, code) => {
    expect(await call(qimen, `${at}&${place}`)).toMatchObject({ status: 400, body: { code } });
  });

  it('says a birth wants the board of the hour, and not that a year has no board', async () => {
    expect(await call(qimen, `${at}&qimen.system=nianjia&born=1980-01-01`)).toMatchObject({
      status: 400,
      body: { code: 'FAMILY_WANTED', params: { system: 'nianjia', wanted: 'shijia' } },
    });
  });
});
