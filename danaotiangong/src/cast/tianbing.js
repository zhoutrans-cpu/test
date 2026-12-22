// 天兵 tianbing：群演。低模两千多面一个，四次实例绘制画完全部（身体、盔缨、眼光、长戟）。
// 用法：c.fx('tianbing', { mode:'grid'|'pour'|'list', … })，也可以拿返回值直接 .place()/.each()（见 src/engine/crowd.js）。
import * as THREE from 'three';
import { defineFx } from '../engine/registry.js';
import { decodeMesh } from '../lib/meshbin.js';
import { INDEX } from '../lib/skeleton.js';
import { Crowd } from '../engine/crowd.js';
import { clamp, hash, lerp, smooth } from '../lib/util.js';
import bin from '../assets/mesh/tianbing.bin';
import binJin from '../assets/mesh/tianbing_jin.bin';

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
  const d = decodeMesh(bin), uE = { value: 1 }, uSil = { value: 0 }, uHui = { value: 0 };
  const J = d.joints, sub = (a, b) => a.map((x, i) => x - b[i]), nrm = (a) => { const l = Math.hypot(...a); return a.map((x) => x / l); }, g3 = (a) => `vec3(${a.map((x) => x.toFixed(4)).join(',')})`, dU = nrm(sub(J.foreL, J.armL)), dF = nrm(sub(J.handL, J.foreL)), LF = Math.hypot(...sub(J.handL, J.foreL));
  const iron = { color: 0x1c2430, metalness: .92, roughness: .44, rim: 1.15, side: THREE.FrontSide, uniforms: { uSil, uHui }, decl: 'uniform float uSil,uHui;', surf: `
    s.col=mix(s.col,vec3(.40,.45,.53),uHui); s.metal=mix(s.metal,.66,uHui); /* uHui：从黑铁提到银灰。亮堂堂的金天、白天里，黑甲只剩一堆黑管子 */ float a=atan(p.x,p.z+1e-4), rr=length(p.xz); float g=vnoise(p*vec3(40.,40.,40.)); float body=step(p.y,1.06)*step(.44,p.y)*step(rr,.3)+step(1.13,p.y)*step(p.y,1.3)*step(rr,.2);
    /* 泥金线脚直接按静止坐标画，低模上也干净：战裙下摆与前襟、胸口竖杏核、胸甲下缘 */
    float au=0.; if(rr<.3){ if(rr<.215) au=step(1.068,p.y)*step(p.y,1.128); au=max(au,step(p.y,.535)*step(.455,p.y)); au=max(au,step(.505,p.y)*step(p.y,1.06)*step(.05,p.z)*step(.010,abs(p.x))*step(abs(p.x),.026)); float md=length(vec2(p.x/.052,(p.y-1.43)/.1)); md+=.35*abs(p.x)/.052*step(.5,abs(p.y-1.43)/.1); if(p.z>.04&&rr<.2) au=max(au,step(.7,md)*step(md,1.)+step(md,.34)); au=max(au,step(1.3,p.y)*step(p.y,1.318)*step(rr,.2)); }
    vec2 q=vec2(a*9.,p.y*26.); q.x+=.5*mod(floor(q.y),2.); vec2 fq=fract(q)-vec2(.5,.0); float sc=smoothstep(.34,.5,length(fq*vec2(1.,.62))); s.h=body*(1.-bk.z)*(1.-sc)*.004*lod(.0); s.col*=mix(1.,.55+.6*(1.-sc),body*.8);
    s.col*=.8+.45*g; s.rough=.36+.24*g; vec3 ap=vec3(abs(p.x),p.y,p.z); if(ap.x>.19&&p.y>.6){ float dd=dot(ap-${g3(J.armL)},${g3(dU)}), df=dot(ap-${g3(J.foreL)},${g3(dF)})/${LF.toFixed(4)}; au=max(au,(step(abs(dd-.046),.009)+step(abs(dd-.111),.009))*(1.-.8*uHui)); au=max(au,(step(abs(df-.9),.05)+step(abs(df-.2),.025))*(1.-.8*uHui)); } au=clamp(au,0.,1.);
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
    /** 人瀑：绕着竖直的柱子从 top 倾泻到 bottom。cleave：{ y 劈开的高度, az 迎面方位角, k } 以上两米起向两侧甩开、翻滚。zheng:1 头朝上掉下来（缺省 0 头朝下俯冲）：看得清轮廓的距离上，成排倒挂的人偶瘆人 */
    pour(o, T) {
      const { n = 700, pos = [0, 0, 0], top = 60, bottom = -30, r = [6, 14], speed = 26, arc = [-180, 180], cleave: q, scale = 1, zheng = 0 } = o, H = top - bottom;
      for (let i = 0; i < Math.min(n, crowd.max); i++) {
        const az = lerp(arc[0], arc[1], r01(i, 1)) * D, R0 = lerp(r[0], r[1], Math.sqrt(r01(i, 2))), v = speed * (.82 + .36 * r01(i, 3)); let y = bottom + ((((r01(i, 4) * H - v * T) % H) + H) % H), a = az, R = R0, mix = 0, roll = 0;
        if (q) { const qk = q.k ?? 1, da = Math.atan2(Math.sin(az - (q.az || 0) * D), Math.cos(az - (q.az || 0) * D)), w = q.width ?? .5, near = Math.exp(-((da / w) ** 2) * .5), h = clamp(((q.y + (q.lead ?? 5)) - y) / 16), sd = da >= 0 ? 1 : -1, push = qk * near * (1 - (1 - h) ** 2.4); a += sd * push * (w * 1.9 + .5 * r01(i, 7)); R += push * (3 + 7 * r01(i, 5)); mix = clamp(push * 3); roll = sd * push * 140; }
        const p = [pos[0] + Math.sin(a) * R, pos[1] + y, pos[2] + Math.cos(a) * R], sway = 8 * Math.sin(T * 2 + i);
        put(i, { pos: p, yaw: a / D + 180 + 40 * (r01(i, 6) - .5), tilt: [sway + 180 * zheng * (mix > .5 ? 0 : 1), roll + sway * .6], scale: scale * (.96 + .08 * r01(i, 8)), clip: mix > .5 ? 'tumble' : 'dive', phase: r01(i, 9), rate: 1 });
      }
    },
    list(o) { (o.list || []).forEach((x, i) => put(i, x)); },
  };
  /** 参数：mode、t（缺省用镜头时间）、eye 眼光倍率、sil 0..1 压成剪影、hui 0..1 从黑铁提到银灰、cast 是否投影 */
  crowd.set = (o = {}, c) => { uE.value = o.eye ?? 1; uSil.value = o.sil ?? 0; uHui.value = o.hui ?? 0; for (const k in crowd.meshes) if (k !== 'eyes') crowd.meshes[k].castShadow = o.cast ?? true; crowd.clear(); if (o.mode) { if (!F[o.mode]) throw new Error(`tianbing 没有编队 ${o.mode}，可用 ${Object.keys(F).join(' ')}`); F[o.mode](o, o.t ?? c?.T ?? 0); } return crowd; };
  return crowd;
}
defineFx('tianbing', (stage) => makeTianbing(stage));

// ———————————————————————————————— 近景天兵：有脸的那几位
// 远处那种盔里是黑的、四肢是细管子，成百上千个掠过去正好；贴到镜头前就成了一堆烧焦的木偶。凡是大过画高四分之一的兵，换这一种：银灰的甲、朱砂的围巾、睁圆的眼、张大的嘴，怕得好笑。
// 用法：c.fx('tianbing_jin', { list: [{ pos, yaw, tilt, scale, clip, phase, clip2, phase2, mix }], rim 冷白勾边 })。原点在身体中心。动作都由 phase 0..1 推，rate 默认 0。每人一万七千面，同时别过五个。
const W = (p) => ({ p, space: 'root' });
const AIRL = (o, h, f, s = 0) => ({ p: [o, h, f], pole: [0.5, 0, 1], foot: [24, 10 + s], air: 1 });
const JIN = {
  /** 双手把盾顶过头：手心托着盾底，脖子缩进肩里，两条腿乱蹬。盾心在返回的 dunAt() 那里，另画。phase 走一圈 = 两脚蹬一轮 */
  dun: { frames: 16, pose: (w, u) => ji0(w.pose({ lift: 0, hips: [0, 0, 0], lean: [4, 0, 0], spine: [-4, 3 * S(u), 0], head: [-14, 5 * S(u, 1, .2), 5 * S(u, 2)], armL: { ...W([.10, .70, .30]), pole: [1, -.35, .15], hand: 'palm' }, armR: { ...W([.10, .70, .30]), pole: [1, -.35, .15], hand: 'palm' }, legL: AIRL(.26, .30 + .16 * S(u), .22 + .14 * S(u, 1, .2)), legR: AIRL(.24, .26 - .16 * S(u), .04 - .16 * S(u, 1, .2)) })).at(0, -.98, 0) },
  /** 被人踩住：同一个姿势往下一矬，膝盖张开、脑袋缩没了。phase 0 刚挨上 → 1 压到底 */
  dunYa: { frames: 10, once: true, pose: (w, u) => ji0(w.pose({ lift: 0, hips: [0, -.10 * u, 0], lean: [6 + 8 * u, 0, 0], spine: [-4 + 16 * u, 0, 0], head: [-16 - 16 * u, 0, 6 * u], armL: { ...W([.10 + .08 * u, .72 - .02 * u, .28]), pole: [1, -.35, .15], hand: 'palm' }, armR: { ...W([.10 + .08 * u, .72 - .02 * u, .28]), pole: [1, -.35, .15], hand: 'palm' }, legL: AIRL(.26 + .20 * u, .30 + .18 * u, .20), legR: AIRL(.24 + .22 * u, .26 + .22 * u, .06) })).at(0, -.98, 0) },
  /** 挺枪直刺：两手攥着戟，前腿弓、后腿蹬直。phase 0 收在腰间 → 1 捅到头 */
  ci: { frames: 14, once: true, pose: (w, u) => ji(w.pose({ lift: 0, hips: [0, -.04, .10 * u], lean: [10 + 12 * u, 24 - 46 * u, 0], spine: [4, 12 - 26 * u, 0], head: [-16, -8 + 20 * u, 0], armR: { ...W([.18 - .1 * u, -.38 + .16 * u, .02 + .72 * u]), pole: [1, -.3, -.6], hand: 'grip' }, armL: { ...W([-.02, -.24 + .06 * u, .66 + .30 * u]), pole: [1, -.6, 0], hand: 'grip' }, legL: AIRL(.12, .30, .52), legR: AIRL(.16, .16, -.62) }), { aim: [-.10, .14, 1], grip: .30, two: .54 }).at(0, -.98, 0) },
  /** 挨了一棍，身子对折成一张弓：肚子往后凹，手脚全甩到前头，脸仰着朝前喊。phase 0 还直着 → 1 弓到底 */
  gong: { frames: 14, once: true, pose: (w, u) => { const k = smooth(clamp(u * 1.15)), q = .08 * Math.sin(u * 9) * u; ji0(w.pose({ lift: 0, hips: [0, 0, -.30 * k], lean: [6 + 22 * k, 0, 0], spine: [-10 + 58 * k, 0, 4 * k], head: [-10 - 44 * k, 6 * k, -8 * k], armL: { ...W([.52 - .16 * k, .10 + .10 * k + q, .30 + .62 * k]), pole: [1, -.2, -.4], hand: 'palm' }, armR: { ...W([.56 - .10 * k, .24 - .02 * k - q, .20 + .70 * k]), pole: [1, -.2, -.4], hand: 'palm' }, legL: AIRL(.20 + .06 * k, .14 + .48 * k + q, .10 + .72 * k), legR: AIRL(.24 + .10 * k, .06 + .36 * k - q, -.10 + .84 * k) })).at(0, -.98, 0); } },
  /** 丢了兵器往下掉：四肢扑腾 */
  pu: { frames: 18, pose: (w, u) => ji0(w.pose({ lift: 0, hips: [0, 0, 0], lean: [8, 0, 6 * S(u)], spine: [-8, 10 * S(u), 0], head: [-18, 12 * S(u, 1, .3), 0], armL: { ...W([.72, .42 + .34 * S(u), .24 + .3 * S(u, 1, .25)]), pole: [.6, -.3, -.6], hand: 'palm' }, armR: { ...W([.70, .40 - .34 * S(u), .24 - .3 * S(u, 1, .25)]), pole: [.6, -.3, -.6], hand: 'palm' }, legL: AIRL(.28, .30 + .18 * S(u), .34 + .24 * S(u)), legR: AIRL(.30, .24 - .18 * S(u), -.12 - .26 * S(u)) })).at(0, -.98, 0) },
};
/** 空着手：戟缩没（bake 里认 visible） */
const ji0 = (w) => { if (!w.props.ji) { const g = new THREE.Group(); g.userData.len = LEN; w.addProp('ji', g); } w.props.ji.visible = false; return w; };
/** 顶盾的人，盾心离身体中心多高、多靠前（米，随人缩放）。ya：dunYa 的 phase */
export const DUN_AT = (ya = 0) => [0, lerp(1.20, 1.11, ya), lerp(.16, .20, ya)];
export function makeTianbingJin(stage, max = 8) {
  const d = decodeMesh(binJin), { u, cy, er, mouth } = d.meta, uR = { value: 1 }, uniforms = { uR }, f = (x) => x.toFixed(4);
  // 冷白勾边自己画：场子是一片金黄，全局的轮廓光也是金的，不单给他们一道冷边就和柱子糊在一起
  const BIAN = 'vec3 vv=normalize(cameraPosition-wp); float fr=pow(1.-clamp(abs(dot(n,vv)),0.,1.),3.2); s.emit+=vec3(.70,.86,1.)*fr*uR*(.35+.65*smoothstep(-.5,.7,n.y+.35*n.x));', decl = 'uniform float uR;';
  const jia = { color: 0x9aa6b4, metalness: .62, roughness: .42, rim: .8, uniforms, decl, surf: `
    float g=vnoise(p*42.), rr=length(p.xz), a=atan(p.x,p.z+1e-4); float au=smoothstep(.4,.6,bk.z), mir=smoothstep(.4,.6,bk.w)*(1.-au);
    float lower=step(.60,p.y)*step(p.y,1.03)*step(rr,.34), pad=step(.19,abs(p.x))*step(1.28,p.y)*step(p.y,1.56), nap=step(1.56,p.y)*step(p.y,${f(cy + .16 * u)});
    /* 裙甲、护肩、护颈上一片片的甲叶：片与片之间压深，大面才分得出明暗 */
    vec2 q=lower>.5?vec2(a*7.,p.y*17.):nap>.5?vec2(a*6.,p.y*15.):vec2(a*0.+p.z*24.,(p.y-abs(p.x))*13.); q.x+=.5*mod(floor(q.y),2.); vec2 fq=abs(fract(q)-.5); float gap=max(smoothstep(.40,.48,fq.x),smoothstep(.38,.48,fq.y))*max(max(lower,pad),nap)*(1.-au);
    s.col*=(.78+.38*g); s.col=mix(s.col,vec3(.16,.20,.27),lower*.35+pad*.18+nap*.25); s.col*=1.-.72*gap; s.h=-.0035*gap; s.rough=.36+.2*g; s.col=mix(s.col,vec3(.86,.90,.94),mir*.7); s.rough=mix(s.rough,.2,mir);
    s.col=mix(s.col,vec3(.72,.54,.25)*(.75+.4*g),au); s.rough=mix(s.rough,.34,au); s.metal=mix(s.metal,.8,au); s.col*=mix(.42,1.,smoothstep(.05,.8,bk.x)); ${BIAN}` };
  const bu = { color: 0x2d5168, roughness: .86, rim: .6, sss: 0x0c1a22, uniforms, decl, surf: `
    float st=vnoise(p*vec3(60.,24.,60.)), xie=smoothstep(.4,.6,bk.z), zhu=smoothstep(.4,.6,bk.w), ku=step(p.y,1.0)*step(abs(p.x),.36)*(1.-xie)*(1.-zhu);
    s.col=mix(s.col,vec3(.74,.68,.56),ku); s.col=mix(s.col,vec3(.60,.085,.045),zhu); s.col=mix(s.col,vec3(.045,.043,.05),xie); s.col=mix(s.col,vec3(.78,.74,.66),xie*step(p.y,.03)); /* 白底皂靴 */ s.col=mix(s.col,vec3(.66,.48,.2),zhu*step(p.y,1.0)*smoothstep(.052,.058,abs(p.x))*.8);
    s.col*=.74+.42*st; s.col*=mix(.4,1.,smoothstep(.05,.85,bk.x)); s.rough=mix(.88,.5,xie); ${BIAN.replace('*fr*', '*fr*.8*')}` };
  const lian = { color: 0xd9a07c, roughness: .55, rim: .5, sss: 0x4a1a10, uniforms, decl, surf: `
    vec3 h=(p-vec3(0.,${f(cy)},0.))/${f(u)}; float mo=smoothstep(.35,.65,bk.w), mei=smoothstep(.35,.6,bk.z);
    vec2 ck=vec2(abs(h.x)-.2,h.y+.14)/vec2(.11,.09); s.col=mix(s.col,vec3(.80,.27,.18),.55*exp(-dot(ck,ck))*step(0.,h.z)); vec2 ns=vec2(h.x,h.y+.09)/vec2(.07,.06); s.col=mix(s.col,vec3(.78,.27,.18),.5*exp(-dot(ns,ns))*step(.3,h.z));
    float li=length((h.xy-vec2(0.,-.29))/vec2(.125,.145)); s.col=mix(s.col,vec3(.62,.16,.12),(1.-smoothstep(.95,1.18,li))*step(.1,h.z)*.8);
    s.col=mix(s.col,vec3(.05,.03,.025),mei); s.col*=mix(.5,1.,smoothstep(.05,.8,mix(bk.x,1.,mo)));
    /* 嘴里：深红的喉咙，上头一排白牙，底下一条舌头。远看也认得出是张着嘴在喊 */
    vec3 m=vec3(.10,.012,.012); m=mix(m,vec3(.62,.17,.15),smoothstep(-.345,-.365,h.y+.5*h.x*h.x)); m=mix(m,vec3(.92,.88,.78),smoothstep(-.222,-.212,h.y)*step(.2,h.z)); s.col=mix(s.col,m,mo); s.ao=mix(1.,1./max(bk.x,.3),mo*.8); s.sss*=1.-mo; s.rough=mix(.55,.4,mo); ${BIAN.replace('*fr*', '*fr*.6*').replace('uR*', 'uR*(1.-mo)*')}` };
  // 眼白占满，黑眼珠只剩一小点，还往鼻梁凑一点：吓呆了的眼睛
  const E = d.meta.E, yan = { color: 0xf4f0e4, roughness: .22, rim: .2, uniforms, decl, surf: `vec3 c=vec3(p.x<0.?-1.:1.,1.,1.); vec3 e=(p*c-vec3(${E.map(f).join(',')}))/${f(er)}; float r=length(e.xy-vec2(-.13,-.02))+step(e.z,0.)*9.; s.col=mix(s.col,vec3(.13,.07,.035),1.-smoothstep(.29,.33,r)); s.col=mix(s.col,vec3(.004),1.-smoothstep(.19,.23,r)); s.emit+=s.col*.10+vec3(1.4)*(1.-smoothstep(.07,.11,length(e.xy-vec2(-.03,.12))))*step(0.,e.z);` };
  const plume = { color: 0xc2241a, roughness: .7, rim: .8, side: THREE.DoubleSide, uniforms, decl, surf: `float st=vnoise(vec3(uv.x*34.,uv.y*3.,1.)); s.col*=.5+.8*st; s.sss=vec3(.18,.02,.012)*uv.y; ${BIAN.replace('*fr*', '*fr*.5*')}` };
  const pole = { color: 0xc4ccd4, metalness: 1, roughness: .26, rim: 1, uniforms, decl, surf: 'float w=smoothstep(.4,.6,bk.w); s.metal=mix(1.,.1,w); s.col=mix(s.col,vec3(.22,.045,.03),w); s.rough=mix(.24,.45,w);' };
  const crowd = new Bing(stage, { joints: d.joints, geos: d.geos, mats: { jia, bu, lian, yan, plume, ji: pole }, height: 1.95, headH: u, max, clips: JIN });
  for (const k in crowd.meshes) crowd.meshes[k].userData.lod = false;
  /** 参数：list；rim 冷白勾边（默认 1）；cast 是否投影 */
  crowd.set = (o = {}) => { uR.value = o.rim ?? 1; for (const k in crowd.meshes) crowd.meshes[k].castShadow = !!o.cast; crowd.clear(); (o.list || []).forEach((x, i) => crowd.place(i, { clip: 'pu', phase: 0, rate: 0, ...x })); return crowd; };
  return crowd;
}
defineFx('tianbing_jin', (stage) => makeTianbingJin(stage));
