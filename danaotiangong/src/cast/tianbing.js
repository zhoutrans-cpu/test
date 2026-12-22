// 天兵 tianbing：群演。低模两千多面一个，四次实例绘制画完全部（身体、盔缨、眼光、长戟）。
// 用法：c.fx('tianbing', { mode:'grid'|'pour'|'list', … })，也可以拿返回值直接 .place()/.each()（见 src/engine/crowd.js）。
import * as THREE from 'three';
import { defineFx } from '../engine/registry.js';
import { decodeMesh } from '../lib/meshbin.js';
import { INDEX } from '../lib/skeleton.js';
import { Crowd } from '../engine/crowd.js';
import { clamp, hash, lerp, smooth } from '../lib/util.js';
import bin from '../assets/mesh/tianbing.bin';

const S = (u, k = 1, p = 0) => Math.sin((u * k + p) * Math.PI * 2), D = Math.PI / 180, JI = INDEX.tail8, _m = new THREE.Matrix4();
/** 群演没有道具骨：把握在手里的长戟的矩阵写到用不着的 tail8 上，一次绘制就能带着兵器走 */
class Bing extends Crowd {
  bake(w, nb) { const r = super.bake(w, nb), o = w.props.ji, e = (o && o.visible ? _m.multiplyMatrices(w.root.matrix, o.matrix) : _m.makeScale(0, 0, 0)).elements; for (let q = 0; q < 3; q++) for (let c = 0; c < 4; c++) r[JI * 12 + q * 4 + c] = e[c * 4 + q]; return r; }
}
const LEN = 2.6;
const ji = (w, o) => { if (!w.props.ji) { const g = new THREE.Group(); g.userData.len = LEN; w.addProp('ji', g); } return w.hold('ji', 'R', { len: LEN, two: false, grip: .5, ...o }); };
/** 立正：两脚并拢，右手戟贴身竖直，左手贴裤缝 */
const ATT = { hips: [0, 0, 0], lean: [0, 0, 0], spine: [0, 0, 0], head: [0, 0, 0], armL: { p: [.12, -.97, .03], hand: 'fist' }, armR: { p: [.2, -.5, .34], pole: [.35, -1, -.5], hand: 'grip' }, legL: { p: [0, 0, 0], foot: [0, 7] }, legR: { p: [0, 0, 0], foot: [0, 7] } };
const att = (w) => ji(w.pose('neutral').pose(ATT), { aim: [0, 1, 0] });
const CLIPS = {
  stand: { dur: 4, frames: 2, pose: (w) => att(w) },
  look: { dur: 5, frames: 14, pose: (w, u) => att(w).head({ yaw: 38 * S(u) }) },
  march: { dur: 1.0, frames: 20, stride: 1.35, pose: (w, u) => ji(w.gait('march', 0, { phase: u, only: 'L' }).arm('R', { p: [.2, -.5, .36], pole: [.35, -1, -.5], hand: 'grip' }), { aim: [0, 1, .06] }) },
  charge: { dur: .56, frames: 18, stride: 3.1, pose: (w, u) => ji(w.gait('run', 0, { phase: u, arms: 0 }).arm('R', { p: [.2, -.62, .2], pole: [1, -.2, -1], hand: 'grip' }).arm('L', { p: [.05, -.35, .72], pole: [.8, -.8, 0], hand: 'grip' }), { aim: [-.06, .1, 1], grip: .42 }) },
  // 一碰就倒：整个人像块板，脚跟为轴直挺挺拍下去，落地弹一下
  topple: { dur: 1.1, frames: 26, once: true, pose: (w, u) => { const a = u < .74 ? 88 * Math.pow(u / .74, 2.3) : 88 - 7 * Math.sin(Math.PI * clamp((u - .74) / .16)) - 2 * Math.sin(Math.PI * clamp((u - .9) / .1)); att(w).tilt(a, 0, 0).up(.13 * smooth(u * 1.4)); } },
  toppleSide: { dur: 1.1, frames: 26, once: true, pose: (w, u) => { const a = u < .74 ? 88 * Math.pow(u / .74, 2.3) : 88 - 7 * Math.sin(Math.PI * clamp((u - .74) / .16)) - 2 * Math.sin(Math.PI * clamp((u - .9) / .1)); att(w).tilt(0, 0, a).up(.2 * smooth(u * 1.4)); } },
  toppleSideR: { dur: 1.1, frames: 26, once: true, pose: (w, u) => { const a = u < .74 ? 88 * Math.pow(u / .74, 2.3) : 88 - 7 * Math.sin(Math.PI * clamp((u - .74) / .16)) - 2 * Math.sin(Math.PI * clamp((u - .9) / .1)); att(w).tilt(0, 0, -a).up(.2 * smooth(u * 1.4)); } },
  // 头朝下俯冲：戟尖开路，衣甲与双腿拖成一条线。原点在身体中心
  dive: { dur: 1.6, frames: 14, pose: (w, u) => ji(w.pose({ lift: 0, hips: [0, 0, 0], lean: [0, 0, 0], spine: [-6 + 2 * S(u), 3 * S(u, 1, .2), 0], head: [-28, 0, 0], armR: { p: [.1, .9, .3], pole: [1, 0, -.2], hand: 'grip' }, armL: { p: [.42, -.66, -.36 + .05 * S(u)], pole: [.6, 0, -1], hand: 'fist' }, legL: { p: [.02, .04, -.16 + .06 * S(u)], pole: [.1, 0, 1], foot: [62, 0], air: 1 }, legR: { p: [.03, .2, -.36 - .06 * S(u)], pole: [.1, 0, 1], foot: [62, 0], air: 1 } }), { aim: [-.02, 1, .12], grip: .4 }).flip(176, 0, 0).at(0, -.98, 0) },
  // 被劈开以后：四肢散开翻滚，戟还攥在手里。原点在身体中心
  tumble: { dur: .85, frames: 22, pose: (w, u) => ji(w.pose({ lift: 0, hips: [0, 0, 0], lean: [10, 0, 0], spine: [-14, 14 * S(u), 0], head: [-16, 20 * S(u, 1, .3), 0], armL: { p: [.72, .3 + .3 * S(u), .3 * S(u, 1, .25)], pole: [.6, -.3, -.6], hand: 'palm' }, armR: { p: [.66, .1 - .4 * S(u), .3], pole: [.6, -.3, -.6], hand: 'grip' }, legL: { p: [.24, .3 + .16 * S(u), .34 + .2 * S(u)], pole: [.4, 0, 1], foot: [30, 10], air: 1 }, legR: { p: [.3, .2 - .14 * S(u), -.3 - .2 * S(u)], pole: [.4, 0, 1], foot: [40, 10], air: 1 } }), { aim: [.5 + .3 * S(u), .8, .2] }).flip(360 * u, 0, 0).at(0, -.98, 0) },
};
const r01 = (i, k) => hash(i * 1.37 + k * 71.3 + .21);

export function makeTianbing(stage, max = 1200) {
  const d = decodeMesh(bin), uE = { value: 1 }, uSil = { value: 0 };
  const J = d.joints, sub = (a, b) => a.map((x, i) => x - b[i]), nrm = (a) => { const l = Math.hypot(...a); return a.map((x) => x / l); }, g3 = (a) => `vec3(${a.map((x) => x.toFixed(4)).join(',')})`, dU = nrm(sub(J.foreL, J.armL)), dF = nrm(sub(J.handL, J.foreL)), LF = Math.hypot(...sub(J.handL, J.foreL));
  const iron = { color: 0x1c2430, metalness: .92, roughness: .44, rim: 1.15, side: THREE.FrontSide, uniforms: { uSil }, decl: 'uniform float uSil;', surf: `
    float a=atan(p.x,p.z+1e-4), rr=length(p.xz); float g=vnoise(p*vec3(40.,40.,40.)); float body=step(p.y,1.06)*step(.44,p.y)*step(rr,.3)+step(1.13,p.y)*step(p.y,1.3)*step(rr,.2);
    /* 泥金线脚直接按静止坐标画，低模上也干净：战裙下摆与前襟、胸口竖杏核、胸甲下缘 */
    float au=0.; if(rr<.3){ if(rr<.215) au=step(1.068,p.y)*step(p.y,1.128); au=max(au,step(p.y,.535)*step(.455,p.y)); au=max(au,step(.505,p.y)*step(p.y,1.06)*step(.05,p.z)*step(.010,abs(p.x))*step(abs(p.x),.026)); float md=length(vec2(p.x/.052,(p.y-1.43)/.1)); md+=.35*abs(p.x)/.052*step(.5,abs(p.y-1.43)/.1); if(p.z>.04&&rr<.2) au=max(au,step(.7,md)*step(md,1.)+step(md,.34)); au=max(au,step(1.3,p.y)*step(p.y,1.318)*step(rr,.2)); }
    vec2 q=vec2(a*9.,p.y*26.); q.x+=.5*mod(floor(q.y),2.); vec2 fq=fract(q)-vec2(.5,.0); float sc=smoothstep(.34,.5,length(fq*vec2(1.,.62))); s.h=body*(1.-bk.z)*(1.-sc)*.004*lod(.0); s.col*=mix(1.,.55+.6*(1.-sc),body*.8);
    s.col*=.8+.45*g; s.rough=.36+.24*g; vec3 ap=vec3(abs(p.x),p.y,p.z); if(ap.x>.19&&p.y>.6){ float dd=dot(ap-${g3(J.armL)},${g3(dU)}), df=dot(ap-${g3(J.foreL)},${g3(dF)})/${LF.toFixed(4)}; au=max(au,step(abs(dd-.046),.009)+step(abs(dd-.111),.009)); au=max(au,step(abs(df-.9),.05)+step(abs(df-.2),.025)); } au=clamp(au,0.,1.);
    au=max(au,smoothstep(.35,.65,bk.z)); s.col=mix(s.col,vec3(.70,.55,.30)*(.7+.45*g),au); s.rough=mix(s.rough,.36,au); s.h*=1.-au;
    float lea=smoothstep(.3,.5,bk.w)*(1.-smoothstep(.7,.9,bk.w)); s.metal=mix(s.metal,.05,lea); s.col=mix(s.col,vec3(.011,.012,.016),lea); s.rough=mix(s.rough,.72,lea); s.rim*=1.-.5*lea;
    s.col*=mix(.45,1.,smoothstep(.1,.8,bk.x)); float vo=smoothstep(.6,.85,bk.w); s.col*=1.-vo; s.metal*=1.-vo; s.rough=mix(s.rough,1.,vo); s.rim*=1.-vo; s.ao*=1.-vo;
    s.col*=1.-uSil; s.metal*=1.-uSil; s.rough=mix(s.rough,1.,uSil);` };
  const plume = { color: 0xb01c18, roughness: .7, rim: 1.1, side: THREE.DoubleSide, uniforms: { uSil }, decl: 'uniform float uSil;', surf: 'float st=vnoise(vec3(p.x*160.,p.y*18.,p.z*160.)); s.col*=.45+.95*st; s.col*=1.-uSil;' };
  const eyes = { color: 0x000000, roughness: 1, rim: 0, uniforms: { uE }, decl: 'uniform float uE;', surf: 's.emit+=vec3(.62,.86,1.)*3.2*uE; s.rim=0.;' };
  const pole = { color: 0xaab4c0, metalness: 1, roughness: .28, rim: 1, uniforms: { uSil }, decl: 'uniform float uSil;', surf: 'float w=smoothstep(.4,.6,bk.w); s.metal=mix(1.,.1,w); s.col=mix(s.col,vec3(.10,.035,.03),w); s.rough=mix(.26,.5,w); s.col*=1.-uSil; s.metal*=1.-uSil;' };
  const crowd = new Bing(stage, { joints: d.joints, geos: d.geos, mats: { body: iron, plume, eyes, ji: pole }, height: d.meta.H || 1.95, headH: (d.meta.H || 1.95) / d.meta.heads, max, clips: CLIPS });
  crowd.meshes.eyes.castShadow = false;
  const put = (i, o) => crowd.place(i, { clip: 'stand', phase: 0, rate: 0, ...o });
  const F = {
    /** 绝对方阵。rows×cols，gap [横,纵]；t 秒。topple：{ t0, speed 米/秒, dir:[x,z] 波的方向, from:[x,z] 起点 }，波到哪里哪里倒 */
    grid(o, T) {
      const { rows = 10, cols = 10, gap = [1.1, 1.3], pos = [0, 0, 0], yaw = 0, clip = 'stand', dist, topple: q, k } = o, a = yaw * D, c = Math.cos(a), s = Math.sin(a), g = Array.isArray(gap) ? gap : [gap, gap]; let n = 0;
      for (let r = 0; r < rows; r++) for (let j = 0; j < cols; j++) { if (n >= crowd.max) return; const X = (j - (cols - 1) / 2) * g[0], Z = -r * g[1], p = [pos[0] + X * c + Z * s, pos[1], pos[2] - X * s + Z * c], i = n++, e = { pos: p, yaw, clip };
        if (clip === 'march' || clip === 'charge') { e.dist = dist ?? 0; if (dist === undefined) { e.phase = T; e.rate = 0; } }
        if (q) { const v = q.dir || [1, 0], l = Math.hypot(v[0], v[1]) || 1, f = q.from || [pos[0], pos[2]], h = ((p[0] - f[0]) * v[0] + (p[2] - f[1]) * v[1]) / l, u = (T - (q.t0 || 0) - h / (q.speed || 6)) / 1.1; if (u > 0) { delete e.dist; e.clip = 'topple'; e.phase = clamp(u); e.rate = 0; const y2 = Math.atan2(v[0], v[1]) / D, dy = ((y2 - yaw + 540) % 360) - 180; if (Math.abs(dy) > 45 && Math.abs(dy) < 135) { e.clip = dy > 0 ? 'toppleSide' : 'toppleSideR'; e.yaw = dy > 0 ? y2 - 90 : y2 + 90; } else e.yaw = y2; } }
        put(i, e); }
    },
    /** 人瀑：绕着竖直的柱子从 top 倾泻到 bottom。cleave：{ y 劈开的高度, az 迎面方位角, k } 以上两米起向两侧甩开、翻滚 */
    pour(o, T) {
      const { n = 700, pos = [0, 0, 0], top = 60, bottom = -30, r = [6, 14], speed = 26, arc = [-180, 180], cleave: q, scale = 1 } = o, H = top - bottom;
      for (let i = 0; i < Math.min(n, crowd.max); i++) {
        const az = lerp(arc[0], arc[1], r01(i, 1)) * D, R0 = lerp(r[0], r[1], Math.sqrt(r01(i, 2))), v = speed * (.82 + .36 * r01(i, 3)); let y = bottom + ((((r01(i, 4) * H - v * T) % H) + H) % H), a = az, R = R0, mix = 0, roll = 0;
        if (q) { const qk = q.k ?? 1, da = Math.atan2(Math.sin(az - (q.az || 0) * D), Math.cos(az - (q.az || 0) * D)), w = q.width ?? .5, near = Math.exp(-((da / w) ** 2) * .5), h = clamp(((q.y + (q.lead ?? 5)) - y) / 16), sd = da >= 0 ? 1 : -1, push = qk * near * (1 - (1 - h) ** 2.4); a += sd * push * (w * 1.9 + .5 * r01(i, 7)); R += push * (3 + 7 * r01(i, 5)); mix = clamp(push * 3); roll = sd * push * 140; }
        const p = [pos[0] + Math.sin(a) * R, pos[1] + y, pos[2] + Math.cos(a) * R], sway = 8 * Math.sin(T * 2 + i);
        put(i, { pos: p, yaw: a / D + 180 + 40 * (r01(i, 6) - .5), tilt: [sway, roll + sway * .6], scale: scale * (.96 + .08 * r01(i, 8)), clip: mix > .5 ? 'tumble' : 'dive', phase: r01(i, 9), rate: 1 });
      }
    },
    list(o) { (o.list || []).forEach((x, i) => put(i, x)); },
  };
  /** 参数：mode、t（缺省用镜头时间）、eye 眼光倍率、sil 0..1 压成剪影、cast 是否投影 */
  crowd.set = (o = {}, c) => { uE.value = o.eye ?? 1; uSil.value = o.sil ?? 0; for (const k in crowd.meshes) if (k !== 'eyes') crowd.meshes[k].castShadow = o.cast ?? true; crowd.clear(); if (o.mode) { if (!F[o.mode]) throw new Error(`tianbing 没有编队 ${o.mode}，可用 ${Object.keys(F).join(' ')}`); F[o.mode](o, o.t ?? c?.T ?? 0); } return crowd; };
  return crowd;
}
defineFx('tianbing', (stage) => makeTianbing(stage));
