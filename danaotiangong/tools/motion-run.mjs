// 动作体检：不渲染，按 30 帧/秒把一个镜头从头走到尾，记下镜头与每个演员的头、手、脚、胯，找出看静帧看不出来的毛病。
//   node danaotiangong/tools/shot.mjs --motion 4-3,6-1        正片镜头；实验台加 --lab 名
// 报告：跳变（一帧之内速度突变，动作“咔”地断了）、瞬移、脚底打滑、死住不动、镜头急转、台词时说话的人在不在画面里、脸有多大。另出一张速度曲线图。
// 报出来的不一定是错：该快的地方（打击、急停、硬切）本来就会报，自己对着时间看。
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';

export async function motionJobs(page, ids, out, lap) {
  await page.waitForFunction('window.__film||window.__fail', null, { timeout: 60000 });
  if (!(await page.evaluate('!!window.__film'))) throw new Error('页面没启动起来：' + (await page.evaluate('window.__fail')));
  lap('载入');
  for (const id of ids) {
    const r = await page.evaluate(measure, id); if (r.err) { console.log(r.err); continue; }
    writeFileSync(join(out, `motion_${id}.png`), Buffer.from(r.png.slice(22), 'base64'));
    lap(`—— ${id}（${r.dur} 秒）　曲线 ${join(out, `motion_${id}.png`)}`); for (const l of r.lines) console.log('  ' + l);
  }
}

function measure(id) {
  const F = window.__film, S = F.shots.find((x) => x.id === id); if (!S) return { err: `没有镜头 ${id}` }; if (S.missing) return { err: `${id} 还没有人拍` };
  const fps = 30, dt = 1 / fps, N = Math.floor(S.dur * fps), cam = F.stage.camera, C = [], A = new Map(), V3 = cam.position.constructor, f2 = (x) => x.toFixed(2);
  const JN = ['hips', 'head', 'handL', 'handR', 'footL', 'footR'], ZH = { hips: '胯', head: '头', handL: '左手', handR: '右手', footL: '左脚', footR: '右脚' };
  for (let i = 0; i < N; i++) {
    F.frame(S, i * dt, { render: false }); cam.updateMatrixWorld();
    const e = cam.matrixWorld.elements; C.push({ p: new V3(e[12], e[13], e[14]), f: new V3(-e[8], -e[9], -e[10]).normalize(), fov: cam.fov });
    for (const a of F.pool.used) { if (a.kind !== 'actor' || !a.point || !a.root.visible) continue; let q = A.get(a.id); if (!q) A.set(a.id, (q = { a, H: (a.H || 1.6) * (a.w?.sc || 1), J: {}, scr: [] }));
      for (const j of JN) { let v = null; try { const w = a.point(j); if (w && Number.isFinite(w.x)) v = new V3(w.x, w.y, w.z); } catch { /* 没有这个关节 */ } (q.J[j] ??= new Array(N).fill(null))[i] = v; }
      let h = null; try { const w = a.point('eye'), z = new V3(w.x, w.y, w.z), d = z.distanceTo(cam.position), s = z.clone().project(cam); h = { x: s.x, y: s.y, z: s.z, k: ((a.hd || q.H * 0.18) * (a.w?.sc || 1)) / (2 * Math.tan((cam.fov * Math.PI) / 360) * d) }; } catch { /* 没有眼睛 */ } q.scr[i] = h; }
  }
  const out = [], rows = [], T = (i) => f2(i * dt), spans = (ok) => { const o = []; let s = -1; for (let i = 0; i <= N; i++) { if (i < N && ok(i)) { if (s < 0) s = i; } else if (s >= 0) { o.push([s, i - 1]); s = -1; } } return o; };
  // 镜头
  const cs = [], ca = []; for (let i = 0; i < N; i++) { cs.push(i ? C[i].p.distanceTo(C[i - 1].p) / dt : 0); ca.push(i ? (C[i].f.angleTo(C[i - 1].f) / dt) * 57.3 : 0); }
  const cuts = []; for (let i = 1; i < N; i++) { const a = Math.max(cs[i - 1], i < N - 1 ? cs[i + 1] : 0), b = Math.max(ca[i - 1], i < N - 1 ? ca[i + 1] : 0); if ((ca[i] > 420 && ca[i] > b * 4) || (cs[i] > 4 && cs[i] > a * 6 + 2)) cuts.push(i); }
  const isCut = (i) => cuts.some((c) => Math.abs(c - i) < 1); if (cuts.length) out.push(`镜内硬切 ${cuts.length} 处：${cuts.map(T).join(' ')} 秒`);
  for (const [a, b] of spans((i) => ca[i] > 95 && !isCut(i))) out.push(`镜头急转 ${T(a)}–${T(b)} 秒，最快 ${Math.max(...ca.slice(a, b + 1)).toFixed(0)} 度/秒`);
  const mc = Math.max(1e-6, ...cs.filter((_, i) => !isCut(i))); for (let i = 2; i < N - 1; i++) { const k = Math.abs(cs[i + 1] - cs[i]); if (k > mc * 0.45 && k > 0.4 && !isCut(i) && !isCut(i + 1)) out.push(`运镜一顿 ${T(i)} 秒：速度 ${f2(cs[i])} → ${f2(cs[i + 1])} 米/秒`); }
  rows.push({ name: `镜头 米/秒（峰 ${f2(mc)}）`, d: cs.map((v, i) => (isCut(i) ? 0 : v)), col: '#9fd3ff' }, { name: '镜头 度/秒', d: ca.map((v, i) => (isCut(i) ? 0 : v)), col: '#6fa8dc' });
  // 演员
  for (const [aid, q] of A) {
    const nm = aid.replace(/^actor:/, '').replace(/:$/, ''), k = q.H / 1.5, sp = {}, ev = [];
    for (const j of JN) { const P = q.J[j], v = new Array(N).fill(0); if (!P.some(Boolean)) continue; for (let i = 1; i < N; i++) if (P[i] && P[i - 1]) v[i] = P[i].distanceTo(P[i - 1]) / dt; sp[j] = v;
      for (let i = 1; i < N - 1; i++) { if (!P[i - 1] || !P[i] || !P[i + 1]) continue; const jump = v[i] * dt; if (jump > 0.55 * q.H && v[i] > 5 * Math.max(v[i - 1], v[i + 1], 0.2)) { ev.push([i, 9, `瞬移 ${f2(jump)} 米（${ZH[j]}）`]); continue; }
        const ac = P[i + 1].clone().sub(P[i]).sub(P[i].clone().sub(P[i - 1])).length() / dt / k; if (ac > (j[0] === 'h' && j !== 'hips' && j !== 'head' ? 3.6 : 2.2)) ev.push([i, ac, `${ZH[j]}`]); } }
    const g = {}; for (const [i, ac, s] of ev) { const b = Object.keys(g).find((x) => Math.abs(x - i) <= 3) ?? i; (g[b] ??= []).push([ac, s]); }
    const L = Object.entries(g).map(([i, l]) => { l.sort((a, b) => b[0] - a[0]); return [+i, l[0][0], [...new Set(l.map((x) => x[1]))].slice(0, 3).join('、')]; }).sort((a, b) => b[1] - a[1]); if (L.length) out.push(`${nm}　跳变 ${L.length} 处：${L.slice(0, 7).map(([i, ac, s]) => `${T(i)} 秒 ${s}${ac < 9 ? '（' + ac.toFixed(1) + '）' : ''}`).join('；')}${L.length > 7 ? ' …' : ''}`);
    for (const j of ['footL', 'footR']) { const P = q.J[j]; if (!P?.some(Boolean)) continue; const ys = P.filter(Boolean).map((p) => p.y).sort((a, b) => a - b), y0 = ys[Math.floor(ys.length * 0.08)]; for (const [a, b] of spans((i) => i && P[i] && P[i - 1] && P[i].y < y0 + 0.018 * k && Math.hypot(P[i].x - P[i - 1].x, P[i].z - P[i - 1].z) / dt > 0.16 * k && sp[j][i] < 6)) { if (b - a < 3) continue; let s = 0; for (let i = a; i <= b; i++) s += Math.hypot(P[i].x - P[i - 1].x, P[i].z - P[i - 1].z); if (s > 0.07 * k) out.push(`${nm}　${ZH[j]}贴地滑了 ${f2(s)} 米：${T(a)}–${T(b)} 秒`); } }
    const E = new Array(N).fill(0); for (const j of ['head', 'handL', 'handR', 'hips']) if (sp[j]) for (let i = 0; i < N; i++) E[i] = Math.max(E[i], sp[j][i]); const still = spans((i) => i > 0 && E[i] < 0.004 * k).filter(([a, b]) => b - a > 14); if (still.length) out.push(`${nm}　完全不动：${still.map(([a, b]) => `${T(a)}–${T(b)}`).join('、')} 秒（分镜点名要静的地方才可以）`);
    const big = q.scr.filter(Boolean).map((s) => s.k); if (big.length) out.push(`${nm}　头高占画面 ${(Math.min(...big) * 100).toFixed(0)}%–${(Math.max(...big) * 100).toFixed(0)}%`);
    rows.push({ name: `${nm} 头`, d: sp.head || E, col: '#ffd27a' }); if (sp.handR) rows.push({ name: `${nm} 右手 / 左手`, d: sp.handR, d2: sp.handL, col: '#ff9f6b', col2: '#c98bdb' }); if (sp.footL) rows.push({ name: `${nm} 右脚 / 左脚`, d: sp.footR, d2: sp.footL, col: '#8fd19e', col2: '#4fa3a0' });
  }
  const who = { 悟空: 'wukong', 小猴: 'xiaohou', 小毛猴: 'xiaomaohou', 老猴: 'xiaohou', 玉帝: 'yudi', 太白金星: 'taibai', 太上老君: 'laojun', 哪吒: 'nezha', 二郎神: 'erlang', 龙王: 'longwang', 如来: 'rulai', 唐僧: 'tangseng' };
  for (const l of S.lines) { const q = [...A.entries()].find(([k]) => k.startsWith('actor:' + who[l.who] + ':')); if (!who[l.who]) continue; if (!q) { out.push(`台词「${l.text}」${T(Math.round(l.at * fps))} 秒：${l.who}不在场（画外音？）`); continue; } const s = q[1].scr.slice(Math.floor(l.at * fps), Math.ceil((l.at + l.dur) * fps)).filter(Boolean); if (!s.length) continue; const inn = s.filter((p) => Math.abs(p.x) < 0.97 && Math.abs(p.y) < 0.97 && p.z < 1).length / s.length, m = s[s.length >> 1]; out.push(`台词「${l.text}」${f2(l.at)}–${f2(l.at + l.dur)} 秒：${l.who}${inn > 0.9 ? '在画面里' : inn > 0.1 ? `只有 ${(inn * 100).toFixed(0)}% 的时间在画面里` : '不在画面里'}，头高 ${(m.k * 100).toFixed(0)}%，位置 (${f2(m.x)}, ${f2(m.y)})`); }
  // 曲线图
  const W = 1240, h = 74, cv = document.createElement('canvas'); cv.width = W; cv.height = rows.length * h + 26; const g = cv.getContext('2d'), X = (i) => 170 + (i / N) * (W - 180); g.fillStyle = '#12141a'; g.fillRect(0, 0, W, cv.height); g.font = '12px sans-serif';
  for (const l of S.lines) { g.fillStyle = 'rgba(255,220,140,.10)'; g.fillRect(X(l.at * fps), 0, X((l.at + l.dur) * fps) - X(l.at * fps), cv.height); g.fillStyle = '#ffdc8c'; g.fillText(l.text.slice(0, 9), X(l.at * fps) + 2, cv.height - 8); }
  g.strokeStyle = '#2c313c'; g.fillStyle = '#77808f'; for (let s = 0; s <= S.dur; s++) { g.beginPath(); g.moveTo(X(s * fps), 0); g.lineTo(X(s * fps), cv.height - 22); g.stroke(); g.fillText(s, X(s * fps) + 2, cv.height - 22); }
  rows.forEach((r, k) => { const y = (k + 1) * h - 6, m = Math.max(0.3, ...r.d, ...(r.d2 || [])); g.fillStyle = '#c8cfdb'; g.fillText(r.name, 6, y - h / 2); g.fillText('峰 ' + m.toFixed(1), 6, y - h / 2 + 16); for (const [d, c] of [[r.d2, r.col2], [r.d, r.col]]) { if (!d) continue; g.strokeStyle = c; g.beginPath(); d.forEach((v, i) => g[i ? 'lineTo' : 'moveTo'](X(i), y - (v / m) * (h - 16))); g.stroke(); } });
  return { dur: S.dur, lines: out.length ? out : ['没有发现问题'], png: cv.toDataURL('image/png') };
}
