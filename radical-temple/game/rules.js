// Pure rules for The Lantern Cat's Seals. No DOM, no Math.random, no Date.
// A door seal opens when a meaning part (radical) and a component form a real character whose
// whole meaning fits the door's need. Character data: Make Me a Hanzi dictionary.txt
// (design/sources/makemeahanzi-dictionary-excerpt.txt). Components are spent; radicals are not.
(() => {
  // char: [radical, component, pinyin, english]
  const CHARS = {
    '河': ['氵', '可', 'hé', 'river'], '湖': ['氵', '胡', 'hú', 'lake'], '海': ['氵', '每', 'hǎi', 'sea'],
    '江': ['氵', '工', 'jiāng', 'large river'], '池': ['氵', '也', 'chí', 'pool, pond'],
    '洗': ['氵', '先', 'xǐ', 'to wash'], '清': ['氵', '青', 'qīng', 'clean, clear'],
    '汤': ['氵', '昜', 'tāng', 'soup'], '酒': ['氵', '酉', 'jiǔ', 'wine'], '汗': ['氵', '干', 'hàn', 'sweat'],
    '法': ['氵', '去', 'fǎ', 'law, method'], '注': ['氵', '主', 'zhù', 'to concentrate'],
    '活': ['氵', '舌', 'huó', 'to live'], '没': ['氵', '殳', 'méi', 'not, none'],
    '林': ['木', '木', 'lín', 'grove, forest'], '树': ['木', '对', 'shù', 'tree'], '桥': ['木', '乔', 'qiáo', 'bridge'],
    '椅': ['木', '奇', 'yǐ', 'chair'], '机': ['木', '几', 'jī', 'machine'],
    '休': ['亻', '木', 'xiū', 'to rest'], '你': ['亻', '尔', 'nǐ', 'you'], '他': ['亻', '也', 'tā', 'he'],
    '们': ['亻', '门', 'men', 'plural marker'], '住': ['亻', '主', 'zhù', 'to live (in a place)'],
    '体': ['亻', '本', 'tǐ', 'body'], '信': ['亻', '言', 'xìn', 'letter, to trust'], '作': ['亻', '乍', 'zuò', 'to make'],
    '吃': ['口', '乞', 'chī', 'to eat'], '喝': ['口', '曷', 'hē', 'to drink'], '叫': ['口', '丩', 'jiào', 'to shout, to call'],
    '吗': ['口', '马', 'ma', 'question particle'], '唱': ['口', '昌', 'chàng', 'to sing'], '听': ['口', '斤', 'tīng', 'to listen'],
    '她': ['女', '也', 'tā', 'she'], '妈': ['女', '马', 'mā', 'mother'], '好': ['女', '子', 'hǎo', 'good'],
    '请': ['讠', '青', 'qǐng', 'please, to ask'], '晴': ['日', '青', 'qíng', 'sunny'],
  };
  // What each door needs, and which whole characters satisfy it.
  const NEEDS = {
    flood: ['河', '湖', '海', '江', '池'], wash: ['洗', '清'], hungry: ['汤', '酒', '吃', '喝'],
    guard: ['你', '他', '她'], grove: ['林', '树'], gap: ['桥'], rest: ['休', '椅'], bell: ['叫', '唱'],
    shrine: ['妈', '她'], sun: ['晴'], ask: ['请'], house: ['住'],
  };
  const ROOMS = [
    { radicals: ['氵', '木', '亻'], doors: ['flood', 'grove', 'guard', 'rest'], traps: ['去', '舌'] },
    { radicals: ['氵', '木', '亻', '口'], doors: ['flood', 'hungry', 'bell', 'guard', 'wash'], traps: ['主', '马'] },
    { radicals: ['氵', '木', '亻', '口', '女'], doors: ['shrine', 'rest', 'flood', 'hungry', 'grove'], traps: ['殳', '本'] },
    { radicals: ['氵', '木', '亻', '口', '女', '讠', '日'], doors: ['ask', 'sun', 'wash', 'guard', 'bell'], traps: ['去', '斤'] },
    { radicals: ['氵', '木', '亻', '口', '女', '讠', '日'], doors: ['house', 'flood', 'shrine', 'sun', 'hungry', 'gap'], traps: ['干', '门'] },
  ];
  const SHARED = new Set(['也', '青', '主', '马', '木']);
  const STAIR_COST = 2, ALCOVE_COST = 1, WRONG_COST = 1;
  const lookup = (rad, comp) => Object.keys(CHARS).find((c) => CHARS[c][0] === rad && CHARS[c][1] === comp) ?? null;
  const fits = (need, ch) => NEEDS[need].includes(ch);
  const room = (S) => ROOMS[S.room];
  const need = (S) => S.doors[S.door]?.need;
  // Can the remaining doors (from index `from`) all be opened with this satchel and these radicals?
  function solvable(needs, satchel, radicals) {
    if (!needs.length) return true;
    const [first, ...rest] = needs;
    for (const ch of NEEDS[first]) {
      const [rad, comp] = CHARS[ch];
      const i = satchel.indexOf(comp);
      if (!radicals.includes(rad) || i < 0) continue;
      const next = satchel.slice(); next.splice(i, 1);
      if (solvable(rest, next, radicals)) return true;
    }
    return false;
  }

  function dealRoom(S, t) {
    const R = room(S);
    const usable = (ch) => R.radicals.includes(CHARS[ch][0]);
    // Prefer solutions on shared components, so the same tile is wanted by more than one door.
    const comps = [];
    for (const n of R.doors) {
      const options = NEEDS[n].filter(usable);
      const shared = options.filter((ch) => SHARED.has(CHARS[ch][1]) && !comps.includes(CHARS[ch][1]));
      const ch = shared.length && t.chance(0.85) ? t.pick(shared) : t.pick(options);
      comps.push(CHARS[ch][1]);
    }
    // One tempting extra: a component that also fits an early door but is already promised later.
    const tempt = R.doors.flatMap((n) => NEEDS[n].filter(usable).map((ch) => CHARS[ch][1])).filter((c) => !comps.includes(c));
    if (tempt.length) comps.push(t.pick(tempt));
    comps.push(...R.traps);
    // Shuffle deterministically.
    for (let i = comps.length - 1; i > 0; i--) { const j = t.int(0, i); [comps[i], comps[j]] = [comps[j], comps[i]]; }
    S.satchel = comps;
    S.doors = R.doors.map((n, i) => ({ id: `door-${S.room}-${i}`, need: n, opened: null }));
    S.door = 0;
    S.alcove = { comp: t.pick(comps.filter((c) => !R.traps.includes(c))), used: false };
    S.slot = { rad: null, comp: null };
  }

  function resolve(S, t) {
    const { rad, comp } = S.slot;
    const ch = lookup(rad, comp);
    const n = need(S);
    S.slot = { rad: null, comp: null };
    if (ch && fits(n, ch)) {
      S.satchel.splice(S.satchel.indexOf(comp), 1);
      const d = S.doors[S.door];
      d.opened = ch;
      S.built.push(ch);
      S.events.push({ kind: 'open', at: d.id, char: ch, need: n });
      S.line = 'mo.open';
      advance(S, t);
    } else {
      if (S.room > 0) S.oil -= WRONG_COST;
      S.water = Math.min(3, S.water + 1);
      S.misses += 1;
      S.events.push({ kind: 'reject', at: S.doors[S.door].id, char: ch, rad, comp, need: n, reason: ch ? 'nofit' : 'nochar' });
      S.line = ch ? 'mo.nofit' : 'mo.nochar';
    }
  }
  function advance(S, t) {
    S.water = 0;
    S.door += 1;
    if (S.door >= S.doors.length) {
      S.events.push({ kind: 'room', at: `room-${S.room}` });
      S.room += 1;
      if (S.room < ROOMS.length) { dealRoom(S, t); S.oil = Math.min(S.maxOil, S.oil + 1); S.line = 'mo.room'; }
    }
  }

  window.GAME_RULES = {
    CHARS, NEEDS, ROOMS, lookup, fits,
    init(seed, t) {
      const S = { room: 0, oil: 7, maxOil: 9, water: 0, misses: 0, stairs: 0, built: [], events: [], line: 'mo.start', lastAction: null };
      dealRoom(S, t);
      return S;
    },
    actions(S) {
      if (S.room >= ROOMS.length) return [];
      const acts = room(S).radicals.map((r) => ({ id: `rad-${r}`, type: 'rad', at: `rad-${r}` }));
      for (const c of [...new Set(S.satchel)]) acts.push({ id: `comp-${c}`, type: 'comp', at: `comp-${c}` });
      if (S.slot.rad || S.slot.comp) acts.push({ id: 'clear', type: 'clear', at: 'seal' });
      acts.push({ id: 'stair', type: 'stair', idle: true });
      if (!S.alcove.used && S.oil > ALCOVE_COST) acts.push({ id: 'alcove', type: 'alcove', at: 'alcove' });
      return acts;
    },
    apply(S, a, t) {
      S.events = [];
      S.lastAction = a.id;
      if (a.id.startsWith('rad-')) {
        S.slot.rad = a.id.slice(4);
        S.line = 'mo.rad';
      } else if (a.id.startsWith('comp-')) {
        S.slot.comp = a.id.slice(5);
        S.line = 'mo.comp';
      } else if (a.id === 'clear') {
        S.slot = { rad: null, comp: null };
        S.line = 'mo.clear';
      } else if (a.id === 'stair') {
        if (S.room > 0) S.oil -= STAIR_COST; S.stairs += 1;
        S.slot = { rad: null, comp: null };
        S.events.push({ kind: 'stair', at: S.doors[S.door].id });
        S.line = 'mo.stair';
        advance(S, t);
      } else if (a.id === 'alcove') {
        S.oil -= ALCOVE_COST; S.alcove.used = true; S.satchel.push(S.alcove.comp);
        S.events.push({ kind: 'alcove', at: 'alcove', comp: S.alcove.comp });
        S.line = 'mo.alcove';
      }
      if (S.slot.rad && S.slot.comp) resolve(S, t);
    },
    status(S) {
      if (S.room >= ROOMS.length) return 'won';
      if (S.oil <= 0) return 'lost';
      return 'playing';
    },
    phase(S) { return `room-${Math.min(S.room, ROOMS.length - 1) + 1}`; },
    progress(S) {
      const total = ROOMS.reduce((n, r) => n + r.doors.length, 0);
      const done = ROOMS.slice(0, S.room).reduce((n, r) => n + r.doors.length, 0) + (S.room < ROOMS.length ? S.door : 0);
      return done / total;
    },
    need, solvable,
    // K1: the whole character must fit the need (not just its meaning part).
    // K2: do not spend a component a later door needs when another fitting one is in the satchel.
    tags(S, a) {
      if (!a.id.startsWith('comp-') && !a.id.startsWith('rad-')) return [];
      const rad = a.id.startsWith('rad-') ? a.id.slice(4) : S.slot.rad;
      const comp = a.id.startsWith('comp-') ? a.id.slice(5) : S.slot.comp;
      if (!rad || !comp) return [];
      const ch = lookup(rad, comp);
      const n = need(S);
      if (!ch || !fits(n, ch)) return ['K1:violate'];
      const rest = S.doors.slice(S.door + 1).map((d) => d.need);
      const after = S.satchel.slice(); after.splice(after.indexOf(comp), 1);
      const tags = ['K1:follow'];
      const couldAvoid = NEEDS[n].some((alt) => {
        const [r2, c2] = CHARS[alt];
        const i = S.satchel.indexOf(c2);
        if (alt === ch || i < 0 || !room(S).radicals.includes(r2)) return false;
        const other = S.satchel.slice(); other.splice(i, 1);
        return solvable(rest, other, room(S).radicals);
      });
      tags.push(!solvable(rest, after, room(S).radicals) && couldAvoid ? 'K2:violate' : 'K2:follow');
      return tags;
    },
    env: {
      observe(S) {
        const done = S.room >= ROOMS.length;
        return {
          room: Math.min(S.room, ROOMS.length - 1) + 1, rooms: ROOMS.length, oil: S.oil,
          door: done ? 0 : S.door + 1, need: done ? null : need(S),
          upcoming: done ? [] : S.doors.slice(S.door + 1).map((d) => d.need),
          radicals: done ? [] : room(S).radicals.slice(),
          satchel: S.satchel.slice(), slot: { ...S.slot },
          alcove: S.alcove.used ? null : S.alcove.comp,
        };
      },
      task({ difficulty }) { return { oil: [9, 7, 6][difficulty - 1] }; },
      setup(S, { spec }) { S.oil = spec.oil; S.maxOil = spec.oil + 2; },
      verify(S) {
        const outcome = window.GAME_RULES.status(S);
        return { success: outcome === 'won', outcome, score: S.oil + S.built.length };
      },
      counterfactual(S) {
        return [{ ...S, seed: (S.seed ^ 1) >>> 0 }, { ...S, _rng: (S._rng ^ 1) >>> 0 }];
      },
    },
  };
})();
