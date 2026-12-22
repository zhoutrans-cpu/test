'use strict';
/* 把 Sim 里的数字演成一台皮影戏：镜头、妖群、悟空、神通、魔头、碎屑和光。
   这里只读 Sim 的状态，不改它；唯一的例外，是告诉它现在能看见多大一块地方。 */
const Scene = (() => {
  const { spr, seg, num, put, hex, fade, fx, S, cam, view, post, WHITE } = GFX;
  const { E, G, W, P, MODE, shots, rings, items, fires, gusts, twisters, rakes } = Sim, MOBS = DATA.MOBS;
  const { PI, sin, cos, atan2, acos, hypot, sqrt, min, max, abs, exp, floor, ceil, sign } = Math, TAU = PI * 2, ADD = 255;
  const R = (a, b) => a + Math.random() * (b - a), clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
  const turn = (a) => { a %= TAU; return a > PI ? a - TAU : a < -PI ? a + TAU : a; };
  const ease = (dt, k) => 1 - exp(-dt * k);
  const ch = (a, b, t, s) => { const x = (a >>> s) & 255; return ((x + (((b >>> s) & 255) - x) * t) & 255) << s; };
  const mix = (a, b, t) => (ch(a, b, t, 0) | ch(a, b, t, 8) | ch(a, b, t, 16) | ch(a, b, t, 24)) >>> 0;
  /** 在原有透明度上再乘一道 */
  const dim = (c, a) => ((c & 0xffffff) | (((c >>> 24) * (a < 0 ? 0 : a > 1 ? 1 : a)) << 24)) >>> 0;
  const HIT = fx(0, 0.42), COLD = fx(0, 0, 1), RIM = fx(0, 1);
  const C = {
    ink: hex('#14070b'), gold: hex('#ffcf70'), pale: hex('#fff0c4'), flame: hex('#ff8a35'), ember: hex('#ff4a1c'), red: hex('#ff3a1e'), ice: hex('#cfe4ff'),
    jade: hex('#93f5dd'), bolt: hex('#c9d2ff'), violet: hex('#7f8cff'), ghost: hex('#46f0dc'), pink: hex('#ff5a86'), glass: hex('#c49bff'), mob: hex('#cfc7c6'), gone: hex('#4a1a1c'), char: hex('#24120f'),
    plumeA: hex('#e9b04a'), plumeB: hex('#7a3f1a'), sash: hex('#3fae97'), sashB: hex('#2a8576'), smoke: hex('#d9b48a'), cloud: hex('#e6c79a'), rim: hex('#ffe3a0'), tusk: hex('#c4bac6'),
  };
  let M = [];              // M[种类][步态] → 精灵
  let mode = 'title';      // title 片头 / play 开打 / end 收场
  let calm = false;        // 用户要求少晃动
  let time = 0;

  // ═════════ 碎屑：定长的环，满了就盖掉最老的 ═════════
  const NB = 2600, A32 = (v = 0) => new Float32Array(NB).fill(v), AIM = 1e3;
  const Q = { x: A32(), y: A32(), vx: A32(), vy: A32(), ay: A32(), k0: A32(), k1: A32(), t: A32(1), max: A32(1), rot: A32(), vr: A32(), drag: A32(), col: new Uint32Array(NB), fx: new Uint32Array(NB), s: new Array(NB).fill(null) };
  let qi = 0;
  /** 撒一粒：精灵, 位置, 速度, 下坠, 起止大小, 寿命, 颜色, 特效位, 转速（AIM 表示顺着速度方向）, 阻力 */
  function bit(s, x, y, vx, vy, ay, k0, k1, life, col, f = 0, vr = 0, drag = 1.5) {
    const i = qi; qi = (qi + 1) % NB;
    Q.s[i] = s; Q.x[i] = x; Q.y[i] = y; Q.vx[i] = vx; Q.vy[i] = vy; Q.ay[i] = ay; Q.k0[i] = k0; Q.k1[i] = k1; Q.t[i] = 0; Q.max[i] = life; Q.col[i] = col; Q.fx[i] = f; Q.vr[i] = vr; Q.drag[i] = drag; Q.rot[i] = vr && vr !== AIM ? R(0, TAU) : 0;
  }
  /** 一蓬火星 */
  function sparks(x, y, n, v, col, life = 0.4, a0 = 0, a1 = TAU) { for (let i = 0; i < n; i++) { const a = R(a0, a1), u = v * R(0.35, 1); bit(S.spark, x, y, cos(a) * u, sin(a) * u, 0, R(0.35, 0.75), 0.1, life * R(0.6, 1.2), col, ADD, AIM, 3.4); } }
  function puffs(x, y, n, v, k = 0.6, col = WHITE) { for (let i = 0; i < n; i++) { const a = R(0, TAU), u = v * R(0.3, 1); bit(S.puff, x, y, cos(a) * u, sin(a) * u * 0.7, -20, k * R(0.5, 0.9), k * R(1, 1.4), R(0.35, 0.7), col, 0, R(-2, 2), 4); } }
  const flashAt = (x, y, r, col, life = 0.25) => bit(S.glow, x, y, 0, 0, 0, r, r * 0.6, life, col, ADD);
  const ringAt = (x, y, r0, r1, col, life = 0.45, f = ADD) => bit(S.ring, x, y, 0, 0, 0, r0, r1, life, col, f);

  // ═════════ 被打飞的小妖 ═════════
  const NC = 620, B32 = () => new Float32Array(NC), K = { s: new Array(NC).fill(null), x: B32(), y: B32(), z: B32(), vx: B32(), vy: B32(), vz: B32(), rot: B32(), vr: B32(), sz: B32(), t: B32().fill(1), max: B32().fill(1), f: new Int8Array(NC), how: new Uint8Array(NC) };
  let ki = 0, quota = 0;
  const FLING = 0, BURN = 1, EATEN = 2, LIGHT = 3;
  function toss(i, vx, vy, vz, how, life) {
    const j = ki; ki = (ki + 1) % NC;
    K.s[j] = M[E.type[i]][(E.ph[i] * 0.25 | 0) & 1]; K.x[j] = E.x[i]; K.y[j] = E.y[i]; K.z[j] = 0; K.vx[j] = vx; K.vy[j] = vy; K.vz[j] = vz; K.rot[j] = 0; K.vr[j] = (vx >= 0 ? 1 : -1) * R(5, 15); K.sz[j] = E.sz[i]; K.t[j] = 0; K.max[j] = life; K.f[j] = E.face[i]; K.how[j] = how;
  }
  const seen = (x, y, m = 60) => abs(x - cam.x) < view.w / 2 / cam.z + m && abs(y - cam.y) < view.h / 2 / cam.z + m;
  function onKill(i, kx, ky, src) {
    const x = E.x[i], y = E.y[i], t = E.type[i], m = MOBS[t]; if (!seen(x, y)) return;
    // 灯灭：最后一点火光
    bit(S.glow, x + E.face[i] * 16, y - 36, 0, -26, 0, m.r > 16 ? 46 : 30, 4, 0.55, dim(C.flame, 0.75), ADD);
    if (quota > 90) return; quota++;
    const icy = E.cold[i] > 0 || src === 'freeze';
    if (icy) { for (let j = 0; j < 5; j++) bit(S['scrap' + j % 4], x + R(-9, 9), y - R(8, 44), R(-190, 190) + kx * 0.4, R(-240, 20) + ky * 0.3, 620, R(0.7, 1.3), 0.5, R(0.4, 0.75), C.ice, 0, R(-14, 14), 0.8); flashAt(x, y - 24, 34, dim(C.ice, 0.5), 0.2); return; }
    if (src === 'light') { toss(i, kx * 0.2, ky * 0.2, 60, LIGHT, 0.6); return; }
    if (src === 'lion' && Sim.B) { toss(i, 0, 0, 0, EATEN, 0.26); return; }
    if (src === 'fire' || src === 'eyes') { toss(i, R(-20, 20), -14, 0, BURN, 0.6); for (let j = 0; j < 3; j++) bit(S.glow, x + R(-12, 12), y - R(5, 40), R(-30, 30), R(-120, -50), -60, R(3, 6), 0.6, R(0.5, 0.9), C.flame, ADD); return; }
    const s = src === 'fan' ? 1.35 : src === 'staff' || src === 'giant' ? 1.25 : 0.95, w = 1 / sqrt(m.m);
    toss(i, (kx * s + R(-70, 70)) * (0.6 + 0.4 * w), (ky * s * 0.8 + R(-50, 50)) * (0.6 + 0.4 * w), R(170, 400) * (0.45 + 0.55 * w), FLING, R(0.55, 0.95));
    if (quota < 46) { const c = SCRAP[t]; for (let j = 0; j < 2; j++) bit(S['scrap' + (Math.random() * 4 | 0)], x, y - 26, kx * R(0.2, 0.9) + R(-90, 90), ky * R(0.2, 0.9) - R(40, 220), 700, R(0.5, 1), 0.4, R(0.4, 0.8), c, 0, R(-14, 14), 1); if (quota % 2) sparks(x, y - 24, 1, 320, C.pale, 0.28); }
  }
  const SCRAP = ['#57b8a4', '#a04a4e', '#8a55b0', '#6a5a9a', '#5a8ac0', '#d98a3a', '#7aa05a'].map((c) => hex(c));

  // ═════════ 别的一闪而过的东西 ═════════
  const bolts = [], numbers = [], ghosts = [], waves = [], cracks = [], swoosh = [], alerts = [], runaways = [];
  let glyphs = [];                 // 空中的大字（「定」）
  let shake = 0, hurtT = 0, flashT = 0, meritT = 0, meritN = 0, stretch = 0, scoutPos = null, hpT = 0, blinkT = 0;
  const wave = (x, y, k = 0.02, v = 900, life = 0.6) => { waves.push({ x, y, r: 20, k, k0: k, v, t: 0, life }); if (waves.length > 6) waves.shift(); };
  function zap(x0, y0, x1, y1, n, j, w, life) { const p = [[x0, y0]]; for (let i = 1; i < n; i++) { const q = i / n; p.push([x0 + (x1 - x0) * q + R(-j, j), y0 + (y1 - y0) * q + R(-j, j) * 0.4]); } p.push([x1, y1]); bolts.push({ p, w, t: 0, life }); if (bolts.length > 60) bolts.shift(); }
  const FX = {
    ouch(x, y) { hurtT = 1; blinkT = 0.55; hpT = 2.5; shake = max(shake, 9); sparks(x, y - 26, 10, 420, C.red, 0.4); },
    revive(x, y, r) { flashT = 0.55; shake = max(shake, 12); wave(x, y, 0.05, 1000, 0.8); ringAt(x, y, 30, r, C.gold, 0.7); ringAt(x, y, 10, r * 0.7, C.pale, 0.6); sparks(x, y - 26, 34, 900, C.gold, 0.7); flashAt(x, y - 30, 260, C.gold, 0.5); },
    dead(x, y) { flashT = 0.3; shake = max(shake, 18); wave(x, y, 0.04, 800, 0.8); sparks(x, y - 26, 26, 600, C.red, 0.7); },
    giant(x, y) { flashT = 0.3; shake = max(shake, 10); wave(x, y, 0.04); puffs(x, y, 16, 300, 1.4); ringAt(x, y, 20, 240, C.gold); },
    shrink(x, y) { puffs(x, y, 10, 180, 1); },
    mirror(x, y) { flashT = 0.8; wave(x, y, 0.05, 1300, 0.9); for (let i = 0; i < 26; i++) { const a = (i / 26) * TAU; bit(S.spark, x + cos(a) * 60, y - 30 + sin(a) * 60, cos(a) * 1500, sin(a) * 1500, 0, 3.4, 1.2, 0.55, C.pale, ADD, AIM, 1.2); } },
    dash(x, y) { puffs(x, y + 4, 5, 120, 0.7); ringAt(x, y, 8, 54, dim(C.gold, 0.7), 0.3); },
    glass(x, y, r) { wave(x, y, 0.03); for (let i = 0; i < 40; i++) { const a = (i / 40) * TAU; bit(S['scrap' + i % 4], x + cos(a) * r, y + sin(a) * r, cos(a) * R(60, 360), sin(a) * R(60, 360) - 120, 600, R(1, 2), 0.6, R(0.5, 0.9), C.glass, 0, R(-9, 9)); } },
    pounce(x, y, r) { shake = max(shake, 5); crack(x, y, r / 100); ringAt(x, y, 14, r * 1.1, C.ember, 0.35); puffs(x, y, 6, 200, 0.8, C.smoke); },
    clink(x, y) { sparks(x, y, 4, 260, C.jade, 0.25); flashAt(x, y, 26, C.jade, 0.14); },
    puff(x, y) { puffs(x, y - 14, 6, 110, 0.7); },
    freeze(x, y, r) { ringAt(x, y, 20, r, C.ice, 0.42); glyphs.push({ s: S.ding, x, y: y - 92, t: 0, k: 3.4 }); flashAt(x, y - 20, r * 0.8, dim(C.ice, 0.45), 0.4); wave(x, y, 0.014, 900, 0.4); },
    bolt(x, y, r) { const x0 = x + R(-90, 90); zap(x0, y - 560, x, y - 6, 9, 30, 30, 0.24); if (Math.random() < 0.6) zap(x + R(-20, 20), y - 200, x + R(-120, 120), y - R(20, 90), 4, 16, 13, 0.2); flashAt(x, y - 16, r * 1.3, dim(C.bolt, 0.45), 0.2); ringAt(x, y, 10, r, dim(C.bolt, 0.6), 0.28); sparks(x, y - 8, 4, 420, C.bolt, 0.3); },
    arc(x0, y0, x1, y1) { zap(x0, y0 - 20, x1, y1 - 20, 5, 14, 14, 0.2); },
    bite(x, y) { for (const s of [-1, 1]) bit(S.spark, x, y - 14 + s * 9, 60, s * -90, 0, 0.9, 0.2, 0.16, C.pale, ADD, AIM, 0); },
    slam(x, y, r) { shake = max(shake, 6); crack(x, y, r / 92); ringAt(x, y, 20, r * 1.15, C.pale, 0.35); flashAt(x, y - 10, r * 1.2, dim(C.flame, 0.7), 0.22); puffs(x, y, 7, r * 2.4, 0.9, C.smoke); wave(x, y, 0.014, 700, 0.4); },
    shard(x, y) { ringAt(x, y, 8, 52, dim(C.ice, 0.7), 0.25); sparks(x, y - 20, 4, 380, C.ice, 0.3); },
    bossdie(x, y) { flashT = 0.6; shake = max(shake, 16); wave(x, y, 0.05, 900, 0.9); sparks(x, y, 40, 900, C.pale, 0.8); },
    purge(x, y) { flashT = 0.9; shake = max(shake, 20); wave(x, y, 0.08, 1100, 1.1); ringAt(x, y, 40, 900, C.gold, 0.9); for (let i = 0; i < 70; i++) { const a = R(0, TAU), v = R(200, 1100); bit(S['scrap' + i % 4], x, y, cos(a) * v, sin(a) * v - 100, 500, R(1, 2.6), 0.6, R(0.7, 1.4), i % 3 ? C.gold : C.ember, 0, R(-12, 12), 1.6); } puffs(x, y, 14, 420, 1.6, C.smoke); if (lastBoss) { const d = lastBoss; runaways.push({ key: d.key, x, y, t: 0, dir: x > cam.x ? 1 : -1 }); lastBoss = null; } },
    bottle(x, y, r) { ringAt(x, y, r * 2, r, C.glass, 0.4); wave(x, y, 0.02, 600, 0.5); },
    ring(x, y, r) { ringAt(x, y, r * 1.2, r * 0.75, dim(C.red, 0.7), 1); },
    herd(x, y, a) { alerts.push({ x, y, a, t: 0 }); },
    lastkill(x, y) { sparks(x, y - 24, 18, 460, C.pale, 0.6); bit(S.glow, x, y - 36, 0, -20, 0, 90, 6, 1.4, C.flame, ADD); bit(S.scout1, x, y, 520, -420, 700, 1, 0.6, 1.2, C.mob, 0, 11, 0.4); wave(x, y, 0.03); },
  };
  let lastBoss = null;
  function crack(x, y, k) { cracks.push({ x, y, k, t: 0, rot: R(-0.5, 0.5), f: Math.random() < 0.5 ? 1 : -1 }); if (cracks.length > 18) cracks.shift(); }
  function onHit(x, y, dmg, big) {
    if (big) { if (numbers.length < 80) numbers.push({ x, y: y - 40, v: max(1, Math.round(dmg)), t: 0, vx: R(-50, 50), k: 1.3, big }); sparks(x, y, 2, 380, C.pale, 0.25); return; }
    if (!seen(x, y, 0) || numbers.length > 42 || (numbers.length > 18 && Math.random() < 0.6)) return;
    numbers.push({ x: x + R(-6, 6), y: y - 46, v: max(1, Math.round(dmg)), t: 0, vx: R(-36, 36), k: 0.92, big });
  }
  function onSwing(n) { if (n >= 24) { shake = max(shake, min(10, 3 + n / 40)); stretch = 1; wave(P.x, P.y, min(0.03, 0.006 + n / 9000), 1000, 0.45); } }

  // ═════════ 镜头 ═════════
  let zoom = 1, fx0 = 0, fy0 = 0, focus = null, seed = 0;
  /** 屏幕多大，就看见多大一块地方：横屏约 1280×720 世界单位，手机上拉近一些 */
  const base = () => max(0.68, sqrt((view.w * view.h) / 921600));
  function camera(dt, real) {
    const st = Sim.st, phone = min(view.w, view.h) < 560, far = 1 - (phone ? 0.12 : 0.2) * min(1, st.kills / 36000);
    zoom += (base() * far * (P.giant > 0 ? 0.88 : 1) * (focus ? focus.k || 1 : 1) - zoom) * ease(real, mode === 'end' ? 0.8 : focus ? 5 : 1.8);
    st.vw = view.w / zoom; st.vh = view.h / zoom;
    const end = mode === 'end', tx = focus ? focus.x : P.x + P.vx * 0.1, ty = focus ? focus.y : P.y - 24 + P.vy * 0.1 - (end ? st.vh * 0.24 : 0), k = ease(real, end ? 0.9 : focus ? 5 : 7); // 收场时抬头看天
    fx0 += (tx - fx0) * k; fy0 += (ty - fy0) * k; shake *= exp(-real * 7.5); seed += real * 34;
    const a = calm ? shake * 0.25 : shake; cam.z = zoom; cam.x = fx0 + sin(seed * 1.31) * a; cam.y = fy0 + cos(seed * 1.73) * a;
  }

  // ═════════ 每帧推进 ═════════
  function update(dt, real) {
    time += real; quota = 0;
    if (mode === 'title') { cam.z = zoom = base(); cam.x = fx0 = 0; cam.y = fy0 = 0; tint(real); return; }
    camera(dt, real); tint(real); hero.tick(dt);
    for (let i = 0; i < NB; i++) { if (Q.t[i] >= Q.max[i]) continue; Q.t[i] += dt; const d = max(0, 1 - Q.drag[i] * dt); Q.vx[i] *= d; Q.vy[i] = Q.vy[i] * d + Q.ay[i] * dt; Q.x[i] += Q.vx[i] * dt; Q.y[i] += Q.vy[i] * dt; if (Q.vr[i] !== AIM) Q.rot[i] += Q.vr[i] * dt; }
    for (let j = 0; j < NC; j++) {
      if (K.t[j] >= K.max[j]) continue; K.t[j] += dt;
      if (K.how[j] === EATEN && Sim.B) { const q = ease(dt, 14); K.x[j] += (Sim.B.x - K.x[j]) * q; K.y[j] += (Sim.B.y + 30 - K.y[j]) * q; continue; }
      K.x[j] += K.vx[j] * dt; K.y[j] += K.vy[j] * dt; K.z[j] += K.vz[j] * dt; K.vz[j] -= 1050 * dt; K.rot[j] += K.vr[j] * dt;
      if (K.z[j] < 0) { K.z[j] = 0; K.vz[j] *= -0.35; K.vx[j] *= 0.6; K.vy[j] *= 0.6; K.vr[j] *= 0.6; }
    }
    const age = (L, life) => { for (let i = L.length - 1; i >= 0; i--) { L[i].t += dt; if (L[i].t > (life || L[i].life)) L.splice(i, 1); } };
    age(bolts); age(numbers, 0.7); age(ghosts, 0.26); age(swoosh, 0.16); age(cracks, 2.6); age(alerts, 1.7); age(glyphs, 0.7); age(runaways, 3.4);
    for (const n of numbers) { n.x += n.vx * dt; n.y -= (70 - n.t * 60) * dt; }
    for (let i = waves.length - 1; i >= 0; i--) { const w = waves[i]; w.t += dt; w.r += w.v * dt; w.k = w.k0 * max(0, 1 - w.t / w.life); if (w.t > w.life) waves.splice(i, 1); }
    hurtT = max(0, hurtT - dt * 3); flashT = max(0, flashT - real * 3); stretch = max(0, stretch - dt * 3); hpT -= dt; blinkT -= dt;
    // 功德 +1
    if (meritN && (meritT -= dt) <= 0) { meritT = 0.32; meritN = 0; bit(S.nplus, P.x + R(-16, 16), P.y - 84 * P.big, R(-8, 8), -62, 0, 0.9, 1, 0.8, WHITE, 0, 0, 0.6); }
    if (mode !== 'end') { motes(dt); return; }
    if ((starT -= real) <= 0) { starT = R(0.6, 2); meteors.push({ x: cam.x + R(-0.3, 0.6) * Sim.st.vw, y: cam.y - R(0.18, 0.46) * Sim.st.vh, v: R(620, 980), t: 0 }); }
    for (let i = meteors.length - 1; i >= 0; i--) if ((meteors[i].t += real) > 0.75) meteors.splice(i, 1);
  }
  let starT = 1; const meteors = [];
  function sky2() { for (const m of meteors) { const k = sin((m.t / 0.75) * PI), d = m.v * m.t, x = m.x - d, y = m.y + d * 0.42, L = 170 * k; seg(S.line, x + L, y - L * 0.42, x, y, 7, dim(C.pale, k), ADD); spr(S.glow, x, y, 11 * k, 0, C.pale, ADD); } }

  // ═════════ 天色 ═════════
  let act = -1, decoOld = [], deco = [], decoT = 1, dawn = 0, night = 0;
  const sky = { c0: [0, 0, 0], c1: [0, 0, 0], c2: [0, 0, 0] };
  const DECO = ['#7a525a', '#4a6a74', '#84503c', '#6e5068'].map((c) => hex(c));
  function tint(real) {
    const st = Sim.st, k = mode === 'title' ? 0 : min(3, st.act), A = DATA.ACTS[k];
    if (k !== act) { decoOld = act < 0 ? A.decor : deco; deco = A.decor; decoT = act < 0 ? 1 : 0; const first = act < 0 || k < act; act = k; if (first) for (const c of ['c0', 'c1', 'c2']) sky[c] = [...A[c]]; }
    decoT = min(1, decoT + real * 0.7);
    for (const c of ['c0', 'c1', 'c2']) for (let i = 0; i < 3; i++) post[c][i] = sky[c][i] += (A[c][i] - sky[c][i]) * ease(real, 0.7);
    const left = mode === 'title' ? 1 : 1 - st.kills / DATA.TOTAL;
    post.left += (left - post.left) * ease(real, mode === 'title' ? 3 : 1.4);
    night += ((mode === 'end' ? 1 : 0) - night) * ease(real, mode === 'end' ? 0.75 : 3); post.night = night;
    dawn += ((mode === 'play' && k === 3 ? 0.1 + 0.24 * clamp((st.kills - 33000) / 15000, 0, 1) : 0) - dawn) * ease(real, 1);
    post.dawn = dawn; post.hurt = hurtT * hurtT; post.flash = (calm ? 0.35 : 1) * flashT * flashT * 0.8; post.gray += ((P.down && mode === 'play' ? 0.9 : 0) - post.gray) * ease(real, 2.4);
    post.waves = waves; const b = Sim.B, l = post.lens; let s = 0;
    if (mode === 'play' && b && b.key === 'lion') { s = b.s === 'suck' ? 1 : b.s === 'suck0' ? 0.35 : 0; l[0] = b.x; l[1] = b.y + 16; l[2] = 380; }
    l[3] += (s - l[3]) * ease(real, 5);
  }

  // ═════════ 地景：按格子散列，走到哪儿铺到哪儿 ═════════
  const hash = (i, j, k) => { let h = (Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(k, 1274126177)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  function ground() {
    const hw = view.w / 2 / cam.z, hh = view.h / 2 / cam.z, dk = mix(DECO[act < 0 ? 0 : act], hex('#1c2350'), night);
    const cell = (w, h, m, fn) => { for (let j = floor((cam.y - hh - m) / h); j * h < cam.y + hh + m; j++) for (let i = floor((cam.x - hw - m) / w); i * w < cam.x + hw + m; i++) fn(i, j); };
    cell(130, 110, 40, (i, j) => {
      const h = hash(i, j, 1), x = (i + hash(i, j, 2)) * 130, y = (j + hash(i, j, 3)) * 110;
      if (h < 0.34) spr(S.glow, x, y, 90, 0, dim(C.ink, 0.4), 0, 1, 26);
      if (h > 0.3) spr(S['scrap' + ((h * 97) & 3)], x, y, 0.35 + hash(i, j, 4) * 0.6, h * 20, dim(dk, 0.55), 0, 1, 0.3);
    });
    const list = decoT < 0.5 ? decoOld : deco, a = abs(decoT * 2 - 1) * (1 - night * 0.7);
    cell(430, 330, 190, (i, j) => {
      const h = hash(i, j, 11); if (h > 0.62) return;
      const s = S[list[floor(hash(i, j, 12) * list.length)]], x = (i + 0.2 + hash(i, j, 13) * 0.6) * 430, y = (j + 0.3 + hash(i, j, 14) * 0.6) * 330, k = 0.55 + hash(i, j, 15) * 0.5;
      spr(S.glow, x, y + 4, 120 * k, 0, dim(C.ink, 0.65 * a), 0, 1, 30 * k); spr(s, x, y, k, (hash(i, j, 16) - 0.5) * 0.24, dim(dk, 0.62 * a), 0, h < 0.31 ? 1 : -1);
    });
    for (const c of cracks) spr(S.crack, c.x, c.y, c.k, c.rot, dim(WHITE, min(1, (2.6 - c.t) * 1.2)), 0, c.f);
  }
  /** 空中飘的火星子：随灯海一起变少，天亮后变成金尘 */
  let moteT = 0;
  function motes(dt) {
    if ((moteT -= dt) > 0) return; moteT = 0.05; const hw = view.w / 2 / cam.z, hh = view.h / 2 / cam.z;
    bit(S.glow, cam.x + R(-hw, hw), cam.y + R(-hh, hh) + 60, R(-14, 14), R(-46, -14), 0, R(1.6, 3.4), 0.6, R(1.4, 3), dim(Math.random() < post.left ? C.ember : C.gold, 0.8), ADD, 0, 0.1);
  }

  // ═════════ 妖群：按脚底的高低排队，近的盖住远的 ═════════
  const NK = 320, headOf = new Int16Array(NK), nextOf = new Int16Array(2600);
  function mobs(t) {
    const hw = view.w / 2 / cam.z + 60, y0 = cam.y - view.h / 2 / cam.z - 40, h = view.h / cam.z + 150, x0 = cam.x; headOf.fill(-1); scoutPos = null;
    for (let i = 0; i < E.n; i++) {
      if (E.type[i] === 6) scoutPos = [E.x[i], E.y[i], i];
      const q = ((E.y[i] - y0) / h) * NK; if (q < 0 || q >= NK || abs(E.x[i] - x0) > hw) continue; const b = q | 0; nextOf[i] = headOf[b]; headOf[b] = i;
    }
    for (let b = 0; b < NK; b++) for (let i = headOf[b]; i >= 0; i = nextOf[i]) {
      const ty = E.type[i], ph = E.ph[i], k = E.sz[i], cold = E.cold[i] > 0; let x = E.x[i], y = E.y[i], r = cold ? 0 : sin(ph * 0.8) * 0.07, col = C.mob, f = E.flash[i] > 0.25 ? HIT : 0;
      if (ty === 0 && !cold) y -= abs(sin(ph * 0.9)) * 9;
      if (E.mode[i] === MODE.WIND) { x += sin(t * 60 + i) * 2.4; col = C.flame; r -= 0.14 * E.face[i]; } else if (E.mode[i] === MODE.RUSH || E.mode[i] === MODE.STAMPEDE) r = 0.16 * E.face[i];
      if (cold) f |= COLD;
      spr(M[ty][(ph * 0.25 | 0) & 1], x, y, k, r, col, f, E.face[i]);
      if (cold) spr(S.ding, x + 2, y - MOBS[ty].r * 2.1 - 6, 0.82 + (MOBS[ty].r > 20 ? 0.5 : 0), 0.06, WHITE, 0);
      if (E.fire[i] > 0) { const u = t * 9 + i; spr(S.ember, x + sin(u) * 3, y - 16, k * 11, sin(u * 1.3) * 0.2, dim(WHITE, 0.85), 60, 1, k * (15 + sin(u * 2) * 4)); }
    }
  }
  function flung() {
    for (let j = 0; j < NC; j++) {
      const p = K.t[j] / K.max[j]; if (p >= 1) continue; const r = K.rot[j], k = K.sz[j], how = K.how[j];
      if (how === FLING) { const a = p < 0.55 ? 1 : 1 - (p - 0.55) / 0.45; spr(K.s[j], K.x[j] - sin(r) * 24, K.y[j] - 24 - K.z[j] + cos(r) * 24, k, r, dim(mix(C.mob, C.gone, min(1, p * 1.7)), a), p < 0.1 ? HIT : 0, K.f[j]); }
      else if (how === BURN) spr(K.s[j], K.x[j], K.y[j], k, 0, dim(mix(C.flame, C.char, min(1, p * 2.4)), 1 - p * p), p < 0.12 ? HIT : 0, K.f[j], k * (1 - p * 0.55));
      else if (how === EATEN) spr(K.s[j], K.x[j], K.y[j], k * (1 - p), p * 6, C.mob, 0, K.f[j]);
      else spr(K.s[j], K.x[j], K.y[j] - p * 30, k * (1 + p * 0.2), 0, dim(C.gold, 1 - p), fx(1, 1), K.f[j]);
    }
  }

  // ═════════ 悟空 ═════════
  const WK = 0.58, L1 = 20 * WK, L2 = 20.5 * WK;
  const hero = (() => {
    const v = { flip: 1, lean: 0, bob: 0, sa: -2.3, sl: 46, sw: 6, swept: 0, puff: 0 };
    const strand = (n, len) => ({ p: Array.from({ length: n }, () => [0, 0]), len });
    const tails = [strand(11, 6.4), strand(11, 6.4), strand(9, 5.6), strand(8, 5)];
    let fresh = true;
    /** 每一节朝自己该去的方向靠，越靠后跟得越慢 */
    function follow(s, x, y, k, dir, stiff, dt) {
      const p = s.p; p[0][0] = x; p[0][1] = y;
      for (let i = 1; i < p.length; i++) { const a = dir(i), q = fresh ? 1 : ease(dt, stiff - i * 1.15), tx = p[i - 1][0] + cos(a) * s.len * k, ty = p[i - 1][1] + sin(a) * s.len * k; p[i][0] += (tx - p[i][0]) * q; p[i][1] += (ty - p[i][1]) * q; const dx = p[i][0] - p[i - 1][0], dy = p[i][1] - p[i - 1][1], d = hypot(dx, dy) || 1, m = s.len * k * 1.5; if (d > m) { p[i][0] = p[i - 1][0] + (dx / d) * m; p[i][1] = p[i - 1][1] + (dy / d) * m; } }
    }
    function strip(s, w0, w1, ca, cb, k, a) {
      const p = s.p, n = p.length - 1;
      for (let j = 0; j < 2; j++) for (let i = 0; i < n; i++) { const w = (w0 + (w1 - w0) * (i / n)) * k + (j ? 0 : 1.7); seg(S.box, p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], w, j ? dim(i & 1 ? cb : ca, a) : dim(C.ink, a)); }
    }
    function arm(sx, sy, hx, hy, bend, k, fl, col, f) {
      let dx = hx - sx, dy = hy - sy, d = hypot(dx, dy) || 1; const a = L1 * k, b = L2 * k, m = a + b - 0.4; if (d > m) { hx = sx + (dx / d) * m; hy = sy + (dy / d) * m; dx = hx - sx; dy = hy - sy; d = m; }
      const q = atan2(dy, dx) + bend * acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1)), ex = sx + cos(q) * a, ey = sy + sin(q) * a;
      spr(S.wkUpper, sx, sy, k, q - PI / 2, col, f, fl); spr(S.wkFore, ex, ey, k, atan2(hy - ey, hx - ex) - PI / 2, col, f, fl);
    }
    function rod(cx, cy, a, len, tail, w, col, f, glow) {
      const c = cos(a), s = sin(a), x0 = cx - c * tail, y0 = cy - s * tail, x1 = cx + c * len, y1 = cy + s * len, k = w / 13;
      if (glow) seg(S.line, x0, y0, x1, y1, w * 4, dim(C.gold, glow), ADD);
      seg(S.box, x0, y0, x1, y1, w + 2.4, col === WHITE ? C.ink : col, f); seg(S.shaft, x0, y0, x1, y1, w, col, f);
      const e = 11 * k; spr(S.cap, x1 - c * e, y1 - s * e, k * 1.08, a, col, f); spr(S.cap, x0 + c * e, y0 + s * e, k * 1.08, a + PI, col, f);
      if (w > 12 && len > 90) { const up = c < 0 ? PI : 0, q = min(1.5, k * 0.9); spr(S.word, cx + c * len * 0.53, cy + s * len * 0.53, q, a + up, col, f); if (tail > 60) spr(S.word, cx - c * tail * 0.53, cy - s * tail * 0.53, q, a + up, col, f); }
    }
    function tick(dt) {
      const s = W.staff, lv = Sim.st.skills.staff || 1; v.flip += (P.face - v.flip) * ease(dt, 24); v.lean += (clamp(P.vx / 950, -0.42, 0.42) - v.lean) * ease(dt, 12);
      const two = s.two, on = s.on && !P.down;
      if (on) { v.swept += abs(turn(s.a - v.sa)); v.sa = s.a; v.sl = max(40, s.len); v.sw += (5 + s.w * 0.86 - v.sw) * ease(dt, 20); v.on = 1; } else {
        if (v.on) { swoosh.push({ a: v.sa, len: v.sl, dir: s.dir, t: 0, lv, k: min(1, v.swept) }); v.on = 0; } v.swept = 0;
        v.sa += turn((P.face > 0 ? -2.42 : -0.72) - v.sa) * ease(dt, 11); v.sl += (44 * P.big - v.sl) * ease(dt, 13); v.sw += (6.4 * P.big - v.sw) * ease(dt, 13);
      }
      v.two = two && on ? 1 : 0;
      if (P.dash > 0) { ghosts.push({ x: P.x, y: P.y, f: v.flip, lean: v.lean, t: 0 }); if (ghosts.length > 9) ghosts.shift(); }
      if (P.move && (v.puff -= dt) <= 0) { v.puff = 0.12; bit(S.puff, P.x - P.vx * 0.05, P.y + 5, -P.vx * 0.12, -P.vy * 0.12 - 8, 0, 0.32 * P.big, 0.12, 0.5, dim(WHITE, 0.75), 0, R(-2, 2), 2); }
      if (P.giant > 0 && Math.random() < dt * 20) flashAt(P.x + R(-40, 40), P.y - R(0, 150), 20, dim(C.gold, 0.7), 0.4);
      // 翎子、披帛
      const k = P.big, f = v.flip, hd = at(1, -40), t = time, wind = clamp(-P.vx / 300, -1, 1), rise = clamp(-P.vy / 300, -1, 1);
      const [hx, hy] = hd; for (let j = 0; j < 2; j++) follow(tails[j], hx + (j ? 5 : -2) * WK * 1.3 * f * k, hy - 51 * WK * 1.3 * k, k, (i) => -PI / 2 - f * (0.12 + j * 0.2 + i * 0.2) + wind * (0.25 + i * 0.05) - rise * 0.12 * f + sin(t * 3.2 - i * 0.5 + j) * 0.07, 25, dt);
      const nk = at(-4, -36); follow(tails[2], nk[0], nk[1], k, (i) => PI / 2 + f * (1.05 + sin(t * 5 - i * 0.8) * 0.26) + wind * 0.5 * -abs(f), 20, dt); const wa = at(0, -2); follow(tails[3], wa[0], wa[1], k, (i) => PI / 2 + f * (0.5 + sin(t * 4.4 - i * 0.9 + 2) * 0.3), 18, dt);
      fresh = false;
    }
    /** 腰上某个设计坐标，落在世界的哪儿 */
    function at(lx, ly) { const k = P.big * WK, c = cos(v.lean), s = sin(v.lean), x = lx * v.flip, y = ly; return [P.x + (x * c - y * s) * k, P.y + v.bob - 50 * k + (x * s + y * c) * k]; }
    function body(x, y, k, fl, lean, col, f) { // 残影用的简化身子
      const q = WK * k, c = cos(lean), s = sin(lean); spr(S.cloud, x, y + 4, k, 0, col, f, fl); spr(S.wkTorso, x, y - 50 * q, k, lean, col, f, fl, k); spr(S.wkHead, x + (1 * fl * c + 40 * s) * q, y - 50 * q + (1 * fl * s - 40 * c) * q, k * 1.3, lean, col, f, fl, k * 1.3);
    }
    function draw(t) {
      const k = P.big, st = Sim.st; v.bob = sin(t * 4) * 1.6 * k; let fl = v.flip; if (abs(fl) < 0.16) fl = 0.16 * (sign(fl) || 1);
      for (const g of ghosts) body(g.x, g.y, k, g.f, g.lean, dim(C.gold, 0.5 * (1 - g.t / 0.26)), fx(1, 1));
      if (P.down) { // 倒下：云散了，人躺着，棒子扔在一边
        const r = -1.45 * (P.face || 1); spr(S.glow, P.x, P.y, 60, 0, dim(C.ink, 0.7), 0, 1, 16); rod(P.x + 30, P.y + 12, 0.2, 40, 40, 6.4, WHITE, 0, 0); spr(S.wkTorso, P.x, P.y - 9, k, r, WHITE, 0, fl); spr(S.wkHead, P.x - 26 * P.face, P.y - 12, k * 1.3, r * 0.8, WHITE, 0, fl); return;
      }
      const warm = P.giant > 0 ? 1.5 : 1; spr(S.glow, P.x, P.y - 24 * k, 190 * warm, 0, dim(C.gold, 0.2 + 0.03 * sin(t * 2.3)), ADD); spr(S.glow, P.x, P.y - 24 * k, 66 * k, 0, dim(C.gold, 0.2), ADD);
      spr(S.glow, P.x, P.y + 10 * k, 40 * k, 0, dim(C.ink, 0.6), 0, 1, 12 * k);
      const a = blinkT > 0 && P.giant <= 0 && sin(t * 38) > 0.1 ? 0.45 : 1, col = dim(WHITE, a), f = hurtT > 0.75 ? fx(0, 0.8) : 0;
      if (P.inv > 0.8 && st.t > 2) { spr(S.ring, P.x, P.y - 24 * k, 52 * k + sin(t * 9) * 3, 0, dim(C.gold, min(1, P.inv) * 0.7), ADD); }
      if (P.giant <= 0) spr(S.glow, P.x, P.y - 22, 92, 0, dim(C.ink, 0.5), 0);
      const [hx, hy] = at(1, -40), gx = P.x + (v.on ? 0 : 5 * fl * k), gy = P.y + v.bob - (v.two ? 26 : v.on ? 34 : 41) * k, c = cos(v.sa), s = sin(v.sa), sf = at(9, -33), sb = at(-4, -34), n = v.two ? 9 * k : 5 * k;
      for (let i = 0; i < 8; i++) { const u = (i * TAU) / 8, ox = cos(u) * 2.1 * k, oy = sin(u) * 2.1 * k, rc = dim(C.rim, a); spr(S.cloud, P.x + ox, P.y + 5 * k + v.bob * 0.5 + oy, k * (1 + stretch * 0.1), v.lean * 0.3, rc, RIM, fl); spr(S.wkTorso, P.x + ox, P.y + v.bob - 50 * WK * k + oy, k, v.lean, rc, RIM, fl, k); spr(S.wkHead, hx + ox, hy + oy, k * 1.3, v.lean * 0.6 + sin(t * 2.2) * 0.03, rc, RIM, fl, k * 1.3); }
      strip(tails[3], 5, 3, C.sash, C.sashB, k, a);
      spr(S.cloud, P.x, P.y + 5 * k + v.bob * 0.5, k * (1 + stretch * 0.1), v.lean * 0.3, dim(C.cloud, a), f, fl);
      strip(tails[2], 7, 3.4, C.sash, C.sashB, k, a);
      const w = W.staff, glow = v.on ? 0.55 : 0; // 定海神针太粗，画在身后；寻常的棒子从手里伸出去
      if (v.two) rod(gx, gy, v.sa, v.sl, v.sl, v.sw, col, f, glow);
      arm(sb[0], sb[1], gx + c * n * 3, gy + s * n * 3, fl > 0 ? 1 : -1, k, fl, col, f);
      spr(S.wkTorso, P.x, P.y + v.bob - 50 * WK * k, k, v.lean, col, f, fl, k);
      if (!v.two) rod(gx, gy, v.sa, v.sl, 17 * k, v.sw, col, f, glow);
      strip(tails[0], 3.4, 1.7, C.plumeA, C.plumeB, k, a); strip(tails[1], 3.4, 1.7, C.plumeA, C.plumeB, k, a);
      spr(S.wkHead, hx, hy, k * 1.3, v.lean * 0.6 + sin(t * 2.2) * 0.03, col, f, fl, k * 1.3);
      arm(sf[0], sf[1], gx + (v.two ? -c * n : c * n * 0.4), gy + (v.two ? -s * n : s * n * 0.4), fl > 0 ? 1 : -1, k, fl, col, f);
      return w;
    }
    /** 棒子扫过的弧光 */
    function trail() {
      const s = W.staff, lv = Sim.st.skills.staff || 1, y = P.y - (v.two ? 26 : 34) * P.big, arcs = (a, len, dir, al) => spr(S.fan, P.x, y, len * 1.03, a, dim(WHITE, al), ADD, 1, len * 1.03 * dir);
      for (const w of swoosh) arcs(w.a, w.len, w.dir, (1 - w.t / 0.16) * 0.75 * w.k);
      if (v.on) { const al = (v.two ? 0.42 : 0.62 + lv * 0.06) * min(1, v.swept * 0.9); arcs(v.sa, v.sl, s.dir || 1, al); if (v.two) arcs(v.sa + PI, v.sl, s.dir || 1, al); }
    }
    return { tick, draw, trail, rod, reset() { fresh = true; v.on = v.two = 0; v.sa = -2.4; v.sl = 44; v.sw = 6.4; v.flip = P.face; } };
  })();

  // ═════════ 神通 ═════════
  function under(t) { // 贴着地的：火、功德、掉落
    const lit = 0.34 / (1 + fires.length * 0.035);
    for (const f of fires) {
      const k = min(1, f.t * 2.4, (f.max - f.t) * 6 + 0.2), r = f.r * k; spr(S.glow, f.x, f.y, r * 1.5, 0, dim(C.ember, lit * k), ADD, 1, r * 0.95);
      for (let j = 0; j < 3; j++) { const u = t * (6 + j) + f.ph * (j + 1), s = r * (0.34 + 0.1 * sin(u)); spr(S.ember, f.x + (j - 1) * r * 0.5 + sin(u * 0.7) * 3, f.y - s * 0.5 - (j === 1 ? r * 0.12 : 0), s, sin(u) * 0.12, dim(WHITE, 0.9 * k), 90, j & 1 ? 1 : -1, s * (1.15 + 0.2 * sin(u * 1.7))); }
    }
    for (let i = 0; i < G.n; i++) { const g = min(1.7, 0.72 + Math.log(G.v[i] + 1) * 0.2); spr(S.merit, G.x[i], G.y[i] - 3 + sin(t * 3 + i) * 1.6, g, 0, WHITE, 40); }
    for (const it of items) { const y = it.y - 18 + sin(t * 3.4) * 4, p = (t * 0.9) % 1; spr(S.ring, it.x, it.y, 14 + p * 34, 0, dim(C.gold, 0.7 * (1 - p)), ADD, 1, (14 + p * 34) * 0.5); spr(S.glow, it.x, y, 54, 0, dim(C.gold, 0.4), ADD); spr(S[it.kind], it.x, y, 1.05 + 0.05 * sin(t * 5), sin(t * 2.2) * 0.1); }
  }
  function over(t) {
    const st = Sim.st;
    for (const c of W.clones) { if (c.spin > 0) { spr(S.fan, c.x, c.y - 18, c.r, c.a, dim(WHITE, min(1, c.spin * 5) * 0.6), ADD); hero.rod(c.x, c.y - 18, c.a, c.r * 0.92, 10, 4.6, WHITE, 0, 0); } spr(S.monkey, c.x, c.y, 1, c.spin > 0 ? sin(c.a) * 0.2 : sin(t * 8 + c.x) * 0.05, WHITE, 0, c.face); }
    for (const d of W.dogs) spr(S['dog' + (floor(d.ph) & 1)], d.x, d.y - abs(sin(d.ph * 1.6)) * 6 * min(1, d.run / 200), 1, 0, WHITE, 0, d.face);
    for (const g of gusts) { const w = g.w * (0.7 + g.d / 420), a = atan2(g.uy, g.ux), p = min(1, (470 - g.d) / 120, g.d / 60); for (let j = -3; j <= 3; j++) { const q = (j / 3) * w * 0.92, back = 18 + j * j * 7 + sin(t * 30 + j * 2) * 8, x = g.x - g.uy * q - g.ux * back, y = g.y - 18 + g.ux * q - g.uy * back; seg(S.line, x - g.ux * 74, y - g.uy * 74, x + g.ux * 26, y + g.uy * 26, 20 - abs(j) * 2, dim(C.jade, 0.6 * p), ADD); } spr(S.leaf, g.x - g.ux * 60, g.y - 18 - g.uy * 60, 0.62, a + PI / 2 + sin(t * 26) * 0.3, dim(WHITE, p)); }
    for (const w of twisters) { const p = min(1, w.t * 1.5, (5.5 - w.t) * 3), k = st.area || 1; spr(S.glow, w.x, w.y, 54 * k, 0, dim(C.jade, 0.3 * p), ADD, 1, 20 * k); for (let j = 0; j < 3; j++) spr(S.twist, w.x + sin(t * 11 + j * 2 + w.ph) * 5, w.y, 0.95 * k, sin(t * 7 + w.ph + j) * 0.07, dim(C.jade, 0.34 * p), 90, floor(t * 14 + j) & 1 ? 1 : -1); }
    for (const k of rakes) { const p = clamp(1 - k.t / 0.5, 0, 1), y = k.y - (1 - p) * (1 - p) * 620 - (1 - p) * 60; spr(S.warn, k.x, k.y, k.r, 0, dim(C.gold, 0.34 * p), ADD); spr(S.rake, k.x, y, 0.8 * (k.r / 100), (1 - p) * 0.5, dim(WHITE, min(1, p * 3))); }
    const fz = W.freeze; if (fz.r < fz.max) { spr(S.ring, fz.x, fz.y, fz.r * 1.1, 0, dim(C.ice, 0.9), ADD); }
    W.mantra.pos.forEach(([x, y, k], j) => { const a = W.mantra.a + (j * TAU) / W.mantra.pos.length; for (let q = 1; q < 4; q++) { const b = a - q * 0.13, r = hypot(x - P.x, y - P.y + 14); spr(S.glow, P.x + cos(b) * r, P.y - 14 + sin(b) * r, (26 - q * 5) * k, 0, dim(C.gold, 0.32 - q * 0.08), ADD); } spr(S['om' + (j % 6)], x, y, k * 0.86, 0, WHITE); });
  }
  function beams(t) {
    const s = W.eyes; if (!s.n || Sim.st.over || (s.t <= 0 && s.n < 4)) return; const p = s.n === 4 ? 1 : min(1, (1 - s.t) * 8, s.t * 6), y0 = P.y - 66 * P.big, x0 = P.x + 4 * P.face;
    for (let j = 0; j < s.n; j++) {
      const a = s.a + (j * TAU) / s.n, x1 = P.x + cos(a) * s.len, y1 = P.y - 20 + sin(a) * s.len, w = s.w * (1 + 0.1 * sin(t * 50 + j));
      seg(S.line, x0, y0, x1, y1, w * 4.4 * p, dim(C.ember, 0.5), ADD); seg(S.line, x0, y0, x1, y1, w * 2.2 * p, dim(C.flame, 0.8), ADD); seg(S.line, x0, y0, x1, y1, w * 0.9 * p, dim(C.pale, 0.9), ADD); spr(S.glow, x1, y1, w * 2.4 * p, 0, dim(C.gold, 0.7), ADD);
    }
    spr(S.glow, x0, y0, 30 * p, 0, C.pale, ADD);
  }

  // ═════════ 魔头 ═════════
  let BC = WHITE, mane = 0; // 画魔头用的底色：片头里压成剪影
  const trunk = new Float32Array(12).fill(1.57);
  const shade = (x, y, w) => spr(S.glow, x, y, w, 0, dim(C.ink, 0.75), 0, 1, w * 0.26);
  const bosses = {
    lion(b, t, q = 1) {
      const k = 0.7 * q, open = b.open || 0, f = fx(0, (b.flash || 0) * 0.32), dizzy = b.s === 'choke', jit = b.dead || b.s === 'suck0' ? 3 : 0;
      const x = b.x + R(-jit, jit), y = b.y - (b.z || 0) - 12 * q + sin(t * 2.4) * 4 * q, r = dizzy ? sin(t * 9) * 0.09 : sin(t * 1.7) * 0.03, c = cos(r), s = sin(r), o = (ox, oy) => [x + (ox * c - oy * s) * k, y + (ox * s + oy * c) * k];
      if (BC === WHITE) shade(b.x, b.y + 72 * q, 100 * q);
      spr(S.lionBack, x, y, k * (1.02 + open * 0.06), mane, BC, f); spr(S.lionFront, x, y, k * (1 + open * 0.03), -mane * 0.7, BC, f);
      let p = o(0, 45 + open * 31); spr(S.dot, p[0], p[1], 53 * k, r, BC === WHITE ? C.ink : BC, 0, 1, (19 + open * 32) * k);
      if (open > 0.4 && b.s && b.s.startsWith('suck')) spr(S.swirl, p[0], p[1], 50 * k * open, t * 11, dim(WHITE, open), ADD, 1, 44 * k * open);
      p = o(0, 30 + open * 62); spr(S.lionJaw, p[0], p[1], k, r, BC, f); p = o(0, -open * 8); spr(S.lionFace, p[0], p[1], k, r, BC, f);
      const a = dizzy ? t * 12 : atan2(P.y - y, P.x - x); for (const e of [-1, 1]) { p = o(37 * e + 1 + cos(a * (dizzy ? e : 1)) * 5, -22 - open * 8 + sin(a * (dizzy ? e : 1)) * 5); spr(S.lionPupil, p[0], p[1], k * (dizzy ? 0.7 : 1), 0, BC, f); }
      if (dizzy) for (let j = 0; j < 4; j++) { const u = t * 4 + (j * TAU) / 4; spr(S.merit, x + cos(u) * 70 * q, y - 92 * q + sin(u) * 16 * q, 1.5); }
    },
    elephant(b, t, q = 1) {
      const k = 0.76 * q, f = fx(0, (b.flash || 0) * 0.3), col = BC === WHITE ? C.tusk : BC, mad = b.s === 'beam0' || b.s === 'charge0' || b.s === 'charge', jit = b.dead || b.s === 'charge0' ? 3 : 0, x = b.x + R(-jit, jit), y = b.y - (b.z || 0) - 16 * q + sin(t * 2) * 3 * q, flap = sin(t * 2.6) * 0.1 - (mad ? 0.32 + sin(t * 24) * 0.05 : 0);
      if (BC === WHITE) shade(b.x, b.y + 74 * q, 112 * q);
      spr(S.ear, x - 50 * k, y - 24 * k, k, -flap, col, f); spr(S.ear, x + 50 * k, y - 24 * k, k, flap, col, f, -1); spr(S.elHead, x, y, k, sin(t * 1.4) * 0.02, col, f);
      const beam = b.s === 'beam0' || b.s === 'beam', cs = b.s === 'charge' || b.s === 'charge0', dir = P.x > b.x ? 1 : -1; let tx = x, ty = y + 28 * k;
      for (let i = 0; i < 11; i++) { const want = beam ? b.a + sin(t * 14 - i) * 0.05 : cs ? 1.57 - dir * i * 0.3 : 1.57 + dir * (i < 4 ? -0.05 * i : -0.2 + (i - 4) * 0.21) + sin(t * 2 - i * 0.4) * 0.09; trunk[i] += turn(want - trunk[i]) * (beam ? 0.24 : 0.1); const j = 1 - i * 0.052, len = 18 * j * k * (beam ? 1.15 : 1); spr(S.trunk, tx, ty, k * j, trunk[i] - PI / 2 + PI / 2, col, f); tx += cos(trunk[i]) * len; ty += sin(trunk[i]) * len; }
      spr(S.trunkTip, tx, ty, k * 0.62, trunk[10], col, f); b.tipX = tx; b.tipY = ty;
    },
    roc(b, t, q = 1) {
      const k = 0.82 * q, f = fx(0, (b.flash || 0) * 0.32), r = b.a + PI / 2, hi = b.s === 'perch' ? 0 : 18, x = b.x + (b.dead ? R(-3, 3) : 0), y = b.y - hi, c = cos(r), s = sin(r);
      const beat = b.s === 'dive' ? 1.0 : b.s === 'dive0' ? -0.5 + sin(t * 40) * 0.05 : b.s === 'perch' ? 0.75 + sin(t * 5) * 0.06 : b.s === 'storm' ? sin(t * 22) * 0.4 : 0.1 + sin(t * 9) * 0.36;
      if (BC === WHITE) spr(S.glow, b.x, b.y + 46, 130 * q, 0, dim(C.ink, 0.6), 0, 1, 44 * q);
      for (const e of [-1, 1]) spr(S.wing, x + (8 * e * c + 10 * s) * k, y + (8 * e * s - 10 * c) * k, k, r + beat * e, BC, f, e); spr(S.rocBody, x, y, k, r, BC, f);
    },
  };
  /** 一条要命的路：p 从 0 到 1 慢慢填满 */
  function lane(x, y, a, len, w, p, col) {
    const c = cos(a), s = sin(a); put(S.box, x + (c * len) / 2, y + (s * len) / 2, len, w * 2, a, dim(col, 0.13), 0); put(S.box, x + (c * len * p) / 2, y + (s * len * p) / 2, len * p, w * 2, a, dim(col, 0.24), 0);
    for (const e of [-1, 1]) seg(S.box, x - s * w * e, y + c * w * e, x + c * len - s * w * e, y + s * len + c * w * e, 2.4, dim(col, 0.85));
  }
  function spot(x, y, r, p, col) { spr(S.warn, x, y, r, 0, dim(col, 0.5), 0); spr(S.ring, x, y, r * (1.6 - 0.55 * p), 0, dim(col, p), ADD); }
  function danger(t) {
    for (let i = 0; i < E.n; i++) if (E.type[i] === 5 && E.mode[i] === MODE.WIND) spot(E.dx[i], E.dy[i], 86, 1 - E.tm[i] / 0.75, C.red);
    for (const a of alerts) { const c = cos(a.a), s = sin(a.a), al = min(1, a.t * 5, (1.7 - a.t) * 2); put(S.box, a.x, a.y, 2200, 500, a.a, dim(C.red, 0.1 * al), 0); for (let i = -3; i <= 3; i++) for (let j = -1; j <= 1; j++) { const q = i * 210 + ((a.t * 420) % 210), x = a.x + c * q - s * j * 160, y = a.y + s * q + c * j * 160; for (const e of [-1, 1]) seg(S.box, x, y, x - c * 34 - s * 34 * e, y - s * 34 + c * 34 * e, 9, dim(C.red, 0.42 * al)); } }
    for (const r of rings) { spr(S.ring, r.x, r.y, r.r * 1.11, 0, dim(C.red, 0.95), 70); spr(S.ring, r.x, r.y, r.r * 1.1, 0, dim(C.pale, 0.3), ADD); }
    const b = Sim.B; if (!b || b.dead) return; const end = 0.85;
    if (b.s === 'leap0') spot(b.tx, b.ty, 135, 1 - max(0, b.t) / end, C.red); if (b.s === 'leap') spot(b.tx, b.ty, 135, 1, C.red);
    if (b.s === 'charge0') lane(b.x, b.y, b.a, 720, b.r, 1 - max(0, b.t) / 0.95, C.red);
    if (b.s === 'beam0') lane(b.x, b.y, b.a, 760, 28, 1 - max(0, b.t), C.pink);
    if (b.s === 'dive0') lane(b.x, b.y, b.a, 930, 60, 1 - clamp(b.t / 0.6, 0, 1), C.red);
    if (b.s === 'beam') { const x0 = b.tipX || b.x, y0 = b.tipY || b.y, x1 = b.hook ? P.x : b.x + cos(b.a) * 760, y1 = b.hook ? P.y - 20 : b.y + sin(b.a) * 760; seg(S.line, x0, y0, x1, y1, 150, dim(C.pink, 0.5), ADD); seg(S.line, x0, y0, x1, y1, 62, dim(C.pink, 0.9), ADD); seg(S.line, x0, y0, x1, y1, 24, WHITE, ADD); for (let i = 0; i < 9; i++) { const q = 1 - ((t * 1.6 + i / 9) % 1); spr(S.ring, x0 + (x1 - x0) * q, y0 + (y1 - y0) * q, 26, b.a, dim(C.pink, 0.9), ADD, 0.4, 28); } }
    if (b.s === 'suck') { spr(S.swirl, b.x, b.y + 18, 300, t * 3.4, dim(WHITE, 0.34), ADD); if (Math.random() < 0.9) { const a = R(0, TAU), d = R(260, 560); bit(S.spark, b.x + cos(a) * d, b.y + sin(a) * d, -cos(a) * d * 1.9 - sin(a) * 200, -sin(a) * d * 1.9 + cos(a) * 200, 0, 0.8, 0.2, 0.5, dim(C.pale, 0.8), ADD, AIM, 0); } }
  }
  function boss(t, dt) {
    const b = Sim.B; mane += dt * (b && b.s === 'suck' ? 7 : 0.35);
    if (b) {
      if (b.s === 'enter' && mode === 'play' && !focus) spr(S.glow, b.x, b.y, 300 * max(0, b.t * 2), 0, dim(C.gold, 0.8), ADD);
      if (b.key === 'roc' && b.s === 'dive') for (let i = 1; i < 5; i++) { BC = dim(C.gold, 0.3 - i * 0.05); bosses.roc({ ...b, x: b.x - cos(b.a) * i * 46, y: b.y - sin(b.a) * i * 46, flash: 0 }, t); BC = WHITE; }
      if (b.dead) for (let i = 0; i < 7; i++) { const a = i * 0.9 + t * 0.6, l = (1.6 - b.t) * 300; seg(S.line, b.x, b.y, b.x + cos(a) * l, b.y + sin(a) * l, 40 + 30 * sin(t * 20 + i), dim(C.pale, 0.8), ADD); }
      bosses[b.key](b, t);
      if (b.dead) spr(S.glow, b.x, b.y, 220 * (1.6 - b.t), 0, C.pale, ADD);
    }
    // 被打服的魔头，缩成一丁点跑掉
    for (const r of runaways) { const p = r.t, q = 0.3, e = r.key === 'roc'; const x = r.x + r.dir * p * (e ? 60 : 230), y = e ? r.y - p * p * 90 : r.y - abs(sin(p * 9)) * 34; bosses[r.key]({ x, y, z: 0, a: -PI / 2, open: 0.2 + 0.2 * sin(p * 20), s: 'circle', flash: 0 }, t, q); if (!e && Math.random() < 0.3) puffs(x, r.y + 14, 1, 40, 0.4); }
  }
  function bullets(t) {
    for (const s of shots) { const q = s.k === 'quill'; if (q) { spr(S.glow, s.x, s.y, 24, 0, dim(C.ghost, 0.6), ADD); spr(S.quill, s.x, s.y, 0.72, s.a + PI / 2, WHITE); } else if (s.k === 'paperShot') spr(S.paperShot, s.x, s.y, 1.2, t * 6 + s.x * 0.01); else spr(S.shot, s.x, s.y, 1.1 + 0.08 * sin(t * 16 + s.a * 9)); }
    const o = Sim.bottle; if (o) { const p = min(1, o.t); spr(S.dot, o.x, o.y, o.r, 0, dim(C.glass, 0.09 * p), 0); spr(S.swirl, o.x, o.y, o.r, -t * 1.2, dim(C.glass, 0.2 * p), ADD); spr(S.ring, o.x, o.y, o.r * 1.12, 0, dim(C.glass, 0.95 * p), ADD); spr(S.ring, o.x, o.y, o.r * 1.1, 0, dim(WHITE, 0.45 * p), ADD); for (let i = 0; i < 3; i++) { const a = -2.2 + i * 0.16; seg(S.line, o.x + cos(a) * o.r * 0.82, o.y + sin(a) * o.r * 0.82, o.x + cos(a + 0.14) * o.r * 0.82, o.y + sin(a + 0.14) * o.r * 0.82, 16, dim(WHITE, 0.6 * p), ADD); } }
    const g = Sim.purge; if (g) { spr(S.ring, g.x, g.y, g.r * 1.11, 0, dim(C.gold, clamp(1.6 - g.r / 950, 0, 1)), ADD); }
  }

  // ═════════ 最上面一层：光、字、血条 ═════════
  function bits() {
    for (let i = 0; i < NB; i++) { const p = Q.t[i] / Q.max[i]; if (p >= 1) continue; const k = Q.k0[i] + (Q.k1[i] - Q.k0[i]) * p; spr(Q.s[i], Q.x[i], Q.y[i], k, Q.vr[i] === AIM ? atan2(Q.vy[i], Q.vx[i]) : Q.rot[i], dim(Q.col[i], 1 - p * p), Q.fx[i]); }
    for (const b of bolts) { const a = 1 - b.t / b.life, j = b.p; for (let i = 1; i < j.length; i++) { seg(S.line, j[i - 1][0], j[i - 1][1], j[i][0], j[i][1], b.w * 1.3 * a, dim(C.violet, 0.55 * a), ADD); seg(S.line, j[i - 1][0], j[i - 1][1], j[i][0], j[i][1], b.w * 0.55 * a, WHITE, ADD); } }
  }
  const meter = (x, y, w, h, p, col) => { put(S.box, x, y, w + 2.6, h + 2.6, 0, dim(C.ink, 0.85), 0); p = clamp(p, 0, 1); if (p > 0) put(S.box, x - (w * (1 - p)) / 2, y, w * p, h, 0, col, 0); };
  function labels(t) {
    for (const g of glyphs) { const p = g.t / 0.7; spr(g.s, g.x, g.y - p * 26, g.k * (p < 0.18 ? 1.5 - p * 2.8 : 1), 0, dim(WHITE, p < 0.55 ? 1 : (1 - p) / 0.45)); }
    for (const n of numbers) { const p = n.t / 0.7, k = n.k * (p < 0.14 ? 1.5 - p * 3.4 : 1); num(n.v, n.x, n.y, k, dim(n.big ? C.gold : WHITE, p < 0.6 ? 1 : (1 - p) / 0.4)); }
    if (mode !== 'play' || P.down) return; const y = P.y + 24 * P.big;
    if (P.hp < P.mhp - 0.5 || hpT > 0) meter(P.x, y, 46, 4.6, P.hp / P.mhp, P.hp < P.mhp * 0.32 && sin(t * 14) > 0 ? C.pale : C.red);
    if (P.dcd > 0) meter(P.x, y + 7.4, 46, 2, 1 - P.dcd / Sim.st.dashCd, C.gold); if (P.giant > 0) meter(P.x, y + 12, 60, 3, P.giant / 8, C.glass);
  }
  /** 看不见的小钻风和魔头，在屏幕边上给个指路的 */
  function pointers(t) {
    const hw = view.w / 2 / cam.z - 34, hh = view.h / 2 / cam.z - 34, mark = (x, y, col, fn) => { const dx = x - cam.x, dy = y - cam.y; if (abs(dx) < hw + 30 && abs(dy) < hh + 30) return false; const k = min(hw / max(1, abs(dx)), hh / max(1, abs(dy))), a = atan2(dy, dx), px = cam.x + dx * k, py = cam.y + dy * k; spr(S.glow, px, py, 46, 0, dim(col, 0.5 + 0.2 * sin(t * 8)), ADD); for (const e of [-1, 1]) seg(S.box, px + cos(a) * 26, py + sin(a) * 26, px + cos(a + e * 0.5) * 12, py + sin(a + e * 0.5) * 12, 4, col); fn(px - cos(a) * 12, py - sin(a) * 12); return true; };
    if (scoutPos && mode === 'play') { const [x, y] = scoutPos; if (!mark(x, y - 20, C.gold, (px, py) => spr(S.scout0, px, py + 14, 0.7))) { spr(S.ring, x, y, 30 + sin(t * 7) * 4, 0, dim(C.gold, 0.8), ADD, 1, 13); } }
    const b = Sim.B; if (b && !b.dead) mark(b.x, b.y, C.red, () => {});
  }

  // ═════════ 片头：打着灯笼的队伍，和雾里的三个魔头 ═════════
  function march(t) {
    const hw = view.w / 2 / cam.z, hh = view.h / 2 / cam.z, wide = view.w > view.h * 1.05;
    BC = hex('#3c1420', 0.92); const bx = wide ? hw * 0.44 : 0, by = wide ? -hh * 0.3 : -hh * 0.42, u = wide ? 1 : 0.8;
    bosses.roc({ x: bx, y: by - 70 * u + sin(t * 0.8) * 8, a: PI / 2, s: 'circle', flash: 0 }, t * 0.36, 1.7 * u); bosses.lion({ x: bx - 235 * u, y: by + 150 * u, open: 0.25 + 0.2 * sin(t * 0.7), flash: 0 }, t * 0.5, 1.5 * u); bosses.elephant({ x: bx + 235 * u, y: by + 140 * u, s: 'walk', flash: 0, a: 0 }, t * 0.5, 1.45 * u); BC = WHITE;
    for (const [x, y] of [[-235 - 40, 150 - 44], [-235 + 40, 150 - 44], [235 - 30, 140 - 34], [235 + 30, 140 - 34]]) spr(S.glow, bx + x * u, by + y * u, 26 + 5 * sin(t * 2 + x), 0, dim(C.ember, 0.75), ADD);
    const rows = 7;
    for (let r = 0; r < rows; r++) {
      const p = r / (rows - 1), y = hh * (0.36 + 0.68 * p), k = 0.62 + 0.7 * p, sp = 16 + 22 * p, g = 58 * k, off = (t * sp) % g, i0 = floor((t * sp) / g), col = mix(hex('#6a3a40'), hex('#d8d0ce'), p);
      for (let j = 0; j < (2 * hw) / g + 3; j++) { const id = j - i0, h = hash(id, r, 31), ty = h < 0.28 ? 0 : h < 0.6 ? 1 : h < 0.75 ? 2 : h < 0.88 ? 3 : h < 0.985 ? 4 : 5; if (hash(id, r, 32) < 0.1) continue; const ph = t * sp * 0.055 + h * 9, x = -hw - g * 1.5 + off + j * g + (hash(id, r, 33) - 0.5) * 16 * k; spr(M[ty][floor(ph) & 1], x, y + (hash(id, r, 34) - 0.5) * 20 * k, k * (0.94 + h * 0.12), sin(ph * 3) * 0.05, col); }
      spr(S.glow, 0, y - 10, hw * 1.4, 0, dim(C.ember, 0.05), ADD, 1, 60);
    }
  }
  function epilogue(t) { // 收场：最后一盏灯
    const l = Sim.last; if (!l || Sim.st.final === 0 || (Sim.st.final === 2 && !Sim.st.spared)) return;
    if (Sim.st.final === 2) { gone += 0.016; l.x += l.face * -34 * 0.016; l.y -= 9 * 0.016; } const k = max(0.3, 1 - gone * 0.05);
    spr(S.glow, l.x, l.y - 26 * k, 90 * k, 0, dim(C.flame, 0.35 + 0.05 * sin(t * 9)), ADD); spr(S['scout' + (Sim.st.final === 2 ? floor(t * 3) & 1 : 0)], l.x + (Sim.st.final === 1 ? sin(t * 40) * 0.7 : 0), l.y, k, 0, C.mob, 0, Sim.st.final === 2 ? -l.face : l.face);
  }
  let gone = 0;

  function draw(t, dt) {
    GFX.begin();
    if (mode === 'title') march(t);
    else {
      ground(); if (mode === 'end') sky2(); under(t); mobs(t); flung(); over(t); hero.trail(); boss(t, dt); danger(t); epilogue(t); beams(t); hero.draw(t); bits(); bullets(t); labels(t); pointers(t);
    }
    GFX.flush(t);
  }

  function reset(m = 'play') {
    mode = m; Q.t.fill(1); Q.max.fill(1); K.t.fill(1); K.max.fill(1);
    for (const L of [bolts, numbers, ghosts, waves, cracks, swoosh, alerts, runaways, glyphs]) L.length = 0;
    shake = hurtT = flashT = meritN = stretch = gone = 0; hpT = blinkT = 0; focus = null; lastBoss = null; fx0 = P.x; fy0 = P.y; act = -1; dawn = night = 0; post.gray = 0; zoom = base(); hero.reset();
  }
  /** 图集烘好之后调用一次 */
  function ready() { M = MOBS.map((m) => [S[m.key + 0], S[m.key + 1]]); }
  function listen() {
    Sim.listen('kill', onKill); Sim.listen('hit', onHit); Sim.listen('swing', onSwing); Sim.listen('shake', (a) => { shake = max(shake, a); }); Sim.listen('merit', () => { meritN = 1; });
    Sim.listen('fx', (k, ...a) => FX[k] && FX[k](...a)); Sim.listen('boss', (d) => { lastBoss = d; }); Sim.listen('item', () => { flashAt(P.x, P.y - 30, 90, C.gold, 0.3); ringAt(P.x, P.y - 20, 12, 70, C.gold, 0.35); });
  }
  /** 世界坐标 → 屏幕上的 CSS 像素 */
  const toScreen = (x, y) => [(x - cam.x) * cam.z + view.w / 2, (y - cam.y) * cam.z + view.h / 2];

  return { update, draw, reset, ready, listen, toScreen, base, look(f) { focus = f; }, shakeBy(a) { shake = max(shake, a); }, end() { mode = 'end'; }, get mode() { return mode; }, get scout() { return scoutPos; }, set calm(v) { calm = v; }, get calm() { return calm; } };
})();
