// 宫灯：圆鼓鼓的绢面，十二瓣瓜棱，细竹骨顺着弧度走；上下是莲瓣托的铜盖，底下坠一串结子和流苏。原点在灯腹中心，挂点在 [0, HANG*r, 0]。
// 纹样编号由调用方的材质认：silk 绢面、trim 铜件、tassel 流苏。绢面的 bake：b2=这一瓣里离竹骨的距离 0..1，b3=上下 -1..1
import * as THREE from 'three';
import { V, TAU } from '../../lib/util.js';
import { Geo, sweep, lathe, grid, M4, M4e } from './arch/prim.js';

export const HANG = 1.72;
const NB = 12, ring = (r, n, ry = r) => Array.from({ length: n }, (_, i) => [Math.cos((i / n) * TAU) * r, Math.sin((i / n) * TAU) * ry]);
/** 灯腹的母线：v -1..1 → [半径, 高]（扁圆，肩宽腰圆） */
const prof = (v) => [0.42 + 0.58 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(v), 2.3)), 0.52), v * 0.86];
/** r 灯腹半径；fine true 细模 / 0.5 中模（几米外看，约四千面） / false 粗模 / 0 最省；modes {silk, trim, tassel}；len 流苏长（以 r 计） */
export function gongdeng(r = 0.3, { silk = 10, trim = 1, tassel = 11, len = 1.5, fine = true } = {}) {
  if (fine === 0) { // 最省的一档（方阵里几十盏一起画）：绢面、上下盖、一束流苏，四百来面
    const G = new Geo(); G.add(grid(NB * 2, 6, (u, v) => { const a = u * TAU, w = v * 2 - 1, [R, y] = prof(w * 0.985); return { p: V(Math.sin(a) * R * r, y * r, Math.cos(a) * R * r), u: [u * NB, w], ao: 1 }; }, { mode: silk })); for (let j = 0; j < G.count; j++) { const u = G.u[j * 2]; G.b[j * 4 + 2] = Math.abs((u % 1) - 0.5) * 2; G.b[j * 4 + 3] = G.u[j * 2 + 1]; }
    for (const s of [1, -1]) G.add(lathe([[0.42, 0], [0.54, 0.05], [0.30, 0.16], [0.08, 0.42]].map(([x, h]) => [x * r, h * r]), 10, { mode: trim }), s > 0 ? M4(0, 0.8 * r, 0) : M4e([0, -0.8 * r, 0], [Math.PI, 0, 0])); G.add(sweep(ring(0.10 * r, 4), [V(0, -1.2 * r, 0), V(0, -1.55 * r, 0), V(0, -(1.55 + len) * r, 0)], { mode: tassel, scale: (k) => 0.7 + 0.5 * k })); return G;
  }
  const mid = fine === 0.5; if (mid) fine = false; const G = new Geo(), nu = fine ? NB * 6 : mid ? NB * 4 : NB * 2, nv = fine ? 26 : mid ? 14 : 10;
  // 绢面：每两根竹骨之间微微鼓出一瓣
  G.add(grid(nu, nv, (u, v) => { const a = u * TAU, w = v * 2 - 1, [R, y] = prof(w * 0.985), f = Math.abs(((u * NB) % 1) - 0.5) * 2, q = R * (1 - 0.055 * f * f * f); return { p: V(Math.sin(a) * q * r, y * r, Math.cos(a) * q * r), u: [u * NB, w], ao: 1 }; }, { mode: silk }));
  for (let j = 0; j < G.count; j++) { const u = G.u[j * 2]; G.b[j * 4 + 2] = Math.abs((u % 1) - 0.5) * 2; G.b[j * 4 + 3] = G.u[j * 2 + 1]; }
  // 竹骨
  for (let i = 0; i < NB; i++) { const a = (i / NB) * TAU, L = []; for (let k = 0; k <= (fine ? 18 : 6); k++) { const [R, y] = prof((k / (fine ? 9 : 3) - 1) * 0.985); L.push(V(Math.sin(a) * R * 0.958 * r, y * r, Math.cos(a) * R * 0.958 * r)); } G.add(sweep(ring(0.018 * r, fine ? 6 : 3), L, { mode: trim, caps: false })); }
  // 上盖下托：圈口、覆莲瓣、宝珠
  const L = (p, n, y, up) => G.add(lathe(p.map(([x, h]) => [x * r, h * r]), n, { mode: trim }), up ? M4(0, y * r, 0) : M4e([0, y * r, 0], [Math.PI, 0, 0]));
  for (const up of [true, false]) { const y = up ? 0.80 : -0.80; L([[0.40, 0], [0.50, 0.01], [0.53, 0.05], [0.50, 0.09], [0.44, 0.11], [0.30, 0.16], [0.16, 0.26], [0.10, 0.30], [0.13, 0.35], [0.10, 0.40], [0.001, 0.42]], fine ? 40 : 12, y, up);
    if (fine) for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU, w = Math.sin(Math.PI / 12) * 0.5, s = up ? 1 : -1; G.add(grid(4, 5, (u, v) => { const x = (u * 2 - 1), k = Math.sqrt(Math.max(0, 1 - Math.pow(v, 2.6))), R = 0.46 + 0.17 * Math.sin(v * 1.9), h = 0.10 - 0.20 * v + 0.05 * v * v; return { p: V(x * w * k * r, s * h * r, (R - 0.03 * x * x) * r), u: [x, v], ao: 0.6 + 0.4 * v }; }, { mode: trim, flip: !up }), M4(0, y * r, 0, a)); } }
  // 挂环与提绳
  G.add(sweep(ring(0.022 * r, 6), Array.from({ length: 17 }, (_, i) => { const a = (i / 16) * TAU; return V(Math.sin(a) * 0.09 * r, (1.30 + Math.cos(a) * 0.09) * r, 0); }), { mode: trim, up: V(0, 0, 1) })); G.add(sweep(ring(0.013 * r, 5), [V(0, 1.38 * r, 0), V(0, HANG * r, 0)], { mode: trim }));
  // 结子 + 流苏：一把细丝，下端微微散开
  const y0 = -1.22; G.add(lathe([[0.001, 0.05], [0.075, 0.02], [0.095, -0.05], [0.07, -0.12], [0.03, -0.15], [0.05, -0.18], [0.085, -0.24], [0.075, -0.31], [0.001, -0.33]].map(([x, h]) => [x * r, (y0 + h) * r]).reverse(), fine ? 20 : 8, { mode: trim }));
  const nt = fine ? 26 : 8; for (let i = 0; i < nt; i++) { const a = (i / nt) * TAU + (i % 2) * 0.1, q = i % 2 ? 0.055 : 0.085, l = len * (0.93 + 0.07 * ((i * 7) % 5) / 4); G.add(sweep(ring(0.014 * r, fine ? 4 : 3), [0, 0.12, 0.5, 1].map((k) => V(Math.sin(a) * (q * 0.7 + q * 0.75 * k + 0.02 * Math.sin(k * 3)) * r, (y0 - 0.29 - l * k) * r, Math.cos(a) * (q * 0.7 + q * 0.75 * k) * r)), { mode: tassel, caps: false })); }
  return G;
}
/** 绢面与流苏的着色（拼进各家 surf）：要有 uLampC / uLampK。灯心一团最亮，往边上沉；竹骨处透得少；绢上淡淡一枝云纹 */
export const DENG_SURF = (silk = 10, tassel = 11) => /* glsl */`
  if(abs(m-${silk}.)<.5){ vec3 vv=normalize(cameraPosition-wp); float nv=clamp(abs(dot(n,vv)),0.,1.); float y=bk.w; float core=pow(nv,3.2)*exp(-pow(y*1.25+.18,2.)*2.2); float rib=1.-smoothstep(.72,1.,bk.z)*.62; float wv=.92+.08*vnoise(vec3(uv.x*22.,uv.y*60.,1.))*lod(30.); float ptn=yunwen(vec2(uv.x*.42,uv.y*1.05+.2))*smoothstep(.95,.55,abs(y)); float band=smoothstep(.80,.84,abs(y));
    vec3 lc=mix(uLampC,vec3(1.,.93,.80),.55); s.col=vec3(.66,.64,.58)*(1.-.35*ptn); s.metal=0.; s.rough=.62; s.sss=vec3(.3,.3,.28); s.emit+=lc*uLampK*(.62+.75*(1.-abs(y))+4.2*core)*rib*wv*(1.-.42*ptn)*(1.-.75*band); s.rim=.4; }
  if(abs(m-${tassel}.)<.5){ s.col=vec3(.30,.035,.025)*(.7+.6*h11(floor(atan(p.x,p.z)*4.)+3.)); s.metal=0.; s.rough=.55; s.sss=vec3(.3,.03,.02); s.rim=1.; }
`;
