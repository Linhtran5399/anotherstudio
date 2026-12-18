// View for The Lantern Cat's Seals: a pixel-art temple hall drawn on a 320x180 canvas and scaled
// by whole numbers. Tiles, seal slots and doors are buttons placed on their world objects.
(async function () {
  const t = await window.GAI18n;
  const R = window.GAME_RULES;
  const K = window.GAKernel(R);
  const params = new URLSearchParams(location.search);
  const FAST = params.has('fast');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const still = () => FAST || reducedMotion.matches;
  const $ = (id) => document.getElementById(id);
  const canvas = $('stage');
  const g = canvas.getContext('2d');
  const low = document.createElement('canvas');
  low.width = 320; low.height = 180;
  const p = low.getContext('2d');
  const hotspots = $('hotspots'), slots = $('seal-slots'), bubbles = $('bubbles');
  const radTray = $('radicals'), compTray = $('components'), hudActions = $('hud-actions');
  const ceremony = $('ceremony'), goal = $('goal'), clock = $('clock'), oilMeter = $('oil');
  const total = $('total'), warning = $('warning'), result = $('result'), pinyinBtn = $('pinyin');

  const C = {
    sky: '#3b5fb0', indigo: '#1c1a3a', stone: '#6b5a52', stoneD: '#4a3d3c', stoneL: '#8a7568',
    moss: '#7fa83a', mossD: '#4d6b2a', gold: '#f2c230', goldD: '#b8862a', pink: '#e8708a',
    magenta: '#a8327a', ink: '#141018', water: '#4fa3c7', waterD: '#2f6f99', skyD: '#2a4385',
  };
  const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
  let pinyin = store.get('lcs-pinyin') === 'on';
  let reaction = null;
  let revision = 0;
  let moFrame;

  // ---- camera: logical 320x180, integer-ish scale to fill the screen ----
  const cam = { s: 1, ox: 0, oy: 0, W: 0, H: 0 };
  function resize() {
    const dpr = window.devicePixelRatio || 1;
    cam.W = innerWidth; cam.H = innerHeight;
    canvas.width = Math.round(cam.W * dpr); canvas.height = Math.round(cam.H * dpr);
    canvas.style.width = `${cam.W}px`; canvas.style.height = `${cam.H}px`;
    const fit = Math.min(cam.W / 320, cam.H / 180);
    cam.s = fit >= 2 ? Math.floor(fit) : fit;
    cam.ox = Math.round((cam.W - 320 * cam.s) / 2); cam.oy = Math.round((cam.H - 180 * cam.s) / 2);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.imageSmoothingEnabled = false;
  }
  const toScreen = (x, y) => ({ x: cam.ox + x * cam.s, y: cam.oy + y * cam.s });

  // ---- pixel helpers ----
  const rect = (x, y, w, h, c) => { p.fillStyle = c; p.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const dither = (x, y, w, h, c, every = 2, phase = 0) => {
    p.fillStyle = c;
    for (let j = 0; j < h; j++) for (let i = (j + phase) % every; i < w; i += every) p.fillRect(x + i, y + j, 1, 1);
  };
  const hash = (n) => { n = Math.imul(n ^ 0x9e3779b9, 2654435761); return ((n ^ (n >>> 15)) >>> 0) / 4294967296; };
  function sprite(map, x, y, pal, k = 1) {
    map.forEach((row, j) => [...row].forEach((ch, i) => {
      if (ch === '.') return;
      rect(x + i * k, y + j * k, k, k, pal[ch]);
    }));
  }

  const CAT = [
    '..i.....i.......',
    '..kk...kk.......',
    '..kkk.kkk.......',
    '..kkkkkkk.......',
    '..kykkkyk.......',
    '..kkkkkkk.......',
    '...kkpkk........',
    '...kkkkkb.......',
    '..kkrkkkkb......',
    '..kkrrkkkb......',
    '..kkkrrkkb......',
    '..kkkkrrkb......',
    '..kkkkkkkb......',
    '..kkkkkkkb...k..',
    '..kkkkkkkb..kk..',
    '..kk.kkkkb.kk...',
    '..kk.kk.kk.k....',
    '..kk.kk.kkkk....',
    '..bk.bk.bkk.....',
  ];
  const ICONS = {
    flood: ['........', '.b...b..', 'bwb.bwb.', 'w.bwb.bw', '........', '.b...b..', 'bwb.bwb.', 'w.bwb.bw'],
    wash: ['...w....', '..www...', '..www...', '...w....', '.gggg...', '.g..g...', '.gggg...', 'gggggg..'],
    hungry: ['.w.w.w..', '..w.w...', '........', 'gggggggg', '.gggggg.', '.gggggg.', '..gggg..', '........'],
    guard: ['...gg...', '..gggg..', '...gg...', '.gggggg.', 'g.gggg.g', '..g..g..', '..g..g..', '.gg..gg.'],
    grove: ['...m....', '..mmm...', '.mmmmm..', 'mmmmmmm.', '...g....', '...g....', '...g....', '..ggg...'],
    gap: ['gggg..gg', 'gggg..gg', 'ggg....g', 'ggg....g', 'gg......', 'gg......', 'g.......', 'g.......'],
    rest: ['........', '........', 'gggggggg', 'gggggggg', '.g....g.', '.g....g.', '.g....g.', '........'],
    bell: ['...gg...', '..gggg..', '.gggggg.', '.gggggg.', '.gggggg.', 'gggggggg', '...ww...', '........'],
    shrine: ['...p....', '..ppp...', '...p....', '..ggg...', '.ggggg..', '..ggg...', '.ggggg..', 'ggggggg.'],
    sun: ['g..g..g.', '.g.g.g..', '..ggg...', 'gggggggg', '..ggg...', '.g.g.g..', 'g..g..g.', '........'],
    ask: ['.gg..gg.', 'g..gg..g', 'g......g', '.g....g.', '..g..g..', '...gg...', '........', '........'],
    house: ['...gg...', '..gggg..', '.gggggg.', 'gggggggg', '.g.gg.g.', '.g.gg.g.', '.g....g.', '.gggggg.'],
  };
  function icon(need, x, y, lit) {
    const pal = { b: lit ? C.water : C.stoneD, w: lit ? '#d8eef6' : C.stoneL, g: lit ? C.gold : C.stoneD,
      m: lit ? C.moss : C.stoneD, p: lit ? C.pink : C.stoneD };
    sprite(ICONS[need], x, y, pal, 2);
  }

  // ---- world layout (logical px) ----
  const DOOR = { x: 196, y: 52, w: 56, h: 76 };
  const SEAL = { x: 224, y: 86, r: 24 };
  const STAIR = { x: 272, y: 96, w: 36, h: 32 };
  const ALCOVE = { x: 18, y: 74, w: 26, h: 34 };
  const MO = { x: 96, y: 128 };

  function drawBackdrop(now) {
    rect(0, 0, 320, 180, C.indigo);
    // back wall of stone blocks
    for (let row = 0; row < 9; row++) for (let col = -1; col < 22; col++) {
      const x = col * 16 + (row % 2) * 8, y = 8 + row * 14;
      const h = hash(row * 31 + col);
      rect(x, y, 15, 13, h < 0.33 ? C.stoneD : h < 0.8 ? C.stone : C.stoneL);
      rect(x, y + 12, 15, 1, C.stoneD);
      if (h > 0.6) rect(x + 3 + (h * 9 | 0), y + 4, 1, 1, C.stoneD);
      if (h > 0.85) dither(x + 1, y + 1, 6, 3, C.mossD, 2, row);
    }
    // moon window showing night sky
    const mx = 140, my = 36, mr = 22;
    for (let j = -mr; j <= mr; j++) {
      const w = Math.floor(Math.sqrt(mr * mr - j * j));
      rect(mx - w, my + j, 2 * w, 1, j < -8 ? C.skyD : C.sky);
    }
    rect(mx + 6, my - 12, 5, 5, '#e9e2c4'); rect(mx + 7, my - 13, 3, 1, '#e9e2c4');
    dither(mx - 20, my + 6, 40, 14, C.mossD, 2, 1); dither(mx - 18, my + 10, 36, 10, C.moss, 3, 0);
    // rim of the window
    for (let a = 0; a < 64; a++) { const th = a / 64 * Math.PI * 2; rect(mx + Math.cos(th) * (mr + 1), my + Math.sin(th) * (mr + 1), 2, 2, C.stoneL); }
    // hanging foliage along the top edge, gently swaying
    const sway = still() ? 0 : Math.round(Math.sin(now / 900));
    for (let i = 0; i < 320; i += 3) {
      const h = hash(i * 7);
      const len = 4 + (h * 18 | 0) * (i < 70 || i > 250 ? 1 : 0.4);
      for (let j = 0; j < len; j++) rect(i + (j > len / 2 ? sway : 0), j, 2, 1, (i + j) % 7 === 0 ? C.gold : (i + j) % 3 ? C.mossD : C.moss);
    }
    // pillars
    for (const px of [58, 176, 262]) {
      rect(px, 10, 10, 118, C.stoneD); rect(px + 1, 10, 3, 118, C.stone); rect(px + 8, 10, 1, 118, C.sky);
      rect(px - 2, 8, 14, 4, C.stoneL);
    }
    // floor
    for (let i = 0; i < 20; i++) { rect(i * 16, 128, 15, 22, hash(i + 99) > 0.5 ? C.stone : C.stoneD); rect(i * 16, 128, 15, 1, C.stoneL); }
    // satchel ledge
    rect(0, 150, 320, 30, '#2a2236'); rect(0, 150, 320, 2, C.stoneL); dither(0, 152, 320, 2, C.indigo, 2, 0);
    // flowers and mushrooms in the corners (from the reference)
    for (const [fx, fy] of [[4, 120], [10, 124], [302, 118], [310, 123]]) { rect(fx, fy, 4, 3, '#d8434a'); rect(fx + 1, fy, 1, 1, '#f3d9c4'); rect(fx + 1, fy + 3, 2, 5, '#e9e2c4'); }
    dither(286, 112, 30, 16, C.moss, 2, 0); dither(0, 114, 26, 14, C.moss, 2, 1);
  }

  function drawDoor(S, now) {
    const d = S.doors[S.door];
    if (!d) return;
    const open = reaction?.kind === 'open' && reaction.age(now) < 1;
    // arch
    rect(DOOR.x - 4, DOOR.y - 6, DOOR.w + 8, DOOR.h + 6, C.stoneL);
    rect(DOOR.x, DOOR.y, DOOR.w, DOOR.h, open ? C.gold : '#120f22');
    for (let i = 0; i < 6; i++) rect(DOOR.x + 2 + i * 9, DOOR.y + 2, 1, DOOR.h - 2, open ? C.goldD : '#1f1a33');
    // seal disc
    const spin = open && !still() ? reaction.age(now) * Math.PI * 2 : 0;
    const shake = reaction?.kind === 'reject' && !still() && reaction.age(now) < 0.5 ? Math.round(Math.sin(now / 20) * 2) : 0;
    const cx = SEAL.x + shake, cy = SEAL.y;
    for (let j = -SEAL.r; j <= SEAL.r; j++) {
      const w = Math.floor(Math.sqrt(SEAL.r * SEAL.r - j * j));
      rect(cx - w, cy + j, 2 * w, 1, j < -SEAL.r / 2 ? C.stoneL : j > SEAL.r / 2 ? C.stoneD : C.stone);
    }
    for (let a = 0; a < 48; a++) {
      const th = a / 48 * Math.PI * 2 + spin;
      rect(cx + Math.cos(th) * (SEAL.r - 2), cy + Math.sin(th) * (SEAL.r - 2), 1, 1, a % 4 ? C.stoneD : C.goldD);
    }
    icon(d.need, cx - 8, cy - 22, open);
    // two carved slots
    rect(cx - 15, cy - 2, 13, 14, '#2a2236'); rect(cx + 2, cy - 2, 13, 14, '#2a2236');
    // cracks after a miss
    if (S.water > 0 && d.need !== 'flood') for (let i = 0; i < S.water * 4; i++) rect(cx - 10 + i * 2, cy + 12 + (i % 3), 1, 1, C.ink);
  }

  function drawWater(S, now) {
    const d = S.doors[S.door];
    if (!d || d.need !== 'flood') return;
    const level = 12 + S.water * 8;
    const top = 150 - level;
    const off = still() ? 0 : Math.floor(now / 160) % 4;
    rect(0, top, 320, level, C.waterD);
    for (let x = -4; x < 320; x += 8) rect(x + off, top, 4, 1, C.water);
    dither(0, top + 2, 320, level - 2, C.water, 3, off);
  }

  function drawCorridor(S) {
    const n = S.doors.length;
    const x0 = 314 - n * 12, y0 = 12;
    rect(x0 - 3, y0 - 3, n * 12 + 4, 18, '#120f22cc');
    S.doors.forEach((d, i) => {
      const x = x0 + i * 12;
      const cur = i === S.door;
      rect(x, y0, 10, 12, cur ? C.gold : d.opened ? C.goldD : i < S.door ? C.indigo : C.stoneD);
      rect(x + 1, y0 + 1, 8, 10, d.opened ? '#3a2d18' : '#120f22');
      const m = ICONS[d.need];
      for (let j = 0; j < 8; j += 2) for (let k = 0; k < 8; k += 2) if (m[j][k] !== '.') rect(x + 1 + k / 2 * 2, y0 + 2 + j / 2 * 2, 1, 1, cur ? C.gold : C.stoneL);
    });
  }

  function drawStair(S) {
    for (let i = 0; i < 4; i++) rect(STAIR.x + i * 8, STAIR.y + 24 - i * 8, 36 - i * 8, 8, i % 2 ? C.stone : C.stoneL);
    rect(STAIR.x + 30, STAIR.y - 6, 2, 30, C.stoneD);
  }
  function drawAlcove(S, now) {
    rect(ALCOVE.x, ALCOVE.y, ALCOVE.w, ALCOVE.h, '#120f22'); rect(ALCOVE.x - 2, ALCOVE.y - 2, ALCOVE.w + 4, 2, C.stoneL);
    const lit = S.alcove.used;
    rect(ALCOVE.x + 10, ALCOVE.y + 4, 6, 8, lit ? C.gold : C.goldD);
    if (lit) glow(ALCOVE.x + 13, ALCOVE.y + 8, 18, now);
  }
  function glow(x, y, r, now) {
    const flick = still() ? 0 : Math.sin(now / 90) * 1.5;
    for (const [k, a] of [[1, 0.08], [0.7, 0.1], [0.45, 0.14]]) {
      p.globalAlpha = a; p.fillStyle = C.gold;
      const rr = (r + flick) * k;
      for (let j = -rr; j <= rr; j++) { const w = Math.floor(Math.sqrt(rr * rr - j * j)); p.fillRect(Math.round(x - w), Math.round(y + j), 2 * w, 1); }
    }
    p.globalAlpha = 1;
  }

  function drawMo(S, now) {
    const st = K.api.status();
    const age = reaction ? reaction.age(now) : 9;
    let dy = still() ? 0 : Math.round(Math.sin(now / 400));
    if (reaction?.kind === 'open' && age < 0.6 && !still()) dy = -Math.round(Math.sin(age / 0.6 * Math.PI) * 6);
    if (st === 'won' && !still()) dy = -Math.abs(Math.round(Math.sin(now / 160) * 5));
    const x = MO.x - 16, y = MO.y - 38 + dy;
    const pal = { k: C.ink, i: C.indigo, y: st === 'lost' ? C.stoneD : C.gold, p: C.pink, r: '#7a4a2a', b: C.sky };
    sprite(CAT, x, y, pal, 2);
    // raised lantern on a staff
    rect(x + 24, y - 10, 2, 30, '#7a4a2a');
    const out = st === 'lost';
    rect(x + 20, y - 22, 10, 12, out ? C.stoneD : C.gold); rect(x + 22, y - 24, 6, 2, C.goldD); rect(x + 22, y - 20, 6, 8, out ? C.indigo : '#fff1b8');
    if (!out) glow(x + 25, y - 16, 32 + S.oil * 2, now);
    const body = { ...toScreen(x + 4, y), width: 20 * cam.s, height: 38 * cam.s };
    const root = toScreen(MO.x, MO.y);
    moFrame = {
      actor: { id: 'mo', kind: 'actor', layer: canvas, bounds: body, height: body.height,
        face: { ...toScreen(x + 4, y + 2), width: 14 * cam.s, height: 12 * cam.s }, root, contact: { point: root, surface: root } },
      life: { id: 'mo', role: 'player', x: body.x + body.width / 2, y: body.y, height: body.height,
        state: st === 'won' ? 'celebrate' : st === 'lost' ? 'fail' : reaction && age < 0.7 ? (reaction.kind === 'reject' ? 'flinch' : 'work') : 'idle',
        action: reaction?.id, revision },
    };
  }

  function drawEnding(S, now) {
    const st = K.api.status();
    if (st === 'won') {
      for (let i = 0; i < 12; i++) { const x = 10 + i * 27; rect(x, 30, 6, 8, C.gold); glow(x + 3, 34, 16, now); }
    } else if (st === 'lost') {
      p.globalAlpha = 0.55; rect(0, 0, 320, 150, C.indigo); p.globalAlpha = 1;
    }
  }

  function draw(now) {
    const S = K.S;
    drawBackdrop(now);
    if (S.room < R.ROOMS.length) { drawAlcove(S, now); drawStair(S); drawDoor(S, now); drawWater(S, now); drawCorridor(S); }
    drawMo(S, now);
    drawEnding(S, now);
    g.fillStyle = C.indigo; g.fillRect(0, 0, cam.W, cam.H);
    g.imageSmoothingEnabled = false;
    g.drawImage(low, cam.ox, cam.oy, 320 * cam.s, 180 * cam.s);
    requestAnimationFrame(draw);
  }

  // ---- HTML controls on world objects ----
  const word = (ch) => {
    const [, , py, en] = R.CHARS[ch];
    return t(pinyin ? 'built' : 'built.nopinyin', { char: ch, pinyin: py, meaning: en });
  };
  function place(el, x, y, w, h) {
    const a = toScreen(x, y);
    Object.assign(el.style, { left: `${a.x}px`, top: `${a.y}px`, width: `${w * cam.s}px`, height: `${h * cam.s}px` });
  }
  function actionButton(id, cls, label) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = cls; b.dataset.gaAction = id;
    if (label) b.setAttribute('aria-label', label);
    return b;
  }
  function preview(b, key, delta, value) {
    const pv = document.createElement('span');
    pv.dataset.gaPreview = ''; pv.className = 'preview';
    const d = document.createElement('span');
    d.dataset.gaDelta = delta; d.dataset.gaValue = String(value);
    d.textContent = `${value > 0 ? '+' : ''}${value} ${t(`hud.${delta}`)}`;
    pv.append(d, ` · ${t(key)}`);
    b.append(pv);
  }
  function layout() {
    const S = K.S;
    const st = K.api.status();
    const legal = new Set(K.api.legalActions().map((a) => a.id));
    hotspots.replaceChildren(); radTray.replaceChildren(); compTray.replaceChildren(); hudActions.replaceChildren(); slots.replaceChildren();
    const playing = st === 'playing' && S.room < R.ROOMS.length;
    document.body.dataset.state = st;
    if (playing) {
      const room = R.ROOMS[S.room];
      const d = S.doors[S.door];
      for (const r of room.radicals) {
        const b = actionButton(`rad-${r}`, `tile rad${S.slot.rad === r ? ' chosen' : ''}`, `${r} ${t(`rad.${r}`)}`);
        b.dataset.gaWorldObject = `rad-${r}`;
        b.innerHTML = `<span class="glyph" lang="zh-CN">${r}</span><span class="sub">${t(`rad.${r}`)}</span>`;
        if (!S.turn && r === '氵') b.dataset.gaPrompt = b.dataset.gaAction;
        preview(b, 'preview.rad', 'oil', 0);
        radTray.append(b);
      }
      const counts = {};
      for (const c of S.satchel) counts[c] = (counts[c] || 0) + 1;
      for (const [c, n] of Object.entries(counts)) {
        const b = actionButton(`comp-${c}`, `tile comp${S.slot.comp === c ? ' chosen' : ''}`, c);
        b.dataset.gaWorldObject = `comp-${c}`;
        b.innerHTML = `<span class="glyph" lang="zh-CN">${c}</span>${n > 1 ? `<span class="count">×${n}</span>` : ''}`;
        if (S.turn === 1 && S.slot.rad && !compTray.childElementCount) b.dataset.gaPrompt = 'comp';
        preview(b, 'preview.comp', 'stones', -1);
        compTray.append(b);
      }
      // seal slots show what is placed; the seal itself takes the stones back
      const left = document.createElement('span'); left.className = 'slot'; left.lang = 'zh-CN'; left.textContent = S.slot.rad ?? '';
      const right = document.createElement('span'); right.className = 'slot'; right.lang = 'zh-CN'; right.textContent = S.slot.comp ?? '';
      place(left, SEAL.x - 15, SEAL.y - 2, 13, 14); place(right, SEAL.x + 2, SEAL.y - 2, 13, 14);
      slots.append(left, right);
      if (legal.has('clear')) {
        const b = actionButton('clear', 'hotspot labelled', t('action.clear'));
        b.innerHTML = `<span class="tag">${t('action.clear')} <span data-ga-limit="1/1">1/1</span></span>`;
        b.dataset.gaWorldObject = 'seal';
        place(b, SEAL.x - SEAL.r, SEAL.y - SEAL.r, SEAL.r * 2, SEAL.r * 2);
        hotspots.append(b);
      }
      const needText = document.createElement('p');
      needText.className = 'need';
      needText.textContent = t(`need.${d.need}`);
      place(needText, DOOR.x - 60, DOOR.y + DOOR.h - 2, DOOR.w + 120, 10);
      needText.style.height = 'auto';
      slots.append(needText);
      if (legal.has('stair')) {
        const b = actionButton('stair', 'ga-button', t('action.stair'));
        b.textContent = t('action.stair');
        preview(b, 'preview.stair', 'oil', S.room > 0 ? -2 : 0);
        hudActions.append(b);
      }
      if (legal.has('alcove')) {
        const label = t('action.alcove', { comp: S.alcove.comp });
        const b = actionButton('alcove', 'hotspot labelled', label);
        b.dataset.gaWorldObject = 'alcove';
        b.innerHTML = `<span class="tag" lang="en">${label} <span data-ga-limit="1/1">1/1</span></span>`;
        preview(b, 'preview.alcove', 'oil', -1);
        place(b, ALCOVE.x, ALCOVE.y, ALCOVE.w, ALCOVE.h);
        hotspots.append(b);
      }
      const next = document.createElement('p');
      next.className = 'corridor';
      next.textContent = `${t('hud.next')}: ${S.doors.slice(S.door).map((x) => t(`short.${x.need}`)).join(' → ')}`;
      place(next, 160, 31, 154, 8); next.style.height = 'auto';
      slots.append(next);
    }
    // speech bubble above Mo
    const bubble = document.createElement('div');
    bubble.className = 'bubble';
    bubble.textContent = reactionText() ?? t(S.line);
    if (S.lastAction) bubble.dataset.gaConfirmed = S.lastAction;
    const k = toScreen(MO.x, MO.y - 64);
    bubble.style.top = `${k.y}px`;
    bubble.hidden = st !== 'playing';
    bubbles.replaceChildren(bubble);
    const inset = bubble.offsetWidth / 2 + 6;
    bubble.style.left = `${Math.max(inset, Math.min(k.x, cam.W - inset))}px`;

    goal.textContent = !playing ? '' : S.slot.rad ? t('goal.comp', { rad: S.slot.rad }) : S.slot.comp ? t('goal.rad', { comp: S.slot.comp })
      : t('goal.room', { room: S.room + 1, door: S.door + 1, doors: S.doors.length });
    goal.hidden = !playing;
    clock.textContent = ''; clock.hidden = true;
    oilMeter.dataset.gaMax = S.maxOil; oilMeter.dataset.gaValue = S.oil;
    oilMeter.dataset.gaLevel = S.oil <= 2 ? 'danger' : 'ok';
    total.textContent = `${'●'.repeat(Math.max(0, S.oil))}${'○'.repeat(Math.max(0, S.maxOil - S.oil))}`;
    total.setAttribute('aria-label', `${S.oil}/${S.maxOil}`);
    warning.hidden = S.oil > 2 || !playing;
    result.hidden = st === 'playing';
    result.textContent = st === 'playing' ? '' : `${t(`ending.${st}`)} ${t('ending.stats', { built: S.built.length, stairs: S.stairs, oil: Math.max(0, S.oil) })}`;
    if (st === 'lost') result.dataset.gaCause = 'oil'; else delete result.dataset.gaCause;
    pinyinBtn.textContent = t(pinyin ? 'hud.pinyinOn' : 'hud.pinyinOff');
    pinyinBtn.setAttribute('aria-pressed', String(pinyin));
    if (st !== 'playing') {
      const retry = document.createElement('button');
      retry.className = 'ga-button'; retry.type = 'button';
      retry.setAttribute('data-ga-restart', ''); retry.setAttribute('data-ga-ui', 'restart');
      retry.textContent = t('action.retry');
      const after = document.createElement('button');
      after.className = 'ga-button'; after.type = 'button'; after.textContent = t('check.after');
      after.addEventListener('click', () => openCheck('after'));
      hudActions.replaceChildren(after, retry);
    }
  }
  function reactionText() {
    const e = reaction?.event;
    if (!e) return null;
    if (e.kind === 'open') return word(e.char);
    if (e.kind === 'reject' && e.reason === 'nofit') return t('reject.nofit', { char: e.char, meaning: R.CHARS[e.char][3], need: t(`short.${e.need}`) });
    if (e.kind === 'reject') return t('reject.nochar', { rad: e.rad, comp: e.comp });
    return null;
  }

  document.body.addEventListener('pointerdown', (e) => e.target.closest('[data-ga-action]')?.setAttribute('aria-pressed', 'true'));
  document.body.addEventListener('click', (e) => {
    const id = e.target.closest('[data-ga-action]')?.getAttribute('data-ga-action');
    if (e.target.closest('[data-ga-restart]')) K.api.reset(Number(params.get('seed')) || 1);
    else if (id) K.api.step(id);
  });
  pinyinBtn.addEventListener('click', () => { pinyin = !pinyin; store.set('lcs-pinyin', pinyin ? 'on' : 'off'); layout(); });

  // ---- events → staged reactions in the world ----
  const audio = window.AudioContext ? new AudioContext() : null;
  addEventListener('pointerdown', () => audio?.state === 'suspended' && audio.resume(), { once: true });
  addEventListener('keydown', () => audio?.state === 'suspended' && audio.resume(), { once: true });
  function tone(freqs, dur, type = 'sine', gain = 0.12) {
    if (!audio || audio.state !== 'running') return;
    const now = audio.currentTime;
    freqs.forEach((f, i) => {
      const o = audio.createOscillator(), v = audio.createGain();
      o.type = type; o.frequency.value = f;
      v.gain.setValueAtTime(0, now + i * 0.09); v.gain.linearRampToValueAtTime(gain, now + i * 0.09 + 0.01);
      v.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.09 + dur);
      o.connect(v).connect(audio.destination); o.start(now + i * 0.09); o.stop(now + i * 0.09 + dur + 0.05);
    });
  }
  const sound = {
    clack: () => tone([180], 0.08, 'square', 0.05),
    chime: () => tone([659, 784, 988, 1319], 0.9, 'sine', 0.1),
    thud: () => tone([110, 82], 0.25, 'triangle', 0.14),
    room: () => tone([523, 659, 784, 1047, 1319], 1.4, 'sine', 0.08),
  };
  K.on((ev, action) => {
    if (ev !== 'step') { reaction = null; layout(); return; }
    revision += 1;
    const S = K.S;
    const e = S.events.find((x) => ['open', 'reject', 'stair', 'alcove'].includes(x.kind));
    const start = window.GAPlayTime ? window.GAPlayTime() : performance.now();
    reaction = { id: action.id, kind: e?.kind ?? 'place', event: e, start, age: (now) => (still() ? 0.99 : (now - start) / 900) };
    layout();
    if (FAST) return;
    if (!e) sound.clack();
    else if (e.kind === 'open') {
      sound.chime();
      ceremony.innerHTML = `<span class="big" lang="zh-CN">${e.char}</span><span>${pinyin ? R.CHARS[e.char][2] + ' · ' : ''}${R.CHARS[e.char][3]}</span>`;
      ceremony.classList.remove('go'); void ceremony.offsetWidth; ceremony.classList.add('go');
    } else if (e.kind === 'reject') sound.thud();
    if (S.events.some((x) => x.kind === 'room')) setTimeout(sound.room, 500);
  });

  // ---- reading check (before / after), stored on this device ----
  const CHECK = ['河', '池', '他', '林', '休', '喝', '请', '晴'];
  const DISTRACT = ['法', '海', '你', '树', '吃', '妈', '好', '唱'];
  function options(ch, round) {
    const pool = [...CHECK, ...DISTRACT].filter((x) => x !== ch);
    const seedOf = (s) => [...s].reduce((a, c) => a * 31 + c.codePointAt(0), round === 'after' ? 7 : 3);
    const picks = pool.sort((a, b) => hash(seedOf(ch + a)) - hash(seedOf(ch + b))).slice(0, 3);
    return [ch, ...picks].sort((a, b) => hash(seedOf(a + round)) - hash(seedOf(b + round)));
  }
  const saved = () => { try { return JSON.parse(store.get('lcs-check') || '{}'); } catch { return {}; } };
  function openCheck(round) {
    const box = $('check');
    let i = 0, score = 0;
    const items = round === 'after' ? CHECK.slice().reverse() : CHECK.slice();
    $('check-title').textContent = t(`check.title.${round}`);
    $('check-done').hidden = true; $('check-close').hidden = true;
    box.hidden = false;
    function show() {
      const ch = items[i];
      $('check-progress').textContent = t('check.progress', { n: i + 1, total: items.length });
      $('check-char').textContent = ch;
      const opts = $('check-options');
      opts.replaceChildren(...options(ch, round).map((o) => {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'ga-button'; b.textContent = R.CHARS[o][3];
        b.addEventListener('click', () => {
          if (o === ch) score += 1;
          i += 1;
          if (i < items.length) show(); else finish();
        });
        return b;
      }));
      opts.querySelector('button')?.focus();
    }
    function finish() {
      const rec = saved(); rec[round] = { score, total: items.length, at: Date.now() };
      store.set('lcs-check', JSON.stringify(rec));
      $('check-char').textContent = ''; $('check-options').replaceChildren(); $('check-progress').textContent = '';
      const done = $('check-done'); done.hidden = false;
      done.textContent = t('check.done', { score, total: items.length }) +
        (rec.before && rec.after && round === 'after' ? ` ${t('check.compare', { before: rec.before.score, after: rec.after.score, total: items.length })}` : '');
      $('check-close').hidden = false; $('check-close').focus();
      readyStatus();
    }
    show();
  }
  $('check-close').addEventListener('click', () => { $('check').hidden = true; });
  $('check-before').addEventListener('click', () => openCheck('before'));
  function readyStatus() {
    const rec = saved();
    $('check-status').textContent = rec.before ? t('check.haveBefore', { before: rec.before.score, total: rec.before.total }) : t('check.needBefore');
  }
  readyStatus();

  addEventListener('resize', () => { resize(); layout(); });
  resize();
  K.api.reset(Number(params.get('seed')) || 1);
  window.__GA__ = K.api;
  window.__GA_ART_STAGE__ = () => ({ scene: 'temple-hall', subjects: moFrame ? [moFrame.actor] : [] });
  window.__GA_LIFE__ = () => ({ actors: moFrame ? [moFrame.life] : [] });
  layout();
  requestAnimationFrame(draw);
})();
