// 猴子共用的装配：毛身、裸皮、眼、长毛束、尾巴，以及年纪、眨单眼、草毯。小猴、小毛猴（以及任何用同一套雕刻参数化出来的猴）都从这里造。
import * as THREE from 'three';
import { U } from '../engine/globals.js';
import { mat } from '../engine/mat.js';
import { Actor, POSES, HANDS, CH } from '../engine/actor.js';
import { INDEX, tips } from '../lib/skeleton.js';
import { clamp, smooth, lerp, rng } from '../lib/util.js';
import { qeul, qmul, qrot, qconj, v3, qt } from '../engine/ik.js';
import * as K from './kit.js';
import { strawMat } from './straw.js';

// —— 猴子的身段。名字以 hou 开头，别的角色也能用；重心低、膝常屈、手常垂在身前，头总想先探出去
Object.assign(POSES, {
  houStand: { // 站：膝微屈、肚子腆着、两手虚虚垂在身前，头往前探
    hips: [0.05, -0.13, -0.05], lean: [10, 3, -3], spine: [14, -4, 4], head: [-20, 3, -4],
    armL: { p: [0.2, -0.86, 0.26], pole: [0.9, -0.2, -0.6], roll: 24, hand: 'relax' }, armR: { p: [0.17, -0.82, 0.34], pole: [0.9, -0.2, -0.6], roll: 30, hand: 'relax' },
    legL: { p: [0.05, 0, 0.0], pole: [0.55, 0, 1], foot: [0, 22] }, legR: { p: [0.12, 0, 0.1], pole: [0.55, 0, 1], foot: [0, 28] }, tail: { lift: -8, curl: 118, side: 22, wave: 0.3 },
  },
  houSit: { // 一屁股坐地上：两膝支着，两手搁在脚背前，像个等门的小孩
    hips: [0, -0.84, -0.22], lean: [6, 0, 0], spine: [22, -3, 3], head: [-20, 3, -4],
    armL: { p: [0.1, -0.42, 0.7], pole: [1, -0.3, -0.3], fingers: [-0.3, -0.62, 0.72], palm: [-0.2, -0.75, -0.6], hand: 'relax' }, armR: { p: [0.06, -0.5, 0.64], pole: [1, -0.3, -0.3], fingers: [-0.45, -0.6, 0.65], palm: [-0.3, -0.75, -0.55], hand: 'relax' },
    legL: { p: [0.13, 0, 0.42], pole: [0.5, 0.7, 0.8], foot: [0, 24] }, legR: { p: [0.16, 0, 0.36], pole: [0.55, 0.7, 0.8], foot: [0, 30] }, tail: { lift: -12, curl: 120, side: 70, wave: 0.2 },
  },
  houHug: { // 冷：抱着膝盖缩成一小团，肩膀耸到耳朵
    base: 'houSit', hips: [0, -0.86, -0.16], lean: [8, 0, 0], spine: [38, 0, 2], head: [-26, 0, -3], clavL: [16, 14], clavR: [16, 14],
    armL: { p: [-0.12, -0.44, 0.52], pole: [1, -0.3, 0], fingers: [-0.9, -0.1, 0.3], palm: [0, 0, -1], hand: 'relax' }, armR: { p: [-0.12, -0.5, 0.48], pole: [1, -0.3, 0], fingers: [-0.9, -0.1, 0.3], palm: [0, 0, -1], hand: 'relax' },
    legL: { p: [0.02, 0, 0.32], pole: [0.25, 0.8, 0.8], foot: [0, 10] }, legR: { p: [0.03, 0, 0.3], pole: [0.25, 0.8, 0.8], foot: [0, 12] }, tail: { lift: -20, curl: 60, side: 95, wave: 0.1 },
  },
  houSquat: { // 猴蹲：屁股贴着脚后跟，两手垂在膝间撑地
    hips: [0, -0.62, -0.12], lean: [24, 4, 0], spine: [24, -5, 4], head: [-38, 4, -5],
    armL: { p: [-0.12, 0.13, 0.5], space: 'ground', pole: [1, 0.1, -0.4], fingers: [0.05, -0.85, 0.5], palm: [-0.1, -0.5, -0.85], hand: 'relax' }, armR: { p: [0.18, -0.5, 0.62], pole: [0.9, -0.5, -0.1], roll: 34, hand: 'relax' },
    legL: { p: [0.2, 0, 0.12], pole: [0.85, 0.2, 1], foot: [0, 34] }, legR: { p: [0.22, 0, 0.0], pole: [0.85, 0.2, 1], foot: [10, 36] }, tail: { lift: -22, curl: 150, side: 34 },
  },
  houPinch: { // 捏太阳：右臂前伸，头歪着用一只眼瞄。手形用 houPinch
    base: 'houStand', lean: [6, -8, 2], spine: [4, 14, -4], head: [-10, -8, -13],
    armR: { p: [-0.18, 0.26, 0.88], pole: [0.9, -0.7, 0], fingers: [-0.3, 0.72, 0.62], palm: [-0.6, -0.25, 0.75], hand: 'houPinch' }, armL: { p: [0.16, -0.72, 0.42], pole: [0.9, -0.3, -0.4], roll: 30, hand: 'relax' },
  },
  houRide: { // 骑在别人肩头：两腿垂在前面，手扶着他脑袋
    hips: [0, -0.02, 0], lean: [6, 0, 0], spine: [14, 0, 0], head: [-14, 0, 0],
    armL: { p: [-0.05, -0.42, 0.62], pole: [1, -0.2, 0], fingers: [-0.4, -0.5, 0.7], palm: [-0.2, -0.95, 0], hand: 'relax' }, armR: { p: [-0.05, -0.42, 0.62], pole: [1, -0.2, 0], fingers: [-0.4, -0.5, 0.7], palm: [-0.2, -0.95, 0], hand: 'relax' },
    legL: { p: [0.32, 0.42, 0.5], pole: [0.5, 0.6, 1], foot: [30, 6], air: 1 }, legR: { p: [0.32, 0.4, 0.5], pole: [0.5, 0.6, 1], foot: [30, 6], air: 1 }, tail: { lift: -20, curl: 80, side: 20 },
  },
  houGrope: { // 摸黑弯腰，两手在脚边找东西
    hips: [0.02, -0.38, -0.16], lean: [52, -6, 0], spine: [30, 6, 0], head: [-14, 8, -8],
    armL: { p: [0.0, 0.06, 0.6], space: 'ground', pole: [1, 0.2, -0.2], fingers: [-0.2, -0.45, 0.9], palm: [-0.2, -0.9, -0.3], hand: 'relax' }, armR: { p: [-0.08, 0.1, 0.7], space: 'ground', pole: [1, 0.2, -0.2], fingers: [-0.3, -0.35, 0.9], palm: [-0.3, -0.9, -0.3], hand: 'houPinch' },
    legL: { p: [0.14, 0, 0.12], pole: [0.6, 0, 1], foot: [0, 24] }, legR: { p: [0.14, 0, -0.12], pole: [0.6, 0, 1], foot: [0, 28] }, tail: { lift: 60, curl: 120, side: 18 },
  },
  houBase: { // 当塔脚：扎马步，两手托着上面那位的脚，仰着头
    hips: [0, -0.26, -0.04], lean: [-2, 0, 0], spine: [-4, 0, 0], head: [-34, 0, -5],
    armL: { p: [0.36, 0.5, 0.1], pole: [1, -0.6, 0.1], fingers: [-0.5, 0.75, 0.1], palm: [-0.4, 0.8, 0.2], hand: 'palm' }, armR: { p: [0.36, 0.52, 0.08], pole: [1, -0.6, 0.1], fingers: [-0.5, 0.75, 0.1], palm: [-0.4, 0.8, 0.2], hand: 'palm' },
    legL: { p: [0.26, 0, 0.06], pole: [0.8, 0, 1], foot: [0, 32] }, legR: { p: [0.28, 0, -0.04], pole: [0.8, 0, 1], foot: [0, 36] }, tail: { lift: 10, curl: 90, side: 20 },
  },
  houLookup: { // 仰望：整个人被头牵起来，手忘在身侧
    base: 'houStand', hips: [0.04, -0.06, 0.02], lean: [0, 0, -2], spine: [-4, 0, 3], head: [-34, 0, -3],
    armL: { p: [0.18, -0.92, 0.12], pole: [0.9, 0, -0.8], roll: 10, hand: 'relax' }, armR: { p: [0.12, -0.6, 0.42], pole: [0.9, -0.3, -0.4], fingers: [-0.4, 0.2, 0.7], palm: [-0.6, -0.5, -0.4], hand: 'relax' }, tail: { lift: -10, curl: 50, side: 20 },
  },
  houCover: { // 给别人盖毯子：跪着探身，两手往前铺
    hips: [0, -0.44, 0.04], lean: [38, 0, 0], spine: [18, 0, 0], head: [-18, 0, -6],
    armL: { p: [0.06, -0.24, 0.86], space: 'root', pole: [1, -0.3, 0], fingers: [0, -0.4, 0.9], palm: [0, -1, -0.2], hand: 'relax' }, armR: { p: [0.06, -0.2, 0.88], space: 'root', pole: [1, -0.3, 0], fingers: [0, -0.4, 0.9], palm: [0, -1, -0.2], hand: 'relax' },
    legL: { p: [0.1, 0, 0.36], foot: [0, 16] }, legR: { p: [0.1, 0, -0.5], pole: [0.2, -0.4, 1], foot: [50, 10] }, tail: { lift: 30, curl: 120, side: 10 },
  },
  houCradle: { // 盘腿搂着怀里的小家伙：两膝往外倒，两臂从两边环过来
    hips: [0, -0.86, -0.18], lean: [2, 0, 0], spine: [16, 0, 2], head: [-12, 4, -4],
    armL: { p: [-0.08, -0.56, 0.62], pole: [1, -0.5, -0.2], fingers: [-0.85, -0.05, 0.4], palm: [-0.3, 0, -1], hand: 'relax' }, armR: { p: [0.02, -0.66, 0.6], pole: [1, -0.5, -0.2], fingers: [-0.85, -0.05, 0.4], palm: [-0.3, 0, -1], hand: 'relax' },
    legL: { p: [0.2, 0.02, 0.62], pole: [1, 0.35, 0.4], foot: [6, 46] }, legR: { p: [0.24, 0.02, 0.5], pole: [1, 0.35, 0.4], foot: [6, 50] }, tail: { lift: -12, curl: 120, side: 70, wave: 0.2 },
  },
  houCurl: { // 蜷着睡
    hips: [0, -0.86, 0], lean: [0, 0, 84], spine: [56, 0, 0], head: [30, 0, 6],
    armL: { p: [0.1, -0.3, 0.5], pole: [1, 0, 0], hand: 'relax' }, armR: { p: [0.0, -0.42, 0.5], pole: [1, 0, 0], hand: 'relax' },
    legL: { p: [-0.9, 0.1, 0.7], pole: [0, 0.4, 1], foot: [30, 0], air: 1 }, legR: { p: [0.8, 0.2, 0.72], pole: [0, 0.4, 1], foot: [30, 0], air: 1 }, tail: { lift: -10, curl: 200, side: 60 },
  },
});

// 捏：拇指与食指尖相对。houPinch 留一颗小太阳的缝（约 2.4 厘米），houNip 捏到只剩 6 毫米；另外三指自然张开。角度由数值求解得来
HANDS.houPinch = [41, 29, 32, 40, 43, 6, 12, 7]; HANDS.houNip = [53, 31, 26, 66, 54, 10, 18, 7];

// ———————————————————————————————————— 长毛束
/**
 * 细毛束：roots 是雕刻时撒好的毛根 [组, 骨, x,y,z, nx,ny,nz, t]；style[组] = (r, rnd) => { len, dir, w, young, old, sag, tip }。
 * 一次绘制、不进物理：长短随 uAge 在 young→old 间变，重力方向 uDown（头部局部系）每帧由演员写入，所以低头时长须自然下垂。
 */
export function tufts(roots, style, { seg = 6, mat: m } = {}) {
  const pos = [], nor = [], uv = [], rt = [], gr = [], si = [], sw = [], idx = [], R = rng(41); let nv = 0;
  for (const [g, bone, x, y, z, nx, ny, nz, t] of roots) {
    const S = style[g]; if (!S) continue; const o = S({ x, y, z, n: [nx, ny, nz], t }, R); if (!o) continue;
    const N = new THREE.Vector3(nx, ny, nz), d0 = new THREE.Vector3(...o.dir).normalize(), d1 = new THREE.Vector3(...(o.dir2 || o.dir)).normalize(), P = new THREE.Vector3(x, y, z).addScaledVector(N, -0.002), side = new THREE.Vector3(), d = new THREE.Vector3(), c = P.clone(), to = o.to && new THREE.Vector3(...o.to), ex = [[bone, 1]];
    for (let i = 0; i <= seg; i++) {
      const v = i / seg; d.copy(d0).lerp(d1, v).normalize(); if (o.to && i) { const a = 1 - v, q = [a * a * a, 3 * a * a * v, 3 * a * v * v, v * v * v], pr = c.clone(); c.set(0, 0, 0).addScaledVector(P, q[0] + q[1] + q[2] * 0).addScaledVector(d0, o.len * 0.42 * q[1]).addScaledVector(to, q[2] + q[3]).addScaledVector(d1, -o.len * 0.3 * q[2]); d.subVectors(c, pr).normalize(); } else if (i) c.addScaledVector(d, o.len / seg); side.crossVectors(d, N); if (side.lengthSq() < 1e-6) side.set(1, 0, 0); side.normalize(); const w = o.w * Math.pow(Math.max(0, 1 - v), 0.75) * (0.55 + 0.45 * Math.min(1, v * 5)), nn = (o.nor ? new THREE.Vector3(...o.nor) : N.clone()).addScaledVector(d, -0.2).normalize();
      for (const s of [-1, 1]) { pos.push(c.x + side.x * w * s, c.y + side.y * w * s, c.z + side.z * w * s); nor.push(nn.x + side.x * s * 0.5, nn.y + side.y * s * 0.5, nn.z + side.z * s * 0.5); uv.push((s + 1) / 2, v); rt.push(P.x, P.y, P.z); gr.push(o.young ?? 1, o.old ?? 1, o.sag ?? 0.3, o.dark ?? 0); si.push(INDEX[ex[0][0]], 0, 0, 0); sw.push(1, 0, 0, 0); }
      if (i) { const a = nv + i * 2; idx.push(a - 2, a - 1, a, a - 1, a + 1, a); }
    } nv += (seg + 1) * 2;
  }
  const G = new THREE.BufferGeometry(), A = (n, a, k, T = Float32Array) => G.setAttribute(n, new THREE.BufferAttribute(new T(a), k)); A('position', pos, 3); A('normal', nor, 3); A('uv', uv, 2); A('aRoot', rt, 3); A('aGr', gr, 4); A('skinIndex', si, 4, Uint16Array); A('skinWeight', sw, 4); G.setIndex(idx); return G;
}
/** 毛束材质：颜色与 bodyMat/furOn 同一口径，共用同一份 uGrey、uAge、uFrost 等 */
export const tuftMat = (body, o = {}) => { const u = body.userData.u; return mat({
  color: body.color.getHex(), roughness: 0.7, side: THREE.DoubleSide, sss: 0x4a2408, rim: 1.1,
  uniforms: { uTipC: { value: new THREE.Color(o.tip ?? 0xf0c890) }, uDown: { value: new THREE.Vector3(0, -1, 0) }, uGrey: u.uGrey, uAge: u.uAge, uFrost: u.uFrost },
  vdecl: 'attribute vec3 aRoot; attribute vec4 aGr; uniform vec3 uDown; uniform float uAge; varying float vDk;',
  vert: `vDk=aGr.w; float g=mix(aGr.x,aGr.y,uAge); vec3 d=(p-aRoot)*g; float L=length(d); float v=uv.y; vec3 dn=uDown*L; float sw=(vnoise(wp0*5.+vec3(uTime*1.3,0.,uTime*.7))-.5)*uWind.w*.35*v;
    d=mix(d,dn,aGr.z*v*mix(.25,1.,uAge)); d.x+=sw*L; d.z+=sw*L*.6; float l2=length(d); d*=l2>1e-6?mix(1.,L/l2,.8):1.; p=aRoot+d;`,
  decl: 'uniform vec3 uTipC; uniform float uGrey, uAge, uFrost; varying float vDk;',
  surf: `float st=vnoise(vec3(p.x*900.,p.y*60.,p.z*900.)); vec3 c=mix(s.col,uTipC,smoothstep(.1,1.,uv.y)*.75); c=mix(c,vec3(dot(c,vec3(.3,.5,.2)))*vec3(1.62,1.64,1.68)+.16,uGrey*(1.-step(1.5,vDk))); c*=mix(1.,.34,min(vDk,1.)*(1.-uGrey*.9)); c=mix(c,vec3(.022,.012,.008),step(1.5,vDk)); c*=.7+.45*st; c*=mix(.62,1.,smoothstep(0.,.35,uv.y));
    c=mix(c,vec3(.74,.82,.92),uFrost*.6*smoothstep(.3,1.,uv.y+st*.4)); s.col=c; s.rough=.68; s.sss=c*mix(vec3(.4,.26,.16),vec3(.16,.17,.19),uGrey); s.rim=.8;`,
}); };

const TAIL = [1, 2, 3, 4, 5, 6, 7, 8].map((i) => 'tail' + i), D2R = Math.PI / 180;
const MOODS = { // 小猴的脸：动作越小越好，全靠眼睑、眉与一点点嘴角
  平静: { brow: 0.12 }, 盼: { brow: 0.5, browIn: 0.4, wide: 0.3, open: 0.06, smile: 0.12 }, 怕: { brow: 0.75, browIn: 0.8, wide: 0.45, smile: -0.4, open: 0.05, pucker: 0.25 },
  好奇: { brow: 0.55, wide: 0.35, open: 0.1, smile: 0.12 }, 安心: { smile: 0.42, squint: 0.3, brow: 0.32, browIn: 0.2, lid: 0.1 }, 憋着不说: { brow: 0.55, browIn: 0.7, lid: 0.12, smile: -0.12, pucker: 0.45, mouthY: 0.12 },
  想你: { brow: 0.6, browIn: 0.75, lid: 0.2, smile: 0.1, pucker: 0.1 }, 偷笑: { smile: 0.62, squint: 0.45, brow: 0.35, pucker: 0.12 }, 困: { lid: 0.58, brow: 0.3, smile: 0.12 }, 老: { squint: 0.3, smile: 0.5, brow: 0.5, browIn: 0.35 },
  冷: { brow: 0.45, browIn: 0.65, squint: 0.3, lid: 0.18, smile: -0.25, pucker: 0.2 },
};

/**
 * 造一只猴。d = decodeMesh 的结果。
 * o: { name, height, color, pale, skin, blush, fur 毛长(米), density, furTip, iris, tufts:{组:样式} , blanket 是否带草毯, seed, frostPale }
 */
export function makeHou(stage, d, o = {}) {
  const M = d.meta, u = M.u, H = o.height || M.H, k = H / 0.85, J = d.joints, geos = { ...d.geos }, eb = J.browL;
  const body = K.bodyMat({ color: o.color ?? 0x9c602c, pale: o.pale ?? 0xe8c698, skin: o.skin ?? 0xffc4a4, blush: o.blush ?? 0xe0705a, face: [0, M.cy, 0, u], heart: true, chestP: [0, J.chest[1], 0.07 * k], cheekP: [0.05 * k, J.mouthL[1], J.mouthL[2] * 0.8] });
  const eye = K.eyeMat({ iris: o.iris ?? 0x7a3d12, r: o.irisR ?? 0.75, pupil: o.pupil ?? 0.42, sclera: 0xd9c8b8 }), lid = K.lidMat({ color: o.lid ?? 0xf0ac90, sss: 0x6a2010, line: 0x1a0a06 }), nail = K.lidMat({ color: o.nail ?? 0xd8a898, sss: 0x401810 });
  // 毛流：头上从脸往后梳，四肢顺着肢体往下，尾巴顺着尾巴
  // 体形的尺寸走 uniform（uHz = 头大小, 身量, 头心高, 0），大小猴子共用一个着色程序
  const comb = `(p.z<-.56*uHz.x||(p.z<-.09*uHz.y&&p.y<uHz.z-.55*uHz.x))?vec3(0.,.55,-1.):(p.y>uHz.z-.5*uHz.x?normalize(vec3(p.x*2.2,p.y-uHz.z+.02*uHz.x,-.42*uHz.x))+vec3(0.,-.35,0.):(abs(p.x)>.1*uHz.y?vec3(sign(p.x)*.8,-1.,-.25):vec3(p.x*3.,-1.,-.12)))`;
  geos.fur = K.furOn(geos.pelt, body, { length: o.fur ?? 0.024 * k, density: o.density ?? 620, tip: o.furTip ?? 0xf2cf94, decl: 'uniform vec4 uHz;', uniforms: { uHz: { value: new THREE.Vector4(u, k, M.cy, 0) } }, comb, lean: 0.74, clump: 0.26, frag: K.HEART, faceGLSL: `s.a*=smoothstep(.28,.5,heartMask((p-vec3(0.,uHz.z,0.))/uHz.x)+(t.g-.5)*.3); if(s.a<.05) discard;`, wind: 0.8, rim: 0.85, dark: 0.42, roughness: 0.82, spec: 0.7 }); const furU = geos.fur.material.userData.u.uFur.value, fur0 = furU.clone(); delete geos.pelt;
  const tm = tuftMat(body, { tip: o.furTip ?? 0xf6d8a4 }), rnd = (R, a, b) => a + (b - a) * R(), sg = (x) => (x < 0 ? -1 : 1);
  const style = o.tufts || {
    // 眉：小时候是两撇淡淡的短毛，老了变成垂过眼角的长寿眉
    brow: (r, R) => { const m = sg(r.x), out = r.t; return { len: u * (0.15 + 0.36 * Math.pow(out, 0.8)) * rnd(R, 0.75, 1.1), dir: [m * (0.75 + 0.4 * out), 0.75 - 0.75 * out + rnd(R, -0.15, 0.15), 0.35], dir2: [m * 0.9, -0.15 - 0.45 * out, 0.12], w: u * rnd(R, 0.0055, 0.009), young: 0.42 / (0.75 + out * 1.3), old: 1.05, sag: 0.35 + 0.6 * out, dark: 0.85 }; },
    lash: (r, R) => { const m = sg(r.x); return { len: u * (0.016 + 0.045 * r.t), dir: [r.n[0] + m * r.t * 0.35, r.n[1] * 0.5 - 0.35, r.n[2]], dir2: [r.n[0] + m * r.t * 0.9, 0.12, r.n[2] * 0.9], w: u * 0.0038, young: 1, old: 0.7, sag: 0, dark: 2 }; },
    cheek: (r, R) => ({ len: u * rnd(R, 0.1, 0.2), dir: [r.n[0] * 0.9, -0.5 + r.n[1] * 0.4, -0.8], dir2: [r.n[0] * 0.5, -0.9, -0.7], w: u * rnd(R, 0.006, 0.01), young: 0.8, old: 1.9, sag: 0.3 }),
    ear: (r, R) => ({ len: u * rnd(R, 0.05, 0.1), dir: [sg(r.x) * 0.8, (r.y - M.cy) / u * 4 + 0.35, -0.6 + rnd(R, -0.2, 0.2)], w: u * rnd(R, 0.004, 0.006), young: 0.8, old: 1.7, sag: 0.05 }),
    crown: (r, R) => ({ len: u * rnd(R, 0.12, 0.26), dir: [r.x / u * 1.6 + rnd(R, -0.35, 0.35), 1, rnd(R, -0.1, 0.45)], dir2: [r.x / u * 2.5 + rnd(R, -0.5, 0.5), 0.35, -0.7 + rnd(R, -0.3, 0.3)], w: u * rnd(R, 0.005, 0.009), young: 1, old: 0.9, sag: 0.1 }),
    // 须：小时候没有；老了从下巴铺下来，中间长两边短，收成一个尖
    beard: (r, R) => { const cx = r.x / u, e = Math.min(1, Math.abs(cx) / 0.21), q = Math.round(cx * 26 + rnd(R, -0.8, 0.8)), len = u * (0.66 - 0.4 * e * e) * rnd(R, 0.72, 1.06), tx = q / 26 * 0.55 + 0.012 * Math.sin(q * 5.1); return { len, dir: [cx * 2.2, -0.8, 0.75 + rnd(R, -0.2, 0.2)], dir2: [0, -1, -0.15], to: [(tx + rnd(R, -0.012, 0.012)) * u, r.y - len, r.z + u * (0.07 + 0.05 * Math.sin(q * 2.3) + rnd(R, -0.015, 0.015) - 0.1 * r.t)], w: u * rnd(R, 0.007, 0.013), young: 0, old: 1, sag: 0.25, nor: [cx * 4 + rnd(R, -0.3, 0.3), 0.3, 0.9 - 0.4 * r.t] }; },
    chest: (r, R) => ({ len: u * rnd(R, 0.07, 0.14), dir: [r.x / u * 1.6 + rnd(R, -0.3, 0.3), -0.9, 0.55], dir2: [-r.x / u * 0.9 + rnd(R, -0.3, 0.3), -1, -0.25], w: u * rnd(R, 0.005, 0.009), young: 0.75, old: 1.6, sag: 0.1 }),
  };
  geos.tuft = tufts(M.roots || [], style);
  const mats = { body, nails: nail, eyeL: eye, eyeR: eye, lidUL: lid, lidUR: lid, lidDL: lid, lidDR: lid, teethU: K.mouthMat(0xe8dcc4), tongue: K.mouthMat(0xb0504a), tuft: tm }; mats.teethD = mats.teethU;
  const cloths = {}; if (o.blanket !== false) cloths.tanzi = blanketCloth(J, H, k);
  const tp = tips(J), sockets = { lap: { bone: 'hips', pos: [0, J.hips[1] + 0.0 * k, 0.21 * k] }, shoulderTop: { bone: 'chest', pos: [0, J.neck[1], -0.02 * k] } }; for (const s of 'LR') { sockets['thumbTip' + s] = { bone: `thumb${s}2`, pos: tp[`thumb${s}2`] }; sockets['indexTip' + s] = { bone: `index${s}2`, pos: tp[`index${s}2`] }; }
  const base = ['tail', 'body', 'fur', 'tuft', 'nails', 'eyeL', 'eyeR', 'lidUL', 'lidUR', 'lidDL', 'lidDR', 'teethU', 'teethD', 'tongue'];
  const w = new Actor(stage, { name: o.name || 'hou', joints: J, geos, mats, height: H, headH: H / M.heads, seed: o.seed, body: { hips: 0.1, spine: 0.098, chest: 0.085, neck: 0.05, arm: 0.038, fore: 0.038, leg: 0.062, shin: 0.042 },
    sockets, parts: { tuft: { cast: true }, nails: { cast: false }, teethU: { cast: false }, teethD: { cast: false }, tongue: { cast: false } }, strands: { tail: { bones: TAIL } }, cloths, looks: { young: base, blanket: [...base, 'tanzi'] }, defaultLook: 'young', moods: MOODS, face: { lidClose: 64, lidCloseD: 16, brow: 30, jaw: 24, ...o.face } });

  // —— 默认站姿换成猴子的；走路自带屈膝
  const P0 = Actor.prototype, A = { grow: 0, us: 1, wink: { L: 0, R: 0 }, shiver: 0 };
  w.pose = function (p, q) { return P0.pose.call(this, p === 'stand' ? 'houStand' : p === 'sit' ? 'houSit' : p === 'squat' ? 'houSquat' : p, q); };
  w.gait = function (n, dist, g = {}, q) { return P0.gait.call(this, n, dist, { ...(n === 'walk' ? { crouch: -0.17, lean: 13, spine: 13, head: -20, wide: 0.05, toe: 20, stride: 1.35, sway: 0.075, roll: 7, armF: [0.18, -0.7, 0.52], armB: [0.26, -0.88, 0.0] } : {}), ...g }, q); };
  w.scale = function (s) { A.us = s; this.w.sc = s * (1 + (o.oldScale ?? 0.118) * A.grow); this.dirty = true; return this; };
  /** 年纪 0 小猴 … 1 老猴：毛灰白、长眉长须长出来、皮起皱、背驼、眼睛眯、个头 0.85→0.95 */
  w.age = function (q) { q = clamp(q); A.grow = q; const g = smooth(q); this.u('uAge', g).u('uGrey', smooth((q - 0.12) / 0.8) * 0.96); this.u('uIris', new THREE.Color(o.iris ?? 0x7a3d12).lerp(new THREE.Color(0x7a5a34), g * 0.7)); furU.x = fur0.x * (1 + 0.35 * g); furU.y = fur0.y * (1 - 0.18 * g); return this.scale(A.us); };
  /** 闭上一只眼瞄。side 是角色自己的左右；k 0..1 */
  w.wink = function (side = 'L', q = 1) { A.wink[side] = clamp(q); this.dirty = true; return this; };
  /**
   * 伸手去捏远处的东西：把拇指食指之间那道缝，准确放在“睁着的那只眼 → target”的视线上。
   * target 世界点；reach 离眼多远（臂长的倍数）；nip 0 留缝 … 1 捏拢；k 抬手进度。先摆好身体姿态、wink、gaze 再调用它
   */
  w.pinch = function (target, { side = 'R', k: q = 1, reach = 0.86, nip = 0 } = {}) {
    this.hand(side, 'houPinch', q).hand(side, 'houNip', q * nip); const E = this.point(A.wink.L > A.wink.R ? 'eyeR' : A.wink.R > 0 ? 'eyeL' : 'eye'), T0 = this.pt(target).clone(), M0 = E.clone().add(T0.sub(E).setLength(reach * this.AL * this.w.sc)), W = M0.clone(), mid = new THREE.Vector3();
    for (let i = 0; i < 4; i++) { this.arm(side, { p: W, space: 'world', pole: [0.9, -0.8, 0], fingers: [-0.3, 0.72, 0.62], palm: [-0.6, -0.25, 0.75] }, 1); mid.copy(this.point('thumbTip' + side)).add(this.point('indexTip' + side)).multiplyScalar(0.5); W.add(M0).sub(mid); }
    return this.arm(side, { p: W, space: 'world', pole: [0.9, -0.8, 0], fingers: [-0.3, 0.72, 0.62], palm: [-0.6, -0.25, 0.75] }, q);
  };
  /** 打哆嗦 0..1（按影片时间，拖动进度条结果不变） */
  w.shiver = function (q = 1) { A.shiver = q; this.dirty = true; return this; };
  /** 草毯披在身上（布料解算）。k 1 裹紧 0 不披 */
  w.blanket = function (on = true) { this.cloths.tanzi?.show(!!on); return this; };
  w.reset = function () { P0.reset.call(this); A.grow = 0; A.us = 1; A.wink.L = A.wink.R = 0; A.shiver = 0; furU.copy(fur0); P0.pose.call(this, 'houStand'); P0.mood.call(this, '平静'); return this; };
  // 老态与单眼叠加在导演给的姿态之上：解算前临时加、解算后还原，所以写在 pose 前后都一样
  w.resolve = function () {
    if (!this.dirty || this.busy) return this; const S = this.S, keep = (this._keep ??= new Float32Array(S.length)); keep.set(S); const g = smooth(A.grow), T = this._T ?? 0;
    if (g > 0) { S[CH.spine] += 17 * g; S[CH.head] -= 11 * g; S[CH.head + 2] += 2 * g; S[CH.hips + 1] -= 0.05 * g * (S[CH.hips + 1] > -0.4 ? 1 : 0); const e = CH.expr; S[e + 3] = Math.min(1, S[e + 3] + 0.22 * g); S[e + 2] = Math.min(1, S[e + 2] + 0.12 * g * (1 - S[e + 2])); S[e + 4] *= 1 - 0.7 * g; S[CH.clavL] -= 6 * g; S[CH.clavR] -= 6 * g; }
    if (A.shiver) { const q = A.shiver, t = stage_t(), j = (a, b) => Math.sin(t * a + b) * Math.sin(t * 1.7 + b); S[CH.spine + 1] += j(47, 0) * 1.3 * q; S[CH.head + 2] += j(53, 1) * 1.2 * q; S[CH.hips] += j(44, 2) * 0.004 * q; S[CH.clavL] += 3 * q; S[CH.clavR] += 3 * q; }
    P0.resolve.call(this); S.set(keep); return this;
  };
  const Q1 = qt();
  w.faceUp = function (eg, ek, T, sd, child) {
    P0.faceUp.call(this, eg, ek, T, sd, child); const h = this.rot[INDEX.head], fc = this.def.face, E = this.S, e0 = CH.expr, sm = E[e0 + 5], op = clamp(E[e0 + 6]), hu = qrot(v3(), h, [0, 1, 0]), hx = qrot(v3(), h, [1, 0, 0]);
    // 嘴角幅度比通用脸再大一点（吻部厚，权重被摊薄了）；闭嘴时下颌再抬一度半，唇缝合上
    for (const s of 'LR') { const m = s === 'L' ? 1 : -1, c = this.pos[INDEX['mouth' + s]], y = sm * (sm < 0 ? 0.05 : 0.03) * this.hd, x = Math.max(0, sm) * 0.03 * this.hd * m; for (let i = 0; i < 3; i++) c[i] += hu[i] * y + hx[i] * x; }
    qeul(Q1, -1.7 * (1 - Math.min(1, op * 8)), 0, 0); { const j = this.rot[INDEX.jaw], t = qmul(qt(), j, Q1); for (let i = 0; i < 4; i++) j[i] = t[i]; }
    for (const s of 'LR') { const q = A.wink[s]; if (!q) continue; const close = (b, a) => { const r = this.rot[INDEX[b + s]]; qeul(Q1, a, 0, 0); const t = qmul(qt(), h, Q1); for (let i = 0; i < 4; i++) r[i] += (t[i] - r[i]) * q; const l = Math.hypot(...r) || 1; for (let i = 0; i < 4; i++) r[i] /= l; }; close('lidU', fc.lidClose + 3); close('lidD', -fc.lidCloseD - 9);
      const m = s === 'L' ? 1 : -1, b = this.pos[INDEX['brow' + s]], c = this.pos[INDEX['mouth' + s]], up = qrot(v3(), h, [0, 1, 0]); for (let i = 0; i < 3; i++) { b[i] -= up[i] * 0.02 * this.hd * q; c[i] += up[i] * 0.022 * this.hd * q; } }
  };
  const down = tm.userData.u.uDown.value; w.commit = function () { P0.commit.call(this); const q = this.rot[INDEX.head], r = qrot(v3(), qconj(qt(), q), qrot(v3(), qconj(qt(), rootQ(this)), [0, -1, 0])); down.set(r[0], r[1], r[2]); };
  w.ageOf = () => A.grow; return w;
}
const stage_t = () => U.uTime.value, _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3();
const rootQ = (a) => { a.root.matrixWorld.decompose(_p, _q, _s); return [_q.x, _q.y, _q.z, _q.w]; };

/** 披在肩上的草毯：领口钉在胸背，前襟两角拢在胸前 */
function blanketCloth(J, H, k) {
  const yn = J.neck[1], at = (uu, v) => { const a = (uu - 0.5) * 5.5, fr = Math.abs(uu - 0.5) * 2, r = lerp(0.062, 0.3, Math.pow(v, 0.6)) * k * (1 + 0.05 * Math.sin(uu * 40) * v), y = yn + (0.012 - 0.035 * fr * fr) * k - v * (0.42 - 0.05 * fr) * k; return [-Math.sin(a) * r * 1.2, y, -Math.cos(a) * r - 0.004 * k]; };
  return { nu: 23, nv: 12, iter: 4, bone: (uu, v) => { const x = -Math.sin((uu - 0.5) * 4.7); return v < 0.3 ? [['chest', 1], [x > 0 ? 'clavL' : 'clavR', 0.6 * Math.abs(x)]] : 'chest'; }, at, pin: (uu, v) => (v === 0 ? 1 : v < 0.1 ? 0.5 : 0), hold: [9, 0.5], gravity: 1, drag: 1.6, pad: 0.026 * k, sub: 3, bend: 0.3, skip: ['head'], mat: strawMat({ rest: true, size: [0.9 * k, 0.4 * k], fringe: 0.05 }) };
}
