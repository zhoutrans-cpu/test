// 求解器：逐关验证可通，找一条稳妥的省气路线，据此定评级线。
//   node tools/solve.mjs            全部关卡，结果写进 src/solved.js
//   node tools/solve.mjs 4 7        只算第 4、7 单（不写文件）
//   加 --svg 另存一张 express/shots/levels.svg 总览
import { writeFileSync, mkdirSync } from 'node:fs';
import { DEFS } from '../src/levels.js';
import { compile, newState, burn, step, bodyAt, fly, EV, DV_MAX, DT } from '../src/physics.js';

const args = process.argv.slice(2);
const wantSvg = args.includes('--svg');
const only = args.filter((a) => /^\d+$/.test(a)).map((a) => +a - 1);
const D2R = Math.PI / 180;
const tmp = { x: 0, y: 0 };

function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/** 跑一趟，另外记下离收件星最近时有多近（给爬山法一个坡度）。 */
function run(w, sol) {
  const s = newState(w);
  burn(s, sol.dv[0], sol.dv[1]);
  const burns = sol.burns || [];
  let bi = 0, ev = 0, minD = 1e9;
  if (s.fuel <= 0) return { ev: EV.EMPTY, used: w.fuel, minD, t: 0, picked: 0 };
  for (;;) {
    while (bi < burns.length && burns[bi][0] === s.n) { burn(s, burns[bi][1], burns[bi][2]); bi++; }
    if (s.fuel <= 0) { ev = EV.EMPTY; break; }
    ev = step(w, s);
    if ((s.n & 7) === 0 || ev) {
      // 还没取完件时，先奔下一个取件圈
      let tx, ty, tr;
      if (s.picked !== w.allPicked) { let k = 0; while (s.picked & (1 << k)) k++; tx = w.picks[k].x; ty = w.picks[k].y; tr = 0; }
      else { bodyAt(w.target, s.t, tmp); tx = tmp.x; ty = tmp.y; tr = w.target.r; }
      const left = w.picks.length - bits(s.picked);
      const d = Math.hypot(tx - s.x, ty - s.y) - tr + left * 3000;
      if (d < minD) minD = d;
    }
    if (ev) break;
  }
  return { ev, used: w.fuel - s.fuel, minD, t: s.t, picked: s.picked };
}
const bits = (n) => { let c = 0; while (n) { c += n & 1; n >>= 1; } return c; };
const score = (r) => (r.ev === EV.DELIVER ? r.used : 1e5 + r.minD);

/** 只发射一次：角度 × 力度扫一遍。 */
function scan(w) {
  const ok = new Map();
  const NA = 720, V0 = 30, VS = 5;
  for (let ai = 0; ai < NA; ai++) {
    const a = ai * 0.5 * D2R, c = Math.cos(a), sn = Math.sin(a);
    for (let v = V0; v <= DV_MAX; v += VS) {
      const r = run(w, { dv: [c * v, sn * v] });
      if (r.ev === EV.DELIVER) ok.set(ai * 1000 + v, r);
    }
  }
  // 稳妥：角度偏 ±1°、力度偏 ±5 都还能送到
  let best = null, bestAny = null;
  for (const [k, r] of ok) {
    const ai = Math.floor(k / 1000), v = k % 1000;
    if (!bestAny || r.used < bestAny.used) bestAny = { ai, v, used: r.used, t: r.t };
    let worst = r.used, robust = true;
    for (let da = -2; da <= 2 && robust; da++) for (const dv of [-5, 0, 5]) {
      const q = ok.get(((ai + da + NA) % NA) * 1000 + v + dv);
      if (!q) { robust = false; break; }
      if (q.used > worst) worst = q.used;
    }
    if (robust && (!best || worst < best.worst)) best = { ai, v, used: r.used, worst, t: r.t };
  }
  return { count: ok.size, best, bestAny };
}

/** 带筋斗的路线：随机撒点 + 爬山。nb = 筋斗个数。 */
function search(w, nb, seed, samples = 30000, seeds = []) {
  const R = rng(seed);
  const gauss = () => { let u = 0; for (let i = 0; i < 4; i++) u += R(); return (u - 2) * 1.2; };
  const mk = (p) => {
    const sol = { dv: [Math.cos(p[0]) * p[1], Math.sin(p[0]) * p[1]], burns: [] };
    for (let i = 0; i < nb; i++) { const o = 2 + i * 3; sol.burns.push([Math.max(1, Math.round(p[o])), Math.cos(p[o + 1]) * p[o + 2], Math.sin(p[o + 1]) * p[o + 2]]); }
    sol.burns.sort((a, b) => a[0] - b[0]);
    return sol;
  };
  const clampP = (p) => {
    p[1] = Math.min(DV_MAX, Math.max(25, p[1]));
    for (let i = 0; i < nb; i++) { const o = 2 + i * 3; p[o] = Math.max(20, p[o]); p[o + 2] = Math.min(DV_MAX, Math.max(8, p[o + 2])); }
    return p;
  };
  const evalP = (p) => score(run(w, mk(p)));
  const pool = [];
  for (const sd of seeds) pool.push({ p: clampP(sd.slice()), f: evalP(sd) });
  for (let i = 0; i < samples; i++) {
    const p = [R() * Math.PI * 2, 60 + R() * 320];
    for (let b = 0; b < nb; b++) p.push(60 + R() * 2600, R() * Math.PI * 2, 20 + R() * 260);
    pool.push({ p, f: evalP(p) });
  }
  pool.sort((a, b) => a.f - b.f);
  let best = null;
  for (const c of pool.slice(0, 24)) {
    let p = c.p.slice(), f = c.f;
    for (let it = 0; it < 900; it++) {
      const k = 1.2 * Math.pow(0.996, it) + 0.02;
      const q = p.slice();
      q[0] += gauss() * 4 * D2R * k; q[1] += gauss() * 18 * k;
      for (let b = 0; b < nb; b++) { const o = 2 + b * 3; q[o] += gauss() * 90 * k; q[o + 1] += gauss() * 12 * D2R * k; q[o + 2] += gauss() * 22 * k; }
      clampP(q);
      const g = evalP(q);
      if (g < f) { p = q; f = g; }
    }
    if (!best || f < best.f) best = { p, f };
  }
  if (!best || best.f >= 1e5) return null;
  const sol = mk(best.p), r = run(w, sol);
  return { sol, used: r.used, t: r.t };
}

const round5 = (x) => Math.ceil(x / 5) * 5;
const out = {};
const svg = [];
const t00 = Date.now();
for (let i = 0; i < DEFS.length; i++) {
  if (only.length && !only.includes(i)) continue;
  const def = DEFS[i], w = compile({ ...def, fuel: def.fuel || 1500 }), t0 = Date.now();
  const sc = scan(w);
  let line = `${String(i + 1).padStart(2)} ${def.name.padEnd(6, '　')} 直射可通 ${String(sc.count).padStart(5)} 格`;
  let ref = null, refCost = Infinity, kind = '';
  if (sc.best) {
    const a = sc.best.ai * 0.5 * D2R;
    ref = { dv: [Math.cos(a) * sc.best.v, Math.sin(a) * sc.best.v], burns: [] };
    refCost = sc.best.worst; kind = '直射';
    line += `  稳妥 ${sc.best.ai * 0.5}° v${sc.best.v} 耗${sc.best.used.toFixed(0)}(≤${sc.best.worst.toFixed(0)}) ${sc.best.t.toFixed(1)}s`;
  } else if (sc.bestAny) line += `  只有险路 ${sc.bestAny.ai * 0.5}° v${sc.bestAny.v} 耗${sc.bestAny.used.toFixed(0)}`;
  // 带一个筋斗的路线：没有稳妥直射、或关卡指定时才找
  let burnSol = null;
  if (!sc.best || def.tryBurn) {
    for (const nb of def.burns ? [def.burns] : [1]) {
      const b = search(w, nb, 1000 + i * 31 + nb, def.samples || 30000);
      if (b && (!burnSol || b.used < burnSol.used)) burnSol = b;
    }
    if (burnSol) {
      line += `  筋斗路线 耗${burnSol.used.toFixed(0)} ${burnSol.t.toFixed(1)}s`;
      if (burnSol.used * 1.04 < refCost) { ref = burnSol.sol; refCost = burnSol.used * 1.04; kind = '筋斗'; }
    } else line += '  筋斗路线 没找到';
  }
  if (!ref && sc.bestAny) { const a = sc.bestAny.ai * 0.5 * D2R; ref = { dv: [Math.cos(a) * sc.bestAny.v, Math.sin(a) * sc.bestAny.v], burns: [] }; refCost = sc.bestAny.used * 1.06; kind = '险路'; }
  if (ref) {
    const par3 = round5(refCost * 1.1), par2 = round5(Math.max(refCost * 1.45, par3 + 60));
    const chk = fly(w, ref);
    ref = { dv: ref.dv, burns: (ref.burns || []).filter((b) => b[0] < chk.n) };
    const fuel = def.fuel || Math.max(600, Math.ceil((refCost * 2.2) / 50) * 50);
    out[def.id] = { fuel, par: [par3, par2], best: Math.round(chk.used), sol: { dv: ref.dv.map((x) => +x.toFixed(3)), burns: (ref.burns || []).map((b) => [b[0], +b[1].toFixed(3), +b[2].toFixed(3)]) } };
    const chk2 = fly(compile({ ...def, fuel }), out[def.id].sol);
    line += `  → ${kind} 三桃≤${par3} 两桃≤${par2} 满${fuel}` + (chk2.ev !== EV.DELIVER ? '  ！取整后失败' : '');
  } else line += '  ！！无解';
  console.log(line + `  (${((Date.now() - t0) / 1000).toFixed(1)}s)`);
  if (wantSvg) svg.push(drawSvg(i, def, w, out[def.id]));
}
console.log(`共 ${((Date.now() - t00) / 1000).toFixed(0)}s`);

if (!only.length) {
  const body = '// 由 tools/solve.mjs 生成，不要手改。\nexport const SOLVED = ' + JSON.stringify(out, null, 0).replace(/"(\w+)":/g, '$1:').replace(/},(\w+):\{fuel/g, '},\n  $1:{fuel').replace(/^\{/, '{\n  ').replace(/\}$/, ',\n}') + ';\n';
  writeFileSync(new URL('../src/solved.js', import.meta.url), body);
  console.log('写入 src/solved.js');
}
if (wantSvg) {
  const dir = new URL('../shots/', import.meta.url);
  mkdirSync(dir, { recursive: true });
  const cols = +(args.find((a) => a.startsWith('--cols=')) || '--cols=3').slice(7), cw = 1920 / cols, ch = (cw * 1220) / 1920, rows = Math.ceil(svg.length / cols);
  const doc = `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="${rows * ch}" style="background:#0a0c16;font-family:sans-serif">` +
    svg.map((g, k) => `<g transform="translate(${(k % cols) * cw},${Math.floor(k / cols) * ch}) scale(${cw / 1920})">${g}</g>`).join('') + '</svg>';
  writeFileSync(new URL('levels.svg', dir), doc);
  console.log('写入 express/shots/levels.svg');
}

function drawSvg(i, def, w, res) {
  const M = 160, col = { jade: '#3f9c8a', earth: '#c59a4e', sand: '#b9a27a', rose: '#d98a8f', ice: '#8fc3d6', bone: '#b8b2a3', ink: '#5a6078', fire: '#d9502a', gold: '#e2b657', moon: '#d8d2c0', tang: '#c8321e', hole: '#000' };
  let g = `<rect x="0" y="0" width="1920" height="1220" fill="#0a0c16" stroke="#333"/><g transform="translate(${M},${M})"><rect width="1600" height="900" fill="none" stroke="#2a3050" stroke-dasharray="6 6"/>`;
  for (const z of w.winds) g += `<rect x="${z.x0}" y="${z.y0}" width="${z.x1 - z.x0}" height="${z.y1 - z.y0}" fill="#69d2c822" stroke="#69d2c8"/><text x="${z.x0 + 8}" y="${Math.max(30, z.y0 + 30)}" fill="#69d2c8" font-size="26">${z.ay < 0 ? '↑' : z.ay > 0 ? '↓' : z.ax > 0 ? '→' : '←'}</text>`;
  for (const b of w.solids) {
    if (b.moving) g += `<circle cx="${b.cx}" cy="${b.cy}" r="${b.orbit}" fill="none" stroke="#555" stroke-dasharray="4 6"/>`;
    if (b.mu) g += `<circle cx="${b.x}" cy="${b.y}" r="${Math.sqrt(Math.abs(b.mu) / 28).toFixed(0)}" fill="none" stroke="${b.mu < 0 ? '#d9502a' : '#fff'}" stroke-opacity=".12"/>`;
    g += `<circle cx="${b.x.toFixed(0)}" cy="${b.y.toFixed(0)}" r="${b.r}" fill="${b.kind === 'rock' ? '#444a5e' : col[b.style] || '#888'}" stroke="${b.target ? '#fff' : b.kind === 'hole' ? '#e2b657' : 'none'}" stroke-width="5"/>`;
    if (b.name) g += `<text x="${b.x.toFixed(0)}" y="${(b.y + b.r + 30).toFixed(0)}" fill="#ddd" font-size="26" text-anchor="middle">${b.name}</text>`;
  }
  for (const p of w.picks) g += `<circle cx="${p.x}" cy="${p.y}" r="${p.r}" fill="none" stroke="#e2b657" stroke-width="4" stroke-dasharray="8 6"/>`;
  for (const q of w.gates) g += `<circle cx="${q.x}" cy="${q.y}" r="${q.r}" fill="none" stroke="${q.hue ? '#d98a8f' : '#69d2c8'}" stroke-width="5"/><text x="${q.x}" y="${q.y + 9}" fill="#fff" font-size="24" text-anchor="middle">${q.idx % 2 ? '出' : '入'}</text>`;
  g += `<circle cx="${w.sx}" cy="${w.sy}" r="16" fill="none" stroke="#e2b657" stroke-width="4"/>`;
  if (res) {
    const path = [], marks = [];
    fly(w, res.sol, path, 4, marks);
    let d = '', pen = false;
    for (let k = 0; k < path.length; k += 2) { if (Number.isNaN(path[k])) { pen = false; continue; } d += (pen ? 'L' : 'M') + path[k].toFixed(0) + ' ' + path[k + 1].toFixed(0); pen = true; }
    g += `<path d="${d}" fill="none" stroke="#e2b657" stroke-width="4"/>`;
    for (let k = 0; k < marks.length; k += 2) g += `<circle cx="${marks[k]}" cy="${marks[k + 1]}" r="12" fill="none" stroke="#69d2c8" stroke-width="4"/>`;
  }
  g += `</g><text x="20" y="50" fill="#fff" font-size="40">${i + 1} ${def.name}${res ? `  参考耗${res.best}  三桃≤${res.par[0]} 两桃≤${res.par[1]} 满${res.fuel}` : '  无解'}</text>`;
  return g;
}
