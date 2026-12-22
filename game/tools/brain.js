'use strict';
/* 机器人的脑子：怎么走位、怎么选神通。bot.mjs 在 Node 里用它跑数值，也可以在浏览器控制台里拿来代打。 */
const Brain = (Sim, skill = 0.7) => {
  const { hypot, cos, sin, PI } = Math, TAU = PI * 2; let memo = { a: Math.random() * TAU, t: 0 };
  /** 走位：看十六个方向，躲开妖多和弹丸，顺路捡功德 */
  function think(dt) {
    const { P, E, G, st, B, shots, rings, items } = Sim;
    memo.t -= dt; const dash = P.hp < P.mhp * 0.9 && Math.random() < dt * 3 * skill;
    if (memo.t > 0) return { x: cos(memo.a), y: sin(memo.a), dash: memo.dash && dash };
    memo.t = 0.3 - 0.22 * skill;
    const pts = []; for (let i = 0; i < E.n; i++) { const dx = E.x[i] - P.x, dy = E.y[i] - P.y, d = hypot(dx, dy); if (d < 300) pts.push([dx, dy, d < 60 ? 2.4 : 1]); }
    let best = 0, bs = -1e9;
    for (let k = 0; k < 17; k++) {
      const a = (k / 16) * TAU, go = k < 16 ? 1 : 0, x = cos(a) * 70 * go, y = sin(a) * 70 * go; let s = 0;
      for (const [dx, dy, w] of pts) { const d = hypot(dx - x, dy - y); if (d < 120) s -= (w * (120 - d)) / 26; }
      for (const q of shots) { const t = 0.35, d = hypot(q.x + q.vx * t - P.x - x, q.y + q.vy * t - P.y - y); if (d < 60) s -= (60 - d) * 0.35 * skill; }
      for (const r of rings) { const d = Math.abs(hypot(P.x + x - r.x, P.y + y - r.y) - r.r - 60); if (d < 40) s -= 8 * skill; }
      if (B) { const d = hypot(B.x - P.x - x, B.y - P.y - y); if (d < 210) s -= (210 - d) * 0.25; if (d > 330) s -= (d - 330) * 0.02; if (B.s === 'suck') s -= (700 - d) * 0.05; if ((B.s === 'dive0' || B.s === 'beam0' || B.s === 'beam' || B.s === 'charge0') && skill > 0.3) { const ax = P.x + x - B.x, ay = P.y + y - B.y; const q = Math.abs(ay * cos(B.a) - ax * sin(B.a)); if (q < 90) s -= (90 - q) * 0.4 * skill; } if (B.s === 'leap0') { const q = hypot(P.x + x - B.tx, P.y + y - B.ty); if (q < 170) s -= (170 - q) * 0.2 * skill; } }
      for (let g = 0; g < G.n; g += 3) { const d = hypot(G.x[g] - P.x - x, G.y[g] - P.y - y); if (d < 160) s += (160 - d) / 900; }
      for (const it of items) { const d = hypot(it.x - P.x - x, it.y - P.y - y); s += Math.max(0, 500 - d) * (it.kind === 'peach' && P.hp < P.mhp * 0.6 ? 0.03 : 0.012); }
      s += cos(a - memo.a) * 0.8 * go + Math.random() * (1.4 - skill) * 3;
      if (s > bs) { bs = s; best = a; memo.go = go; }
    }
    memo.a = best; memo.dash = bs < -30 || (B && ['suck', 'leap0', 'dive0'].includes(B.s)) || (B && B.hook);
    return { x: cos(best) * memo.go, y: sin(best) * memo.go, dash: memo.dash && dash };
  }
  /** 选卡：高手偏向把已有的练满 */
  const choose = (cards) => { if (Math.random() > skill) return cards[(Math.random() * 3) | 0]; const v = (c) => (c.kind === 'skill' ? (c.lv === 5 ? 9 : c.lv > 1 ? 4 : 3) + (c.key === 'staff' ? 2 : 0) : c.kind === 'passive' ? 2.5 : 0) + Math.random() * 2.5; return cards.slice().sort((a, b) => v(b) - v(a))[0]; };
  return { think, choose };
};
