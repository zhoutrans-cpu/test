// 群猴 houqun：花果山的一大家子。低模两千多面一只，一次绘制画完所有身体。三种编队：tower 叠塔、huddle 围着取暖、scatter/list 自由撒点。
import * as THREE from 'three';
import { defineFx } from '../engine/registry.js';
import { decodeMesh } from '../lib/meshbin.js';
import { Crowd, CROWD_CLIPS, VDECL, VERT } from '../engine/crowd.js';
import { mat, mesh } from '../engine/mat.js';
import { strandTex } from '../engine/fur.js';
import { Q } from '../engine/globals.js';
import { clamp, hash, lerp, smooth } from '../lib/util.js';
import { HEART } from './kit.js';
import './hou.js'; // 借用其中的 hou* 身段
import bin from '../assets/mesh/xiaohou_lo.bin';

const S = (u, k = 1, p = 0) => Math.sin((u * k + p) * Math.PI * 2), T2 = Math.PI * 2, up1 = (u) => 0.5 - 0.5 * Math.cos(u * T2);
const face = (w, e) => w.expr({ blink: false, ...e });
const GAIT = { crouch: -0.17, lean: 13, spine: 13, head: -20, wide: 0.05, toe: 20, stride: 1.35, sway: 0.075, roll: 7, armF: [0.18, -0.7, 0.52], armB: [0.26, -0.88, 0.0] };
// 每个动作的原点：除 hang（原点 = 抓着的树枝）外，都是脚底/屁股底下的地面
const onTop = (w, u) => w.pose('houBase').hips([S(u) * 0.03, -0.32, -0.03]).pose({ legL: { p: [0.06, 0, 0.05], pole: [0.8, 0, 1], foot: [0, 30] }, legR: { p: [0.06, 0, -0.03], pole: [0.8, 0, 1], foot: [0, 34] } }).tail({ lift: 42, curl: 130, side: S(u) * 34 }); // 尾巴翘到背后去：垂着的话，从塔底往上看正好从两腿中间露出一截
const CLIPS = {
  sit: { dur: 4, frames: 14, pose: (w, u) => face(w.pose('houSit').lean([6 + S(u), S(u, 1, 0.2) * 3, 0]).head({ yaw: S(u) * 16, roll: S(u, 1, 0.3) * 4 }).tail({ side: 60 + S(u) * 24 }), {}) },
  sit2: { dur: 3.4, frames: 12, pose: (w, u) => face(w.pose('houSit').pose({ legL: { p: [0.2, 0.02, 0.72], pole: [0.5, 0.9, 0.5], foot: [10, 20] }, armR: { p: [0.24, -0.62, -0.18], pole: [0.6, 0, -1], hand: 'relax' }, lean: [-10, -10, 4] }).head({ pitch: -8 + S(u) * 4, yaw: 12 * S(u, 1, 0.3) }), { smile: 0.4 }) },
  situp: { dur: 4, frames: 10, pose: (w, u) => face(w.pose('houSit').lean([-4, 0, 0]).spine([4, 0, 0]).head({ pitch: -22 + S(u) * 2, roll: S(u, 1, 0.2) * 4 }), { wide: 0.4, brow: 0.5, open: 0.15 }) },
  squat: { dur: 3, frames: 12, pose: (w, u) => face(w.pose('houSquat').head({ yaw: S(u) * 22, pitch: S(u, 2) * 3 }).tail({ side: 34 + S(u) * 26 }), {}) },
  stand: { dur: 3.2, frames: 12, pose: (w, u) => face(w.pose('houStand').lean([10 + S(u) * 1.5, S(u, 1, 0.2) * 4, 0]).head({ yaw: S(u) * 14 }).tail({ side: 22 + S(u) * 20 }), {}) },
  lookup: { dur: 3.6, frames: 10, pose: (w, u) => face(w.pose('houLookup').head({ pitch: S(u) * 2, yaw: S(u, 1, 0.3) * 8 }), { wide: 0.5, brow: 0.6, open: 0.2 }) },
  rise: { dur: 1.4, frames: 16, once: true, pose: (w, u) => { const k = smooth(u); face(w.pose('houSit').lean([-4, 0, 0]).head({ pitch: -18 }).pose('houLookup', k).lean([26 * Math.sin(u * Math.PI), 0, 0], 0.7 * Math.sin(u * Math.PI)), { wide: 0.5, brow: 0.6, open: 0.2 }); } },
  peek: { dur: 1.2, frames: 14, once: true, pose: (w, u) => { const k = smooth(u); face(w.pose('houSquat').hips([0, lerp(-0.72, -0.3, k), -0.1]).lean([lerp(50, 18, k), 0, 0]).pose({ armL: { p: [0.08, 0.02, 0.6], pole: [1, -0.4, 0], fingers: [0, 0.3, 0.9], palm: [0, -0.9, 0.3], hand: 'relax' }, armR: { p: [0.08, 0.0, 0.6], pole: [1, -0.4, 0], fingers: [0, 0.3, 0.9], palm: [0, -0.9, 0.3], hand: 'relax' } }).head({ pitch: lerp(20, -14, k) }), { wide: 0.5 * k, brow: 0.5 * k }); } },
  hang: { dur: 2.6, frames: 18, pose: (w, u) => { const a = S(u) * 12; face(w.at(0, -0.8, 0).pose('houStand').lift?.(0) ?? w, {}); w.at(0, -0.8, 0).pose({ hips: [0, 0, 0], lean: [-6, 0, 0], spine: [6, 0, 0], head: [-14, 0, 0], legL: { p: [0.06, 0.24, 0.26], pole: [0.5, 0.2, 1], foot: [40, 10], air: 1 }, legR: { p: [0.08, 0.1, 0.02], pole: [0.5, 0.2, 1], foot: [50, 10], air: 1 }, tail: { lift: -50, curl: 60, side: a * 2 } }).arm('L', { p: [0.045, 0, 0], space: 'world', pole: [1, -0.2, 0], fingers: [0, 0.9, 0.3], palm: [0, -0.2, 1], hand: 'fist' }).arm('R', { p: [-0.045, 0, 0], space: 'world', pole: [1, -0.2, 0], fingers: [0, 0.9, 0.3], palm: [0, -0.2, 1], hand: 'fist' }).head({ yaw: a }); } },
  hang1: { dur: 2.2, frames: 18, pose: (w, u) => { const a = S(u) * 14; w.at(0, -0.84, 0).pose({ hips: [0, 0, 0], lean: [0, a, 8], spine: [4, 0, -6], head: [-10, 20, 8], armR: { p: [0.45, -0.45, 0.4], pole: [0.8, -0.4, -0.4], hand: 'palm' }, legL: { p: [0.1, 0.35, 0.3], pole: [0.7, 0.2, 1], foot: [40, 10], air: 1 }, legR: { p: [0.2, 0.16, -0.08], pole: [0.6, 0.2, 1], foot: [50, 10], air: 1 }, tail: { lift: -30, curl: 120, side: a } }).arm('L', { p: [0, 0, 0], space: 'world', pole: [1, -0.2, 0], fingers: [0, 0.9, 0.3], palm: [0, -0.2, 1], hand: 'fist' }); face(w, { smile: 0.6, open: 0.3 }); } },
  splash: { dur: 0.95, frames: 18, pose: (w, u) => { const k = Math.pow(up1(u), 1.4), A = { p: [0.02, lerp(-0.62, 0.42, k), lerp(0.55, 0.78, k)], pole: [1, -0.5, 0], fingers: [0, lerp(-0.6, 0.8, k), 0.7], palm: [-0.3, lerp(0.2, 0.6, k), lerp(0.9, 0.5, k)], hand: 'palm' }; face(w.pose('houSquat').hips([0, lerp(-0.5, -0.24, k), -0.08]).lean([lerp(48, 6, k), 0, 0]).pose({ armL: A, armR: A }), { smile: 0.8, open: 0.5 }); } },
  sleep: { dur: 4.2, frames: 10, pose: (w, u) => w.pose('houCurl').pose({ spine: [56 + S(u) * 2, 0, 0] }).expr({ blink: 1 }) },
  nod: { dur: 5, frames: 14, pose: (w, u) => w.pose('houSit').head({ pitch: 18 + Math.max(0, S(u)) * 10, roll: 10 }).expr({ blink: 1 }) },
  hug: { dur: 0.42, frames: 8, pose: (w, u) => w.pose('houHug').pose({ head: [-8, 0, S(u) * 1.6], spine: [40, S(u, 1, 0.2) * 1.4, 0] }).expr({ lid: 0.4, brow: 0.5, browIn: 0.7, smile: -0.3, blink: false }) },
  cuddle: { dur: 3.8, frames: 12, pose: (w, u) => w.pose('houSit').hips([0, -0.82, 0.1]).lean([22 + S(u) * 1.2, 0, 0]).pose({ head: [6, 34, 16], armL: { p: [0.1, -0.1, 0.72], pole: [1, -0.3, 0], fingers: [-0.2, 0.7, 0.4], palm: [0, 0, 1], hand: 'palm' }, armR: { p: [0.1, 0.05, 0.7], pole: [1, -0.3, 0], fingers: [-0.2, 0.7, 0.4], palm: [0, 0, 1], hand: 'palm' } }).expr({ blink: 1 }) },
  base: { dur: 0.8, frames: 10, pose: (w, u) => face(w.pose('houBase').hips([S(u) * 0.03, -0.26 + S(u, 2) * 0.012, -0.04]).head({ pitch: 12, roll: S(u) * 5 }), { squint: 0.4, brow: -0.2, smile: -0.2 }) },
  stack: { dur: 0.9, frames: 10, pose: (w, u) => face(w.pose('houBase').hips([S(u) * 0.03, -0.32, -0.03]).pose({ legL: { p: [0.06, 0, 0.05], pole: [0.8, 0, 1], foot: [0, 30] }, legR: { p: [0.06, 0, -0.03], pole: [0.8, 0, 1], foot: [0, 34] } }).head({ pitch: 18 + S(u, 1, 0.3) * 4, yaw: S(u) * 14 }).tail({ lift: 42, curl: 130, side: S(u) * 34 }), { brow: 0.4, wide: 0.3 }) },
  // 叠在塔上还走神的几位：一只手撑着上面那位，另一只手忙自己的（1-3 用，tower 的 each 里点名）
  stackItch: { dur: 1.5, frames: 24, pose: (w, u) => face(onTop(w, u).arm('R', { p: [0.30, -0.34 + S(u, 4) * 0.08, 0.20], pole: [1, 0.35, 0.1], fingers: [-0.9, -0.2, 0.1], palm: [-0.9, 0.1, -0.2], hand: 'claw' }).head({ pitch: 40, yaw: -12, roll: 16 + S(u, 4) * 3 }), { squint: 0.9, smile: 0.9, brow: 0.3 }) },
  stackYawn: { dur: 3.4, frames: 24, pose: (w, u) => { const k = Math.pow(up1(u), 1.6); face(onTop(w, u).arm('R', { p: [lerp(0.4, 0.62, k), lerp(-0.6, 0.62, k), 0.2], pole: [1, -0.5, 0], fingers: [0.3, 0.9, 0.1], palm: [0, 0, 1], hand: 'fist' }).head({ pitch: 38 - 12 * k, roll: 8 * k }), { open: 0.05 + 1.25 * k, squint: k, brow: 0.9 * k, lid: 0.35 + 0.6 * k }); } },
  stackGaze: { dur: 4, frames: 14, pose: (w, u) => face(onTop(w, u).head({ pitch: 30 + S(u, 2) * 3, yaw: 20 + S(u) * 12, roll: 6 }).arm('R', { space: 'head', p: [0.78, 0.36, 1.08], pole: [1, -0.5, 0.1], fingers: [-0.95, 0.12, 0.15], palm: [0, -0.9, -0.3], hand: 'flat' }), { brow: 0.7, wide: 0.6, open: 0.15 }) },
  // 坐在别人肩头，两只脚丫往旁边那张脸上蹬（1-3 最底下那位的腮帮）。低头看着自己踩的那张脸，给镜头一个侧脸：正脸对着镜头就把说话的那只抢了
  dengLian: { dur: 1.6, frames: 16, pose: (w, u) => face(w.pose('houSit').hips([0, -0.84, -0.1]).lean([-10, 0, 4 * S(u)]).pose({ legL: { p: [0.02, 0.34 + 0.03 * S(u, 2), 0.90], pole: [0.5, 0.9, 0.5], foot: [-30, 8], air: 1 }, legR: { p: [0.10, -0.30, 0.46], pole: [0.6, 0.6, 0.8], foot: [30, 10], air: 1 }, armL: { p: [0.42, -0.62, -0.2], pole: [0.8, 0, -1], hand: 'relax' }, armR: { p: [0.36, -0.56, -0.24], pole: [0.8, 0, -1], hand: 'relax' } }).head({ pitch: 26 + S(u) * 3, yaw: 10, roll: -4 }).tail({ lift: -30, curl: 40, side: 20 + S(u) * 20 }), { smile: 0.4, brow: 0.3, open: -0.12, wide: 0.7 }) },
  stackDown: { dur: 0.7, frames: 10, pose: (w, u) => face(onTop(w, u).head({ pitch: 54 + S(u) * 1.5 }).lean([14, 0, 0]), { brow: 0.9, wide: 1, open: 0.35 }) },
  tumble: { dur: 0.5, frames: 14, pose: (w, u) => { const a = u * T2; face(w.pose({ hips: [0, 0, 0], lean: [10, 0, 0], spine: [-14, 0, 0], head: [-20, 0, 0], armL: { p: [0.5 + 0.2 * Math.sin(a), 0.5 * Math.cos(a), 0.3], pole: [1, 0, -0.4], hand: 'claw' }, armR: { p: [0.5 + 0.2 * Math.cos(a), -0.5 * Math.cos(a), 0.3], pole: [1, 0, -0.4], hand: 'claw' }, legL: { p: [0.2, 0.3 + 0.1 * Math.sin(a), 0.3 * Math.cos(a)], pole: [0.5, 0, 1], foot: [30, 0], air: 1 }, legR: { p: [0.2, 0.3 - 0.1 * Math.sin(a), -0.3 * Math.cos(a)], pole: [0.5, 0, 1], foot: [30, 0], air: 1 } }), { open: 0.8, wide: 1, brow: 0.8 }); } },
  sprawl: { dur: 2.2, frames: 12, pose: (w, u) => face(w.pose({ hips: [0, -0.7, 0], lean: [-82, 0, 0], spine: [10, 0, 4], head: [14, S(u) * 12, 0], armL: { p: [0.6, 0.1, 0.2], pole: [1, 0, -0.4], hand: 'relax' }, armR: { p: [0.5, 0.4, 0.3], pole: [1, 0, -0.4], hand: 'relax' }, legL: { p: [0.2, 0.62 + 0.05 * S(u), 0.75], pole: [0.6, 1, 0.4], foot: [30, 10], air: 1 }, legR: { p: [0.3, 0.42, 0.95], pole: [0.6, 1, 0.4], foot: [20, 10], air: 1 } }), { open: 0.25, brow: 0.5, squint: 0.3 }) },
  flop: { dur: 2.4, frames: 12, pose: (w, u) => face(w.pose({ hips: [0, -0.72, 0], lean: [76, 0, 6], spine: [-10, 0, 0], head: [-30, 14 * S(u), 0], armL: { p: [0.3, -0.05, 0.6], space: 'ground', pole: [1, 0.3, 0], hand: 'relax' }, armR: { p: [0.4, 0.05, 0.3], space: 'ground', pole: [1, 0.3, 0], hand: 'relax' }, legL: { p: [0.2, 0.05, -0.75], pole: [0.6, -0.5, 0.4], foot: [70, 10] }, legR: { p: [0.4, 0.05, -0.55], pole: [0.8, -0.4, 0.4], foot: [70, 10] } }), { squint: 0.4, brow: -0.3 }) },
  walk: { dur: 0.9, frames: 18, stride: 1.35, pose: (w, u) => w.gait('walk', 0, { ...GAIT, phase: u }) },
  // 3-5 流星夜：伸手去接天上掉下来的光；胳膊搭着旁边那位的肩一起仰头看（louL 搭左边、louR 搭右边）
  jie: { dur: 1.3, frames: 20, pose: (w, u) => { const k = Math.pow(up1(u), 1.5), A = { p: [0.16, lerp(0.62, 0.92, k), lerp(0.42, 0.2, k)], pole: [1, -0.3, 0], fingers: [-0.2, 0.75, 0.6], palm: [-0.35, 0.8, -0.1], hand: 'palm' }; face(w.pose('houLookup').hips([0, lerp(-0.24, 0, k), 0]).hop(u, 0.28, 0.72, 0.13).pose({ armL: A, armR: A }).head({ pitch: -14, roll: S(u) * 6 }).tail({ side: S(u) * 40 }), { wide: 0.6, brow: 0.7, open: 0.45, smile: 0.5 }); } },
  louL: { dur: 2.4, frames: 14, pose: (w, u) => face(w.pose('houLookup').lean([S(u) * 2, 0, -8 + S(u) * 3]).arm('L', { p: [0.86, 0.12, 0.05], pole: [0.2, -1, -0.2], fingers: [0.9, -0.2, 0.3], palm: [0, -1, 0], hand: 'relax' }).arm('R', { p: [0.34, 0.5 + 0.06 * S(u, 2), 0.55], pole: [1, -0.6, 0], hand: 'point' }).head({ pitch: S(u) * 3, roll: -10 }), { wide: 0.5, brow: 0.6, open: 0.4, smile: 0.7 }) },
  louR: { dur: 2.4, frames: 14, pose: (w, u) => face(w.pose('houLookup').lean([S(u) * 2, 0, 8 + S(u) * 3]).arm('R', { p: [0.86, 0.12, 0.05], pole: [0.2, -1, -0.2], fingers: [0.9, -0.2, 0.3], palm: [0, -1, 0], hand: 'relax' }).arm('L', { p: [0.10, -0.12, 0.5], pole: [1, -0.6, 0], hand: 'relax' }).head({ pitch: -6 + S(u) * 3, roll: 12 }), { wide: 0.5, brow: 0.6, open: 0.3, smile: 0.7 }) },
  run: CROWD_CLIPS.run, scratch: CROWD_CLIPS.scratch, cheer: CROWD_CLIPS.cheer, jump: CROWD_CLIPS.jump, wave: CROWD_CLIPS.wave,
};
/** 胯部的蒙皮权重抹匀：腿一抬，大腿根那圈皮要慢慢过渡，不然就拧出一道道光溜溜的褶，毛壳也埋进褶里。只动两胯之间巴掌大一块，细身子和毛皮用同一套抹法，褶才对得上 */
function softHip(g, J, k) {
  if (g.userData.hip) return g; g.userData.hip = true; // 解出来的网格是大家共用的，只抹一次
  const P = g.attributes.position, SI = g.attributes.skinIndex, SW = g.attributes.skinWeight, I = g.index, n = P.count, in_ = new Map(), A = [], hy = J.legL[1], hx = Math.abs(J.legL[0]), hz = J.legL[2];
  for (let i = 0; i < n; i++) { const dx = Math.max(0, Math.abs(P.getX(i)) - hx) / 0.075, dy = (P.getY(i) - hy + 0.01 * k) / 0.105, dz = (P.getZ(i) - hz) / 0.16, r = Math.sqrt(dx * dx + dy * dy + dz * dz) / k; if (r < 1) { in_.set(i, A.length); A.push({ i, m: smooth((1 - r) / 0.45), nb: new Set(), w: null }); } }
  const wOf = (i) => { const o = {}; for (let j = 0; j < 4; j++) { const w = SW.getComponent(i, j); if (w > 0) o[SI.getComponent(i, j)] = (o[SI.getComponent(i, j)] || 0) + w; } return o; }, all = new Map(), W = (i) => { let w = all.get(i); if (!w) all.set(i, (w = wOf(i))); return w; };
  for (let t = 0; t < I.count; t += 3) { const v = [I.getX(t), I.getX(t + 1), I.getX(t + 2)]; for (let j = 0; j < 3; j++) { const a = in_.get(v[j]); if (a !== undefined) { A[a].nb.add(v[(j + 1) % 3]); A[a].nb.add(v[(j + 2) % 3]); } } }
  for (let it = 0; it < 36; it++) { for (const a of A) { const o = {}, s = 0.6 * a.m, me = W(a.i), q = s / Math.max(1, a.nb.size); for (const b in me) o[b] = me[b] * (1 - s); for (const j of a.nb) { const w = W(j); for (const b in w) o[b] = (o[b] || 0) + w[b] * q; } a.w = o; } for (const a of A) all.set(a.i, a.w); }
  for (const a of A) { const e = Object.entries(all.get(a.i)).sort((x, y) => y[1] - x[1]).slice(0, 4), s = e.reduce((v, x) => v + x[1], 0) || 1; for (let j = 0; j < 4; j++) { SI.setComponent(a.i, j, e[j] ? +e[j][0] : 0); SW.setComponent(a.i, j, e[j] ? e[j][1] / s : 0); } }
  SI.needsUpdate = SW.needsUpdate = true; return g;
}
const rot = (x, z, a) => [x * Math.cos(a) + z * Math.sin(a), -x * Math.sin(a) + z * Math.cos(a)], R2D = 180 / Math.PI, ez = (t) => t * t * (3 - 2 * t);

defineFx('houqun', (stage) => {
  const V = (x, y, z) => new THREE.Vector3(x, y, z), d = decodeMesh(bin), M = d.meta, H = M.H || 0.85, fr = { value: 0 }, grey = { value: 0 }, sun = { value: 1 }, f = (x) => x.toFixed(4);
  const body = { color: 0xb48450, roughness: 0.86, sss: 0x4a2008, rim: 0.8, uniforms: { uFrost: fr, uGrey: grey }, decl: `uniform float uFrost, uGrey;${HEART}`, surf: `
    vec3 hp=(p-vec3(0.,${f(M.cy)},0.))/${f(M.u)}; float fk=smoothstep(.25,.75,min(bk.z,hp.y>-.55?heartMask(hp):1.)+(vnoise(p*vec3(300.,120.,300.))-.5)*.5);
    float st=vnoise(vec3(p.x*230.,p.y*42.,p.z*230.))*lod(150.)*.6+vnoise(vec3(p.x*90.,p.y*20.,p.z*90.))*.4; vec3 fc=mix(s.col,vec3(.8,.57,.3)*vCrowd,bk.w*.75); fc=mix(fc,vec3(dot(fc,vec3(.3,.5,.2)))*1.5+.1,uGrey); fc*=(.55+.95*st)*mix(.7,1.1,smoothstep(.3,.7,bk.y));
    vec3 sk=mix(vec3(.97,.62,.47),vec3(.8,.29,.2),bk.w*.7*(1.-smoothstep(.84,.95,bk.w))); sk=mix(sk,vec3(.12,.03,.03),smoothstep(.85,.95,bk.w)); sk*=mix(vec3(.5,.3,.26),vec3(1.),smoothstep(.2,.95,bk.x));
    s.col=mix(sk,fc,fk); s.rough=mix(.68,.95,fk); s.h=st*.0022*fk; s.sss=mix(vec3(.4,.14,.08),fc*vec3(.4,.24,.12),fk); s.rim=mix(.3,1.,fk);
    if(uFrost>0.){ float q=smoothstep(.95-uFrost*.9,1.2-uFrost*.75,max(n.y,0.)*.75+vnoise(p*30.)*.35+vnoise(p*120.)*.2); s.col=mix(s.col,vec3(.72,.8,.9),q*.85); }` };
  const eye = { color: 0x0c0503, roughness: 0.12, rim: 0.3, surf: 'float r=length(uv); s.col=mix(vec3(.012,.007,.006),vec3(.16,.06,.02),smoothstep(.4,.56,r)*(1.-smoothstep(.62,.74,r))); s.col=mix(s.col,vec3(.55,.48,.4),smoothstep(.74,.8,r)); float g=1.-smoothstep(.1,.15,length(uv-vec2(-.26,.3))); s.emit+=vec3(.8)*g*(.25+uKeyCol*.12);' };
  const lid = { color: 0xe0967c, roughness: 0.6, sss: 0x5a1c10 };
  for (const n of ['bodyN', 'peltN']) softHip(d.geos[n], d.joints, H / 0.85);
  const { bodyN, peltN, ...geos } = d.geos, crowd = new Crowd(stage, { joints: d.joints, geos, mats: { body, eyeL: eye, eyeR: eye, lidL: lid, lidR: lid }, height: H, headH: H / M.heads, max: 160, clips: CLIPS });
  for (const k of ['eyeL', 'eyeR', 'lidL', 'lidR']) crowd.meshes[k].castShadow = false;
  // —— 贴到镜头跟前的几只：换细身子，再套一层短毛壳。远处那副两千面的身子一占到画面三成高就像光滑的橡皮。
  // 身体换掉、眼睛还用原来的：远身子单独一份实例矩阵，被挑中的缩成零（引擎会跳过零大小的）
  const NN = 5, MID = 5, LAY_M = 4, LAY_N = Math.max(8, Math.min(11, Math.round(Q.fur * 0.8))), far = crowd.meshes.body, farM = new THREE.InstancedBufferAttribute(new Float32Array(crowd.max * 16), 16); farM.setUsage(THREE.DynamicDrawUsage); far.instanceMatrix = farM;
  const nearGeo = (g, n) => { const x = new THREE.BufferGeometry(); x.setIndex(g.index); for (const a of ['position', 'normal', 'uv', 'bake', 'skinIndex', 'skinWeight']) if (g.attributes[a]) x.setAttribute(a, g.attributes[a]); if (!x.attributes.uv) x.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(x.attributes.position.count * 2), 2)); for (const [a, k] of [['iA', 4], ['iB', 4], ['iC', 3], ['iid', 1], ['iF', 1]]) { const b = new THREE.InstancedBufferAttribute(new Float32Array(n * k), k); b.setUsage(THREE.DynamicDrawUsage); x.setAttribute(a, b); } return x; };
  const share = { uBones: { value: crowd.tex }, uClock: crowd.clock, ...body.uniforms }, nMat = far.material, nBody = mesh(nearGeo(bodyN, NN), nMat, { count: NN });
  const nFur = mesh(nearGeo(peltN, NN * LAY_N + MID * LAY_M), mat({ ...body, iid: true, bake: true, transparent: true, uniforms: { ...share, uFurT: { value: strandTex() }, uTip: { value: new THREE.Color(0xeccb94) }, uFq: { value: new THREE.Vector4(0.0195, 17, 0.72, 0) } },
    vdecl: VDECL + 'attribute float iF; uniform vec4 uFq; varying vec3 vFn; varying float vFl;',
    // 毛先在静止姿态里长出来，再跟着骨头走；毛流：四肢顺着往下，头上往后，尾巴往后
    vert: `vFn=n; vFl=clamp(bk.z,0.,1.); float hh=vFl*iF*uFq.x; vec3 cb=p.y>${f(M.cy - 0.5 * M.u)}?vec3(p.x*2.,p.y-${f(M.cy)},-.12):(p.z<-.09?vec3(0.,.5,-1.):vec3(p.x*3.,-1.,-.2)); cb-=n*dot(cb,n); float cl=length(cb); cb=cl>1e-4?cb/cl:vec3(0.); p+=n*id*hh*(1.-.3*id)+cb*uFq.z*id*id*hh; n=normalize(n+cb*.3*id);` + VERT,
    decl: 'uniform sampler2D uFurT; uniform vec3 uTip; uniform vec4 uFq; varying vec3 vFn; varying float vFl; varying vec3 vCrowd;' + body.decl,
    surf: `float h=id; float zl=bk.z; bk.z=smoothstep(0.,.3,zl); s.col*=vCrowd; vec3 fw3=abs(normalize(vFn+1e-5)); fw3=pow(fw3,vec3(6.)); fw3/=fw3.x+fw3.y+fw3.z; vec3 fq=p*uFq.y; vec4 ft=texture2D(uFurT,fq.zy)*fw3.x+texture2D(uFurT,fq.xz+.37)*fw3.y+texture2D(uFurT,fq.xy+.71)*fw3.z; float FH=ft.r, fw=.06+fwidth(FH)*.6;
      ${body.surf}
      s.a=(h<.001?smoothstep(.0,.3,vFl)*(hp.y>-.55?smoothstep(.05,.7,fk):1.) /* 脸上（桃心以里）最底下那层实心绒底也要让开：它又暗又薄，跟皮肤一高一低地叠着，就是脸颊嘴角上一块块灰黑的碎斑 */:smoothstep(h*.9-fw,h*.9+fw,FH)*smoothstep(.02,.2,vFl)*fk); if(s.a<.06) discard;
      s.col=mix(s.col,uTip*vCrowd,smoothstep(.3,1.,h)*.5*(1.-uGrey)); s.col*=(.8+.4*ft.g)*mix(.58,1.12,smoothstep(0.,.85,h)); s.ao=mix(.5,1.,smoothstep(0.,.7,h)); s.rim=.2+.7*h; s.sss*=h*1.4; s.h=0.;` }), { count: NN * LAY_N + MID * LAY_M, cast: false, order: 1 });
  for (const x of [nBody, nFur]) { x.frustumCulled = false; x.userData.cull = false; x.userData.lod = false; x.userData.mirror = false; x.visible = false; x.count = 0; crowd.root.add(x); }
  /** 按离镜头远近挑出最近的几只，抄一份实例数据给细身子和毛壳 */
  const pickNear = (st) => {
    const M0 = crowd.M.array, n = crowd.count, l = []; if (st) { const T = Math.tan((st.fov * Math.PI) / 360), cp = st.camPos, fw = V(0, 0, 0).subVectors(st.camLook, cp).normalize(); for (let i = 0; i < n; i++) { const j = i * 16, s = Math.hypot(M0[j], M0[j + 1], M0[j + 2]), x = M0[j + 12] + M0[j + 4] * 0.42 - cp.x, y = M0[j + 13] + M0[j + 5] * 0.42 - cp.y, z = M0[j + 14] + M0[j + 6] * 0.42 - cp.z, D = Math.hypot(x, y, z), c = x * fw.x + y * fw.y + z * fw.z; if (c < -0.4 * s || D - c > 0.62 * D + 0.5 * s) continue; /* 在镜头背后或画外 */ const q = (H * s) / Math.max(0.15, D) / T / 2; if (q > 0.16) l.push([q, i]); } }
    l.sort((a, b) => b[0] - a[0] || a[1] - b[1]); const mid = l.filter((x, a) => a >= NN || x[0] <= 0.4).slice(0, MID); l.length = Math.min(NN, l.filter((x) => x[0] > 0.4).length); farM.array.set(M0.subarray(0, n * 16));
    let nF = 0; l.forEach(([q, i], a) => { farM.array.fill(0, i * 16, i * 16 + 15); farM.array[i * 16 + 15] = 1; const grow = smooth((q - 0.4) / 0.12); const mF = Math.ceil(LAY_N * (q > 0.75 && a < 3 ? 1 : a < 3 ? 0.65 : 0.5)), oF = nF; nF += mF; /* 不那么近的少铺几层，三角省在看不出的地方 */ for (const [x, m, o0] of [[nBody, 1, a], [nFur, mF, oF]]) for (let k = 0; k < m; k++) { const o = o0 + k; x.instanceMatrix.array.set(M0.subarray(i * 16, i * 16 + 16), o * 16); for (const [an, src] of [['iA', crowd.A], ['iB', crowd.B], ['iC', crowd.C]]) { const z = src.itemSize; x.geometry.attributes[an].array.set(src.array.subarray(i * z, i * z + z), o * z); } x.geometry.attributes.iid.array[o] = m > 1 ? k / (m - 1) : crowd.I.array[i]; x.geometry.attributes.iF.array[o] = grow; } });
    // 第二层：再远一点的几只身子不换，只在外头罩四层毛，剪影和高光就不再是一块蜡
    mid.forEach(([q, i]) => { const grow = smooth((q - 0.16) / 0.06); for (let k = 0; k < LAY_M; k++) { const o = nF++, x = nFur; x.instanceMatrix.array.set(M0.subarray(i * 16, i * 16 + 16), o * 16); for (const [an, src] of [['iA', crowd.A], ['iB', crowd.B], ['iC', crowd.C]]) { const z = src.itemSize; x.geometry.attributes[an].array.set(src.array.subarray(i * z, i * z + z), o * z); } x.geometry.attributes.iid.array[o] = (k + 0.35) / (LAY_M - 0.65); x.geometry.attributes.iF.array[o] = 0.92 * grow; } });
    farM.clearUpdateRanges(); farM.addUpdateRange(0, n * 16); farM.needsUpdate = true; for (const [x, m] of [[nBody, l.length], [nFur, nF]]) { x.count = m; x.visible = m > 0; if (!m) continue; x.instanceMatrix.needsUpdate = true; for (const an of ['iA', 'iB', 'iC', 'iid', 'iF']) x.geometry.attributes[an].needsUpdate = true; }
  };
  const TINT = [0xffffff, 0xe8d8c0, 0xfff0d8, 0xc8a888, 0xf0c8a0, 0xd8c0a8, 0xb89878], r01 = (i, k) => hash(i * 1.37 + k * 71.3 + 0.21);
  const put = (i, o, seed = i) => crowd.place(i, { tint: TINT[Math.floor(r01(seed, 61) * TINT.length)], phase: r01(seed, 62), rate: 0.85 + 0.3 * r01(seed, 63), ...o, scale: (o.scale ?? 1) * (o.scale ? 1 : 0.88 + 0.26 * r01(seed, 64)) });
  // —— 叠塔：自下而上的层。每只踩在下层两三只的肩上，故意歪
  const LAY = [[4, 0.36], [3, 0.24], [3, 0.2], [2, 0.14], [2, 0.12], [1, 0]], STEP = 0.475, TOP = LAY.length * STEP, TW = [];
  LAY.forEach(([n, r], L) => { for (let j = 0; j < n; j++) { const i = TW.length, a = L === 0 ? [-2.35, -1.05, 1.05, 2.35][j] : (j / n) * T2 + L * 1.9 + (r01(i, 1) - 0.5) * 0.5, pa = r01(i, 2) * T2, pr = 0.16 + 0.62 * Math.sqrt(r01(i, 3)); TW.push({ L, x: Math.sin(a) * r, z: Math.cos(a) * r, y: L * STEP + (r01(i, 4) - 0.5) * 0.03, a, yaw: (L === 0 ? a * 0.35 : Math.atan2(Math.sin(a), Math.cos(a)) * 0.3 + (r01(i, 5) - 0.5) * 1.0) * R2D, px: Math.cos(pa) * pr, pz: Math.sin(pa) * pr, py: Math.max(0, 0.4 * (1 - pr / 0.62)) * (0.55 + 0.45 * r01(i, 6)), pose: r01(i, 7) > 0.5 ? 'sprawl' : 'flop', pyaw: r01(i, 8) * 360 }); } });

  const e = {
    root: crowd.root, crowd, n: 0, top: V(0, 0, 0), topTilt: [0, 0], base: V(0, 0, 0), heap: V(0, 0, 0), seat: V(0, 0, 0), seatYaw: 0, TOP,
    reset() { crowd.reset(); this.n = 0; fr.value = 0; grey.value = 0; }, commit(t, c) { crowd.commit(); pickNear(c?.stage); },
    /** 整群落霜 */ frost(k) { fr.value = k; return this; },
    set(o) {
      if (o.frost !== undefined) fr.value = o.frost; if (o.grey !== undefined) grey.value = o.grey;
      if (o.mode === 'tower') return this.tower(o); if (o.mode === 'huddle') return this.huddle(o); if (o.mode === 'scatter') return this.scatter(o); if (o.list) return this.list(o.list); if (o.at) return this.free(o.n ?? 12, o.at); return this;
    },
    /** 自己摆：list([{pos,yaw,tilt,scale,clip,phase,rate,dist,tint,clip2,phase2,mix}…])，随机的毛色大小会自动补上。可多次调用，往后接着排 */
    list(l) { for (const o of l) put(this.n++, o); return this; },
    /** 自由撒点：free(n, (i, o, r) => { o.pos=…; o.clip=… })，r(k) 是该猴固定的随机数；返回 false 跳过 */
    free(n, fn) { for (let i = 0; i < n; i++) { const o = { pos: [0, 0, 0], clip: 'sit' }; if (fn(i, o, (k = 0) => r01(i, k)) !== false) put(this.n++, o, i); } return this; },
    /** 一片散坐：c 中心, r [内,外] 半径, n, clips, arc [起,止] 角度, ground:(x,z)=>y, yaw: 度数 | 'in' | 'out' | [x,y,z] 朝向的点, seed */
    scatter({ c = [0, 0, 0], r = [0.8, 3], n = 14, clips = ['sit', 'sit2', 'squat', 'scratch'], arc = [0, 360], ground, yaw, seed = 0, phase, rate, mix, clip2 }) {
      const G = 2.399963; for (let i = 0; i < n; i++) { const s = i + seed * 97, q = (i + 0.5) / n, a = (arc[0] + (((i * G * R2D) % 360) / 360) * (arc[1] - arc[0])) / R2D, R = Math.sqrt(lerp(r[0] * r[0], r[1] * r[1], (q * 0.8 + 0.2 * r01(s, 11)))), x = c[0] + Math.sin(a) * R, z = c[2] + Math.cos(a) * R;
        const t = Array.isArray(yaw) ? Math.atan2(yaw[0] - x, yaw[2] - z) * R2D : yaw === 'in' ? a * R2D + 180 : yaw === 'out' ? a * R2D : typeof yaw === 'number' ? yaw : r01(s, 12) * 360, o = { pos: [x, ground ? ground(x, z) : c[1], z], yaw: t + (r01(s, 13) - 0.5) * 40, clip: clips[Math.floor(r01(s, 14) * clips.length) % clips.length] }; if (phase !== undefined) o.phase = typeof phase === 'function' ? phase(i, (k) => r01(s, k)) : phase; if (rate !== undefined) o.rate = rate; if (mix !== undefined) { o.mix = mix; o.clip2 = clip2; } put(this.n++, o, s); }
      return this;
    },
    /**
     * 歪塔（1-3）：pos 塔底中心, yaw 朝向度数, t 秒, k 0..1 晃动幅度, lean -1..1 人为往（塔的）左右压（“左、右、左”用它）, build 0..1 从下往上一层层叠起来, fall 0..1 塌成一堆。
     * each(i, m, o) 逐只改（m.L 第几层，0 在最底下；o.clip/clip2/mix 换动作），让每只猴走自己的神。
     * 用完读：top/topTilt 塔顶站人的点与 [俯仰,侧] 倾角（悟空 .at(q.top).tilt(...)，塌下去时他也跟着掉）；base/baseYaw 小猴当塔脚的位置；heap 猴堆顶（伸出那条胳膊的地方）
     */
    tower({ pos = [0, 0, 0], yaw = 0, t = U_t(), k = 0.35, lean = 0, build = 1, fall = 0, each }) {
      const Y = yaw / R2D, sx = (h) => (0.17 * Math.sin(h * 1.9 + 0.6) + k * 0.2 * Math.sin(t * 2.3) * h * h * 0.16 + k * 0.05 * Math.sin(t * 5.1 + h) * h + lean * 0.115 * h * h), sz = (h) => 0.07 * Math.sin(h * 2.3 + 2) + k * 0.05 * Math.sin(t * 1.7 + 1 + h * 0.6) * h, W = (x, y, z) => { const [a, b] = rot(x, z, Y); return [pos[0] + a, pos[1] + y, pos[2] + b]; };
      const side = (h) => Math.atan((sx(h + 0.2) - sx(h - 0.2)) / 0.4) * R2D, fwd = (h) => Math.atan((sz(h + 0.2) - sz(h - 0.2)) / 0.4) * R2D, dirF = Math.sign(sx(TOP) || 1);
      // 每只的落地时刻随高度的平方根推后；落地后弹一下
      const drop = (h, x, z, px, py, pz) => { const land = 0.42 + 0.5 * Math.sqrt(h / TOP), s = clamp(fall / land), b = clamp((fall - land) / 0.16), x0 = x + sx(h), z0 = z + sz(h), out = dirF * h * 0.16 * Math.sin(Math.min(1, s) * Math.PI); return { s, b, landed: fall >= land, p: [lerp(x0, px, ez(s)) + out, lerp(h, py, s * s) + 0.09 * Math.sin(b * Math.PI), lerp(z0, pz, ez(s))] }; };
      TW.forEach((m, i) => {
        const h = m.y, bk = clamp(build * (LAY.length + 0.6) - m.L - r01(i, 9) * 0.35); if (bk <= 0) return; const D = drop(h, m.x, m.z, m.px, m.py, m.pz), p = D.p; if (fall <= 0) p[1] += 0.55 * Math.sin(bk * Math.PI) * (m.L ? 1 : 0.2) + (bk < 1 ? -0.3 * (1 - bk) * m.L : 0);
        const g = m.L === 0 ? 'base' : 'stack', o = { pos: W(...p), yaw: yaw + m.yaw, tilt: [0, 0], clip: g, scale: 0.94 + 0.12 * r01(i, 10), rate: 1 };
        if (fall > 0) { const f0 = clamp(D.s * 5); if (!D.landed) { o.clip2 = 'tumble'; o.mix = f0; o.phase2 = t * 2 + r01(i, 15); const w = (m.L ? 1 : 0.2) * ez(D.s); o.tilt = [w * (r01(i, 16) > 0.5 ? 300 : -60), side(h) + w * 50 * (r01(i, 17) - 0.5)]; o.yaw += (m.pyaw - m.yaw) * w * 0.5; } else { o.clip = m.pose; o.clip2 = 'tumble'; o.mix = Math.pow(1 - D.b, 2) * 0.6; o.phase2 = t * 2 + r01(i, 15); o.yaw = yaw + m.pyaw; o.tilt = [0, (r01(i, 18) - 0.5) * 40 * (m.py > 0.1 ? 1 : 0.2)]; } } else { const a = m.yaw / R2D, s = side(h) * 0.9, q = fwd(h) * 0.9; o.tilt = [q * Math.cos(a) + s * Math.sin(a), s * Math.cos(a) - q * Math.sin(a)]; }
        each?.(i, m, o); put(this.n++, o, i);
      });
      const D = drop(TOP, 0, 0, 0.05, 0.12, 0.05); this.top.set(...W(...D.p)); const k2 = 1 - ez(D.s); this.topTilt = [fwd(TOP) * k2 + 70 * ez(D.s), side(TOP) * k2]; this.fallen = D.s;
      const g = drop(0, 0, 0.42, 0.1, 0, 0.5); this.base.set(...W(...g.p)); this.baseYaw = yaw; this.heap.set(...W(0.06, 0.46, 0.08)); return this;
    },
    /**
     * 挤成一圈取暖（6-4）：绕着椭圆 c（中心）、a/b（长短半轴, 米）、yaw 坐成里外两圈，脸都朝里。默认尺寸配侧躺的小胖马（pose('side')，头朝 +Z，肚子朝 -X）。
     * n 里圈只数, outer 外圈只数, gap [角度, 半宽] 给小猴留的缺口（角度从 +Z 顺着 +X 方向量），arc 只坐一段。用完读 seat / seatYaw（缺口处该坐的位置与朝向）
     */
    huddle({ c = [0, 0, 0], a = 0.44, b = 0.78, yaw = 0, n = 14, outer = 11, gap = [300, 15], arc = [0, 360], ground }) {
      const Y = yaw / R2D, at = (deg, k) => { const q = deg / R2D, x = Math.sin(q) * (a + k), z = Math.cos(q) * (b + k), [u, v] = rot(x, z, Y), X = c[0] + u, Z = c[2] + v; return { p: [X, ground ? ground(X, Z) : c[1], Z], yaw: Math.atan2(-Math.sin(q) / (a + k), -Math.cos(q) / (b + k)) * R2D + yaw }; };
      const ring = (N, k, off, kinds, sd) => { for (let i = 0; i < N; i++) { const deg = arc[0] + ((i + off + (r01(i + sd, 21) - 0.5) * 0.35) / N) * (arc[1] - arc[0]), g = ((deg - gap[0] + 540) % 360) - 180; if (Math.abs(g) < gap[1] * (k > 0.3 ? 0.9 : 1)) continue; const s = at(deg, k + (r01(i + sd, 22) - 0.5) * 0.08), kind = kinds[Math.floor(r01(i + sd, 23) * kinds.length) % kinds.length]; put(this.n++, { pos: s.p, yaw: s.yaw + (r01(i + sd, 24) - 0.5) * 46, clip: kind, tilt: [3, (r01(i + sd, 25) - 0.5) * 14] }, i + sd); } };
      ring(n, 0.12, 0.2, ['cuddle', 'cuddle', 'hug', 'nod'], 200); ring(outer, 0.42, 0.7, ['hug', 'hug', 'nod', 'cuddle'], 300); const s = at(gap[0], 0.2); this.seat.set(...s.p); this.seatYaw = s.yaw; return this;
    },
  };
  return e;
});
import { U } from '../engine/globals.js';
const U_t = () => U.uTime.value;
