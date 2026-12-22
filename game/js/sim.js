'use strict';
/* 玩法。这里只算数，不碰画面：特效、声音、字幕都从 on 里的口子接出去，
   所以整局游戏可以脱离浏览器，用机器人飞快地试玩（见 game/tools/bot.mjs）。 */
const Sim = (() => {
  const D = DATA, K = D.SKILLS, MOBS = D.MOBS, TOTAL = D.TOTAL;
  const { PI, sin, cos, atan2, hypot, sqrt, min, max, floor, abs, exp, sign } = Math, TAU = PI * 2;
  const R = (a, b) => a + Math.random() * (b - a), pick = (a) => a[floor(Math.random() * a.length)];
  const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
  const turn = (a) => { a %= TAU; return a > PI ? a - TAU : a < -PI ? a + TAU : a; };
  const none = () => {};
  /** 接到外面去的口子 */
  const on = { sfx: none, kill: none, hit: none, fx: none, shake: none, wave: none, stop: none, say: none, mark: none, boss: none, act: none, swing: none, merit: none, item: none, scout: none, final: none, over: none };

  /** 同一个口子可以接好几个人：画面、声音、界面各听各的 */
  const listen = (name, fn) => { const prev = on[name]; on[name] = prev === none ? fn : (...a) => { prev(...a); fn(...a); }; };

  /** 分段线性插值：T 的每行第一个数是横坐标 */
  function table(T, k) {
    let i = 0; while (i < T.length - 2 && k >= T[i + 1][0]) i++;
    const a = T[i], b = T[i + 1], t = clamp((k - a[0]) / (b[0] - a[0]), 0, 1);
    return a.slice(1).map((v, j) => v + (b[j + 1] - v) * t);
  }

  // ═════════ 一局的状态 ═════════
  const P = { r: 15 };      // 悟空
  let st = {};              // 这一局的账
  let B = null;             // 魔头
  const W = {};             // 各样神通的当前状态
  const shots = [], rings = [], items = [], fires = [], gusts = [], twisters = [], rakes = [], booms = [];
  let purge = null, bottle = null, last = null, serial = 0;

  // 小妖有几千只，用一组平行的定长数组存
  const MAXE = 2600, F = () => new Float32Array(MAXE), I = () => new Int32Array(MAXE), U = () => new Uint8Array(MAXE);
  const E = { n: 0, x: F(), y: F(), vx: F(), vy: F(), kx: F(), ky: F(), hp: F(), flash: F(), cold: F(), ph: F(), tm: F(), dx: F(), dy: F(), orb: F(), burn: F(), fire: F(), sz: F(), type: U(), mode: U(), dead: U(), face: new Int8Array(MAXE), hit: I(), gust: I() };
  const cols = Object.values(E).filter((c) => ArrayBuffer.isView(c));
  const [RABBIT, WOLF, FOX, BOAR, DEER, TIGER, SCOUT] = [0, 1, 2, 3, 4, 5, 6];
  const SEEK = 0, WIND = 1, RUSH = 2, PARADE = 3, STAMPEDE = 4, FLEE = 5; // 小妖的行动方式

  // 功德（经验），满了就并进旧的里
  const MAXG = 460, G = { n: 0, x: new Float32Array(MAXG), y: new Float32Array(MAXG), v: new Float32Array(MAXG), s: new Float32Array(MAXG), fly: new Uint8Array(MAXG) };

  function reset(view) {
    Object.assign(P, { x: 0, y: 0, vx: 0, vy: 0, kx: 0, ky: 0, hp: 100, mhp: 100, inv: 1.5, face: 1, aim: 0, dash: 0, dcd: 0, ddx: 1, ddy: 0, giant: 0, big: 1, move: 0, down: 0, crush: 0 });
    st = { t: 0, kills: 0, act: 0, boss: 0, lv: 1, xp: 0, need: D.need(1), pending: 0, lives: 3, skills: { staff: 1 }, passives: {}, rerolls: 3, best: 0, merit: 0, dmg: {}, eventT: 13, scoutT: 20, peachT: 26, budget: 0, lowT: 0, bigT: 0, stash: 0, final: 0, over: false, won: false, spared: false, hard: false, vw: 1280, vh: 720, ...view };
    if (st.hard) st.lives = D.HARD.lives; room = clamp(Math.sqrt((st.vw * st.vh) / 9.2e5), 0.8, 1);
    E.n = G.n = 0; B = purge = bottle = last = null;
    for (const a of [shots, rings, items, fires, gusts, twisters, rakes, booms]) a.length = 0;
    Object.assign(W, { staff: { on: false, t: 0, dur: 0.3, a: 0, a0: 0, dir: 1, id: 1, cd: 0.35, len: 30, w: 8, n: 0, acc: 0, two: 0 }, clones: [], dogs: [], eyes: { cd: 1.5, t: 0, a: 0, tick: 0, n: 0 }, freeze: { cd: 1, r: 0, max: 0, x: 0, y: 0 }, mantra: { a: 0, pos: [] }, fan: { cd: 1 }, thunder: { cd: 0.8 }, fire: { x: 0, y: 0, t: 0, tick: 0, dps: 0 }, rake: { cd: 1 } });
    derive();
    for (let i = 0; i < 9; i++) pack(RABBIT, 7, i * 1.3 + 0.4, 250 + i * 30);
  }
  function derive() {
    const p = (k) => st.passives[k] || 0;
    Object.assign(st, { pow: 1 + 0.18 * p('mountain'), area: 1 + 0.12 * p('ruyi'), haste: 1 - 0.1 * p('ling'), spd: 212 * (1 + 0.1 * p('cloud')), dashCd: 2.4 * (1 - 0.18 * p('cloud')), armor: 0.1 * p('arm'), regen: 0.9 * p('peach'), reach: 78 * (1 + 0.45 * p('fish')), gain: 1 + 0.2 * p('fish') });
    P.mhp = 100 + 30 * p('arm');
  }
  const lvOf = (k) => st.skills[k] || 0;
  const hpK = () => D.hpMul(st.kills) * (st.hard ? D.HARD.hp : 1), dmgK = () => D.dmgMul(st.kills) * (st.hard ? D.HARD.dmg : 1) * room;
  let room = 1; // 视野小的（手机），妖怪少来一点、下手轻一点

  // ═════════ 网格：快速找出某处附近的小妖 ═════════
  const CELL = 48, GN = 72, gs = new Int32Array(GN * GN + 2), gi = new Int32Array(MAXE), ec = new Int32Array(MAXE);
  let gx0 = 0, gy0 = 0;
  const cellOf = (x, y) => clamp(floor((y - gy0) / CELL), 0, GN - 1) * GN + clamp(floor((x - gx0) / CELL), 0, GN - 1);
  function buildGrid() {
    gx0 = P.x - (GN * CELL) / 2; gy0 = P.y - (GN * CELL) / 2; gs.fill(0);
    for (let i = 0; i < E.n; i++) gs[(ec[i] = cellOf(E.x[i], E.y[i])) + 2]++;
    for (let c = 2; c < gs.length; c++) gs[c] += gs[c - 1];
    for (let i = 0; i < E.n; i++) gi[gs[ec[i] + 1]++] = i;
  }
  const crowd = (c) => gs[c + 1] - gs[c];
  /** 对 (x,y) 周围 r 以内的每只活妖调用 fn(序号, dx, dy, 距离平方) */
  function near(x, y, r, fn) {
    const q = r + 27, x0 = clamp(floor((x - q - gx0) / CELL), 0, GN - 1), x1 = clamp(floor((x + q - gx0) / CELL), 0, GN - 1), y0 = clamp(floor((y - q - gy0) / CELL), 0, GN - 1), y1 = clamp(floor((y + q - gy0) / CELL), 0, GN - 1);
    for (let cy = y0; cy <= y1; cy++) for (let c = cy * GN + x0, e = cy * GN + x1; c <= e; c++) for (let k = gs[c], z = gs[c + 1]; k < z; k++) {
      const i = gi[k]; if (E.dead[i]) continue;
      const dx = E.x[i] - x, dy = E.y[i] - y, d2 = dx * dx + dy * dy, rr = r + MOBS[E.type[i]].r; if (d2 < rr * rr) fn(i, dx, dy, d2);
    }
  }
  /** 挑一只妖多处的小妖；range 是离悟空的最远距离 */
  function thick(range, tries = 10) {
    let best = -1, bs = -1;
    for (let t = 0; t < tries && E.n; t++) { const i = floor(Math.random() * E.n); if (E.dead[i] || hypot(E.x[i] - P.x, E.y[i] - P.y) > range) continue; const s = crowd(ec[i]) + Math.random(); if (s > bs) { bs = s; best = i; } }
    return best;
  }

  // ═════════ 伤害 ═════════
  function hurt(i, dmg, kx, ky, src, quiet) {
    if (E.dead[i]) return;
    const m = MOBS[E.type[i]];
    dmg *= st.pow * R(0.9, 1.1) * (E.cold[i] > 0 ? 1.4 : 1);
    st.dmg[src] = (st.dmg[src] || 0) + min(dmg, E.hp[i]);
    E.hp[i] -= dmg; E.kx[i] += kx / m.m; E.ky[i] += ky / m.m;
    if (E.mode[i] === PARADE || (E.mode[i] === WIND && m.m < 10)) E.mode[i] = SEEK;
    if (E.hp[i] <= 0) kill(i, kx, ky, src);
    else if (!quiet) { E.flash[i] = 1; on.hit(E.x[i], E.y[i], dmg, false); }
  }
  function kill(i, kx, ky, src) {
    const t = E.type[i], m = MOBS[t], x = E.x[i], y = E.y[i];
    E.dead[i] = 1; st.kills++;
    if (src === 'staff') W.staff.n++;
    on.kill(i, kx, ky, src);
    drop(x, y, m.xp + min(4, st.stash)); st.stash = max(0, st.stash - 4);
    if (E.cold[i] > 0 && lvOf('freeze') === 5 && booms.length < 30) booms.push([x, y]);
    if (t === SCOUT) { item(st.kills < 1500 ? 'fish' : pick(['fish', 'pill', 'pill', 'mirror', 'mirror']), x, y); on.scout(null); }
    if (t === TIGER && Math.random() < 0.5) item(P.hp < P.mhp * 0.6 ? 'peach' : pick(['peach', 'fish', 'mirror']), x, y);
    if (st.peachT <= 0 && t < TIGER && (P.hp < P.mhp * 0.75 || Math.random() < 0.02)) { st.peachT = R(24, 36); item('peach', x, y); }
  }
  function hurtBoss(dmg, src, gap = 0) {
    if (!B || B.dead || B.s === 'enter') return;
    if (gap) { if ((B.gate[src] || 0) > st.t) return; B.gate[src] = st.t + gap; }
    dmg = min(B.hp, dmg * st.pow * R(0.9, 1.1) * B.soft);
    B.hp -= dmg; B.flash = 1; st.dmg[src] = (st.dmg[src] || 0) + dmg; on.hit(B.x + R(-40, 40), B.y - R(10, 70), dmg, true);
    if (B.hp <= 0) { B.dead = true; B.t = 1.5; shots.length = rings.length = 0; bottle = null; on.fx('bossdie', B.x, B.y, B.r); on.sfx('bossdie'); }
  }
  /** 一圈都挨打 */
  function blast(x, y, r, dmg, kb, src, o = {}) {
    let c = 0;
    near(x, y, r, (i, dx, dy, d2) => { const d = sqrt(d2) || 1; c++; if (o.stun) E.cold[i] = max(E.cold[i], o.stun); hurt(i, dmg, (dx / d) * kb, (dy / d) * kb, src, o.quiet); });
    if (B && hypot(B.x - x, B.y - y) < r + B.r) hurtBoss(dmg, src, o.gap || 0);
    return c;
  }
  /** 一条光挨打 */
  function ray(x, y, a, len, w, dmg, src) {
    const ux = cos(a), uy = sin(a);
    for (let i = 0; i < E.n; i++) {
      if (E.dead[i]) continue; const dx = E.x[i] - x, dy = E.y[i] - y, t = dx * ux + dy * uy; if (t < 0 || t > len) continue;
      if (abs(dy * ux - dx * uy) < w + MOBS[E.type[i]].r) hurt(i, dmg, ux * 60, uy * 60, src, true);
    }
    if (B) { const dx = B.x - x, dy = B.y - y, t = dx * ux + dy * uy; if (t > 0 && t < len + B.r && abs(dy * ux - dx * uy) < w + B.r) hurtBoss(dmg, src); }
  }

  /** 悟空挨打 */
  function ouch(dmg, x, y, push = 260) {
    if (P.inv > 0 || P.dash > 0 || P.giant > 0 || P.down || st.final || st.over) return false;
    dmg *= 1 - st.armor; P.hp -= dmg; P.inv = 0.55;
    const d = hypot(P.x - x, P.y - y) || 1; P.kx += ((P.x - x) / d) * push; P.ky += ((P.y - y) / d) * push;
    on.fx('ouch', P.x, P.y, dmg); on.sfx('hurt');
    if (P.hp <= 0) fall();
    else if (P.hp < P.mhp * 0.32 && st.t > st.lowT) { st.lowT = st.t + 26; on.say(pick(D.SAY.low)); }
    return true;
  }
  function fall() {
    if (st.lives > 0) { // 拔一根救命毫毛
      const n = 3 - st.lives--; P.hp = P.mhp * 0.7; P.inv = 3; shots.length = 0;
      on.fx('revive', P.x, P.y, 420); on.sfx('revive'); on.say(D.SAY.revive[st.hard ? 2 : n]);
      blast(P.x, P.y, 420, 60 * hpK(), 900, 'hair', { stun: 1.2 });
    } else { P.hp = 0; P.down = 1; st.over = true; on.fx('dead', P.x, P.y); on.sfx('dead'); on.over(false); }
  }

  // ═════════ 功德与掉落 ═════════
  function drop(x, y, v) {
    if (G.n >= MAXG) { const j = floor(Math.random() * G.n); G.v[j] += v; return; }
    const i = G.n++; G.x[i] = x + R(-8, 8); G.y[i] = y + R(-8, 8); G.v[i] = v; G.s[i] = 0; G.fly[i] = 0;
  }
  function item(kind, x, y) { items.push({ kind, x, y, t: 0 }); }
  function merits(dt) {
    const r2 = st.reach * st.reach; let got = 0;
    for (let i = G.n - 1; i >= 0; i--) {
      const dx = P.x - G.x[i], dy = P.y - G.y[i], d2 = dx * dx + dy * dy;
      if (!G.fly[i] && d2 < r2) G.fly[i] = 1;
      let gone = false;
      if (G.fly[i]) {
        const d = sqrt(d2) || 1; G.s[i] += 900 * dt; const s = min(d, (G.s[i] + 120) * dt); G.x[i] += (dx / d) * s; G.y[i] += (dy / d) * s;
        if (d < 24) { got += G.v[i]; gone = true; }
      } else if (d2 > 1.7e6) { st.stash += G.v[i]; gone = true; } // 落得太远的，慢慢补回来
      if (gone) { const j = --G.n; G.x[i] = G.x[j]; G.y[i] = G.y[j]; G.v[i] = G.v[j]; G.s[i] = G.s[j]; G.fly[i] = G.fly[j]; }
    }
    if (got) {
      st.merit += got; st.xp += got * st.gain; on.merit(got);
      while (st.xp >= st.need) { st.xp -= st.need; st.lv++; st.need = D.need(st.lv); st.pending++; }
    }
    for (let i = items.length - 1; i >= 0; i--) {
      const it = items[i]; it.t += dt; const d = hypot(P.x - it.x, P.y - it.y);
      if (d < 130 && it.t > 0.4) { it.x += ((P.x - it.x) / d) * 260 * dt; it.y += ((P.y - it.y) / d) * 260 * dt; }
      if (d < 34 && it.t > 0.4) { items.splice(i, 1); use(it.kind); }
    }
  }
  function use(kind) {
    on.item(kind); on.sfx(kind);
    if (kind === 'peach') P.hp = min(P.mhp, P.hp + P.mhp * 0.35);
    if (kind === 'fish') G.fly.fill(1, 0, G.n);
    if (kind === 'pill') { P.giant = 8; on.fx('giant', P.x, P.y); }
    if (kind === 'mirror') { on.fx('mirror', P.x, P.y); for (let i = 0; i < E.n; i++) if (inView(E.x[i], E.y[i], 30)) hurt(i, 62 * hpK(), R(-80, 80), R(-160, 0), 'mirror'); if (B) hurtBoss(B.mhp * 0.05, 'mirror'); }
  }
  const inView = (x, y, m = 0) => abs(x - P.x) < st.vw / 2 + m && abs(y - P.y) < st.vh / 2 + m;

  // ═════════ 悟空 ═════════
  function player(dt, inp) {
    const m = hypot(inp.x, inp.y), k = m > 1 ? 1 / m : 1, ix = inp.x * k, iy = inp.y * k;
    P.inv -= dt; P.dcd -= dt; P.move = m > 0.08 ? 1 : 0;
    if (P.move) { P.aim = atan2(iy, ix); if (abs(ix) > 0.15) P.face = sign(ix); }
    if (inp.dash && P.dcd <= 0 && !st.over) { P.dash = 0.2; P.dcd = st.dashCd; P.ddx = P.move ? cos(P.aim) : P.face; P.ddy = P.move ? sin(P.aim) : 0; P.inv = max(P.inv, 0.32); on.fx('dash', P.x, P.y); on.sfx('dash'); if (B && B.hook) { B.hook = 0; B.s = 'rest'; B.t = 1.6; } }
    if (P.dash > 0) {
      P.dash -= dt; const s = 1180; P.vx = P.ddx * s; P.vy = P.ddy * s;
      near(P.x, P.y, 34, (i, dx, dy) => { if (E.gust[i] === -1 - W.staff.id) return; E.gust[i] = -1 - W.staff.id; const side = sign(dx * -P.ddy + dy * P.ddx) || 1; hurt(i, 10 + st.lv * 1.2, -P.ddy * side * 380 + P.ddx * 160, P.ddx * side * 380 + P.ddy * 160, 'dash'); });
    } else { const s = st.spd * (P.giant > 0 ? 1.12 : 1), q = 1 - exp(-dt * 15); P.vx += (ix * s - P.vx) * q; P.vy += (iy * s - P.vy) * q; }
    P.x += (P.vx + P.kx) * dt; P.y += (P.vy + P.ky) * dt; const f = exp(-dt * 7); P.kx *= f; P.ky *= f;
    if (bottle) { const d = hypot(P.x - bottle.x, P.y - bottle.y), r = bottle.r - 16; if (d > r) { P.x = bottle.x + ((P.x - bottle.x) / d) * r; P.y = bottle.y + ((P.y - bottle.y) / d) * r; ouch(9, P.x * 2 - bottle.x, P.y * 2 - bottle.y, 200); } if ((bottle.t -= dt) <= 0) { on.fx('glass', bottle.x, bottle.y, bottle.r); on.sfx('shatter'); bottle = null; } }
    if (st.regen && P.hp > 0) P.hp = min(P.mhp, P.hp + st.regen * dt);
    if (P.giant > 0) { P.giant -= dt; if ((P.crush -= dt) <= 0) { P.crush = 0.12; blast(P.x, P.y, 62, 40 * hpK(), 420, 'giant', { quiet: true }); } if (P.giant <= 0) { P.inv = 1.2; on.fx('shrink', P.x, P.y); } }
    P.big += ((P.giant > 0 ? 2.5 : 1) - P.big) * (1 - exp(-dt * 7));
  }

  // ═════════ 小妖 ═════════
  function mobs(dt) {
    const spd = D.spdMul(st.kills) * (st.hard ? D.HARD.spd : 1), dm = dmgK(), kf = exp(-dt * 7.5), vq = 1 - exp(-dt * 6), pr = P.r * (P.giant > 0 ? 2 : 1);
    const far = st.vw / 2 + 280, fay = st.vh / 2 + 280, fight = P.hp > 0 && !st.over;
    st.budget = min(8, st.budget + dt * (1.5 + st.kills / 6500));
    for (let i = 0; i < E.n; i++) {
      if (E.dead[i]) continue;
      const m = MOBS[E.type[i]], t = E.type[i];
      if (E.flash[i] > 0) E.flash[i] -= dt * 7; if (E.orb[i] > 0) E.orb[i] -= dt;
      if (E.fire[i] > 0) { E.fire[i] -= dt; if ((E.burn[i] -= dt) <= 0) { E.burn[i] = 0.25; hurt(i, W.fire.dps * 0.25, 0, 0, 'fire', true); if (E.dead[i]) continue; } }
      let dx = P.x - E.x[i], dy = P.y - E.y[i]; const d = hypot(dx, dy) || 1; dx /= d; dy /= d;
      let vx = 0, vy = 0, v = m.v * spd * E.sz[i];
      if (E.cold[i] > 0) E.cold[i] -= dt;
      else {
        E.ph[i] += dt * v * 0.11; E.tm[i] -= dt; const mode = E.mode[i];
        if (mode === SEEK) {
          vx = dx; vy = dy;
          if (t === RABBIT) v *= 0.55 + 0.9 * max(0, sin(E.ph[i] * 0.9)); // 一蹦一蹦
          else if (t === FOX) { const w = sin(E.ph[i] * 0.32 + i) * (d > 90 ? 0.95 : 0.2); vx += -dy * w; vy += dx * w; } // 走之字
          else if (t === BOAR && E.tm[i] <= 0 && d < 330 && d > 90) { E.mode[i] = WIND; E.tm[i] = 0.55; }
          else if (t === DEER) { if (d < 250) { vx = -dx * 0.5 - dy * 0.8; vy = -dy * 0.5 + dx * 0.8; } if (E.tm[i] <= 0 && d < 470 && inView(E.x[i], E.y[i], -10)) { E.tm[i] = R(2.6, 4.8); if (st.budget >= 1 && shots.length < 150 && fight) { st.budget--; shoot(E.x[i], E.y[i] - 18, atan2(dy, dx) + R(-0.1, 0.1), 175, 9 * dm, 'paperShot'); } } }
          else if (t === TIGER && E.tm[i] <= 0 && d < 330) { E.mode[i] = WIND; E.tm[i] = 0.75; E.dx[i] = P.x; E.dy[i] = P.y; }
        } else if (mode === WIND) {
          if (E.tm[i] <= 0) { E.mode[i] = RUSH; if (t === TIGER) { E.tm[i] = 0.34; E.dx[i] = (E.dx[i] - E.x[i]) / 0.34; E.dy[i] = (E.dy[i] - E.y[i]) / 0.34; } else { E.tm[i] = 0.75; E.dx[i] = dx * 430; E.dy[i] = dy * 430; } }
        } else if (mode === RUSH) {
          vx = E.dx[i]; vy = E.dy[i]; v = 1;
          if (E.tm[i] <= 0) { E.mode[i] = SEEK; E.tm[i] = R(3, 6); if (t === TIGER) { on.fx('pounce', E.x[i], E.y[i], 86); if (hypot(P.x - E.x[i], P.y - E.y[i]) < 86) ouch(m.dmg * dm, E.x[i], E.y[i], 420); } }
        } else if (mode === PARADE || mode === STAMPEDE) { vx = E.dx[i]; vy = E.dy[i]; v = 1; if (E.tm[i] <= 0) E.mode[i] = SEEK; }
        else if (mode === FLEE) { // 小钻风：见人就跑，兜着圈子
          const a = atan2(-dy, -dx) + sin(st.t * 1.7 + E.ph[i] * 0.05) * 0.9 + (d > 420 ? 1.9 * E.dx[i] : 0); vx = cos(a); vy = sin(a); v *= d < 240 ? 1 : 0.62;
          if (E.tm[i] <= 0) { v = m.v * 1.5; vx = -dx; vy = -dy; if (!inView(E.x[i], E.y[i], 60)) { E.dead[i] = 2; on.scout(null); continue; } }
        }
      }
      E.vx[i] += (vx * v - E.vx[i]) * (E.mode[i] === RUSH ? 1 : vq); E.vy[i] += (vy * v - E.vy[i]) * (E.mode[i] === RUSH ? 1 : vq);
      if (E.cold[i] > 0) E.vx[i] = E.vy[i] = 0;
      let x = E.x[i] + (E.vx[i] + E.kx[i]) * dt, y = E.y[i] + (E.vy[i] + E.ky[i]) * dt; E.kx[i] *= kf; E.ky[i] *= kf;
      // 互相让一让
      if (E.mode[i] < PARADE) {
        const c = ec[i]; let seen = 0, px = 0, py = 0;
        for (let q = 0; q < 3 && seen < 9; q++) { const cc = q === 0 ? c : q === 1 ? c + (x - gx0 - (c % GN) * CELL > CELL / 2 ? 1 : -1) : c + (y - gy0 - floor(c / GN) * CELL > CELL / 2 ? GN : -GN); if (cc < 0 || cc >= GN * GN) continue; for (let k = gs[cc], z = min(gs[cc + 1], k + 14); k < z && seen < 9; k++) { const j = gi[k]; if (j === i || E.dead[j]) continue; const ax = x - E.x[j], ay = y - E.y[j], rr = (m.r + MOBS[E.type[j]].r) * 0.92, d2 = ax * ax + ay * ay; if (d2 < rr * rr && d2 > 0.01) { const q2 = sqrt(d2), w = ((rr - q2) / q2) * (MOBS[E.type[j]].m >= m.m ? 1 : 0.4); px += ax * w; py += ay * w; seen++; } } }
        if (seen) { const s = min(1, dt * 9); x += clamp(px * s, -5, 5); y += clamp(py * s, -5, 5); }
      }
      // 碰到悟空
      const ax = x - P.x, ay = y - P.y, dd = hypot(ax, ay) || 1, rr = m.r * 0.8 + pr;
      if (dd < rr && fight) { if (t !== SCOUT && P.dash <= 0) { if (E.cold[i] <= 0) ouch(m.dmg * dm, x, y, t === BOAR && E.mode[i] === RUSH ? 420 : 120); x = P.x + (ax / dd) * rr; y = P.y + (ay / dd) * rr; } }
      if (abs(vx * v) > 4) E.face[i] = vx > 0 ? 1 : -1;
      // 掉队的，从别处再冒出来
      if (E.mode[i] !== FLEE && (abs(x - P.x) > far || abs(y - P.y) > fay)) { if (E.mode[i] < PARADE) { const p = edge(90); x = p[0]; y = p[1]; E.vx[i] = E.vy[i] = 0; } else if (E.tm[i] < 0.1 || abs(x - P.x) > far * 1.9 || abs(y - P.y) > fay * 1.9) E.mode[i] = SEEK; }
      E.x[i] = x; E.y[i] = y;
    }
  }
  /** 屏幕外圈的一个点；悟空在跑的话，多半冒在他前头 */
  function edge(m, a) {
    if (a === undefined) a = P.move && Math.random() < 0.55 ? P.aim + R(-0.9, 0.9) : R(0, TAU);
    const c = cos(a), s = sin(a), hw = st.vw / 2 + m, hh = st.vh / 2 + m, k = min(hw / max(1e-3, abs(c)), hh / max(1e-3, abs(s))) * R(1, 1.16);
    return [P.x + c * k, P.y + s * k];
  }
  function spawn(type, x, y, mode = SEEK) {
    if (E.n >= MAXE || st.kills + E.n >= TOTAL - 1) return -1; // 总数到此为止，最后一只另有安排
    const i = E.n++, m = MOBS[type];
    for (const c of cols) c[i] = 0;
    E.type[i] = type; E.mode[i] = mode; E.x[i] = x; E.y[i] = y; E.hp[i] = m.hp * hpK(); E.sz[i] = R(0.92, 1.1); E.ph[i] = R(0, 60); E.tm[i] = R(0.6, 4); E.face[i] = x > P.x ? -1 : 1;
    return i;
  }
  function pack(type, n, a, dist) {
    const p = dist ? [P.x + cos(a) * dist, P.y + sin(a) * dist] : edge(R(50, 130), a), s = 16 + sqrt(n) * 15;
    for (let i = 0; i < n; i++) spawn(type, p[0] + R(-s, s), p[1] + R(-s, s));
  }
  function roll() { const w = table(D.MIX, st.kills); let r = Math.random() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < w.length; i++) if ((r -= w[i]) < 0) return i; return 0; }
  function compact() { for (let i = E.n - 1; i >= 0; i--) if (E.dead[i]) { const j = --E.n; if (i !== j) for (const c of cols) c[i] = c[j]; E.dead[j] = 0; } }

  // ═════════ 神通 ═════════
  function nearest(r) { let b = null, m = 1e12; near(P.x, P.y, r, (i, dx, dy, d2) => { if (d2 < m) { m = d2; b = atan2(dy, dx); } }); if (B && !B.dead && hypot(B.x - P.x, B.y - P.y) < r + B.r) b = atan2(B.y - P.y, B.x - P.x); return b; }
  /** 棒子从 a0 扫到 a1 */
  function sweep(a0, a1, L, dmg, kb) {
    const s = W.staff, lo = min(a0, a1) - 0.04, span = abs(a1 - a0) + 0.08, dir = sign(a1 - a0) || 1;
    const within = (dx, dy, r) => { const d = hypot(dx, dy); if (d < 40) return true; let a = (atan2(dy, dx) - lo) % TAU; if (a < 0) a += TAU; const tol = r / d; return a <= span + tol || a >= TAU - tol; };
    near(P.x, P.y, L, (i, dx, dy, d2) => { if (E.hit[i] === s.id || !within(dx, dy, MOBS[E.type[i]].r + s.w * 0.5)) return; E.hit[i] = s.id; const d = sqrt(d2) || 1, ux = dx / d, uy = dy / d; hurt(i, dmg, (ux * 0.75 - uy * dir * 0.75) * kb, (uy * 0.75 + ux * dir * 0.75) * kb, 'staff'); });
    if (B && B.hitId !== s.id) { const dx = B.x - P.x, dy = B.y - P.y; if (hypot(dx, dy) < L + B.r && within(dx, dy, B.r)) { B.hitId = s.id; hurtBoss(dmg * 1.5, 'staff'); } }
    for (let j = shots.length - 1; j >= 0; j--) { const q = shots[j], dx = q.x - P.x, dy = q.y - P.y; if (hypot(dx, dy) < L + 8 && within(dx, dy, 10)) { on.fx('clink', q.x, q.y); shots.splice(j, 1); } }
  }
  /** 一棒打完，记账 */
  function settle() { const s = W.staff; if (s.n) { on.swing(s.n); if (s.n > st.best) st.best = s.n; if (s.n >= 45 && st.t > st.bigT) { st.bigT = st.t + 70; on.say(pick(D.SAY.big)); } } s.n = 0; }
  const cast = {
    staff(dt, lv) {
      const s = W.staff, q = K.staff, big = P.giant > 0, L = q.L[lv] * st.area * (big ? 1.7 : 1), dmg = q.dmg[lv] * (big ? 2.5 : 1);
      s.w = q.W[lv] * (big ? 1.8 : 1); s.two = lv === 4 ? 1 : 0;
      if (lv === 4 || big) {
        s.on = true; s.len += (L - s.len) * (1 - exp(-dt * 9)); const a0 = s.a, half = lv === 4 ? PI : TAU;
        s.a += (s.dir * dt * TAU) / (0.66 * st.haste); s.acc += abs(s.a - a0); sweep(a0, s.a, s.len, dmg, 250); if (s.two) sweep(a0 + PI, s.a + PI, s.len, dmg, 250);
        if (s.acc > half) { s.acc -= half; settle(); s.id++; on.sfx('swing', 0.7); } s.wasBig = 1; return;
      }
      if (s.wasBig) { s.wasBig = 0; s.on = false; s.cd = 0.1; settle(); s.id++; }
      if (s.on) {
        s.t += dt / s.dur; const p = min(1, s.t), e = p < 0.5 ? 2 * p * p : 1 - 2 * (1 - p) * (1 - p), a = s.a0 + s.dir * s.arc * e;
        s.len = L * min(1, 0.3 + p * 4.5); sweep(s.a, a, s.len, dmg, 230 + lv * 20); s.a = a;
        if (p >= 1) { s.on = false; s.cd = q.gap[lv] * st.haste; settle(); }
      } else {
        s.len += (30 - s.len) * (1 - exp(-dt * 16)); s.cd -= dt;
        if (s.cd <= 0) { const a = nearest(L * 1.18); if (a !== null) { s.dir = -s.dir; s.on = true; s.t = 0; s.arc = q.arc[lv]; s.dur = 0.24 + s.arc * 0.018; s.a0 = s.a = a - (s.dir * s.arc) / 2; s.id++; s.n = 0; on.sfx('swing', 0.8 + lv * 0.08); } }
      }
    },
    clone(dt, lv) {
      const q = K.clone, A = W.clones; while (A.length < q.n[lv]) { const c = { x: P.x + R(-50, 50), y: P.y + R(-50, 50), vx: 0, vy: 0, t: R(0, 0.5), think: 0, tx: P.x, ty: P.y, a: R(0, TAU), spin: 0, face: 1, r: 0 }; A.push(c); on.fx('puff', c.x, c.y); }
      for (const c of A) {
        c.think -= dt; c.t -= dt; c.spin -= dt; c.r = q.r[lv] * st.area;
        if (hypot(c.x - P.x, c.y - P.y) > 700) { c.x = P.x + R(-60, 60); c.y = P.y + R(-60, 60); on.fx('puff', c.x, c.y); }
        if (c.think <= 0) { c.think = R(0.35, 0.7); if (B && !B.dead && Math.random() < 0.4) { const a = R(0, TAU); c.tx = B.x + cos(a) * B.r; c.ty = B.y + sin(a) * B.r; } else { const i = thick(520, 8); if (i >= 0) { c.tx = E.x[i]; c.ty = E.y[i]; } else { c.tx = P.x + R(-90, 90); c.ty = P.y + R(-90, 90); } } }
        const dx = c.tx - c.x, dy = c.ty - c.y, d = hypot(dx, dy) || 1, s = min(430, d * 7), f = 1 - exp(-dt * 9); c.vx += ((dx / d) * s - c.vx) * f; c.vy += ((dy / d) * s - c.vy) * f; c.x += c.vx * dt; c.y += c.vy * dt; if (abs(c.vx) > 20) c.face = sign(c.vx);
        if (c.t <= 0 && d < 60) { c.t = 0.66 * st.haste; c.spin = 0.3; blast(c.x, c.y, c.r, q.dmg[lv], 200, 'clone'); } if (c.spin > 0) c.a += dt * 21;
      }
    },
    eyes(dt, lv) {
      const s = W.eyes, q = K.eyes; s.len = q.len[lv] * st.area; s.w = q.w[lv] * st.area;
      if (lv === 4) { s.n = 4; s.t = 1; s.a += dt * 1.25; } else if (s.t > 0) { s.t -= dt / 0.8; s.a += (s.dir * q.arc[lv] * dt) / 0.8; } else {
        s.n = 0; if ((s.cd -= dt) > 0) return; const bins = new Float32Array(16); let c = 0; near(P.x, P.y, s.len, (i, dx, dy) => { bins[floor(((atan2(dy, dx) + TAU) % TAU) / TAU * 16) & 15]++; c++; }); if (!c && !B) return;
        let b = 0; for (let i = 1; i < 16; i++) if (bins[i] + bins[(i + 1) & 15] > bins[b] + bins[(b + 1) & 15]) b = i; let a = ((b + 1) / 16) * TAU; if (B && !B.dead && Math.random() < 0.7) a = atan2(B.y - P.y, B.x - P.x);
        s.cd = q.gap[lv] * st.haste; s.dir = Math.random() < 0.5 ? 1 : -1; s.a = a - (s.dir * q.arc[lv]) / 2; s.t = 1; s.n = 1; on.sfx('beam');
      }
      if ((s.tick -= dt) <= 0) { s.tick = 0.09; for (let j = 0; j < s.n; j++) ray(P.x, P.y - 20, s.a + (j * TAU) / s.n, s.len, s.w, q.dmg[lv], 'eyes'); }
    },
    freeze(dt, lv) {
      const s = W.freeze, q = K.freeze;
      if (s.r < s.max) { s.r = min(s.max, s.r + 1100 * dt); near(s.x, s.y, s.r, (i, dx, dy) => { if (E.gust[i] === s.id) return; E.gust[i] = s.id; E.cold[i] = max(E.cold[i], q.dur[lv]); E.flash[i] = 1; hurt(i, q.dmg[lv], 0, 0, 'freeze', true); }); if (B && hypot(B.x - s.x, B.y - s.y) < s.r + B.r) { B.slow = max(B.slow || 0, 1.4); hurtBoss(q.dmg[lv] * 3, 'freeze', 1); } }
      if ((s.cd -= dt) <= 0 && nearest(q.r[lv] * st.area * 0.8) !== null) { s.cd = q.gap[lv] * st.haste; s.x = P.x; s.y = P.y; s.r = 20; s.max = q.r[lv] * st.area; s.id = ++serial + 1e6; on.fx('freeze', P.x, P.y, s.max); on.sfx('freeze'); }
    },
    mantra(dt, lv) {
      const s = W.mantra, q = K.mantra, n = q.n[lv], z = 20 * q.s[lv] * st.area; s.a += dt * q.w[lv]; const r = q.R[lv] * st.area * (lv === 4 ? 1 + 0.42 * sin(st.t * 1.5) : 1); s.pos.length = 0;
      for (let j = 0; j < n; j++) { const a = s.a + (j * TAU) / n, x = P.x + cos(a) * r, y = P.y - 14 + sin(a) * r; s.pos.push([x, y, q.s[lv] * st.area]); near(x, y, z, (i, dx, dy) => { if (E.orb[i] > 0) return; E.orb[i] = 0.4; const ux = E.x[i] - P.x, uy = E.y[i] - P.y, d = hypot(ux, uy) || 1; hurt(i, q.dmg[lv], (ux / d) * 260, (uy / d) * 260, 'mantra'); }); if (B && hypot(B.x - x, B.y - y) < z + B.r) hurtBoss(q.dmg[lv], 'mantra', 0.2); for (let k = shots.length - 1; k >= 0; k--) if (hypot(shots[k].x - x, shots[k].y - y) < z + 6) { on.fx('clink', shots[k].x, shots[k].y); shots.splice(k, 1); } }
    },
    fan(dt, lv) {
      const s = W.fan, q = K.fan;
      if ((s.cd -= dt) <= 0) { const a = nearest(360); if (a !== null) { s.cd = q.gap[lv] * st.haste; for (let j = 0; j < (lv >= 2 ? 2 : 1); j++) gusts.push({ x: P.x, y: P.y, ux: cos(a + j * PI), uy: sin(a + j * PI), d: 20, w: q.w[lv] * st.area, dmg: q.dmg[lv], id: ++serial + 1e6, top: lv === 4 }); on.sfx('fan'); } }
    },
    thunder(dt, lv) {
      const s = W.thunder, q = K.thunder; if ((s.cd -= dt) > 0 || (!E.n && !B)) return; s.cd = q.gap[lv] * st.haste; const r = q.r[lv] * st.area; let c = 0;
      for (let j = 0; j < q.n[lv] * 5 && c < q.n[lv]; j++) {
        let x, y; if (B && !B.dead && c === 0) { x = B.x; y = B.y; } else { if (!E.n) break; const i = floor(Math.random() * E.n); if (E.dead[i] || !inView(E.x[i], E.y[i], -30)) continue; x = E.x[i]; y = E.y[i]; }
        c++; blast(x, y, r, q.dmg[lv], 120, 'thunder'); on.fx('bolt', x, y, r);
        if (lv === 4) { let hop = 0; near(x, y, 170, (i) => { if (hop < 3 && Math.random() < 0.35) { hop++; on.fx('arc', x, y, E.x[i], E.y[i]); hurt(i, q.dmg[lv] * 0.7, 0, 0, 'thunder'); } }); }
      }
      if (c) on.sfx('thunder', min(1, 0.5 + c * 0.1));
    },
    fire(dt, lv) {
      const s = W.fire, q = K.fire; s.t -= dt; s.dps = q.dps[lv];
      const lay = (x, y, hot) => { if (fires.length > 110) fires.shift(); fires.push({ x, y, r: q.r[lv] * st.area * R(0.85, 1.1), t: q.life[lv] * R(0.85, 1.1), max: q.life[lv], ph: R(0, 9), hot }); };
      if (hypot(P.x - s.x, P.y - s.y) > 30 || s.t <= 0) { s.x = P.x; s.y = P.y; s.t = 0.6; lay(P.x, P.y + 6, 1); if (lv === 4 && Math.random() < 0.75) { const a = R(0, TAU), d = R(60, 150); lay(P.x + cos(a) * d, P.y + sin(a) * d, 0); } }
      if ((s.tick -= dt) <= 0) { s.tick = 0.2; for (const f of fires) { near(f.x, f.y, f.r * 0.9, (i) => { E.fire[i] = 2; }); if (B && hypot(B.x - f.x, B.y - f.y) < f.r + B.r) hurtBoss(q.dps[lv] * 0.35, 'fire', 0.19); } }
    },
    rake(dt, lv) {
      const s = W.rake, q = K.rake; if ((s.cd -= dt) > 0) return; const spots = []; const r = q.r[lv] * st.area;
      for (let j = 0; j < q.n[lv]; j++) { let x, y; if (j === 0 && B && !B.dead) { x = B.x; y = B.y + 20; } else { const i = thick(400, 14); if (i < 0) break; x = E.x[i]; y = E.y[i]; } if (spots.some((p) => hypot(p[0] - x, p[1] - y) < r)) continue; spots.push([x, y]); rakes.push({ x, y, t: 0.5 + j * 0.16, r, dmg: q.dmg[lv] }); }
      if (spots.length) { s.cd = q.gap[lv] * st.haste; }
    },
    dog(dt, lv) {
      const q = K.dog, A = W.dogs; while (A.length < q.n[lv]) A.push({ x: P.x, y: P.y, t: 0, think: 0, tx: 0, ty: 0, face: 1, ph: R(0, 9), run: 0 });
      for (const c of A) {
        c.t -= dt; c.think -= dt; if (hypot(c.x - P.x, c.y - P.y) > 760) { c.x = P.x; c.y = P.y; }
        if (c.think <= 0) { c.think = 0.22; let best = -1, bs = -1e9; if (B && !B.dead) { c.tx = B.x; c.ty = B.y; c.on = 1; } else { for (let j = 0; j < 16 && E.n; j++) { const i = floor(Math.random() * E.n); if (E.dead[i]) continue; const d = hypot(E.x[i] - P.x, E.y[i] - P.y); if (d > 520) continue; const v = min(500, E.hp[i]) - hypot(E.x[i] - c.x, E.y[i] - c.y) * 0.12 + (E.type[i] >= TIGER ? 400 : 0); if (v > bs) { bs = v; best = i; } } if (best >= 0) { c.tx = E.x[best]; c.ty = E.y[best]; c.on = 1; } else { c.tx = P.x + R(-80, 80); c.ty = P.y + R(-80, 80); c.on = 0; } } }
        const dx = c.tx - c.x, dy = c.ty - c.y, d = hypot(dx, dy) || 1, s = min(q.v[lv], d * 9); c.x += (dx / d) * s * dt; c.y += (dy / d) * s * dt; c.run = s; c.ph += s * dt * 0.03; if (abs(dx) > 6) c.face = sign(dx);
        if (c.t <= 0 && c.on && d < (B ? B.r + 20 : 40)) { c.t = 0.3 * st.haste; blast(c.x, c.y, 34 * st.area, q.dmg[lv], 140, 'dog'); on.fx('bite', c.x, c.y); on.sfx('bark', 0.5); }
        for (let g = 0; g < G.n; g++) if (!G.fly[g] && abs(G.x[g] - c.x) < 74 && abs(G.y[g] - c.y) < 74) G.fly[g] = 1;
      }
    },
  };
  function weapons(dt) {
    for (const k in st.skills) cast[k](dt, st.skills[k] - 1);
    for (let i = gusts.length - 1; i >= 0; i--) { const g = gusts[i], s = 640 * dt; g.x += g.ux * s; g.y += g.uy * s; g.d += s; const w = g.w * (0.7 + g.d / 420); near(g.x, g.y, w, (j, dx, dy) => { if (E.gust[j] === g.id || abs(dx * g.ux + dy * g.uy) > 46) return; E.gust[j] = g.id; hurt(j, g.dmg, g.ux * 640, g.uy * 640, 'fan'); }); if (B && hypot(B.x - g.x, B.y - g.y) < w * 0.6 + B.r) hurtBoss(g.dmg * 1.4, 'fan', 0.6); for (let k = shots.length - 1; k >= 0; k--) if (hypot(shots[k].x - g.x, shots[k].y - g.y) < w) shots.splice(k, 1); if (g.d > 470) { gusts.splice(i, 1); if (g.top) { twisters.push({ x: g.x, y: g.y, vx: R(-90, 90), vy: R(-90, 90), t: 5.5, tick: 0, ph: R(0, 9) }); if (twisters.length > 7) twisters.shift(); } } }
    for (let i = twisters.length - 1; i >= 0; i--) { const w = twisters[i]; w.t -= dt; w.vx += (R(-1, 1) * 900 + (P.x - w.x) * 0.5) * dt; w.vy += (R(-1, 1) * 900 + (P.y - w.y) * 0.5) * dt; const v = hypot(w.vx, w.vy); if (v > 190) { w.vx *= 190 / v; w.vy *= 190 / v; } w.x += w.vx * dt; w.y += w.vy * dt; if ((w.tick -= dt) <= 0) { w.tick = 0.2; near(w.x, w.y, 62 * st.area, (j, dx, dy) => hurt(j, 21, -dx * 2.4 - dy * 5, -dy * 2.4 + dx * 5, 'fan', true)); if (B && hypot(B.x - w.x, B.y - w.y) < 60 + B.r) hurtBoss(21, 'fan'); } if (w.t <= 0) twisters.splice(i, 1); }
    for (let i = rakes.length - 1; i >= 0; i--) { const k = rakes[i]; if ((k.t -= dt) <= 0) { rakes.splice(i, 1); const c = blast(k.x, k.y, k.r, k.dmg, 300, 'rake', { stun: 0.45 }); on.fx('slam', k.x, k.y, k.r); on.sfx('slam', 0.8); if (c > 20) on.stop(0.03); } }
    for (let i = fires.length - 1; i >= 0; i--) if ((fires[i].t -= dt) <= 0) fires.splice(i, 1);
    if (booms.length) { const q = booms.splice(0, 18); for (const [x, y] of q) { on.fx('shard', x, y); near(x, y, 52, (i, dx, dy) => hurt(i, 24, dx * 4, dy * 4, 'freeze', true)); } }
  }

  // ═════════ 妖怪的弹丸与震波 ═════════
  function shoot(x, y, a, v, dmg, k = 'shot', t = 6) { if (shots.length < 260) shots.push({ x, y, vx: cos(a) * v, vy: sin(a) * v, a, dmg, k, t }); }
  function hazards(dt) {
    for (let i = shots.length - 1; i >= 0; i--) { const s = shots[i]; if (!s) continue; s.x += s.vx * dt; s.y += s.vy * dt; s.t -= dt; const hit = hypot(s.x - P.x, s.y + 6 - P.y) < 17 && P.dash <= 0 && ouch(s.dmg, s.x, s.y, 140); if (hit || s.t <= 0 || !inView(s.x, s.y, 220)) shots.splice(i, 1); }
    for (let i = rings.length - 1; i >= 0; i--) { const r = rings[i]; if (!r) continue; r.r += r.v * dt; if (abs(hypot(P.x - r.x, P.y - r.y) - r.r) < 20) ouch(r.dmg, r.x, r.y, 320); if (r.r > r.max) rings.splice(i, 1); }
    if (purge) { purge.r += 1000 * dt; near(purge.x, purge.y, purge.r, (i, dx, dy, d2) => { const d = sqrt(d2) || 1; E.hp[i] = 0.01; hurt(i, 1, (dx / d) * 500, (dy / d) * 500, 'light'); }); if (purge.r > 1500) purge = null; }
  }

  // ═════════ 魔头 ═════════
  function summon() {
    const d = D.BOSSES[st.boss], a = R(-0.5, 0.5) + (Math.random() < 0.5 ? 0 : PI), q = min(st.vw, st.vh) * 0.36 + 60;
    B = { d, key: d.key, x: P.x + cos(a) * q, y: P.y + sin(a) * q * 0.6, vx: 0, vy: 0, r: d.r, hp: d.hp * (st.hard ? D.HARD.hp : 1), mhp: d.hp * (st.hard ? D.HARD.hp : 1), s: 'enter', t: 0.5, n: 0, k: 0, flash: 0, open: 0, a: 0, gate: {}, soft: 1, slow: 0, hook: 0, eaten: 0, tx: 0, ty: 0, dead: false, age: 0 };
    blast(B.x, B.y, 260, 1e4, 700, 'light'); on.boss(d, B);
  }
  function boss(dt) {
    if (!B) return; const b = B; b.flash = max(0, b.flash - dt * 6); b.age += dt;
    if (b.dead) { if ((b.t -= dt) <= 0) { const k = st.boss++; B = null; purge = { x: b.x, y: b.y, r: 30 }; on.fx('purge', b.x, b.y); on.sfx('gong'); for (let i = 0; i < 26; i++) { const a = R(0, TAU), q = R(20, 130); drop(b.x + cos(a) * q, b.y + sin(a) * q, D.need(st.lv) / 11); } item('pill', b.x - 40, b.y); item('peach', b.x + 40, b.y); on.say(b.d.out); st.act = k + 1; on.act(st.act); st.eventT = 9; } return; }
    const h = dt * (b.slow > 0 ? 0.5 : 1); b.slow -= dt; b.t -= h;
    const dx = P.x - b.x, dy = P.y - b.y, d = hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, dm = dmgK(), go = (s, t) => { b.s = s; b.t = t; };
    const walk = (v) => { b.vx += (ux * v - b.vx) * min(1, h * 4); b.vy += (uy * v - b.vy) * min(1, h * 4); b.x += b.vx * h; b.y += b.vy * h; };
    b.soft = b.s === 'choke' || b.s === 'perch' || b.s === 'rest' ? 1.7 : 1;
    if (d > max(st.vw, st.vh) * 0.95 && !['dive', 'charge', 'leap'].includes(b.s)) { const p = edge(60, atan2(-dy, -dx)); b.x = p[0]; b.y = p[1]; }
    moves[b.key](b, h, { d, ux, uy, dm, go, walk });
    if (b.s !== 'enter' && b.s !== 'choke' && b.s !== 'perch' && !b.hook && hypot(P.x - b.x, P.y - b.y) < b.r * 0.82 + P.r) ouch(17 * dm, b.x, b.y, 460);
    near(b.x, b.y, b.r * 0.7, (i, ax, ay, d2) => { const q = sqrt(d2) || 1; E.x[i] += (ax / q) * 90 * dt; E.y[i] += (ay / q) * 90 * dt; }); // 小妖给大王让路
  }
  const moves = {
    lion(b, h, { d, ux, uy, dm, go, walk }) {
      const open = (v) => { b.open += (v - b.open) * min(1, h * 7); };
      if (b.s === 'enter') { if (b.t <= 0) go('walk', 1.4); }
      else if (b.s === 'walk') { walk(82); open(0); if (b.t <= 0) { const s = ['suck0', 'leap0', 'leap0', 'suck0', 'leap0'][b.n++ % 5]; go(s, s === 'suck0' ? 0.8 : 0.85); if (s === 'suck0') on.sfx('roar'); } }
      else if (b.s === 'suck0') { open(1); if (b.t <= 0) { go('suck', 3.1); b.eaten = 0; on.sfx('suck'); } }
      else if (b.s === 'suck') {
        open(1); if (d < 660 && P.dash <= 0 && P.giant <= 0) { const f = 62 + 128 * (1 - d / 660); P.x -= ux * f * h; P.y -= uy * f * h; }
        near(b.x, b.y, 600, (i, ax, ay, d2) => { const q = sqrt(d2) || 1, f = min(q, (110 + 60000 / (q + 120)) * h); E.x[i] -= (ax / q) * f + (ay / q) * f * 0.5; E.y[i] -= (ay / q) * f - (ax / q) * f * 0.5; if (q < 50 && MOBS[E.type[i]].m < 10) { b.eaten++; E.hp[i] = 0.01; hurt(i, 1, 0, 0, 'lion', true); } });
        if (d < b.r + 14 && ouch(26 * dm, b.x, b.y, 900)) b.t = 0; if (b.t <= 0) { go('spit', 1.0); b.k = 0; }
      } else if (b.s === 'spit') { open(0.6); const n = 12 + min(14, floor(b.eaten / 5)); if (b.k === 0 || (b.k === 1 && b.t < 0.55)) { for (let i = 0; i < n; i++) shoot(b.x, b.y + 40, (i / n) * TAU + b.k * 0.13, 185 + b.k * 45, 13 * dm); b.k++; on.sfx('spit'); on.shake(5); } if (b.t <= 0) { go('choke', 2.5); on.sfx('choke'); } }
      else if (b.s === 'choke') { open(0.25); if (b.t <= 0) go('walk', 1.5); }
      else if (b.s === 'leap0') { open(0.3); if (b.t > 0.32) { b.tx = P.x + P.vx * 0.2; b.ty = P.y + P.vy * 0.2; } if (b.t <= 0) { go('leap', 0.36); b.sx = b.x; b.sy = b.y; } }
      else if (b.s === 'leap') { const k = 1 - max(0, b.t) / 0.36; b.x = b.sx + (b.tx - b.sx) * k; b.y = b.sy + (b.ty - b.sy) * k; b.z = sin(k * PI) * 130; if (b.t <= 0) { b.z = 0; on.fx('slam', b.x, b.y, 135); on.sfx('slam'); on.shake(11); blast(b.x, b.y, 135, 200, 600, 'lion'); if (hypot(P.x - b.x, P.y - b.y) < 140) ouch(24 * dm, b.x, b.y, 620); for (let i = 0; i < 10; i++) shoot(b.x, b.y, (i / 10) * TAU, 160, 11 * dm); go('walk', 1.1); } }
    },
    elephant(b, h, { d, ux, uy, dm, go, walk }) {
      const face = atan2(uy, ux);
      if (b.s === 'enter') { if (b.t <= 0) go('walk', 1.2); }
      else if (b.s === 'walk') { walk(74); if (b.t <= 0) { const s = ['stomp', 'beam0', 'charge0', 'stomp', 'beam0', 'charge0', 'charge0'][b.n++ % 7]; b.k = 0; b.a = face; go(s, { stomp: 2.5, beam0: 1, charge0: 0.95 }[s]); if (s !== 'stomp') on.sfx('trumpet'); } }
      else if (b.s === 'stomp') { b.z = max(0, sin(((2.5 - b.t) / 0.72) * PI)) * 26; if (2.5 - b.t > (b.k + 1) * 0.72 && b.k < 3) { b.k++; rings.push({ x: b.x, y: b.y + 30, r: 50, v: 330, max: 720, dmg: 17 * dm }); on.fx('slam', b.x, b.y + 50, 120); on.sfx('slam'); on.shake(9); blast(b.x, b.y, 150, 150, 500, 'elephant'); } if (b.t <= 0) { b.z = 0; go('rest', 1.3); } }
      else if (b.s === 'beam0') { if (b.t > 0.24) b.a += turn(face - b.a) * min(1, h * 9); if (b.t <= 0) { go('beam', 2.5); on.sfx('pull'); } }
      else if (b.s === 'beam') {
        if (b.hook) { const v = 480 * h; P.x -= ux * v; P.y -= uy * v; P.vx = P.vy = 0; b.a = face; if (d < b.r + 26) { b.hook = 0; P.inv = 0; ouch(28 * dm, b.x, b.y, 1100); on.shake(13); on.fx('slam', P.x, P.y, 90); on.sfx('slam'); go('rest', 1.5); } }
        else { b.a += clamp(turn(face - b.a), -0.72 * h, 0.72 * h); const t = (P.x - b.x) * cos(b.a) + (P.y - b.y) * sin(b.a), q = abs((P.y - b.y) * cos(b.a) - (P.x - b.x) * sin(b.a)); if (t > 0 && t < 760 && q < 30 && P.inv <= 0 && P.dash <= 0 && P.giant <= 0) { b.hook = 1; b.t = 2; on.sfx('hook'); } }
        if (b.t <= 0) { b.hook = 0; go('rest', 1.4); }
      } else if (b.s === 'charge0') { if (b.t > 0.22) b.a += turn(face - b.a) * min(1, h * 9); if (b.t <= 0) { go('charge', 1.05); on.sfx('roar'); } }
      else if (b.s === 'charge') { b.x += cos(b.a) * 680 * h; b.y += sin(b.a) * 680 * h; blast(b.x, b.y, b.r, 400 * h, 700, 'elephant', { quiet: true }); if (b.t <= 0) go('rest', 1.2); }
      else if (b.s === 'rest') { b.vx = b.vy = 0; if (b.t <= 0) go('walk', 1.2); }
    },
    roc(b, h, { d, ux, uy, dm, go }) {
      const rage = b.hp < b.mhp * 0.55, face = atan2(uy, ux), aimTo = (a, k) => { b.a += turn(a - b.a) * min(1, h * k); };
      const dive0 = () => { b.a = atan2(P.y + P.vy * 0.24 - b.y, P.x + P.vx * 0.24 - b.x); go('dive0', rage ? 0.46 : 0.62); on.sfx('screech', 0.6); };
      if (b.s === 'enter') { aimTo(face, 5); if (b.t <= 0) go('circle', 1.4); }
      else if (b.s === 'circle') { const a = atan2(-uy, -ux) + h * 1.25, q = 330; const tx = P.x + cos(a) * q, ty = P.y + sin(a) * q, vx = (tx - b.x) * 5, vy = (ty - b.y) * 5, v = hypot(vx, vy), c = min(1, 640 / (v || 1)); b.x += vx * c * h; b.y += vy * c * h; aimTo(atan2(vy, vx), 8); if ((b.k -= h) <= 0) { b.k = rage ? 0.17 : 0.25; shoot(b.x, b.y, face + R(-0.25, 0.25), 215, 12 * dm, 'quill'); } if (b.t <= 0) { b.n = rage ? 5 : 3; if (rage && (b.jar || 0) < st.t) { b.jar = st.t + 26; bottle = { x: P.x, y: P.y, r: 215, t: 7 }; on.fx('bottle', P.x, P.y); on.sfx('bell'); on.say(['大鹏', '猴子，请入瓶。']); } dive0(); } }
      else if (b.s === 'dive0') { if (b.t <= 0) { go('dive', 0.52); b.k = 0; on.sfx('dive'); } }
      else if (b.s === 'dive') { b.x += cos(b.a) * 1750 * h; b.y += sin(b.a) * 1750 * h; blast(b.x, b.y, 60, 900 * h, 500, 'roc', { quiet: true }); if ((b.k -= h) <= 0) { b.k = 0.075; const s = Math.random() < 0.5 ? 1 : -1; shoot(b.x, b.y, b.a + (s * PI) / 2, 62, 11 * dm, 'quill', 2.6); } if (hypot(P.x - b.x, P.y - b.y) < 62) ouch(23 * dm, b.x, b.y, 560); if (b.t <= 0) { if (--b.n > 0) dive0(); else go('perch', 2.4); } }
      else if (b.s === 'perch') { aimTo(-PI / 2, 4); if (d > 300) { b.x += ux * 240 * h; b.y += uy * 240 * h; } if (b.t <= 0) { go('storm', 2.8); b.k = 0; b.w = R(0, TAU); on.sfx('screech'); } }
      else if (b.s === 'storm') { aimTo(face, 3); if ((b.k -= h) <= 0) { b.k = 0.13; b.w += 0.21; const n = rage ? 5 : 4; for (let i = 0; i < n; i++) shoot(b.x, b.y, b.w + (i / n) * TAU, 178, 12 * dm, 'quill'); } if (b.t <= 0) go('circle', R(1.6, 2.4)); }
    },
  };

  // ═════════ 调度：补妖、摆阵、请魔头 ═════════
  function director(dt) {
    const k = st.kills; st.peachT -= dt;
    for (const m of [40000, 30000, 20000, 10000, 5000, 1000, 100]) if (TOTAL - k <= m && !(st.mark <= m)) { st.mark = m; on.mark(m); }
    if (!B && !purge && st.boss < 3 && k >= D.BOSSES[st.boss].at) return summon();
    const pop = table(D.POP, k)[0] * room * (B ? 0.42 : 1) + min(60, st.t * 0.25); let lack = pop - E.n;
    if (lack > 0) { st.sp = (st.sp || 0) + dt * (lack * 1.5 + 6); while (st.sp >= 1 && lack > 0) { const n = min(lack, 3 + Math.random() * (4 + pop / 70), st.sp + 4) | 0 || 1; const t = roll(); pack(t, t === TIGER ? 1 : n); st.sp -= n; lack -= n; } }
    if ((st.scoutT -= dt) <= 0 && !B && k < TOTAL - 400) { st.scoutT = R(36, 50); const p = edge(20), i = spawn(SCOUT, p[0], p[1], FLEE); if (i >= 0) { E.tm[i] = 15; E.dx[i] = Math.random() < 0.5 ? 1 : -1; on.scout(pick(D.SAY.scout)); on.sfx('clap'); } }
    if ((st.eventT -= dt) <= 0 && !B) { st.eventT = R(15, 23); formation(pop); }
    if (k >= TOTAL - 1 && !E.n && !B && st.boss >= 3 && !st.final) { st.final = 1; purge = null; for (const a of [shots, rings, items, gusts, twisters, rakes, booms]) a.length = 0; for (const f of fires) f.t = min(f.t, 0.5); G.n = 0; Object.assign(W.staff, { on: false, two: 0 }); W.clones.length = W.dogs.length = W.mantra.pos.length = 0; W.eyes.n = 0; last = { x: P.x + 250 * P.face, y: P.y + 10, face: -P.face, t: 0 }; on.final(last); }
  }
  function formation(pop) {
    const k = st.kills, kind = pick(k < 900 ? ['ring', 'parade'] : k < 2600 ? ['ring', 'parade', 'herd'] : ['ring', 'parade', 'herd', 'herd']), n = clamp(pop * 0.35, 26, 460) | 0;
    if (kind === 'ring') { const r = hypot(st.vw, st.vh) * 0.42, t = k < 900 ? WOLF : pick([WOLF, FOX, RABBIT]), lap = max(18, floor((TAU * r) / 34)); for (let i = 0; i < n; i++) { const a = (i / min(n, lap)) * TAU, q = r + floor(i / lap) * 34; spawn(t, P.x + cos(a) * q, P.y + sin(a) * q); } on.fx('ring', P.x, P.y, r); on.sfx('horn'); }
    if (kind === 'parade') { // 打着灯笼列队巡山
      const a = pick([0, PI]) + R(-0.35, 0.35), ux = cos(a), uy = sin(a), side = R(-140, 140), w = 4 + floor(n / 60), v = 74, len = st.vw / 2 + 60; for (let i = 0; i < n; i++) { const c = (i % w) - (w - 1) / 2, q = floor(i / w), j = spawn(i % 9 === 4 ? BOAR : WOLF, P.x - ux * (len + q * 34) - uy * (c * 34 + side), P.y - uy * (len + q * 34) + ux * (c * 34 + side), PARADE); if (j < 0) break; E.dx[j] = ux * v; E.dy[j] = uy * v; E.tm[j] = 22; } on.sfx('clap'); }
    if (kind === 'herd') { const a = R(0, TAU), ux = cos(a), uy = sin(a), m = clamp(n * 0.3, 8, 64) | 0, p = edge(120, a + PI); on.fx('herd', P.x, P.y, a); on.sfx('horn'); for (let i = 0; i < m; i++) { const c = (i % 9) - 4, q = floor(i / 9), j = spawn(BOAR, p[0] - ux * (q * 60 + 420) - uy * (c * 56 + (q % 2) * 28), p[1] - uy * (q * 60 + 420) + ux * (c * 56 + (q % 2) * 28), STAMPEDE); if (j < 0) break; E.dx[j] = ux * 370; E.dy[j] = uy * 370; E.tm[j] = 5; } }
  }

  // ═════════ 一步 ═════════
  function step(dt, inp) {
    if (st.over && !P.down) return;
    st.t += dt; if (last) last.t += dt;
    if (!P.down) player(dt, inp); buildGrid(); mobs(dt);
    if (!P.down && !st.final) weapons(dt); else { W.staff.on = false; W.staff.two = 0; for (let i = fires.length - 1; i >= 0; i--) if ((fires[i].t -= dt) <= 0) fires.splice(i, 1); }
    boss(dt); hazards(dt); merits(dt); compact(); if (!P.down) director(dt);
  }

  // ═════════ 升级 ═════════
  function offer() {
    const pool = [], full = Object.keys(st.skills).length >= D.MAX_SKILLS, out = [];
    for (const k in K) { const lv = lvOf(k); if (lv ? lv < 5 : !full) pool.push({ kind: 'skill', key: k, lv: lv + 1, w: lv ? (k === 'staff' ? 1.7 : 1.35) : 1 }); }
    for (const k in D.PASSIVES) { const lv = st.passives[k] || 0; if (lv < D.MAX_PASSIVE) pool.push({ kind: 'passive', key: k, lv: lv + 1, w: 0.7 }); }
    const grab = (f) => { const c = pool.filter(f); let r = Math.random() * c.reduce((a, b) => a + b.w, 0); for (const p of c) if ((r -= p.w) < 0) { pool.splice(pool.indexOf(p), 1); out.push(p); return; } };
    if (st.lv <= 5 && !full) grab((p) => p.kind === 'skill' && p.lv === 1); // 前几级总给一样新神通
    while (out.length < 3 && pool.length) grab(() => true);
    while (out.length < 3) out.push({ kind: 'filler', key: 'filler', lv: 0 });
    return out.sort(() => Math.random() - 0.5);
  }
  function take(c) {
    st.pending = max(0, st.pending - 1);
    P.hp = min(P.mhp, P.hp + P.mhp * D.HEAL);
    if (c.kind === 'skill') st.skills[c.key] = c.lv;
    else if (c.kind === 'passive') { st.passives[c.key] = c.lv; const m = P.mhp; derive(); P.hp = min(P.mhp, P.hp + (P.mhp - m) + (c.key === 'peach' ? P.mhp * 0.3 : 0)); }
    else P.hp = min(P.mhp, P.hp + P.mhp * 0.5);
  }
  /** 最后一只小钻风：打，还是放 */
  function judge(spare) { if (st.final !== 1) return; st.final = 2; st.spared = spare; if (!spare) { st.kills++; on.fx('lastkill', last.x, last.y); } st.won = true; st.over = true; on.over(true); }

  /** 存档只记账，不记场上的妖怪；读回来时重新围上来 */
  const KEEP = ['t', 'kills', 'act', 'boss', 'lv', 'xp', 'pending', 'lives', 'hard', 'skills', 'passives', 'rerolls', 'best', 'merit', 'dmg', 'mark'];
  const save = () => ({ v: 1, hp: P.hp, ...Object.fromEntries(KEEP.map((k) => [k, st[k]])) });
  function load(s, view) { reset(view); for (const k of KEEP) if (s[k] !== undefined) st[k] = s[k]; st.need = D.need(st.lv); derive(); P.hp = clamp(s.hp || 50, 30, P.mhp); P.inv = 3; }

  return { reset, step, offer, take, judge, save, load, on, listen, P, E, W, G, shots, rings, items, fires, gusts, twisters, rakes, near, MODE: { SEEK, WIND, RUSH, PARADE, STAMPEDE, FLEE }, get st() { return st; }, get B() { return B; }, get purge() { return purge; }, get bottle() { return bottle; }, get last() { return last; } };
})();
if (typeof module !== 'undefined') module.exports = Sim;
