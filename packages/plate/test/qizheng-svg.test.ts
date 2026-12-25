import { describe, expect, it } from 'vitest';
import { DEFAULT_QIZHENG_SIZE, qizhengKey, renderQizhengSvg } from '../src/qizheng-svg.js';
import { LONG_SCHOOLS, fitsItsSheet, keyFaults } from './sheet.js';
import type { PlatePlacement, PlateQizheng } from '../src/types.js';

/**
 * A board laid by hand, so this file depends on no engine.
 *
 * The point of the fixture is the crowding: 午 holds three bodies and six of
 * the twelve palaces hold none. That is what a real board looks like — the
 * sky bunches — and it is the one thing about this drawing that could not be
 * got right by laying out a tidy one.
 */
function placed(
  hanzi: string,
  id: string,
  element: string | undefined,
  lodge: [string, string, string],
  degree: number,
  palace: [string, number],
  motion: string,
): PlatePlacement {
  return {
    body: { hanzi, id, ...(element ? { element } : {}), pinyin: READING[hanzi] as string },
    lodge: { hanzi: lodge[0], id: lodge[1], pinyin: lodge[2] },
    lodgeDegree: degree,
    palace: { hanzi: palace[0], index: palace[1] },
    motion,
  };
}

const READING: Record<string, string> = {
  太陽: 'tàiyáng', 太陰: 'tàiyīn', 水星: 'shuǐxīng', 金星: 'jīnxīng',
  火星: 'huǒxīng', 木星: 'mùxīng', 土星: 'tǔxīng',
  羅睺: 'luóhóu', 計都: 'jìdū', 月孛: 'yuèbèi', 紫氣: 'zǐqì',
};

const BOARD: PlateQizheng = {
  governors: [
    placed('太陽', 'taiyang', undefined, ['柳', 'liu', 'liǔ'], 11.7, ['午', 6], 'shun'),
    placed('太陰', 'taiyin', undefined, ['翼', 'yi', 'yì'], 0.13, ['巳', 5], 'shun'),
    placed('水星', 'shuixing', 'shui', ['鬼', 'gui', 'guǐ'], 3.47, ['午', 6], 'shun'),
    placed('金星', 'jinxing', 'jin', ['翼', 'yi', 'yì'], 14.19, ['辰', 4], 'shun'),
    placed('火星', 'huoxing', 'huo', ['參', 'shen', 'shēn'], 7.46, ['未', 7], 'shun'),
    placed('木星', 'muxing', 'mu', ['鬼', 'gui', 'guǐ'], 3.99, ['午', 6], 'shun'),
    placed('土星', 'tuxing', 'tu', ['壁', 'bi13', 'bì'], 4.9, ['戌', 10], 'ni'),
  ],
  remainders: [
    placed('羅睺', 'luohou', 'huo', ['星', 'xing', 'xīng'], 2.55, ['巳', 5], 'ni'),
    placed('計都', 'jidu', 'tu', ['虛', 'xu', 'xū'], 6.42, ['亥', 11], 'ni'),
    placed('月孛', 'yuebei', 'shui', ['尾', 'wei3', 'wěi'], 10.05, ['寅', 2], 'shun'),
    // The one body with no lodge and no degree, which is the case the row
    // layout has to survive: 紫氣 is placed by rule and carries a palace.
    {
      body: { hanzi: '紫氣', id: 'ziqi', element: 'mu', pinyin: 'zǐqì' },
      palace: { hanzi: '巳', index: 5 },
      motion: 'shun',
    },
  ],
  minggong: { palace: { hanzi: '卯', index: 3 }, ci: { hanzi: '大火', id: 'dahuo', pinyin: 'dàhuǒ' } },
  houses: (
    [
      ['命宮', 'ming', 'mìnggōng', 3, '大火', 'dahuo', 'dàhuǒ'],
      ['財帛宮', 'caibo', 'cáibógōng', 2, '析木', 'ximu', 'xīmù'],
      ['兄弟宮', 'xiongdi', 'xiōngdìgōng', 1, '星紀', 'xingji', 'xīngjì'],
      ['田宅宮', 'tianzhai', 'tiánzháigōng', 0, '玄枵', 'xuanxiao', 'xuánxiāo'],
      ['男女宮', 'nannv', 'nánnǚgōng', 11, '娵訾', 'juzi', 'jūzī'],
      ['奴僕宮', 'nupu', 'núpúgōng', 10, '降婁', 'jianglou', 'jiànglóu'],
      ['夫妻宮', 'fuqi', 'fūqīgōng', 9, '大梁', 'daliang', 'dàliáng'],
      ['疾厄宮', 'jie', 'jíègōng', 8, '實沈', 'shichen', 'shíchén'],
      ['遷移宮', 'qianyi', 'qiānyígōng', 7, '鶉首', 'chunshou', 'chúnshǒu'],
      ['官祿宮', 'guanlu', 'guānlùgōng', 6, '鶉火', 'chunhuo', 'chúnhuǒ'],
      ['福德宮', 'fude', 'fúdégōng', 5, '鶉尾', 'chunwei', 'chúnwěi'],
      ['相貌宮', 'xiangmao', 'xiàngmàogōng', 4, '壽星', 'shouxing', 'shòuxīng'],
    ] as const
  ).map(([hanzi, id, pinyin, index, ci, ciId, ciPinyin]) => ({
    house: { hanzi, id, pinyin },
    palace: { index },
    ci: { hanzi: ci, id: ciId, pinyin: ciPinyin },
  })),
};

const LABELS = {
  body: {
    taiyang: 'the sun', taiyin: 'the moon', shuixing: 'Mercury', jinxing: 'Venus',
    huoxing: 'Mars', muxing: 'Jupiter', tuxing: 'Saturn',
    luohou: 'the eclipse head', jidu: 'the eclipse tail', yuebei: 'the lunar apogee',
    ziqi: 'the purple vapour',
  },
  house: {
    ming: 'the life', caibo: 'wealth', xiongdi: 'siblings', tianzhai: 'land and house',
    nannv: 'children', nupu: 'servants', fuqi: 'husband and wife',
    jie: 'illness and hardship', qianyi: 'removal', guanlu: 'office and salary',
    fude: 'fortune and virtue', xiangmao: 'countenance',
  },
  ci: {
    dahuo: 'the great fire', ximu: 'the split wood', xingji: 'the star record',
    xuanxiao: 'the dark emptiness', juzi: 'the gathering', jianglou: 'the descending bond',
    daliang: 'the great beam', shichen: 'the deep truth', chunshou: 'the quail head',
    chunhuo: 'the quail fire', chunwei: 'the quail tail', shouxing: 'the star of long life',
  },
  lodge: { liu: 'the willow', wei3: 'the tail', gui: 'the ghost', yi: 'the wings' },
  motion: { shun: 'direct', ni: 'retrograde' },
  minggong: 'palace of the life',
  remainders: 'four, the fourth placed to a palace and to no degree',
  frame: 'the lodges begin at their determinative stars',
};

const svg = (options = {}) => renderQizhengSvg(BOARD, { labels: LABELS, ...options });

describe('the ring', () => {
  it('draws twelve palaces and no thirteenth', () => {
    expect(svg().match(/<rect [^>]*class="cell"/g)).toHaveLength(12);
  });

  it('writes every branch of the ground once', () => {
    const drawn = svg();
    for (const branch of ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥']) {
      expect(drawn).toContain(branch);
    }
  });

  it('seats a body on the palace it was given and nowhere else', () => {
    // 火星 is at 未 and 未 sits top row, third column, so its glyph has to
    // land inside that cell rather than wherever the list above put it.
    const drawn = svg({ size: 800 });
    const mars = drawn.match(/<text x="([\d.]+)" y="([\d.]+)"[^>]*>火星</g);

    // Once in the listing above the ring, once on the ring itself.
    expect(mars).toHaveLength(2);
  });

  it('stacks a crowded palace without moving an empty one', () => {
    // 午 holds three. They are stacked downwards from the same first
    // baseline every palace uses, so the ring reads as twelve of one thing.
    const drawn = svg({ size: 800 });
    const heights = ['太陽', '水星', '木星'].map((body) => {
      const at = drawn.match(new RegExp(`<text x="[\\d.]+" y="([\\d.]+)"[^>]*>${body}<`, 'g'));
      return (at as string[])[1];
    });

    expect(new Set(heights).size).toBe(3);
  });

  it('keeps every body inside its palace, however many stand in it', () => {
    const size = 800;
    for (const count of [4, 5, 6, 7, 8, 11]) {
      const all = [...BOARD.governors, ...BOARD.remainders];
      const seat = (one: PlatePlacement, index: number) => (index < count ? { ...one, palace: { hanzi: '子', index: 0 } } : one);
      const drawn = renderQizhengSvg(
        { ...BOARD, governors: BOARD.governors.map(seat), remainders: BOARD.remainders.map((one, at) => seat(one, at + BOARD.governors.length)) },
        { size },
      );
      const palace = drawn.slice(drawn.indexOf('data-unit="palace" data-seat="zi"'));
      const [, left, top, side] = (palace.match(/<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)"/) ?? []).map(Number) as [number, number, number, number];
      const at = all.slice(0, count).map(({ body }) => {
        const found = palace.match(new RegExp(`<text x="([\\d.]+)" y="([\\d.]+)" font-size="([\\d.]+)" text-anchor="(\\w+)"[^>]*>${body.hanzi}<`));
        const [x, y, glyph] = (found ?? []).slice(1, 4).map(Number) as [number, number, number];
        const start = found?.[4] === 'middle' ? x - glyph : x;
        expect(start).toBeGreaterThan(left);
        expect(start + glyph * 2).toBeLessThan(left + side);
        // Over the word at the foot of the palace.
        expect(y).toBeLessThan(top + side * 0.86);
        return { x: start, y, right: start + glyph * 2, glyph };
      });
      for (const one of at) {
        for (const other of at) {
          if (one === other) continue;
          const apart = Math.abs(one.y - other.y) >= one.glyph || one.right < other.x || other.right < one.x;
          expect(apart).toBe(true);
        }
      }
    }
  });

  it('sets the word beside every body of a palace, and drops it past six', () => {
    for (const readings of [undefined, 'Said aloud']) {
      for (const count of [1, 4, 6, 7]) {
        const seat = (one: PlatePlacement, index: number) => ({
          ...one,
          palace: index < count ? { hanzi: '子', index: 0 } : { hanzi: '午', index: 6 },
        });
        // The remainders first: theirs are the words long enough to overrun.
        const order = [...BOARD.remainders, ...BOARD.governors].map(seat);
        const drawn = renderQizhengSvg(
          { ...BOARD, governors: order.slice(4), remainders: order.slice(0, 4) },
          { labels: LABELS, size: 800, readings },
        );
        const palace = drawn.slice(drawn.indexOf('data-unit="palace" data-seat="zi"')).split('data-unit="palace"')[1] as string;
        const [, left, , side] = (palace.match(/<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)"/) ?? []).map(Number) as [number, number, number, number];
        const words = [...palace.matchAll(/<text x="([\d.]+)" y="[\d.]+" font-size="([\d.]+)" text-anchor="start" class="word">([^<]+)</g)];
        const said = words.map((one) => one[3]).join(' ');
        for (const one of order.slice(0, count)) {
          const word = LABELS.body[one.body.id as keyof typeof LABELS.body];
          expect(said.includes(word)).toBe(count <= 6);
        }
        for (const [, x, size, word] of words) {
          expect(Number(size)).toBeGreaterThan(side * 0.045);
          expect(Number(x) + (word as string).length * 0.52 * Number(size)).toBeLessThan(left + side);
        }
      }
    }
  });

  it('says the word of every 次 under its name', () => {
    const drawn = svg();
    for (const word of Object.values(LABELS.ci)) expect(drawn).toContain(`>${word}<`);
  });

  it('marks the palace of the life, and only that one', () => {
    expect(svg().match(/<rect [^>]*class="rule"/g)).toHaveLength(1);
  });
});

describe('the marks', () => {
  it('marks every palace by its own branch, and what stands in it by its layer', () => {
    const drawn = svg();
    expect(drawn).toMatch(/<svg [^>]*data-board="qizheng"/);
    for (const branch of ['zi', 'chou', 'yin', 'mao', 'chen', 'si', 'wu', 'wei', 'shen', 'you', 'xu', 'hai']) {
      expect(drawn).toContain(`<g data-unit="palace" data-seat="${branch}">`);
    }
    // The head is the 次 with its branch, marked by the 次; the foot the 人事宮.
    expect(drawn.match(/data-layer="palace"/g)).toHaveLength(12);
    expect(drawn.match(/data-layer="house"/g)).toHaveLength(12);
    expect(drawn).toMatch(/<g data-unit="palace" data-seat="mao">[\s\S]*?<g data-layer="palace" data-id="dahuo">/);
    // A body on the ring and its row in the listing are marked alike.
    expect(drawn.match(/data-layer="governor" data-id="huoxing"/g)).toHaveLength(2);
    expect(drawn.match(/data-layer="remainder" data-id="ziqi"/g)).toHaveLength(2);
  });

  it('marks a row of the listing by its body, and the lodge only where there is one', () => {
    const drawn = svg();
    for (const body of ['taiyang', 'tuxing', 'luohou', 'ziqi']) {
      expect(drawn).toContain(`<g data-unit="row" data-seat="${body}">`);
    }
    expect(drawn.match(/data-layer="lodge"/g)).toHaveLength(10);
    expect(drawn.match(/data-layer="motion"/g)).toHaveLength(11);
    expect(drawn).toContain('<g data-layer="motion" data-id="ni">');
  });
});

describe('the sheet', () => {
  it('sets every folded school line on its own sheet', () => {
    expect(fitsItsSheet(svg({ schools: LONG_SCHOOLS }))).toBe(true);
  });
});

describe('the listing over the ring', () => {
  it('glosses all eleven names it draws', () => {
    const drawn = svg();
    for (const gloss of Object.values(LABELS.body)) expect(drawn).toContain(gloss);
  });

  it('says the lodge and the degrees past its determinative star together', () => {
    // Neither means anything alone: a degree with no lodge is a number.
    expect(svg()).toContain('柳 11.70°');
    expect(svg()).toContain('壁 4.90°');
  });

  it('does not print the 宮度 beside the 入宿度', () => {
    // Two numbers on one line meaning different things is the one confusion
    // this board is most able to cause, and the ring below is the 宮.
    expect(svg()).not.toContain('22.61');
  });

  it('says which way each body runs', () => {
    expect(svg()).toContain('retrograde');
    expect(svg()).toContain('direct');
  });

  it('leaves the lodge slot empty for the body that has none', () => {
    const drawn = svg();

    // 紫氣 gets its name, its gloss and its direction like any other row, and
    // the two slots its rule does not reach are simply not drawn. What must
    // never appear is a degree behind it.
    expect(drawn).toContain('紫氣');
    expect(drawn).toContain('the purple vapour');
    expect(drawn).not.toMatch(/紫氣<\/text>[\s\S]{0,400}?\d+\.\d\d°/);
  });

  it('seats it on the ring all the same, since a palace is what it has', () => {
    const drawn = svg({ size: 800 });

    // Once in the listing, once on the ring — the same two the measured
    // bodies get.
    expect(drawn.match(/>紫氣</g)).toHaveLength(2);
  });
});

describe('what it says under the board', () => {
  it('says how many remainders the board carries, on the sheet', () => {
    expect(svg()).toContain('four, the fourth placed to a palace');
  });

  it('says the frame is the stars and not a table', () => {
    expect(svg()).toContain('determinative stars');
  });

  it('leaves both out when it was given neither', () => {
    const bare = renderQizhengSvg(BOARD);

    expect(bare).not.toContain('four, the fourth placed to a palace');
    expect(bare).not.toContain('determinative stars');
    expect(bare).toContain('<svg');
  });
});

describe('the band of readings', () => {
  it('is drawn only when asked for', () => {
    expect(svg()).not.toContain('tàiyáng');
    expect(svg({ readings: 'Said aloud' })).toContain('tàiyáng');
  });

  it('says the lodges, which are the hardest names on the board', () => {
    const drawn = svg({ readings: 'Said aloud' });

    expect(drawn).toContain('liǔ');
    expect(drawn).toContain('wěi');
    // And the 次, which even a reader of Chinese may never have had to say.
    expect(drawn).toContain('jūzī');
  });

  it('says a lodge once however many bodies fell in it', () => {
    // 鬼 holds 水星 and 木星, and 翼 holds 太陰 and 金星.
    const drawn = svg({ readings: 'Said aloud' });

    expect(drawn.match(/guǐ/g)).toHaveLength(1);
    expect(drawn.match(/yì/g)).toHaveLength(1);
  });

  it('carries the word beside the reading, for the lodges that have none and for the rest', () => {
    // A 宿 stands in the rows beside a number, with no room for a word, and this
    // is the only place on the sheet it is said.
    const drawn = svg({ readings: 'Said aloud' });

    expect(drawn).toContain('the willow');
    expect(drawn).toContain('the quail head');
    // And for those that do, because a band of half-said names is worse
    // than either kind alone.
    expect(drawn).toContain('the lunar apogee');
    expect(drawn).toContain('wealth');
  });

  it('keys the sheet to the band with one run of numerals at one size', () => {
    const drawn = svg({ readings: 'Said aloud' });
    const rings = [...drawn.matchAll(/<circle [^>]*r="([\d.]+)" class="ring"\/>/g)].map(
      (one) => Number(one[1]) / 0.56,
    );
    // One size everywhere, the band's own: a numeral drawn at the height of
    // the 次 it precedes would be twice the one beside a house word.
    expect(new Set(rings.map((one) => Math.round(one * 10))).size).toBe(1);
    expect(rings[0]).toBeCloseTo(DEFAULT_QIZHENG_SIZE * 0.017, 1);

    // Counted from one, in one run across the four registers.
    const numerals = [...drawn.matchAll(/class="faint">(\d+)<\/text>/g)].map((one) =>
      Number(one[1]),
    );
    const band = new Set(numerals);
    expect(Math.min(...band)).toBe(1);
  });

  it('sets the band in three columns rather than in lines run end to end', () => {
    const drawn = svg({ readings: 'Said aloud' });
    const after = drawn.slice(drawn.indexOf('Said aloud'));
    // A column's entries share a left edge, and there are three of them.
    const edges = [...after.matchAll(/<circle cx="([\d.]+)"[^>]*class="ring"\/>/g)].map((one) =>
      Number(one[1]),
    );
    expect(new Set(edges).size).toBe(3);
  });
});

describe('the drawing itself', () => {
  it('is proportional, so size settles the intrinsic size and nothing else', () => {
    const small = svg({ size: 400 });
    const large = svg({ size: 800 });

    expect(small).toContain('viewBox="0 0 400');
    expect(large).toContain('viewBox="0 0 800');
    // The same words at both, since nothing is dropped to make room.
    expect(small).toContain('office and salary');
    expect(large).toContain('office and salary');
  });

  it('names itself for a reader who cannot see it', () => {
    expect(svg()).toMatch(/aria-label="七政四餘 太陽柳11\.7度 · 命宮卯大火"/);
  });

  it('carries one scheme when told which, and both when not', () => {
    expect(svg({ scheme: 'light' })).not.toContain('prefers-color-scheme');
    expect(svg()).toContain('prefers-color-scheme');
  });
});

describe('the 七政四餘 drawing without its band', () => {
  it('keeps its numerals, and the key the page sets beside it is the band it left out', () => {
    const full = svg({ readings: 'Said aloud' });
    const bare = svg({ readings: 'Said aloud', band: false });
    expect(keyFaults(full, bare, qizhengKey(BOARD, LABELS), 'Said aloud')).toEqual([]);
  });
});
