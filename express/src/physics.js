// 物理内核：纯函数、固定步长，浏览器和 Node 共用同一份代码。
// 预览线、实际飞行、求解器都走 step()，所以预览画到哪儿，云就飞到哪儿。

export const DT = 1 / 240;
export const SHIP_R = 7;
export const DV_MAX = 420; // 一次发力的上限
export const MARGIN = 160; // 飞出星图多远算丢件
export const EV = { NONE: 0, HIT: 1, DELIVER: 2, LOST: 3, EMPTY: 4, EARLY: 5 };
export const SOFT_PICK = 1, SOFT_GATE = 2;

const TAU = Math.PI * 2;
const A = { ax: 0, ay: 0 };

/** 把关卡定义整理成模拟用的世界。 */
export function compile(def) {
  const [W, H] = def.size || [1600, 900];
  const w = {
    def, W, H, sx: def.start[0], sy: def.start[1],
    fuel: def.fuel, drain: def.drain ?? 36, preview: def.preview ?? 600,
    solids: [], gravs: [], winds: [], gates: [], picks: [], target: null, movers: [],
  };
  const ids = {};
  let seed = 1;
  for (const d of def.items) {
    seed++;
    if (d.kind === 'wind') { w.winds.push({ x0: d.x, y0: d.y, x1: d.x + d.w, y1: d.y + d.h, ax: d.ax, ay: d.ay, seed, name: d.name || '' }); continue; }
    if (d.kind === 'gate') {
      const i = w.gates.length, r = d.r ?? 26, hue = i >> 1;
      w.gates.push({ x: d.a[0], y: d.a[1], r, pair: i + 1, idx: i, hue }, { x: d.b[0], y: d.b[1], r, pair: i, idx: i + 1, hue });
      continue;
    }
    if (d.kind === 'pick') { w.picks.push({ x: d.x, y: d.y, r: d.r ?? 32, name: d.name || '', glyph: d.glyph || '件' }); continue; }
    const b = {
      kind: d.kind, name: d.name || '', r: d.r, mu: d.mu || 0, style: d.style || 'ink', target: !!d.target, ring: !!d.ring,
      x: d.x, y: d.y, moving: false, cx: 0, cy: 0, orbit: 0, omega: 0, phase: 0, idx: w.solids.length, seed: d.seed ?? seed * 7919,
    };
    if (d.orbit) {
      const p = d.around ? ids[d.around] : null;
      b.cx = p ? p.x : d.cx; b.cy = p ? p.y : d.cy;
      b.orbit = d.orbit; b.omega = TAU / d.period; b.phase = d.phase || 0; b.moving = true;
      b.x = b.cx + b.orbit * Math.cos(b.phase); b.y = b.cy + b.orbit * Math.sin(b.phase);
      w.movers.push(b);
    }
    if (d.id) ids[d.id] = b;
    w.solids.push(b);
    if (b.mu) w.gravs.push(b);
    if (b.target) w.target = b;
  }
  w.allPicked = (1 << w.picks.length) - 1;
  return w;
}

/** 天体在 t 时刻的位置（卫星沿圆轨道走，其余不动）。 */
export function bodyAt(b, t, out) {
  if (b.moving) { const a = b.phase + b.omega * t; out.x = b.cx + b.orbit * Math.cos(a); out.y = b.cy + b.orbit * Math.sin(a); } else { out.x = b.x; out.y = b.y; }
  return out;
}

export function accel(w, x, y, t, out) {
  let ax = 0, ay = 0;
  const g = w.gravs;
  for (let i = 0; i < g.length; i++) {
    const b = g[i];
    let bx = b.x, by = b.y;
    if (b.moving) { const a = b.phase + b.omega * t; bx = b.cx + b.orbit * Math.cos(a); by = b.cy + b.orbit * Math.sin(a); }
    const dx = bx - x, dy = by - y;
    let d2 = dx * dx + dy * dy; if (d2 < 100) d2 = 100;
    const k = b.mu / (d2 * Math.sqrt(d2));
    ax += dx * k; ay += dy * k;
  }
  const ws = w.winds;
  for (let i = 0; i < ws.length; i++) { const z = ws[i]; if (x > z.x0 && x < z.x1 && y > z.y0 && y < z.y1) { ax += z.ax; ay += z.ay; } }
  out.ax = ax; out.ay = ay;
}

export function newState(w) {
  return { x: w.sx, y: w.sy, vx: 0, vy: 0, t: 0, n: 0, fuel: w.fuel, picked: 0, gate: -1, ax: 0, ay: 0, hasA: false, hit: -1, soft: 0 };
}
export function copyState(a, b) {
  b.x = a.x; b.y = a.y; b.vx = a.vx; b.vy = a.vy; b.t = a.t; b.n = a.n; b.fuel = a.fuel; b.picked = a.picked; b.gate = a.gate;
  b.ax = a.ax; b.ay = a.ay; b.hasA = a.hasA; b.hit = a.hit; b.soft = a.soft;
  return b;
}

/** 发力：速度立刻改变，仙气按改变量扣。 */
export function burn(s, dvx, dvy) { s.vx += dvx; s.vy += dvy; s.fuel -= Math.hypot(dvx, dvy); }

/** 前进一步（速度 Verlet）。返回终止事件 EV.*，没有则为 0；取件、穿洞记在 s.soft。 */
export function step(w, s) {
  if (!s.hasA) { accel(w, s.x, s.y, s.t, A); s.ax = A.ax; s.ay = A.ay; s.hasA = true; }
  const h = DT;
  const vxh = s.vx + s.ax * h * 0.5, vyh = s.vy + s.ay * h * 0.5;
  let x = s.x + vxh * h, y = s.y + vyh * h;
  const t = s.t + h;
  accel(w, x, y, t, A);
  s.vx = vxh + A.ax * h * 0.5; s.vy = vyh + A.ay * h * 0.5;
  s.x = x; s.y = y; s.t = t; s.n++; s.ax = A.ax; s.ay = A.ay;
  s.fuel -= w.drain * h;
  s.soft = 0;

  // 传送洞：位置平移到另一头，速度不变；离开出口之前不再触发
  const gs = w.gates;
  if (gs.length) {
    if (s.gate >= 0) { const g = gs[s.gate], dx = x - g.x, dy = y - g.y; if (dx * dx + dy * dy >= g.r * g.r) s.gate = -1; }
    if (s.gate < 0) {
      for (let i = 0; i < gs.length; i++) {
        const g = gs[i], dx = x - g.x, dy = y - g.y;
        if (dx * dx + dy * dy < g.r * g.r) {
          const o = gs[g.pair];
          x = s.x = o.x + dx; y = s.y = o.y + dy; s.gate = o.idx; s.hasA = false; s.soft |= SOFT_GATE;
          break;
        }
      }
    }
  }
  // 取件圈
  const ps = w.picks;
  for (let i = 0; i < ps.length; i++) {
    if (s.picked & (1 << i)) continue;
    const p = ps[i], dx = x - p.x, dy = y - p.y;
    if (dx * dx + dy * dy < p.r * p.r) { s.picked |= 1 << i; s.soft |= SOFT_PICK; }
  }
  // 撞上天体
  const bs = w.solids;
  for (let i = 0; i < bs.length; i++) {
    const b = bs[i];
    let bx = b.x, by = b.y;
    if (b.moving) { const a = b.phase + b.omega * t; bx = b.cx + b.orbit * Math.cos(a); by = b.cy + b.orbit * Math.sin(a); }
    const dx = bx - x, dy = by - y, rr = b.r + SHIP_R;
    if (dx * dx + dy * dy < rr * rr) {
      s.hit = i;
      if (!b.target) return EV.HIT;
      return s.picked === w.allPicked ? EV.DELIVER : EV.EARLY;
    }
  }
  if (x < -MARGIN || x > w.W + MARGIN || y < -MARGIN || y > w.H + MARGIN) return EV.LOST;
  if (s.fuel <= 0) return EV.EMPTY;
  return EV.NONE;
}

/**
 * 预览：从 s0 出发，假设此刻发力 (dvx,dvy)，往前走 maxLen 这么长的路。
 * 每隔 gap 记一个点进 pts（x,y 交替），返回点数、结局和结束时刻。
 */
export function preview(w, s0, dvx, dvy, maxLen, pts, tmp, gap = 13) {
  const s = copyState(s0, tmp);
  burn(s, dvx, dvy);
  const cap = pts.length >> 1;
  let len = 0, acc = 0, n = 0, ev = 0, steps = 0;
  if (s.fuel <= 0) return { n: 0, ev: EV.EMPTY, hit: -1, t: s.t, x: s.x, y: s.y, picked: s.picked };
  while (len < maxLen && steps < 4800) {
    const x0 = s.x, y0 = s.y;
    ev = step(w, s); steps++;
    if (s.soft & SOFT_GATE) { if (n < cap) { pts[2 * n] = NaN; pts[2 * n + 1] = NaN; n++; } acc = gap; } else {
      const d = Math.hypot(s.x - x0, s.y - y0); len += d; acc += d;
      if (acc >= gap && n < cap) { pts[2 * n] = s.x; pts[2 * n + 1] = s.y; n++; acc -= gap; }
    }
    if (ev) break;
  }
  return { n, ev, hit: s.hit, t: s.t, x: s.x, y: s.y, picked: s.picked };
}

/**
 * 整趟飞行：sol = { dv:[x,y], burns:[[步数, dvx, dvy], ...] }。
 * 求解器、提示线、自动测试都用它。path 传数组则每 every 步记一个点。
 */
export function fly(w, sol, path = null, every = 4, marks = null) {
  const s = newState(w);
  burn(s, sol.dv[0], sol.dv[1]);
  const burns = sol.burns || [];
  let bi = 0, ev = 0;
  if (s.fuel <= 0) return { ev: EV.EMPTY, used: w.fuel, t: 0, n: 0, hit: -1, s };
  if (path) path.push(s.x, s.y);
  for (;;) {
    while (bi < burns.length && burns[bi][0] === s.n) {
      burn(s, burns[bi][1], burns[bi][2]); if (marks) marks.push(s.x, s.y); bi++;
      if (s.fuel <= 0) { ev = EV.EMPTY; break; }
    }
    if (ev) break;
    ev = step(w, s);
    if (path && (s.soft & SOFT_GATE)) path.push(NaN, NaN, s.x, s.y);
    else if (path && (s.n % every === 0 || ev)) path.push(s.x, s.y);
    if (ev) break;
  }
  return { ev, used: w.fuel - s.fuel, t: s.t, n: s.n, hit: s.hit, s };
}
