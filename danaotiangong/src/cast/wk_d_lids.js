// 悟空的眼皮与眉。雕刻(sculpt/chars/wk_d.mjs)与运行时(cast/wk_d.js)共用同一份算式：雕刻用它量眼眶、造静止网格，运行时每帧按神态重新摆顶点。
// 为什么不用骨头转眼皮：一片球壳绕眼心转，闭上就是一个光滑的球，笑起来下睑只会端平、拱不成月牙。这里直接画上下两道睑缘线，再从睑缘到眼眶铺皮。
// 坐标：眼心为原点、绕 Y 转过 YAW、以眼球半径 er 为 1 的方向余弦 (x 朝外眼角, y 朝上)；r 是离眼心多远（也以 er 为 1）。都按左眼算，右眼镜像。
const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x), ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, mix = (a, b, k) => a + (b - a) * k;
export const YAW = 7, NU = 36, RU = 17, RD = 12; // 每片：NU+1 列；上睑 RU 行、下睑 RD 行
export const X0 = -0.7, X1 = 0.82, A0 = -0.775, A1 = 0.905; // 睑缘两角、眼眶两角的 x
const CY = Math.cos((YAW * Math.PI) / 180), SY = Math.sin((YAW * Math.PI) / 180);
/** 单调三次样条查表 */
const table = (pts, n = 96) => { const T = new Float32Array(n + 1), x0 = pts[0][0], x1 = pts[pts.length - 1][0], m = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)]; return (b[1] - a[1]) / (b[0] - a[0]); }); for (let q = 0; q <= n; q++) { const x = x0 + ((x1 - x0) * q) / n; let i = 0; while (i < pts.length - 2 && x > pts[i + 1][0]) i++; const a = pts[i], b = pts[i + 1], h = b[0] - a[0], t = (x - a[0]) / h, t2 = t * t, t3 = t2 * t; T[q] = (2 * t3 - 3 * t2 + 1) * a[1] + (t3 - 2 * t2 + t) * h * m[i] + (3 * t2 - 2 * t3) * b[1] + (t3 - t2) * h * m[i + 1]; } return (x) => { const f = clamp((x - x0) / (x1 - x0)) * n, i = Math.min(n - 1, Math.floor(f)); return T[i] + (T[i + 1] - T[i]) * (f - i); }; };
// 睁眼时的两道睑缘：上睑近乎一条斜挑的线、压住虹膜上沿；下睑一弯浅弧
const YU = table([[X0, -0.24], [-0.57, 0.07], [-0.36, 0.3], [-0.02, 0.45], [0.36, 0.49], [0.64, 0.445], [X1, 0.33]]), YD = table([[X0, -0.26], [-0.53, -0.43], [-0.22, -0.53], [0.16, -0.5], [0.5, -0.27], [0.7, 0.03], [X1, 0.31]]);
/** 眼眶（皮上开口）的上下两道边：比眼裂宽一圈，里面全归眼皮管 */
export const RIMU = table([[A0, -0.25], [-0.63, 0.14], [-0.38, 0.46], [0, 0.645], [0.4, 0.665], [0.7, 0.57], [A1, 0.36]]), RIMD = table([[A0, -0.27], [-0.57, -0.52], [-0.22, -0.67], [0.2, -0.68], [0.58, -0.44], [0.79, -0.05], [A1, 0.34]]);
export const colX = (i) => { const t = i / NU; return mix(X0, X1, mix(t, 0.5 - 0.5 * Math.cos(Math.PI * t), 0.55)); }, colA = (i) => A0 + ((A1 - A0) * (colX(i) - X0)) / (X1 - X0);
/** 方向余弦 → 单位方向（头坐标，左眼） */
export const dir = (x, y) => { const z = Math.sqrt(Math.max(0.015, 1 - x * x - y * y)); return [CY * x + SY * z, y, -SY * x + CY * z]; };
const COL = Array.from({ length: NU + 1 }, (_, i) => { const x = colX(i), u = (x - X0) / (X1 - X0), c0 = -0.25, c1 = 0.32, ch = mix(c0, c1, u); return { x, u, ch, au: YU(x) - ch, ad: YD(x) - ch, b: 4 * u * (1 - u), ax: colA(i), ru: RIMU(colA(i)), rd: RIMD(colA(i)) }; });
export const LID0 = () => ({ close: 0, crescent: 0, squint: 0, wide: 0, slant: 0, pitch: 0, smile: 0, low: 0 });
/**
 * 两道睑缘。close 0..1 合眼；crescent 0..1 下睑往上拱成“∩”；squint 0..1 眯；wide 0..1 睁圆；slant 度（正=内眼角抬、外眼角耷，伤心；负=内低外高，发狠）；pitch 眼珠上下看的角度（正朝下）；smile 0..1 笑意，决定合上时是“∩”还是“∪”；low 0..1 低头补偿：头埋下去时上睑少跟着眼珠往下掉
 */
export function margins(s, up, dn) {
  const cr = clamp(s.crescent), c = clamp(s.close), sq = clamp(s.squint), arc = clamp(Math.max(cr * 1.3, s.smile)), w = s.wide, tan = Math.tan((s.slant * Math.PI) / 180), dU = clamp(Math.max(c, cr * 0.2)), dD = clamp(Math.max(c * mix(0.75, 1, arc), cr * 0.9, sq * 0.42)), pu = -(0.0062 - 0.0025 * (s.low || 0)) * s.pitch, pd = -0.0045 * s.pitch;
  for (let i = 0; i <= NU; i++) {
    const { x, u, ch, au, ad, b } = COL[i], sleep = ad * 0.8 - 0.03 * b, laugh = 0.385 * Math.pow(b, 0.6) + 0.3 * b * (0.5 - u), m = ch + mix(sleep, laugh, arc), e = Math.min(1, b * 2.2);
    const U0 = ch + au * (1 + 0.3 * w) + e * (pu - tan * (x - 0.05) * 0.95 - 0.07 * sq), D0 = ch + ad * (1 + 0.12 * w) + e * pd; let a = mix(U0, m, dU), d = mix(D0, m, dD); const g = 0.003; if (a - d < g) { const q = mix((a + d) / 2, m, c); a = q + g / 2; d = q - g / 2; } up[i] = a; dn[i] = d;
  }
}
const UPM = new Float32Array(NU + 1), DNM = new Float32Array(NU + 1), Q = new Float64Array(3);
/** 每行的画法：ink 睫毛线的浓度，ao 折痕与缝里的暗 */
export const ROWU = { ink: [1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], ao: [0.4, 0.8, 1, 1, 1, 1, 0.95, 0.72, 0.4, 0.8, 1, 1, 1, 1, 1, 1, 1] }, ROWD = { ink: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], ao: [0.5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1] };
/** 睫毛线多粗（眼球半径为 1）：内眼角细，往外渐粗，到外眼角收住，再由皮上画的那一小笔接出去 */
export const inkW = (u) => 0.01 + 0.058 * ss(0.22, 0.8, u) * (1 - 0.35 * ss(0.88, 1, u));
/** 眼珠合眼时往里退多少（er 为 1），眼皮才压得平 */
export const sink = (close) => 0.11 * ss(0.35, 1, close);
/**
 * 摆一片眼皮。up 上/下；rim = { u:[r…], d:[r…] } 每列眼眶处离眼心多远；put(列, 行, x, y, z) 收头坐标（er 为 1、眼心为原点、左眼）。先调 margins 填好 M
 */
export function sheet(up, rim, s, put, M) {
  if (!M) { margins(s, UPM, DNM); M = { u: UPM, d: DNM }; } const c = clamp(s.close), arc = clamp(Math.max(s.crescent * 1.3, s.smile)), n = up ? RU : RD, R = up ? rim.u : rim.d, raise = clamp((s.crescent * 0.9 + s.squint * 0.3)), flat = ss(0.3, 1, c);
  for (let i = 0; i <= NU; i++) {
    const C = COL[i], mx = C.x, my = up ? M.u[i] : M.d[i], rx = C.ax, ry = up ? C.ru : C.rd, dx = rx - mx, dy = ry - my, L = Math.hypot(dx, dy) + 1e-6, rr = R[i], e = Math.min(1, C.b * 2.4), th = 1.036;
    const w = Math.min(inkW(C.u) * (0.85 + 0.35 * c), L * 0.45), fo = clamp(w + mix(0.075, 0.2, c) + 0.02 * s.wide, 0, L * 0.68); // fo：双眼皮那道折离睑缘多远
    for (let j = 0; j < n; j++) {
      let q, r; // q 离睑缘的距离；r 离眼心
      if (up) {
        if (j === 0) { q = 0; r = 0.985; } else if (j === 1) { q = 0; r = 1.012; } else if (j === 2) { q = Math.min(0.012, w * 0.4); r = th + 0.01 * e; } else if (j === 3) { q = w; r = th + 0.012 * e; } else if (j === 4) { q = w + Math.min(0.01, (fo - w) * 0.3); r = th; } else if (j < 8) { q = mix(w, fo, [0.4, 0.68, 0.9][j - 5]); r = th + 0.012 * e * [1, 0.8, 0.2][j - 5]; } else if (j === 8) { q = fo; r = th - 0.018 * e; } else if (j < 15) { q = mix(fo, L, [0.06, 0.16, 0.3, 0.48, 0.7, 0.88][j - 9]); r = th; } else { q = j === 15 ? L : L + 0.05; r = 0; }
        const f = clamp(q / L), k = ss(0.05, 1, f), hood = q > fo ? mix(0.05, 0.022, c) * e * Math.exp(-(((q - fo) / L - 0.12) ** 2) / 0.035) : 0; if (j > 8) r = mix(th, rr, k) + hood; if (j === 16) r = rr - 0.012;
      } else {
        const T = [0, 0, 0.012, 0.035, 0.07]; if (j < 5) { q = Math.min(T[j], L * [0, 0, 0.05, 0.12, 0.2][j]); r = [0.985, 1.01, 1.03, 1.036, 1.036][j]; } else if (j < 10) { q = mix(Math.min(0.07, L * 0.2), L, [0.16, 0.34, 0.54, 0.75, 0.91][j - 5]); } else q = j === 10 ? L : L + 0.05;
        const f = clamp(q / L); if (j >= 4) r = mix(1.036, rr, ss(0.0, 1, f)) + e * (0.02 * raise + 0.012 * arc) * Math.sin(Math.PI * Math.pow(f, 0.7)); if (j === 11) r = rr - 0.012;
      }
      const g = q / L, x = mx + dx * g, y = my + dy * g, z = Math.sqrt(Math.max(0.015, 1 - x * x - y * y));
      if (flat > 0 && j > 0) { const zp = 0.945 / z, d = r - zp; if (d > 0) r -= d * flat * 0.8 * (1 - ss(0.75, 1, g)); } // 合眼：把正对前方那块压平，不再是一个球
      put(i, j, (CY * x + SY * z) * r, y * r, (-SY * x + CY * z) * r);
    }
  }
}

// ————————————————————————————————————————————— 眉
/** 眉的骨线（头单位，x 到中线的距离）与半宽：内端细、中段厚、眉梢扬起收尖，像毛笔一撇 */
export const browC = (t) => [0.045 + 0.292 * t, 0.104 + 0.054 * t + 0.056 * t * t * t], browW = (t) => 0.0235 * Math.pow(Math.sin(Math.PI * Math.pow(clamp(t), 0.86)), 1.05) + 0.0055 * (1 - t) ** 4;
export const BROW0 = () => ({ y: 0, sad: 0, knit: 0, arch: 0, top: 0.27 });
/** 眉的骨线随神态走到哪：y 整条抬(正)压(负)；sad 0..1 眉头往上提、眉梢往下；knit 0..1 往眉心聚；arch 0..1 中段拱起；返回 [x,y] */
export function browAt(t, s) {
  const [x, y] = browC(t), i = 1 - t, dn = Math.min(0, s.y), up = Math.max(0, s.y); return [x - s.knit * 0.022 * i * i + 0.01 * up * t - 0.01 * s.sad * i, y + up * (0.034 + 0.02 * Math.sin(Math.PI * Math.min(1, t * 1.15))) + dn * (0.05 * i ** 1.3 + 0.006) + s.sad * (0.066 * i ** 1.6 - 0.085 * t ** 1.3) + s.arch * 0.03 * Math.sin(Math.PI * Math.min(1, t * 1.1))];
}
/** 平面上一点（头单位，x≥0）随眉走到哪：先找它挂在骨线的哪一段，再跟着那段平移加转动。top：冠箍下沿，眉到那里就挤住不再往上 */
export function browWarp(x, y, s, out) {
  const t = clamp((x - 0.045) / 0.292, -0.1, 1.12), tt = clamp(t), e = 0.03, [ax, ay] = browC(tt), [bx, by] = browAt(tt, s), t0 = Math.max(0, tt - e), t1 = Math.min(1, tt + e), a0 = browC(t0), a1 = browC(t1), b0 = browAt(t0, s), b1 = browAt(t1, s), r = Math.atan2(b1[1] - b0[1], b1[0] - b0[0]) - Math.atan2(a1[1] - a0[1], a1[0] - a0[0]), c = Math.cos(r), n = Math.sin(r), dx = x - ax, dy = y - ay;
  let X = bx + c * dx - n * dy, Y = by + n * dx + c * dy; const m = s.top - 0.02; if (Y > m) Y = m + 0.02 * (1 - Math.exp(-(Y - m) / 0.02)); out[0] = X; out[1] = Y; out[2] = r; return out;
}
