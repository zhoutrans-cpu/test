// 孙悟空的身体：躯干、手、脚、尾。头是另一件（wk_d.mjs），颈部切口两边用同一条场、同一条蒙皮函数。
// 骨架与粗胎在 wukong_base.mjs（披挂也用它）。部件：trunk(躯干臂腿) hand foot tail nail，p_*(毛区低面数，给壳层毛)
// 遮罩：m1 = 毛区(1 长毛 → 0 裸皮)；m2：毛区里 = 浅色毛，裸皮上 = 朱砂红的浓淡。
import { rough, H, HD, HC, HEADS } from './wukong_base.mjs';
import * as S from '../lib/sdf.mjs';
import { B } from '../lib/mesh.mjs';
const { v3, sstep, clamp } = S;

export default ({ fast } = {}) => {
  const R = rough(), J = R.J, u = HD, h = (x, y, z) => [HC[0] + x * u, HC[1] + y * u, HC[2] + z * u], r3 = (a, b, c) => [a * u, b * u, c * u];
  const neck = S.capsule([0, J.neck[1] - 0.04, -0.012], [0, J.head[1], 0.004], 0.05, 0.046);

  // ————————————————————————————————— 手：第二张脸。手内坐标 hp(a 沿手向指尖, z 向拇指侧, n 向掌心)，单位 kk
  const E0 = J.foreL, W0 = J.handL, dir = v3.norm(v3.sub(W0, E0)), pn = v3.norm([dir[1], -dir[0], 0]), kk = 0.06 * H, hp = (a, z, n = 0) => v3.add(v3.add(v3.add(W0, dir, a * kk), pn, n * kk), [0, 0, z * kk]);
  const toHand = (x, y, z) => { const d = v3.sub([Math.abs(x), y, z], W0); return [v3.dot(d, dir) / kk, d[2] / kk, v3.dot(d, pn) / kk]; };
  // [指根, 中节, 指尖, 半径]：食 中 无名 小；中节约在 47%。关节与指尖的位置是演出的契约（捏桃的缝按它算），改粗细别动它们
  const FG = [[hp(0.95, 0.36), hp(1.36, 0.4, 0.02), hp(1.86, 0.44, 0.17), 0.0078], [hp(0.98, 0.115), hp(1.44, 0.125, 0.02), hp(2.0, 0.135, 0.19), 0.008], [hp(0.94, -0.13), hp(1.37, -0.155, 0.02), hp(1.88, -0.19, 0.19), 0.0075], [hp(0.84, -0.355, -0.01), hp(1.17, -0.42, 0.01), hp(1.56, -0.5, 0.14), 0.0064]];
  const TH = [hp(0.2, 0.4, 0.1), hp(0.68, 0.76, 0.2), hp(1.1, 1.0, 0.24), 0.0088];
  for (const [s, m] of [['L', 1], ['R', -1]]) { const q = (p) => [p[0] * m, p[1], p[2]]; J['index' + s + '1'] = q(FG[0][0]); J['index' + s + '2'] = q(FG[0][1]); J['fing' + s + '1'] = q(FG[1][0]); J['fing' + s + '2'] = q(FG[1][1]); J['thumb' + s + '1'] = q(TH[0]); J['thumb' + s + '2'] = q(TH[1]); }
  // 一根指头：[沿指位置, 半宽, 半厚, 往掌心偏]，都以 r 计。三节骨头两道关节：关节宽、两节之间收细近三成、末节往梢里削；宽厚分开写，指腹才是平的
  const along = (P, k) => { const i = Math.min(P.length - 2, Math.floor(k)), q = k - i; return v3.mix(P[i], P[i + 1], q); };
  const shaft = (P, L, r, up) => S.tube(L.map(([k, , , o]) => v3.add(along(P, k), up, (o || 0) * r)), L.map(([, w, h]) => [w * r, h * r]), { up, seg: 48 });
  const frame = (c, d) => { const t = v3.norm(v3.sub(d, c)), o = v3.norm(v3.cross(v3.cross(t, pn), t)); return { t, o, x: v3.norm(v3.cross(o, t)) }; };
  const egg = (c, { t, o, x }, w, h, l, dn = 0, dl = 0) => S.ellipsoid([w, h, l], [0, 0, 0]).rot([x[0], o[0], t[0], x[1], o[1], t[1], x[2], o[2], t[2]]).at(v3.add(v3.add(c, o, dn), t, dl)); // x 宽 o 朝掌心 t 朝指尖
  const dip = (b, d) => v3.add(v3.mix(b, d, 0.52), pn, -0.045 * kk);
  const finger = ([a, b, d, r]) => { const c = dip(b, d), P = [v3.add(a, dir, -0.12 * kk), a, b, c, d], f1 = frame(a, b), f2 = frame(b, c), f3 = frame(c, d);
    return S.union(0.003, shaft(P, [[0, 1, 1.02], [0.6, 1.02, 1.02], [1, 0.96, 0.98], [1.28, 0.82, 0.88], [1.56, 0.74, 0.82], [1.8, 0.85, 0.87], [2, 1.0, 0.95], [2.2, 0.86, 0.83], [2.5, 0.7, 0.72], [2.78, 0.78, 0.72], [3, 0.9, 0.76], [3.25, 0.8, 0.66], [3.6, 0.80, 0.58, 0.05], [3.85, 0.74, 0.50, 0.05], [4, 0.58, 0.42, 0.03]], r, pn),
      egg(b, f1, r * 0.8, r * 0.52, r * 0.78, -r * 0.58), egg(c, f2, r * 0.66, r * 0.42, r * 0.56, -r * 0.46), // 指节背面的骨头：两个小拱
      egg(v3.mix(a, b, 0.56), f1, r * 0.66, r * 0.5, r * 1.5, r * 0.5), egg(v3.mix(b, c, 0.5), f2, r * 0.6, r * 0.42, r * 1.05, r * 0.46), egg(v3.mix(c, d, 0.62), f3, r * 0.74, r * 0.42, r * 1.5, r * 0.38)); }; // 掌侧三块肉垫，褶子落在它们中间
  const thumb = (() => { const r = TH[3], P = TH.slice(0, 3), f1 = frame(TH[0], TH[1]), f2 = frame(TH[1], TH[2]), up = v3.mul(f2.o, 1); // 大拇指：掌根粗，两道关节，末节扁而微微往后翘，指腹是一块平的垫子
    return S.union(0.004, shaft(P, [[0, 1.4, 1.34], [0.45, 1.16, 1.14], [0.8, 0.92, 0.96], [1, 1.04, 1.02], [1.2, 0.86, 0.86], [1.42, 0.8, 0.78], [1.56, 0.92, 0.8], [1.72, 0.94, 0.68, 0.05], [1.88, 0.86, 0.58, 0.02], [2, 0.64, 0.46, -0.03]], r, up),
      egg(TH[1], f1, r * 0.78, r * 0.5, r * 0.8, -r * 0.62), egg(v3.mix(TH[1], TH[2], 0.55), f2, r * 0.7, r * 0.4, r * 0.55, -r * 0.5), egg(v3.mix(TH[1], TH[2], 0.74), f2, r * 0.86, r * 0.5, r * 1.35, r * 0.42)); })();
  const pad3 = (c, w, h, l) => egg(c, { t: dir, o: pn, x: [0, 0, 1] }, w, h, l);
  let palm = S.union(0.013, S.tube([hp(-0.3, 0), hp(0.05, 0.03), hp(0.4, 0.02), hp(0.86, 0.01)], [[0.0225, 0.0195], [0.024, 0.0175], [0.034, 0.014], [0.0375, 0.0115]], { up: pn }), pad3(hp(0.4, 0.3, 0.10), 0.0125, 0.0085, 0.023), pad3(hp(0.42, -0.25, 0.06), 0.0115, 0.0085, 0.025)); // 大小鱼际：长轴顺着手，只薄薄鼓一层。从前按世界坐标摆，小鱼际整个戳到掌面外头，从虎口望过去像长了个瘤子
  palm = palm.sub(S.ellipsoid([0.012, 0.02, 0.018], hp(0.56, 0.02, 0.34)), 0.014); // 掌心微凹
  for (const [a, , , r] of FG) palm = palm.add(S.sphere(r * 0.95, v3.add(a, pn, 0.002)), 0.009).add(S.sphere(r * 0.86, v3.add(v3.add(a, pn, -r * 0.42), dir, -0.004)), 0.006); // 指根肉垫与拳峰
  // 虎口：大拇指和食指之间拉着一片薄皮，边上是一道凹弧，中间往里收；拇指转过去的时候它只是跟着斜，不会鼓包
  const web = S.tube([hp(0.62, 0.62, 0.15), hp(0.60, 0.47, 0.10), hp(0.72, 0.36, 0.04)], [[0.0035, 0.0052], [0.0035, 0.0046], [0.0035, 0.0052]], { up: dir });
  let handS = S.union(0.0012, ...FG.map(finger)).add(S.union(0.010, palm, thumb, web), 0.0065);
  const line = (pts, w, d) => { handS = handS.stroke(pts.map(([a, z]) => handS.snap(hp(a, z, 0.4))), w, d, { taper: 0.4 }); };
  line([[0.72, 0.42], [0.56, 0.18], [0.3, 0.1], [0.06, 0.12]], 0.0040, -0.0011); line([[0.7, 0.44], [0.62, 0.1], [0.44, -0.18], [0.3, -0.38]], 0.0038, -0.0010); line([[0.82, 0.16], [0.7, -0.08], [0.66, -0.42]], 0.0036, -0.0010); // 生命线、智慧线、感情线
  for (const f of [...FG, TH]) { const th = f === TH, c = th ? v3.mix(TH[1], TH[2], 0.5) : dip(f[1], f[2]), r = f[3]; // 掌侧每道关节两条横褶，一深一浅，绕到指侧收掉
    for (const [p, d] of th ? [[f[1], 0.0011], [c, 0.0011]] : [[f[1], 0.0013], [c, 0.0011], [v3.mix(f[0], f[1], 0.2), 0.001]]) for (const q2 of [-0.0006, 0.0022]) { const g = th ? frame(TH[1], TH[2]) : frame(f[1], c), m = v3.add(v3.add(p, g.o, r * 1.5), g.t, q2), e = r * 0.8; handS = handS.stroke([v3.add(v3.add(m, g.x, -e), g.o, -r * 0.5), m, v3.add(v3.add(m, g.x, e), g.o, -r * 0.5)], q2 < 0 ? 0.0011 : 0.0008, -d * (q2 < 0 ? 1 : 0.45), { taper: 0.35 }); } }
  const wCut = -0.42, handBox = S.plane(v3.mul(dir, -1), -(v3.dot(dir, W0) + wCut * kk)).inter(S.box([0.6, 1, 0.4], 0, [0.65, 0.6, 0]));
  let armHand;
  // 指甲：窄长、横里拱起的一片，三面有甲沟，前缘缩在指肉后头。NF 存每片甲的坐标架，遮罩（甲根→前缘、横向）按它算
  const NF = [...FG.map((f) => [dip(f[1], f[2]), f[2], f[3], 1]), [v3.mix(TH[1], TH[2], 0.5), TH[2], TH[3], 0.98]].map(([c, d, r, k]) => { const f = frame(c, d); return { ...f, r, k, c: v3.add(v3.add(d, f.t, -r * 0.36), f.o, -r * 0.33 * k) }; });
  const nails = NF.map((f) => { const { r, k, c } = f, at = (g, lift) => egg(v3.add(c, f.o, -r * lift), f, r * 0.46 * k * g, r * 0.27 * g, r * 0.70 * g); handS = handS.sub(at(1.06, 0.0), 0.0007); return at(1, 0); });
  const nailUV = (p) => { let B = 9, q = null; for (const f of NF) { const e = v3.sub(p, f.c), l = v3.len(e) / f.r; if (l < B) { B = l; q = [v3.dot(e, f.t) / (f.r * 0.70), v3.dot(e, f.x) / (f.r * 0.46 * f.k)]; } } return q; };

  armHand = S.union(0.012, R.arm, handS);
  // ————————————————————————————————— 脚：脚掌长、大脚趾分开像拇指，抓得住树枝和棍子
  const F0 = J.footL, fk = 1.5, ft = (x, y, z) => [F0[0] + x * fk, y * fk, F0[2] + z * fk];
  const footB = S.union(0.018, S.ellipsoid([0.0255, 0.025, 0.031], ft(0, 0.0165, -0.014)), S.tube([ft(0, 0.034, 0), ft(0.002, 0.022, 0.035), ft(0.006, 0.0135, 0.073)], [[0.0245, 0.0255], [0.03, 0.021], [0.0365, 0.0145]], { up: [0, 1, 0] }));
  const TO = [[-0.004, 0.076, -0.009, 0.11, 0.0078], [0.01, 0.077, 0.012, 0.113, 0.0078], [0.0215, 0.073, 0.03, 0.105, 0.0073], [0.03, 0.065, 0.043, 0.091, 0.0066], [-0.016, 0.034, -0.038, 0.074, 0.0098]].map(([x0, z0, x1, z1, r]) => { const a = ft(x0, 0.0125, z0), c = ft(x1, r * 0.95, z1); return { a, b: v3.add(v3.mix(a, c, 0.5), [0, 0.0065, 0]), c, r: r * fk }; });
  const foot = S.union(0.009, footB, ...TO.map(({ a, b, c, r }) => S.union(0.004, S.capsule(a, b, r * 1.05, r), S.capsule(b, c, r, r * 0.86), S.sphere(r * 1.05, b)))).inter(S.plane([0, -1, 0], -0.002), 0.005);
  const toeNails = TO.map(({ b, c, r }) => { const t = v3.norm([c[0] - b[0], (c[1] - b[1]) * 0.5, c[2] - b[2]]), x = v3.norm(v3.cross([0, 1, 0], t)), o = v3.norm(v3.cross(t, x)); return S.ellipsoid([r * 0.6, r * 0.34, r * 0.78], [0, 0, 0]).rot([x[0], o[0], t[0], x[1], o[1], t[1], x[2], o[2], t[2]]).at(v3.add(v3.add(c, t, r * 0.12), o, r * 0.56)); });
  const fCut = 0.1, footBox = S.plane([0, 1, 0], fCut);

  // ————————————————————————————————— 尾：根粗梢蓬
  const T = [1, 2, 3, 4, 5, 6, 7, 8].map((i) => J['tail' + i]), tEnd = v3.add(T[7], v3.sub(T[7], T[6]), 0.9);
  const tail = S.tube([[0, T[0][1] - 0.012, -0.03], ...T, tEnd], [0.034, 0.026, 0.021, 0.0195, 0.019, 0.0195, 0.021, 0.024, 0.0235, 0.007], { seg: 90 });
  const tDir = v3.norm(v3.sub(T[1], T[0])), tCut = v3.dot(tDir, v3.add(T[0], tDir, 0.03)), tailBox = S.plane(v3.mul(tDir, -1), -tCut).inter(S.tube([...T, tEnd], [0.074, 0.056, 0.05, 0.05, 0.05, 0.05, 0.05, 0.05, 0.05], { seg: 60 })); // 只圈尾巴自己，别把后背也切走

  // ————————————————————————————————— 遮罩
  const handM1 = (x, y, z, n) => { const [a, , ] = toHand(x, y, z), tq = seg([Math.abs(x), y, z], TH[0], TH[2]), pal = v3.dot([x < 0 ? -n[0] : n[0], n[1], n[2]], pn); const base = Math.min(1 - 0.35 * sstep(-0.5, 0.0, a), 1 - sstep(-0.32, 0.05, a) * sstep(-0.55, 0.15, pal), 1 - sstep(-0.12, 0.8, a), Math.max(sstep(0.016, 0.026, tq[1]), 1 - sstep(-0.004, 0.022, tq[0])));
    let fz = 0; for (const f of [...FG, TH]) { const [t, dd] = seg([Math.abs(x), y, z], f[0], f[1]), L = v3.dist(f[0], f[1]); fz = Math.max(fz, (1 - sstep(L * 0.55, L * 0.98, t)) * (1 - sstep(f[3] * 1.5, f[3] * 2.6, dd))); } // 指背上的短绒：长到第二指节为止，越往指尖越短越稀
    return Math.max(base, (0.34 + 0.2 * (1 - sstep(0.3, 1, a))) * Math.max(fz, 1 - sstep(0.75, 0.95, a)) * sstep(-0.05, -0.6, pal) * sstep(0.05, 0.4, a)); };
  const handM2 = (x, y, z, n) => { const [a, zz] = toHand(x, y, z), pal = v3.dot([x < 0 ? -n[0] : n[0], n[1], n[2]], pn); let tip = 0; for (const f of [...FG, TH]) tip = Math.max(tip, 1 - sstep(0.008, 0.024, v3.dist([Math.abs(x), y, z], f[2])), 0.6 * (1 - sstep(0.006, 0.013, v3.dist([Math.abs(x), y, z], f[1])))); return clamp(0.1 + 0.5 * tip + 0.25 * sstep(0.3, 0.9, pal) * (1 - sstep(0.08, 0.3, Math.hypot(a - 0.56, zz - 0.02)) * 0.4), 0, 0.8); };
  const footM1 = (x, y, z) => Math.min(1 - sstep(0.045, 0.085, z - F0[2] + (0.05 - y) * 0.6), sstep(0.006, 0.02, y)), footM2 = (x, y, z) => { let tip = 0; for (const t of TO) tip = Math.max(tip, 1 - sstep(0.008, 0.024, v3.dist([Math.abs(x), y, z], t.c))); return y < 0.006 ? 0.35 : 0.12 + 0.4 * tip; };
  const bodyM2 = (x, y, z, n) => { const ax = Math.abs(x), belly = sstep(0.1, 0.75, n[2]) * (1 - sstep(0.055, 0.105, ax)) * sstep(0.6, 0.68, y), thigh = 0.6 * sstep(0.2, 0.8, -n[0] * Math.sign(x)) * sstep(0.35, 0.5, y) * (1 - sstep(0.6, 0.68, y)); let arm = 0; if (ax > 0.24) arm = 0.55 * sstep(0.2, 0.8, v3.dot([x < 0 ? -n[0] : n[0], n[1], n[2]], pn)); return z < -0.05 ? 0 : clamp(Math.max(belly, thigh, arm)); };

  // ————————————————————————————————— 蒙皮。切口处（颈、腕、踝、尾根）两边用同一条解析函数，绝不裂缝
  const neckW = (x, y, z) => { const b = sstep(1.172, 1.27, y + Math.max(0, z) * 0.35), a = sstep(1.105, 1.165, y); return { head: b, neck: (1 - b) * a, chest: (1 - b) * (1 - a) }; };
  const seg = (p, a, b) => { const d = v3.sub(b, a), l = v3.len(d), t = v3.dot(v3.sub(p, a), d) / l; return [t, v3.dist(p, v3.add(a, d, clamp(t / l)))]; };
  const wristW = (a) => sstep(-0.62, 0.12, a);
  const handSkin = (x, y, z) => { const s = x > 0 ? 'L' : 'R', p = [Math.abs(x), y, z], [a] = toHand(x, y, z), wh = wristW(a); let best = null; [...FG, TH].forEach((f, i) => { const d1 = seg(p, f[0], f[1]), d2 = seg(p, f[1], f[2]), d = Math.min(d1[1], d2[1]) / f[3]; if (!best || d < best.d) best = { d, i, d1, d2, r: f[3] }; });
    const { i, d1, d2, r, d } = best, th = i === 4, nm = th ? 'thumb' : i === 0 ? 'index' : 'fing', near = th ? 1 - sstep(1.3, 2.6, d) : 1 - sstep(1.45, 2.4, d), w1 = near * (th ? sstep(-0.006, 0.026, d1[0]) : sstep(-r * 1.0, r * 1.25, d1[0])), w2 = sstep(-r * 0.95, r * 0.95, d2[0]) * w1;
    return { ['fore' + s]: 1 - wh, ['hand' + s]: wh * (1 - w1), [nm + s + '1']: wh * (w1 - w2), [nm + s + '2']: wh * w2 }; };
  const ankleW = (y) => sstep(0.118, 0.062, y), footSkin = (x, y, z) => { const s = x > 0 ? 'L' : 'R', w = ankleW(y), t = sstep(J.toeL[2] - 0.02, J.toeL[2] + 0.018, z); return { ['shin' + s]: 1 - w, ['foot' + s]: w * (1 - t), ['toe' + s]: w * t }; };
  const tLen = [0]; for (let i = 1; i < 8; i++) tLen.push(tLen[i - 1] + v3.dist(T[i], T[i - 1])); const tailParam = (p) => { let b = [1e9, 0]; for (let i = 0; i < 8; i++) { const q = i < 7 ? T[i + 1] : tEnd, [t, d] = seg(p, T[i], q); if (d < b[0]) b = [d, tLen[i] + t]; } return b[1]; };
  const tailSkin = (x, y, z) => { const s = tailParam([x, y, z]), o = {}; let left = 1; for (let i = 7; i >= 0; i--) { const w = left * sstep(-0.045, 0.045, s - tLen[i]); o['tail' + (i + 1)] = w; left -= w; } o.hips = left; const g = 1 - sstep(0.03, 0.062, Math.hypot(Math.abs(x), seg([0, y, z], [0, T[0][1] - 0.012, -0.03], T[1])[1])); if (s < tLen[1]) { for (const k in o) o[k] *= g; const q = (1 - g) * sstep(0.72, 0.92, y); o.hips += 1 - g - q; o.spine = q; } return o; };
  const trunkOver = (x, y, z) => {
    const ax = Math.abs(x); if (ax > 0.3) { const s = x > 0 ? 'L' : 'R', [a] = toHand(x, y, z), g = sstep(-1.5, -0.8, a), w = wristW(a); return { ['fore' + s]: g * (1 - w), ['hand' + s]: g * w }; }
    if (y > 1.1 && ax < 0.12) { const w = neckW(x, y, z), g = sstep(1.1, 1.165, y) * (1 - sstep(0.075, 0.12, ax)); return { head: g * w.head, neck: g * w.neck, chest: g * w.chest }; }
    if (y < 0.2) { const s = x > 0 ? 'L' : 'R', w = ankleW(y), g = sstep(0.2, 0.13, y); return { ['shin' + s]: g * (1 - w), ['foot' + s]: g * w }; }
{ const d = Math.hypot(ax, seg([0, y, z], [0, T[0][1] - 0.012, -0.03], T[2])[1]), f = z < -0.02 && y > 0.58 ? (1 - sstep(0.078, 0.12, d)) * sstep(-0.02, -0.045, z) : 0; if (f > 0.002) { const o = tailSkin(x, y, z); for (const k in o) o[k] *= f; return o; } } return null; };

  // ————————————————————————————————— 组装
  const neckHead = S.union(0.02, R.head, neck), whole = S.union(0.03, neckHead, R.torso, R.leg.mirrorX(0.01)).add(armHand.mirrorX(), 0.035).add(foot.mirrorX(), 0.014).add(tail, 0.03);
  const cutY = J.neck[1] + 0.012, headBox = S.plane([0, -1, 0], -cutY);
  const parts = {}, only = process.env.ONLY?.split(',');
  parts.trunk = { sdf: whole.sub(headBox).sub(handBox.mirrorX()).sub(footBox).sub(tailBox), voxel: 0.0026, tris: 6000, m1: 1, m2: bodyM2, skin: { bones: [...B.torso, ...B.arms, ...B.legs], k: 2.6, over: trunkOver } };
  parts.hand = { sdf: armHand.inter(handBox).mirrorX(), voxel: fast ? 0.0008 : 0.00065, tris: 15000, m1: handM1, m2: handM2, skin: handSkin };
  parts.foot = { sdf: S.union(0.014, S.union(0.03, R.torso, R.leg), foot).inter(footBox).mirrorX(), voxel: 0.0014, tris: 3400, m1: footM1, m2: footM2, skin: footSkin };
  parts.tail = { sdf: S.union(0.03, S.union(0.03, R.torso), tail).inter(tailBox), voxel: 0.0024, tris: 1800, m1: 1, m2: (x, y, z) => 0.35 * sstep(0.5, 0.9, tailParam([x, y, z])), skin: tailSkin };
  const nailSkin = (x, y, z) => { const s = x > 0 ? 'L' : 'R', p = [Math.abs(x), y, z]; let b = 9, i = 0; [...FG, TH].forEach((f, k) => { const d = v3.dist(p, f[2]); if (d < b) { b = d; i = k; } }); return { [(i === 4 ? 'thumb' : i === 0 ? 'index' : 'fing') + s + '2']: 1 }; }; // 甲片整片硬跟末节，不跟着皮肉弯
  parts.nail = { sdf: S.union(0, ...nails, ...toeNails).mirrorX(), voxel: 0.0005, tris: 4600, m1: (x, y, z) => (y < 0.1 && Math.abs(x) < 0.3 ? 0.5 : clamp(nailUV([Math.abs(x), y, z])[0] * 0.5 + 0.5)), m2: (x, y, z) => (y < 0.1 && Math.abs(x) < 0.3 ? 0.5 : clamp(nailUV([Math.abs(x), y, z])[1] * 0.5 + 0.5)), skin: (x, y, z) => (y < 0.1 && Math.abs(x) < 0.3 ? footSkin(x, y, z) : nailSkin(x, y, z)), ao: false };
  // 毛区低面数：与真身同一个场，只是粗
  parts.p_trunk = { sdf: whole.sub(headBox).sub(handBox.mirrorX()).sub(footBox).sub(tailBox), voxel: 0.0062, tris: 5000, m1: 1, m2: bodyM2, skin: { from: 'trunk' } };
  parts.p_hand = { sdf: armHand.inter(handBox).mirrorX(), voxel: 0.0016, tris: 3000, m1: handM1, m2: handM2, skin: handSkin };
  // 遮蔽只对“看得见它的邻居”算：整身一起算要慢五倍
  const occB = S.union(0.03, R.torso, R.head, R.leg.mirrorX(0.01), R.arm.mirrorX(), tail), occHand = armHand.mirrorX();
  for (const [k, occ] of Object.entries({ trunk: occB, tail: occB, p_trunk: occB, hand: occHand, p_hand: occHand, foot: S.union(0, R.leg, foot).mirrorX() })) parts[k].ao = { rays: k[1] === '_' ? 8 : 16, occluder: occ };
  if (only) for (const k in parts) if (!only.includes(k)) delete parts[k];
  const mir = (f) => f.slice(0, 3).map((p) => p.map((v) => +v.toFixed(5)));
  return { H, joints: J, meta: { heads: HEADS, HD, HC, FG: FG.map(mir), TH: mir(TH), ear: h(0.375, 0.045, -0.05), cheek: h(0.2, -0.2, 0.3) }, parts };
};
