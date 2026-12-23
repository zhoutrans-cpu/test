// 猴子共用的装配：毛身、裸皮、眼、长毛束、尾巴，以及年纪、眨单眼、草毯。小猴、小毛猴（以及任何用同一套雕刻参数化出来的猴）都从这里造。
import * as THREE from 'three';
import { U, Q } from '../engine/globals.js';
import { mat } from '../engine/mat.js';
import { Actor, POSES, HANDS, CH } from '../engine/actor.js';
import { INDEX, tips } from '../lib/skeleton.js';
import { clamp, smooth, lerp, rng } from '../lib/util.js';
import { qeul, qmul, qrot, qconj, v3, qt } from '../engine/ik.js';
import * as K from './kit.js';
import { strawMat } from './straw.js';
import { faceHair, armHair, LENG, RR } from './hou_mao.js';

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
 * 细毛束：roots 是毛根 [组, 骨, x,y,z, nx,ny,nz, t, 蒙皮?]；style[组] = (r, rnd) => { len, dir, dir2, to, w 半宽, n 一缕几根, ny 小时候只长几根, spread 根部散开多宽, young, old, sag, dark }。
 * 一个毛根长一缕：几根细毛从各自的根出来，往梢部并拢、再各自岔开一点。单根要细（半毫米），宽了就成面条。
 * 一次绘制、不进物理：长短随 uAge 在 young→old 间变，重力方向 uDown（头部局部系）每帧由演员写入，所以低头时长须自然下垂。
 * position 存的是毛的中线，宽度方向另存在 aSide：顶点着色器按屏幕像素给每根毛留个最小宽度，远看不会断成虚线。
 */
export function tufts(roots, style, { seg = 5 } = {}) {
  const pos = [], nor = [], uv = [], rt = [], gr = [], sd = [], si = [], sw = [], idx = [], sh = [], R = rng(41), V = (a) => new THREE.Vector3(...a); let nv = 0;
  for (const [g, bone, x, y, z, nx, ny, nz, t, skin] of roots) {
    const S = style[g]; if (!S) continue; const o = S({ x, y, z, n: [nx, ny, nz], t }, R); if (!o) continue;
    const N = V([nx, ny, nz]).normalize(), d0 = V(o.dir).normalize(), d1 = V(o.dir2 || o.dir).normalize(), P0 = V([x, y, z]), T1 = new THREE.Vector3().crossVectors(N, d0), n = o.n || 1, bi = skin ? skin[0] : [INDEX[bone], 0, 0, 0], bw = skin ? skin[1] : [1, 0, 0, 0]; if (T1.lengthSq() < 1e-6) T1.set(1, 0, 0); T1.normalize(); const T2 = new THREE.Vector3().crossVectors(N, T1).normalize(), sp = o.spread ?? o.w * 6;
    for (let k = 0; k < n; k++) {
      const a = R() * 6.283, q = n > 1 ? sp * Math.sqrt(R()) : 0, ox = Math.cos(a) * q, oy = Math.sin(a) * q, len = o.len * (n > 1 ? 0.7 + 0.38 * R() : 1), P = P0.clone().addScaledVector(T1, ox).addScaledVector(T2, oy).addScaledVector(N, (o.lift ?? 0) - 0.002), c = P.clone(), d = new THREE.Vector3(), side = new THREE.Vector3(), to = o.to && V(o.to), tone = 0.72 + 0.4 * R(), spin = R() * 3.14, fr = (R() - 0.5) * 0.5, fr2 = (R() - 0.5) * 0.5, pr = new THREE.Vector3(), base = P0.clone();
      for (let i = 0; i <= seg; i++) {
        const v = i / seg; pr.copy(base); d.copy(d0).lerp(d1, v).normalize();
        if (to && i) { const b = 1 - v, m = [b * b * b, 3 * b * b * v, 3 * b * v * v, v * v * v]; base.set(0, 0, 0).addScaledVector(P0, m[0] + m[1]).addScaledVector(d0, o.len * 0.42 * m[1]).addScaledVector(to, m[2] + m[3]).addScaledVector(d1, -o.len * 0.3 * m[2]); d.subVectors(base, pr).normalize(); } else if (i) base.addScaledVector(d, o.len / seg);
        // 成缕：v .7 处并得最拢，梢上又岔开
        const gather = 1 - 0.78 * Math.sin(Math.min(1, v / 0.7) * Math.PI / 2) + 0.55 * Math.max(0, v - 0.7), kk = len / o.len; c.copy(P0).addScaledVector(pr.copy(base).sub(P0), kk).addScaledVector(T1, ox * gather + fr * sp * v).addScaledVector(T2, oy * gather + fr2 * sp * v).addScaledVector(N, -0.002 * (1 - v)); if (!i) c.copy(P);
        side.crossVectors(d, N); if (side.lengthSq() < 1e-6) side.set(1, 0, 0); side.normalize().applyAxisAngle(d, spin * (n > 1 ? 1 : 0)); const w = o.w * Math.pow(Math.max(0, 1 - v), 0.6) * (n > 1 ? Math.min(1, 0.35 + v * 3) : 1), nn = (o.nor ? V(o.nor) : N.clone()).addScaledVector(d, -0.2).addScaledVector(T1, (ox / (sp || 1)) * 0.5).normalize();
        for (const s of [-1, 1]) { pos.push(c.x, c.y, c.z); sd.push(side.x * w * s, side.y * w * s, side.z * w * s, tone); nor.push(nn.x + side.x * s * 0.35, nn.y + side.y * s * 0.35, nn.z + side.z * s * 0.35); uv.push((s + 1) / 2, v); rt.push(P.x, P.y, P.z); gr.push(k < (o.ny ?? n) ? o.young ?? 1 : 0, o.old ?? 1, o.sag ?? 0.3, o.dark ?? 0); si.push(...bi); sw.push(...bw); }
        if (i) { const a2 = nv + i * 2, f = [a2 - 2, a2 - 1, a2, a2 - 1, a2 + 1, a2]; idx.push(...f); if (k < 2) sh.push(...f); }
      } nv += (seg + 1) * 2;
    }
  }
  const G = new THREE.BufferGeometry(), A = (n, a, k, T = Float32Array) => G.setAttribute(n, new THREE.BufferAttribute(new T(a), k)); A('position', pos, 3); A('normal', nor, 3); A('uv', uv, 2); A('aRoot', rt, 3); A('aGr', gr, 4); A('aSide', sd, 4); A('skinIndex', si, 4, Uint16Array); A('skinWeight', sw, 4); G.setIndex(idx);
  const s = new THREE.BufferGeometry(); for (const k in G.attributes) s.setAttribute(k, G.attributes[k]); s.setIndex(sh); G.computeBoundingSphere(); s.boundingSphere = G.boundingSphere; s.userData.shadow = s; G.userData.shadow = s; return G; // 影子里只画每缕头两根
 
}
/**
 * 闭上的眼皮不能还是半个球：越往正前方越往里压，最鼓处压掉三成多，四周接着眼眶不动。返回该挪多少，顺手改好法线。
 * uShut：xy 左右眼闭了几成，zw 左右上眼皮此刻转了多少弧度（用来找“现在朝前的”是哪一块）；uEy：左眼心与眼球半径。睫毛也走这一套，不然眼皮压下去了睫毛还悬在外头
 */
const FLAT = `uniform vec4 uEy; uniform vec4 uShut; uniform vec2 uShD; /* 左右下眼皮转了多少弧度 */
vec3 flat_(vec3 p, inout vec3 n, float up){ float sx=p.x<0.?-1.:1.; float k=sx>0.?uShut.x:uShut.y, th=sx>0.?uShut.z:uShut.w; vec3 e=vec3(p.x*sx,p.yz)-uEy.xyz, b0=vec3(0.);
  /* 合上时上眼皮的边当中往下坠一点：切口是平的，不坠就是一条笔直的硬缝。贴着球面挪，不顶穿下眼皮 */
  if(up>.5&&k>.001){ vec3 e0=e; float du=uEy.w*.05-dot(e,vec3(.0547,-.7556,.6527)), az=(atan(e.x,max(dot(e,vec3(0.,sin(th),cos(th))),1e-5))-.08)/.95; e+=vec3(0.,-cos(th),sin(th))*(uEy.w*.17*k*max(0.,1.-az*az)*(1.-smoothstep(0.,.6*uEy.w,du))); e*=length(e0)/max(length(e),1e-6); b0=e-e0; b0.x*=sx; }
  vec3 nr=vec3(e.x*sx,e.yz)/max(length(e),1e-6);
  /* 上眼皮靠上那半截鼓进眉骨的肉里：眉一挑、头一仰，眶沿跟着抬，缝里露出来的仍是眼皮，不是黑洞 */
  float inn=smoothstep(.05,-.45,nr.x*sx); /* 靠鼻子那半边。合上时这里离眶壁最远，会露出一牙黑缝、边上折一个角，所以多鼓一点、早鼓一点去贴住 */
  vec3 sw=nr*(uEy.w*.30*up*smoothstep(.56-.30*k*inn,.95,nr.y*cos(th)-nr.z*sin(th))*(1.-.35*k*(1.-inn))); if(k<.001) return sw; if(up<.5) th=sx>0.?uShD.x:uShD.y; float R=uEy.w*1.08; vec3 d=vec3(.17,.985*sin(th),.985*cos(th)); float a=dot(e,d), t=clamp((a/R-.42)/.58,0.,1.), sq=sqrt(t); a=.31*R*k*t*sq; float df=.80*k*sq; vec3 m=vec3(n.x*sx,n.yz); m=normalize(m+d*(df/(1.-df))*dot(d,m)); n=vec3(m.x*sx,m.yz); return b0+vec3(-d.x*sx,-d.yz)*a+sw-nr*uEy.w*k*(up<.5?.002:.014); /* 闭上时整片往眶里收一点，跟脸皮齐平，四周就没有那圈硬台阶 */ }`;
/** 毛束材质：颜色与 bodyMat/furOn 同一口径，共用同一份 uGrey、uAge、uFrost 等 */
export const tuftMat = (body, o = {}) => { const u = body.userData.u, m = mat({
  color: body.color.getHex(), roughness: 0.7, side: THREE.DoubleSide, sss: 0x4a2408, rim: 1.1,
  uniforms: { uHz: o.hz ?? { value: new THREE.Vector4(1, 1, 0, 0) }, uMei: { value: 0 }, uCoat: { value: 0 }, uShut: o.shut ?? { value: new THREE.Vector4() }, uShD: { value: new THREE.Vector2() }, uEy: o.ey ?? { value: new THREE.Vector4(0, 0, 0, 1) }, uTipC: { value: new THREE.Color(o.tip ?? 0xf0c890) }, uDown: { value: new THREE.Vector3(0, -1, 0) }, uGrey: u.uGrey, uAge: u.uAge, uFrost: u.uFrost, uPale: u.uPale, uSkin: u.uSkin },
  // aGr.w：0..1 深色毛，≥1.5 睫毛；负数是 hou_mao.js 的细毛，里面打包了“浅毛几成”与“根部多像皮肤”
  vdecl: `${FLAT}
attribute vec3 aRoot; attribute vec4 aGr; attribute vec4 aSide; uniform vec3 uDown; uniform float uAge, uCoat, uMei; uniform vec2 uRes; varying vec3 vDk; varying vec3 vFz;
#ifdef USE_SKINNING
mat4 getBoneMatrix( const in float i );
#endif`,
  // 远了一根毛不到一个像素，撑宽的同时按比例抽掉一部分毛，总的遮盖面积不变，才不会远看成一把粗面条。
  // 风：一缕毛同根同风，所以噪声按毛根取；老了毛长，再叠一层慢慢的起伏。最后按离镜头多远给毛一个最小宽度（影子那一遍 uRes 是 0，自动跳过）
  // uMei（默认 0）：把眉毛的深色冲淡。贴近了拍侧脸，眉毛横着看是眶沿上一圈断断续续的黑茬，w.u('uMei', .8) 就化进皮肤里
  vert: `vDk=vec3(max(aGr.w,0.)*(1.-uMei*step(.97,aGr.w)*step(aGr.w,1.2)),aSide.w,1.); vFz=aGr.w<0.?vec3(fract(-aGr.w)/.92,floor(-aGr.w)/7.,1.):vec3(0.); float pk=vFz.z>.5?.72+.4*fract(dot(aRoot,vec3(7919.,6101.,4409.))):aSide.w; float g=mix(aGr.x,aGr.y,uAge); vec3 d=(p-aRoot)*g; float L=length(d); float v=uv.y; vec3 rw=toWorld(aRoot).xyz; float sw=((vnoise(rw*7.+vec3(uTime*1.1,0.,uTime*.6))-.5)*.5+(vnoise(rw*31.+vec3(0.,uTime*2.1,uTime))-.5)*.22)*uWind.w*v*(.45+.55*v);
    d=mix(d,uDown*L,aGr.z*v*mix(.25,1.,uAge)); d+=vec3(sw,0.,sw*.7)*L; float l2=length(d); d*=l2>1e-6?mix(1.,L/l2,.8):1.; p=aRoot+d;
    vec3 sv=aSide.xyz*min(1.,g*3.); float sl=length(sv); if(uRes.y>0.&&sl>1e-7){ float px=distance(wp0,cameraPosition)/(uRes.y*projectionMatrix[1][1])*(1.05+.1*uCoat*uAge)*min(1.,g*6.); float ed=1.; if(vFz.z>.5){ vec3 ws=normalize(aSide.xyz);
#ifdef USE_SKINNING
      ws=mat3(getBoneMatrix(skinIndex.x))*ws;
#endif
      ws=toWorldN(ws); vec3 vw=normalize(cameraPosition-wp0); ed=max(.2,length(ws-vw*dot(ws,vw))); } /* 毛片正好侧对镜头时会薄成一串断点，按看得见的那点宽度去撑 */ float q=px/(sl*ed)*min(1.,(1.-v)*4.), q0=px/max(length(aSide.xyz)*ed,1e-6); sv*=max(1.,q); if(v<.9&&v>.0) q0*=pow(1.-v,.6); q0=max(q0,1.); sv*=smoothstep(-.12,.12,(vFz.z>.5?mix(1.1,1.5,uAge):1.5)/q0-(pk-.72)*2.5+.12); vDk.z=min(1.,1.3/q0); } p+=sv; if(aGr.w>1.5){ vec3 nl=n; float ks=aRoot.x<0.?uShut.y:uShut.x, th=aRoot.x<0.?uShut.w:uShut.z; vec3 el=vec3(abs(aRoot.x),aRoot.yz)-uEy.xyz; float az=atan(el.x,max(dot(el,vec3(0.,sin(th),cos(th))),1e-5)), ke=mix(1.,1.-smoothstep(.62,.98,az),ks);
      /* 合上时：眼缝两头以外的睫毛收掉（它们长在眼球侧面，睁着时藏在眶里，一合上就横着戳到鬓毛和耳朵），剩下的别往两边撇，梢朝下弯 */ vec3 hd=p-aRoot; hd.x*=1.-.75*ks; hd+=vec3(0.,-cos(th),sin(th))*L*uv.y*uv.y*.55*ks; p=aRoot+hd*ke; p+=flat_(aRoot,nl,1.)+nl*(L*uv.y*.34+uEy.w*.075*smoothstep(0.,.12,uv.y))*ks*ke; /* 闭上眼，睫毛梢往外翘一点，别一截截埋进下眼皮里 */ }`,
  decl: LENG + 'uniform vec4 uHz; uniform float uCoat; uniform vec3 uTipC, uPale, uSkin; uniform float uGrey, uAge, uFrost; varying vec3 vDk; varying vec3 vFz;',
  surf: `float st=vnoise(vec3(p.x*900.,p.y*60.,p.z*900.)); vec3 c=mix(s.col,uTipC,smoothstep(.1-.3*uCoat,1.-.35*uCoat,uv.y)*(.75+.1*uCoat)); c=mix(c,uPale*(.8+.4*uv.y),vFz.x*.8); c=mix(c,vec3(dot(c,vec3(.3,.5,.2)))*vec3(1.62,1.64,1.68)+.16,uGrey*(1.-step(1.5,vDk.x))); c*=mix(1.,.34,min(vDk.x,1.)*(1.-uGrey*.9)); c=mix(c,vec3(.022,.012,.008),step(1.5,vDk.x)); c*=(.8+.25*st)*mix(vDk.y,1.,uGrey*(.35+.4*uCoat))*(1.1+.3*uGrey); c*=mix(mix(.6+.25*uGrey,1.,vFz.y),1.,smoothstep(0.,.35,uv.y)); c=mix(c,uSkin*.86*vDk.y,mix(min(1.,vFz.y*1.6),vFz.y,uAge)*(1.-(.75-.45*uCoat*(1.-uAge))*smoothstep(0.,.9,uv.y))); /* 发际的绒从肤色里长出来，到梢上才是毛色 */
    c=mix(c,vec3(.74,.82,.92),uFrost*.6*smoothstep(.3,1.,uv.y+st*.4)); s.col=c; s.rough=.68; s.sss=c*mix(vec3(.4,.26,.16)*(1.-.8*min(vDk.x,1.)),mix(vec3(.2),vec3(.26,.23,.19),uCoat),uGrey); float far=mix(vDk.z,1.,uGrey); s.sss*=far*(1.+uCoat*.9*(1.-uGrey)); /* 细绒是透光的：逆着太阳看是亮的，不是一把黑刷子 */ s.rim=.8*far*(1.-.7*min(vDk.x,1.)*(1.-uGrey))*mix(mix(.75,.26,vFz.z),1.-.86*uCoat,uAge); /* 小时候毛细，冷光一勾边，一根根都成了白点子，脸周一圈黑白相间 */`,
  // 近看的白毛：夜里的补光是蓝的，毛缝里一层层叠下去就成了一簇蓝黑硬刺。按亮度拉回暖灰，暗处再垫一点底
  fin: `${RR}vec3 hq=(vPos-vec3(0.,uHz.z,0.))/uHz.x; float ck=smoothstep(.1,-.12,hq.y)*smoothstep(-.6,-.5,hq.y)*smoothstep(-.3,.0,hq.z); outgoingLight=leng(outgoingLight,totalEmissiveRadiance,S.col,rr,.5+.15*ck,.06+.36*ck,(1.-uCoat)*(1.-smoothstep(0.,.4,uFrost)));` + 'if(uCoat>0.){ float wk=uCoat*uGrey, l=dot(outgoingLight,vec3(.3,.55,.15)); outgoingLight=mix(outgoingLight,vec3(1.05,.99,.90)*l,wk*.72)+vec3(.060,.055,.049)*diffuseColor.rgb*wk; }',
});
  // 每根毛片的朝向是随机转的，双面材质会把背面的法线翻过去，一半的毛就成了黑线。毛没有“背面”，不许翻
  const base = m.onBeforeCompile; m.onBeforeCompile = (x) => { base(x); x.fragmentShader = x.fragmentShader.replace('#include <normal_fragment_begin>', '#undef DOUBLE_SIDED\n#include <normal_fragment_begin>'); }; const key = m.customProgramCacheKey; m.customProgramCacheKey = () => key() + '|单面法线'; return m; };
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
  const M = d.meta, u = M.u, H = o.height || M.H, k = H / 0.85, J = d.joints, geos = { ...d.geos }, eb = J.browL, fineHand = geos.handN, fineNail = geos.jiaN; delete geos.handN; delete geos.jiaN; for (const n of ['lidUL', 'lidUR', 'lidDL', 'lidDR']) if (geos[n]) geos[n].setAttribute('uv', new THREE.BufferAttribute(new Float32Array(geos[n].attributes.position.count * 2).fill(n[3] === 'U' ? 1 : 0), 2)); /* lidId */ // 特写手另放：coat() 点名才造才亮
  const body = K.bodyMat({ color: o.color ?? 0x9c602c, pale: o.pale ?? 0xe8c698, skin: o.skin ?? 0xffc4a4, blush: o.blush ?? 0xe0705a, artDecl: LENG + 'uniform float uCoat; uniform vec4 uShut; float gLip=0., gFc=0.;', artSkin: 'if(uCoat>0.){ fc=mix(fc*(1.+.5*uCoat*(1.-uGrey)),mix(uPale*vec3(.78,.74,.8),vec3(.56,.55,.54),uGrey)*(.75+.4*st),uCoat*.86); sk=mix(sk,vec3(.50,.47,.44)*(.8+.3*st),uCoat*uGrey*.75*smoothstep(.0,.35,bk.z)*step(hf.y,-.5)); } /* 换真毛的特写：底色跟毛丝靠近，毛缝里才不是一道道黑 */ if(hf.z>.06) n.y-=1.6*(1.-smoothstep(.025,.05,length(vec2(max(abs(hf.x)-.128,0.),hf.y+.285)))); /* 唇缝里落不进霜，不然是一粒白牙；n 只在这段里用，不影响打光 */ fc=mix(fc,sk*vec3(1.,.84,.64),(1.-fk)*.75); { float ed=length(vec3(abs(hf.x)-.178,hf.y,hf.z-.212)), ez=(1.-smoothstep(.16,.2,ed))*step(.05,hf.z)*(1.-uAge); n.y-=1.4*(1.-smoothstep(.17,.27,ed))*step(.05,hf.z)*(1.-uAge); /* 眼眶上不落霜 */ gFc=smoothstep(.05,.14,hf.z)*(1.-uAge*.5)*step(hf.y,.5)*step(-.6,hf.y); gLip=step(.06,hf.z)*(1.-smoothstep(.75,1.15,length((hf-vec3(0.,-.31,.3))/vec3(.27,.16,.3)))); sk/=mix(vec3(1.),mix(vec3(.55,.32,.28),vec3(1.),smoothstep(.2,.95,bk.x)),ez*mix(.82,1.,hf.x<0.?uShut.y:uShut.x)); } /* 眼皮跟脸接的那圈沟别太黑，黑了闭上眼就像扣了个球 */' /* 毛稀的地方底下透的是皮肤，不是一块涂上去的棕 */, artEnd: '{ float sh=(hf.x<0.?uShut.y:uShut.x)*(1.-uAge), ed=length(vec3(abs(hf.x)-.178,hf.y,hf.z-.212)), rg=(1.-smoothstep(.165,.23,ed))*step(.05,hf.z)*sh; s.ao=mix(s.ao,2.5,rg); s.sss*=1.-.6*rg; /* 闭着眼时眼眶那圈沟是平的，不黑也不红 */ float ri=(1.-smoothstep(.155,.18,ed))*(1.-uAge)*(1.-sh); s.ao=mix(s.ao,3.2,ri); s.sss*=1.-.9*ri; { float lq=lengOf(uKeyCol)*(1.-uTint.a)*(1.-smoothstep(0.,.4,uFrost)); s.col*=mix(1.+.5*ri,1.-.55*ri,lq); s.rim*=mix(1.,smoothstep(.165,.24,ed),lq*step(.05,hf.z)); } /* 冷光底下这一窄条补亮了就是一圈眼镜框：改成一道细暗线，眼眶周围也不吃轮廓光 */ /* 睁着眼仰脸时，眼皮与眶沿之间会露出眶里那一窄条：给它补上天光，是一道浅褶，不是黑缝 */ }',
    // 唇周的透红跟着受光走：背着光的那半张脸还红，就成了抹花的口红
    // 主光照没照到这一点自己再查一次影子图（引擎里那个 gKeySh 目前恒为 1）；脸在影子里就不透光，唇周在明暗交界处再收一半
    fin: `${RR}if(gFc>0.){ vec3 vk=normalize(vViewPosition); float n2=dot(inverseTransformDirection(normal,viewMatrix),uKeyDir), w2=smoothstep(-.7,.15,n2)*(1.-smoothstep(-.05,.75,n2)), b2=pow(saturate(dot(-inverseTransformDirection(vk,viewMatrix),uKeyDir)*.5+.5),5.)*(1.-bAo*.6), k2=mix(1.,mix(.3,1.,gKeySh),smoothstep(.06,.34,abs(n2+.06))), ks=1.;
#if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
      { DirectionalLightShadow ds=directionalLightShadows[0]; ks=receiveShadow?getShadow(directionalShadowMap[0],ds.shadowMapSize,ds.shadowIntensity,ds.shadowBias,ds.shadowRadius,vDirectionalShadowCoord[0]):1.; }
#endif
      ks=mix(1.,ks,smoothstep(-.3,.3,n2)); outgoingLight-=S.sss*uKeyCol*(w2*.32+b2*.28)*(.35+.65*bAo)*k2*(1.-mix(mix(.68,.12,gLip),1.,ks)*mix(1.,mix(.45,1.,smoothstep(-.1,.35,n2)),gLip))*gFc; } outgoingLight=leng(outgoingLight,totalEmissiveRadiance,S.col,rr,.5,.22,(1.-uCoat)*(1.-smoothstep(0.,.4,uFrost)));`,
    face: [0, M.cy, 0, u], heart: true, chestP: [0, J.chest[1], 0.07 * k], cheekP: [0.05 * k, J.mouthL[1], J.mouthL[2] * 0.8] });
  const eye = K.eyeMat({ iris: o.iris ?? 0x7a3d12, r: o.irisR ?? 0.75, pupil: o.pupil ?? 0.42, sclera: 0xd9c8b8, uniforms: { uStreak: { value: 0 }, uGl: { value: new THREE.Vector3() }, uLdL: { value: new THREE.Vector4(0, 1, 0, -9) }, uLdR: { value: new THREE.Vector4(0, 1, 0, -9) } }, decl: 'uniform float uStreak; uniform vec3 uGl; uniform vec4 uLdL, uLdR; float gER=0.;',
    // 眼珠最外一圈贴着眼皮，轮廓光在清漆上一蹭就是一道白弧，像眼镜边。这一圈只留漫反射
    fin: 'if(gER>0.) outgoingLight=mix(outgoingLight,min(outgoingLight,reflectedLight.directDiffuse+reflectedLight.indirectDiffuse+totalEmissiveRadiance),gER);',
    // 下眼皮贴着眼珠的地方：一线泪光，往上一小截是眼皮的影子。没有这两样，眼皮就像一条带子横在玻璃球前面
    art: 'vec4 pl=p.x>0.?uLdL:uLdR; float dl=dot(wp,pl.xyz)-pl.w; s.col*=mix(.4,1.,smoothstep(.0002,.0045,dl)); float ts=smoothstep(.0002,.0005,dl)*(1.-smoothstep(.0007,.0014,dl)); s.col=mix(s.col,vec3(.42,.2,.17),ts*.6); s.rim*=1.-smoothstep(.6,.85,r); gER=smoothstep(.74,.9,r);' + /* 眼珠边上不吃轮廓光，不然眼皮里头亮一圈，像戴了眼镜 */
      // uStreak：眼珠里映着流星雨——几条细亮线从左上划到右下，一条接一条（3-5 用，w.u('uStreak', k)；默认 0）
      'if(uStreak>0.){ vec2 sd=vec2(.86,-.51); float al=dot(uv,sd), ac=dot(uv,vec2(.51,.86)), sk=0.; for(int i=0;i<6;i++){ float fi=float(i), hh=fract(sin(fi*12.9898+4.1)*43758.5), tt=uTime*(.62+.5*hh)+hh*7., cy=floor(tt), h2=fract(sin(cy*7.31+fi*3.7)*917.3), hd=mix(-1.5,1.9,fract(tt)), o=(h2-.42)*1.25+.02*fi, bk0=hd-al; sk+=step(0.,bk0)*exp(-bk0*3.6)*(1.-smoothstep(.012,.034,abs(ac-o)))*(.5+.5*hh); } s.emit+=vec3(.62,.84,1.)*sk*uStreak*(1.-smoothstep(.80,.95,length(uv))); }',
    // 老了的眼神光画在瞳仁上，不画在画面固定的方位上：侧面机位里，照旧画法那一点会落到外眼角的眼白上，成了一块刺眼的亮斑。uGl.xy 由 commit 按镜头方位算
    glint: 'gl-=.29*smoothstep(.988,.996,dot(nv,normalize(vec3(.3,-.26,.91)))); /* 一个主光、一个弱的就够：弱的让给场景里的灯自己照出来 */ gl=mix(gl,2.1*(1.-smoothstep(.058,.088,length(uv-uGl.xy)*mix(1.,.8,uGl.z))),uGl.z);' }), lid = K.lidMat({ color: o.lid ?? 0xf0ac90, sss: 0x6a2010, line: 0x1a0a06, rim: 0.12, uniforms: { uAge: body.userData.u.uAge, uEy: { value: new THREE.Vector4(...J.eyeL, M.eyeR) }, uShut: { value: new THREE.Vector4() }, uShD: { value: new THREE.Vector2() } }, decl: LENG + 'uniform float uAge; uniform vec4 uEy; uniform vec4 uShut;', fin: `${RR}outgoingLight=leng(outgoingLight,totalEmissiveRadiance,S.col,rr,.5,.06,1.-smoothstep(0.,.4,uFrost));`, vdecl: FLAT,
    // 闭上的眼皮不能还是半个球：越往正前方越往里压，最鼓处压掉三成多，四周接着眼眶不动。uShut：xy 左右眼闭了几成，zw 左右上眼皮此刻转了多少弧度（用来找“现在朝前的”是哪一块）
vert: 'p+=flat_(p,n,uv.x);', // uv.x：1 上眼皮 0 下眼皮（几何上另写的，见 lidId）
    // 睑缘：雕刻里两片眼皮是用平面切出来的，切口生硬。按离切口多远把法线掰圆，再给一线湿润的粉红；两个法向量是切面在静止姿态里的朝向（见 sculpt/chars/xiaohou.mjs 的 nU nD，随 14°、7° 转过）
    // 老了眼皮上叠几道软褶：绕着眼球横着走，跟脸上的眼袋、笑纹接成一家
    lidArt: `{ vec3 e=vec3(abs(p.x),p.yz)-uEy.xyz; float mx=p.x<0.?-1.:1.; vec3 nd=vec3(-.0979,.755,.6484); float dl=.05*uEy.w-dot(e,nd), isD=1.-step(.5,uv.x), low=isD; float z=uEy.w*.085, r1=clamp(1.-dl/z,0.,1.)*low; s.g-=vec3(nd.x*mx,nd.yz)*r1*r1*1.5; float wt=smoothstep(.15,.9,r1); s.col=mix(s.col,s.col*vec3(1.02,.62,.58),wt*.75); s.rough=mix(s.rough,.4,wt); s.rim*=1.-wt; s.sss*=1.+wt*.5;
      // 湿润的暗眼线：贴着眼珠的那道内沿压成深褐，不留亮边（亮边一圈，看着像戴了眼镜）。闭上时上下眼皮合成一道粗线，中间粗、两头细
      vec3 nu=vec3(.0547,-.7556,.6527); float du=uEy.w*.05-dot(e,nu), nw=1.-uAge*.75; float sh=p.x<0.?uShut.y:uShut.x; n.y-=1.5*(1.-uAge); /* 眼皮上不落霜：睫毛根一直在动，落了就是一圈白边 */ s.col*=mix(vec3(1.),mix(vec3(.62,.50,.47),vec3(.90,.84,.82),smoothstep(0.,uEy.w*.42,du)),(1.-isD)*(1.-sh)*nw); /* 睁着的上眼皮在眉骨的影子里，越近睫毛越深 */ float ln=(1.-smoothstep(uEy.w*.02,uEy.w*.085,isD>.5?dl:du))*nw; s.col=mix(s.col,vec3(.07,.022,.014),ln*.82); s.rough=mix(s.rough,.3,ln); s.sss*=1.-ln*.9;
      if(sh>.4){ float ex=abs((e.x/uEy.w)-.06)/1.02, wd=uEy.w*mix(.135,.055,ex*ex); float f=dl/wd, aa=fwidth(f)+.02; float cl=(1.-smoothstep(1.-aa,1.+aa,f))*isD*smoothstep(.4,.9,sh)*(1.-smoothstep(.97,1.06,ex)); s.col=mix(s.col,vec3(.05,.016,.012),cl*nw); s.rough=mix(s.rough,.45,cl); s.sss*=1.-cl*nw; } }
      if(uAge>0.){ vec3 e=(vec3(abs(p.x),p.yz)-uEy.xyz)/uEy.w; float an=atan(e.y,e.z), w=0.; an+=(vnoise(e*3.1)-.5)*.16+.10*e.x*e.x; for(int i=0;i<3;i++){ float k=float(i), a=(an-(an>0.?.98+.2*k:-.86-.2*k))/(.036+.008*k), b=abs(a)-2.; w+=(.9-.2*k)*(exp(-a*a)-.36*exp(-b*b)); } w*=uAge*(1.-smoothstep(.75,1.1,abs(e.x)))*(1.-bk.z);
      s.col*=mix(vec3(1.),vec3(1.,.86,.80),uAge*.8); s.col*=mix(vec3(1.),vec3(.74,.5,.45),clamp(w,0.,1.)*.6); s.h=-w*.00045; } ` }), nail = K.lidMat({ color: o.nail ?? 0xf6c2a6, sss: 0xc87048, rim: 0.15 }); // 指甲：小孩的，半透明的浅褐；不吃轮廓光，不然逆光里是一片灰蓝
  // 引擎远了会按静止形状自动减面，不知道嘴要张：两片唇贴着的时候看上去是一整块，减完一张嘴，嘴角就冒出一粒白牙或一团黑。给它一份“嘴张开、嘴角放大”的形状去减，那里的三角就留得住。
  // 整体缩到三分之一，是抵掉引擎给这种替身加的五倍余量，别处只比原来略细一点
  // 长毛的地方，身子往里收一毫多：引擎远了会把身子减面，减粗的面一鼓出来就从短毛里顶出一块光板
  if (!geos.body.userData.sunk) { const g = geos.body, P = g.attributes.position, N = g.attributes.normal, B = g.attributes.bake; g.userData.sunk = true; for (let i = 0; i < P.count; i++) { const x = Math.abs(P.getX(i)), q = (0.0015 + 0.008 * Math.exp(-(((P.getX(i)) / (0.09 * k)) ** 4 + ((P.getY(i) - J.neck[1] + 0.06 * k) / (0.1 * k)) ** 4)) * (P.getZ(i) > 0 ? 1 : 0)) * k * smooth((B.getZ(i) - 0.7) / 0.3) * (1 - smooth((x - Math.abs(J.handL[0]) + 0.1 * k) / (0.05 * k))); if (q > 0) P.setXYZ(i, P.getX(i) - N.getX(i) * q, P.getY(i) - N.getY(i) * q, P.getZ(i) - N.getZ(i) * q); } }
  if (!geos.body.userData.pose) { const g = geos.body, P = g.attributes.position, sI = g.attributes.skinIndex, sW = g.attributes.skinWeight, jw = d.bones.indexOf('jaw'), a = new Float32Array(P.count * 3), q = u / 0.28, c = J.mouthL;
    for (let i = 0; i < P.count; i++) { const x = P.getX(i), sx = x < 0 ? -1 : 1; let j = 0; for (let n = 0; n < 4; n++) if (sI.array[i * 4 + n] === jw) j += sW.getComponent(i, n); const X = x * sx - c[0], Y = P.getY(i) - c[1], Z = P.getZ(i) - c[2], w = 5 * Math.exp(-(X * X + Y * Y + Z * Z) / (0.016 * q * 0.016 * q));
      /* 眼眶那道沿也照样放大：减粗了，靠鼻子那头就缺出一个个黑三角 */ const ex = x * sx - J.eyeL[0], ey = P.getY(i) - J.eyeL[1], ez = P.getZ(i) - J.eyeL[2], v = 2.2 * Math.exp(-(((ex * ex + ey * ey + ez * ez) / (M.eyeR * M.eyeR * 1.7)) ** 3)); /* 整颗头也放大一倍多：身子还能省，脸和耳朵不能，减粗了鼻孔、下巴、眼角先没 */ const hh = 1.3 * smooth((P.getY(i) - M.cy + 0.62 * u) / (0.25 * u));
      a[i * 3] = 0.34 * (x + sx * (X * w + ex * v) + x * hh); a[i * 3 + 1] = 0.34 * (P.getY(i) + Y * w + ey * v - 0.03 * q * j + (P.getY(i) - M.cy) * hh); a[i * 3 + 2] = 0.34 * (P.getZ(i) + Z * w + ez * v + P.getZ(i) * hh); }
    const p = new THREE.BufferGeometry(); p.setAttribute('position', new THREE.BufferAttribute(a, 3)); p.setAttribute('normal', g.attributes.normal); p.setIndex(g.index); g.userData.pose = p; }
  // 毛流：头上从脸往后梳，四肢顺着肢体往下，尾巴顺着尾巴
  // 体形的尺寸走 uniform（uHz = 头大小, 身量, 头心高, 0），大小猴子共用一个着色程序
  const comb = `(p.z<-.56*uHz.x||(p.z<-.09*uHz.y&&p.y<uHz.z-.55*uHz.x))?vec3(0.,.55,-1.):(p.y>uHz.z-.5*uHz.x?normalize(vec3(p.x*2.2,p.y-uHz.z+.02*uHz.x,-.42*uHz.x))+vec3(0.,-.35,0.):(abs(p.x)>.1*uHz.y?vec3(sign(p.x)*.8,-1.,-.25):vec3(p.x*3.,-1.,-.12)))`;
  geos.fur = K.furOn(geos.pelt, body, { length: o.fur ?? 0.024 * k, layers: Math.min(23, Math.round(Q.fur * 1.6)), density: o.density ?? 760, tip: o.furTip ?? 0xf2cf94, decl: 'uniform vec4 uHz; uniform float uAge; uniform vec3 uSkin;' + K.HAIRLINE, frag: LENG, fin: `${RR}vec3 hq=(vPos-vec3(0.,uHz.z,0.))/uHz.x; float ck=smoothstep(.1,-.12,hq.y)*smoothstep(-.6,-.5,hq.y)*smoothstep(-.3,.0,hq.z); outgoingLight=leng(outgoingLight,totalEmissiveRadiance,S.col,rr,.5+.15*ck,.06+.36*ck,1.-smoothstep(0.,.4,uFrost));`, uniforms: { uHz: { value: new THREE.Vector4(u, k, M.cy, 0) }, uAge: body.userData.u.uAge, uSkin: body.userData.u.uSkin }, mask: 'bk.z*hairLen((p-vec3(0.,uHz.z,0.))/uHz.x,uAge)', comb, lean: 0.74, clump: 0.26, faceGLSL: `{ vec3 hf=(p-vec3(0.,uHz.z,0.))/uHz.x; s.ao*=1.+.8*uAge*smoothstep(-.28,-.38,hf.y)*smoothstep(-.62,-.5,hf.y)*smoothstep(.1,.2,hf.z); { float rg=(1.-uAge)*smoothstep(-.3,0.,hf.z)*(1.-smoothstep(.5,1.1,heartD(hf,0.)))*step(-.6,hf.y); s.ao=mix(s.ao,1.,.5*rg); s.col*=1.+.5*rg*(1.-h); } /* 脸周一圈的毛根别黑：冷光下一黑就是灰白毛夹黑缝 */ s.col/=mix(1.,mix(uFk.y,1.12,smoothstep(0.,.85,h)),fine*.65); s.ao=mix(s.ao,1.,fine*.55); s.col*=1.+uAge*fine*(.35+.5*smoothstep(-.28,-.38,hf.y)*smoothstep(.1,.2,hf.z)); /* 老了短毛也是白的，别在发际留一圈灰 */ float es=smoothstep(.155,.225,length(vec3(abs(hf.x)-.178,hf.y,hf.z-.212))); { vec2 eo=vec2((abs(hf.x)-.31)/.07,(hf.y+.07)/.08); es*=1.-.5*exp(-dot(eo,eo)); } s.col*=mix(.42,1.,es); s.rim*=es*mix(.6,1.,uAge); s.sss*=es; float cv=hairCov(hf,uAge); if(hf.z<.06||hf.y<-.6) cv=smoothstep(.03,.34,vFl+(vnoise(p*150.)-.5)*.12); /* 手腕、脚背、耳根：同样一根根地稀下去 */ if(cv<1.){ float ck=smoothstep(0.,.8,cv); s.col=mix(uSkin*(.8+.12*t.g),s.col,ck); s.sss=mix(uSkin*vec3(.4,.15,.1),s.sss,ck); s.ao=mix(1.,s.ao,ck); /* 贴着皮肤的绒是半透明的，颜色也还是皮肤的，毛色到外头才上来；不硬裁 */ s.a*=h<.001?smoothstep(.5,1.,cv):smoothstep(-.24,.24,cv-.1-t.g*.8)*smoothstep(.08,.7,cv); if(s.a<.03) discard; } }`, wind: 0.8, rim: 0.85, dark: 0.42,
    // 毛一短，粗丝就成了一粒粒的鳞片：短毛处换两倍细的丝，根梢明暗也收窄，看上去才是绒
    strandGLSL: `float fine=1.-smoothstep(.2,.62,vFl); if(fine>0.){ vec3 q2=q*2.1+.13; t=mix(t,texture2D(uFurT,q2.zy)*w.x+texture2D(uFurT,q2.xz+.37)*w.y+texture2D(uFurT,q2.xy+.71)*w.z,fine); }`, roughness: 0.82, spec: 0.7 }); const furU = geos.fur.material.userData.u.uFur.value, fur0 = furU.clone(); const pelt = geos.pelt; delete geos.pelt;
  const tm = tuftMat(body, { hz: geos.fur.material.userData.u.uHz, tip: o.furTip ?? 0xf6d8a4, shut: lid.userData.u.uShut, ey: lid.userData.u.uEy }), rnd = (R, a, b) => a + (b - a) * R(), sg = (x) => (x < 0 ? -1 : 1);
  const style = o.tufts || {
    // 眉：小时候是两撇淡淡的短毛；老了成长寿眉：眉头短而蓬、往上挑，眉尾那几缕越过眼角垂下来，不挡眼睛
    brow: (r, R) => { const m = sg(r.x), out = r.t, tail = smooth((out - 0.45) / 0.55), len = u * (0.13 + 0.05 * out + 0.27 * tail) * rnd(R, 0.75, 1.1); return { len, dir: [m * (0.55 + 0.75 * out), 0.8 - 0.55 * out + rnd(R, -0.15, 0.15), 0.42 - 0.1 * out], dir2: [m * (0.95 - 0.1 * tail), 0.1 - 0.85 * tail, 0.12 - 0.85 * tail], w: u * rnd(R, 0.0017, 0.0024), n: 6, ny: 2, spread: u * 0.011, young: (0.078 + 0.018 * out) / (0.13 + 0.05 * out + 0.27 * tail), old: 1, sag: 0.12 + 0.3 * tail, dark: 1 }; },
    lash: (r, R) => { const m = sg(r.x), l0 = 0.016 + 0.045 * r.t, l1 = 0.02 + 0.042 * r.t; return { len: u * l1, lift: 0.0026 * k, dir: [r.n[0] + m * r.t * 0.35, r.n[1] * 0.5 - 0.35, r.n[2]], dir2: [r.n[0] + m * r.t * 0.9, 0.12, r.n[2] * 0.9], w: u * 0.0032, young: 1, old: (0.7 * l0) / l1, sag: 0, dark: 2 }; }, // 根要露在下眼皮外头，闭上眼才是一排，不是断续几根
    cheek: (r, R) => ({ len: u * rnd(R, 0.1, 0.2), dir: [r.n[0] * 0.9, -0.5 + r.n[1] * 0.4, -0.8], dir2: [r.n[0] * 0.5, -0.9, -0.7], w: u * rnd(R, 0.002, 0.0028), n: 5, spread: u * 0.014, young: 0.8, old: 1.7, sag: 0.3, dark: 0.3 }),
    ear: (r, R) => ({ len: u * rnd(R, 0.05, 0.1), dir: [sg(r.x) * 0.8, (r.y - M.cy) / u * 4 + 0.35, -0.6 + rnd(R, -0.2, 0.2)], w: u * rnd(R, 0.0018, 0.0026), n: 4, ny: 2, spread: u * 0.012, young: 0.52, old: 1.5, sag: 0.05, dark: 0.6 }),
    crown: (r, R) => ({ len: u * rnd(R, 0.12, 0.26), dir: [r.x / u * 1.6 + rnd(R, -0.35, 0.35), 1, rnd(R, -0.1, 0.45)], dir2: [r.x / u * 2.5 + rnd(R, -0.5, 0.5), 0.35, -0.7 + rnd(R, -0.3, 0.3)], w: u * rnd(R, 0.002, 0.0028), n: 5, spread: u * 0.014, young: 1, old: 0.9, sag: 0.1 }),
    // 须：小时候没有；老了从下巴铺下来，中间长两边短，收成一个尖。先分成二十来绺，绺里再散成细丝
    beard: (r, R) => { const cx = r.x / u, e = Math.min(1, Math.abs(cx) / 0.21), q = Math.round(cx * 26 + rnd(R, -0.8, 0.8)), len = u * (0.66 - 0.4 * e * e) * rnd(R, 0.72, 1.06), tx = q / 26 * 0.55 + 0.012 * Math.sin(q * 5.1); return { len, dir: [cx * 2.2, -0.8, 0.75 + rnd(R, -0.2, 0.2)], dir2: [0, -1, -0.15], to: [(tx + rnd(R, -0.014, 0.014)) * u, r.y - len, r.z + u * (0.07 + 0.05 * Math.sin(q * 2.3) + rnd(R, -0.015, 0.015) - 0.1 * r.t)], w: u * rnd(R, 0.002, 0.003), n: 5, spread: u * 0.02, young: 0, old: 1, sag: 0.25, nor: [cx * 2 + rnd(R, -0.3, 0.3), 0.45, 0.9 - 0.4 * r.t] }; },
    chest: (r, R) => ({ len: u * rnd(R, 0.07, 0.14), dir: [r.x / u * 1.6 + rnd(R, -0.3, 0.3), -0.9, 0.55], dir2: [-r.x / u * 0.9 + rnd(R, -0.3, 0.3), -1, -0.25], w: u * rnd(R, 0.002, 0.0028), n: 5, spread: u * 0.014, young: 0.4, old: 1.6, sag: 0.1, dark: 0.95 }),
  };
  geos.rong = faceHair(pelt, { cy: M.cy, u, fur: o.fur ?? 0.024 * k }); geos.tuft = tufts(M.roots || [], style);
  const mats = { body, nails: nail, eyeL: eye, eyeR: eye, lidUL: lid, lidUR: lid, lidDL: lid, lidDR: lid, teethU: K.mouthMat(0xd8b890), tongue: K.mouthMat(0xb0504a), tuft: tm, rong: tm }; mats.teethD = mats.teethU;
  const cloths = {}; if (o.blanket !== false) cloths.tanzi = blanketCloth(J, H, k);
  const tp = tips(J), sockets = { lap: { bone: 'hips', pos: [0, J.hips[1] + 0.0 * k, 0.21 * k] }, shoulderTop: { bone: 'chest', pos: [0, J.neck[1], -0.02 * k] } }; for (const s of 'LR') { sockets['thumbTip' + s] = { bone: `thumb${s}2`, pos: tp[`thumb${s}2`] }; sockets['indexTip' + s] = { bone: `index${s}2`, pos: tp[`index${s}2`] }; }
  const base = ['tail', 'body', 'fur', 'tuft', 'nails', 'eyeL', 'eyeR', 'lidUL', 'lidUR', 'lidDL', 'lidDR', 'teethU', 'teethD', 'tongue'];
  const w = new Actor(stage, { name: o.name || 'hou', joints: J, geos, mats, height: H, headH: H / M.heads, seed: o.seed, body: { hips: 0.1, spine: 0.098, chest: 0.085, neck: 0.05, arm: 0.038, fore: 0.038, leg: 0.062, shin: 0.042 },
    sockets, parts: { tuft: { cast: true }, rong: { cast: false }, nails: { cast: false }, teethU: { cast: false }, teethD: { cast: false }, tongue: { cast: false } }, strands: { tail: { bones: TAIL } }, cloths, looks: { young: base, blanket: [...base, 'tanzi'] }, defaultLook: 'young', moods: MOODS, face: { lidClose: 64, lidCloseD: 16, brow: 30, jaw: 24, ...o.face } });

  for (const n of ['lidUL', 'lidUR', 'lidDL', 'lidDR']) w.parts[n].userData.lod = false; // 眼皮才几百面，减了就起棱
  w.parts.tuft.userData.lod = false; // 毛束的宽度在着色器里才撑开，几何上是零面积，减面器会当废面删掉
  // 脸周的细毛 rong 跟着 tuft 一起藏一起现；脸在画面里多大就画多少根，远了不画
  for (const n of ['rong']) w.parts[n].userData.lod = false; const nR = geos.rong.index.count;
  /** 手腕到肘换上一根根的真毛，给手腕贴着镜头的特写用（1-1、8-6），每帧都要点名，配 hide('fur')。side 'L'|'R'；第一次用时才造。壳层毛退成底下一层短绒 */
  w.coat = function (side = 'L') {
    const m = side === 'L' ? 1 : -1, W = J['hand' + side], E = J['fore' + side], n = 'coat' + side; let q = this.parts[n]; tm.userData.u.uCoat.value = 1;
    if (!q) { q = this.addPart(n, armHair(fineHand ? skinOf(geos.body, fineHand, m, E, W, 0.051 * k) : geos.body, { E, W, k, m, fur: o.fur ?? 0.024 * k, u }), tm, { cast: false }); q.userData.lod = false; }
    q.visible = true; if (!fineHand) return this;
    if (!this.parts['handN' + side]) for (const [a, g, mt] of [['handN', fineHand, body], ['jiaN', fineNail, nail]]) { const x = this.addPart(a + side, m > 0 ? g : mirror(g), mt, { cast: a === 'handN' }); x.userData.lod = false; }
    this.parts['handN' + side].visible = this.parts['jiaN' + side].visible = true; for (const a of ['body', 'nails']) this.parts[a].geometry = cut(geos[a], m, E, W, a === 'body' ? -0.25 : -0.2, 0.051 * k); return this;
  };
  // 眼神光：从正对镜头的那一点往左上挪，再收进虹膜里。老了以后眼珠不该像玻璃球，灯在上面的反光收掉大半，只留这一点
  const gl = eye.userData.u.uGl.value, EC = eye.clearcoat, vA = new THREE.Vector3(), vB = new THREE.Vector3(), qe = new THREE.Quaternion(), qg = new THREE.Quaternion();
  const glint = (s) => { const g = smooth(A.grow); gl.z = g; eye.clearcoat = EC * (1 - 0.88 * g); eye.specularIntensity = 1 - 0.92 * g; if (!g || !s) return; const q = w.rot[INDEX.eyeL]; w.root.matrixWorld.decompose(vA, qe, vB); qe.multiply(qg.set(q[0], q[1], q[2], q[3])).invert();
    vA.copy(s.camPos).sub(w.point('eye')).normalize().applyQuaternion(qe); vB.subVectors(s.camLook, s.camPos).cross(s.camUp).normalize().applyQuaternion(qe); let x = vA.x * 0.5 - vB.x * 0.15, y = vA.y * 0.5 - vB.y * 0.15 + 0.2; const l = Math.hypot(x, y), m = 0.46; if (l > m) { x *= m / l; y *= m / l; } gl.x = x; gl.y = y; };
  const seen = (c) => { const s = c?.stage; if (!s) return 0; const e = w.point('head'), d = Math.max(0.05, e.distanceTo(s.camPos)); return (s.post.h / s.post.hh / 2 / Math.tan((s.fov * Math.PI) / 360) / d) * u * w.w.sc; };
  // —— 默认站姿换成猴子的；走路自带屈膝
  const P0 = Actor.prototype, A = { grow: 0, us: 1, wink: { L: 0, R: 0 }, shiver: 0 };
  w.pose = function (p, q) { return P0.pose.call(this, p === 'stand' ? 'houStand' : p === 'sit' ? 'houSit' : p === 'squat' ? 'houSquat' : p, q); };
  w.gait = function (n, dist, g = {}, q) { return P0.gait.call(this, n, dist, { ...(n === 'walk' ? { crouch: -0.17, lean: 13, spine: 13, head: -20, wide: 0.05, toe: 20, stride: 1.35, sway: 0.075, roll: 7, armF: [0.18, -0.7, 0.52], armB: [0.26, -0.88, 0.0] } : {}), ...g }, q); };
  w.scale = function (s) { A.us = s; this.w.sc = s * (1 + (o.oldScale ?? 0.118) * A.grow); this.dirty = true; return this; };
  /** 年纪 0 小猴 … 1 老猴：毛灰白、长眉长须长出来、皮起皱、背驼、眼睛眯、个头 0.85→0.95 */
  w.age = function (q) { q = clamp(q); A.grow = q; const g = smooth(q); this.u('uAge', g).u('uGrey', smooth((q - 0.12) / 0.8) * 0.96); this.u('uIris', new THREE.Color(o.iris ?? 0x7a3d12).lerp(new THREE.Color(0x7a5a34), g * 0.7)); furU.x = fur0.x * (1 + 0.24 * g); furU.y = fur0.y * (1 - 0.06 * g); return this.scale(A.us); };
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
  /**
   * 尾巴绕到脚前头：从尾根垂下去，贴着地绕过一只脚的外侧，尾尖搭在两只脚前面（冷、害怕、蹲着等的时候）。
   * k 0..1；side 'L'|'R' 从哪一侧绕；写在腿与 floor() 之后，每帧点名。tail() 那套角度在这个朝向上会整根横着伸出去，绕不过来
   */
  w.wrapTail = function (q = 1, side = 'L') {
    const st = this.strands.tail, sc = this.w.sc * k, m = side === 'L' ? 1 : -1; if (!st.wrap0) { const f0 = st.follow; st.wrap0 = f0; st.follow = function () { f0.call(this); const h = this.sh?.wrap; if (!h) return; const g = this.g, n = this.n, c = h.c, P = new THREE.Vector3(g[0], g[1], g[2]), pts = [P.clone(), ...c], cv = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), L = cv.getLength(); let l = 0; for (let i = 1; i < n; i++) { l += this.seg[i - 1] * this.sc; cv.getPointAt(Math.min(1, l / L), vB); if (l > L) vB.addScaledVector(cv.getTangentAt(1), l - L); for (let j = 0; j < 3; j++) g[i * 3 + j] += (vB.getComponent(j) - g[i * 3 + j]) * h.k; } }; }
    if (q > 0) { const y = this.w.yaw, F = new THREE.Vector3(Math.sin(y), 0, Math.cos(y)), X = new THREE.Vector3(Math.cos(y) * m, 0, -Math.sin(y) * m), f = this.point('foot' + side).clone(), G = this.floorY ?? f.y, at = (x, z, up) => f.clone().addScaledVector(X, x * sc).addScaledVector(F, z * sc).setY(G + up * sc), h = this.point('hips').clone();
      st.shape({ wrap: { k: q, c: [h.addScaledVector(F, -0.13 * sc).addScaledVector(X, 0.05 * sc).setY(lerp(G, h.y, 0.5)), at(0.05, -0.08, 0.06), at(0.085, 0.01, 0.025), at(0.07, 0.105, 0.02), at(-0.01, 0.145, 0.02), at(-0.11, 0.14, 0.025), at(-0.2, 0.11, 0.045)] } }, 1 + q); }
    return this;
  };
  /** 草毯披在身上（布料解算）。k 1 裹紧 0 不披 */
  w.blanket = function (on = true) { this.cloths.tanzi?.show(!!on); return this; };
  w.reset = function () { P0.reset.call(this); for (const c of ['coatL', 'coatR', 'handNL', 'handNR', 'jiaNL', 'jiaNR']) if (this.parts[c]) this.parts[c].visible = false; this.parts.body.geometry = geos.body; this.parts.nails.geometry = geos.nails; /* 真毛只在点名的那一刻用：总复位会把所有部件都亮出来，不收就会叠在别的镜头的壳层毛上 */ tm.userData.u.uCoat.value = 0; A.grow = 0; A.us = 1; A.wink.L = A.wink.R = 0; A.shiver = 0; furU.copy(fur0); P0.pose.call(this, 'houStand'); P0.mood.call(this, '平静'); return this; };
  // 老态与单眼叠加在导演给的姿态之上：解算前临时加、解算后还原，所以写在 pose 前后都一样
  w.resolve = function () {
    if (!this.dirty || this.busy) return this; const S = this.S, keep = (this._keep ??= new Float32Array(S.length)); keep.set(S); const g = smooth(A.grow), T = this._T ?? 0;
    if (g > 0) { S[CH.spine] += 17 * g; S[CH.head] -= 11 * g; S[CH.head + 2] += 2 * g; S[CH.hips + 1] -= 0.05 * g * (S[CH.hips + 1] > -0.4 ? 1 : 0); const e = CH.expr; S[e + 3] = Math.min(1, S[e + 3] + 0.22 * g); S[e + 2] = Math.min(1, S[e + 2] + 0.05 * g * (1 - S[e + 2])); S[e + 4] *= 1 - 0.7 * g; S[e + 5] = Math.min(1, S[e + 5] + 0.14 * g); S[CH.clavL] -= 6 * g; S[CH.clavR] -= 6 * g; }
    if (A.shiver) { const q = A.shiver, t = stage_t(), j = (a, b) => Math.sin(t * a + b) * Math.sin(t * 1.7 + b); S[CH.spine + 1] += j(47, 0) * 1.3 * q; S[CH.head + 2] += j(53, 1) * 1.2 * q; S[CH.hips] += j(44, 2) * 0.004 * q; S[CH.clavL] += 3 * q; S[CH.clavR] += 3 * q; }
    P0.resolve.call(this); S.set(keep); return this;
  };
  const Q1 = qt();
  w.faceUp = function (eg, ek, T, sd, child) {
    P0.faceUp.call(this, eg, ek, T, sd, child); const h = this.rot[INDEX.head], fc = this.def.face, E = this.S, e0 = CH.expr, sm = E[e0 + 5], op = clamp(E[e0 + 6]), hu = qrot(v3(), h, [0, 1, 0]), hx = qrot(v3(), h, [1, 0, 0]);
    // 嘴角幅度比通用脸再大一点（吻部厚，权重被摊薄了）；闭嘴时下颌再抬一度半，唇缝合上
    for (const s of 'LR') { const m = s === 'L' ? 1 : -1, c = this.pos[INDEX['mouth' + s]], y = sm * (sm < 0 ? 0.05 : 0.03) * this.hd, x = Math.max(0, sm) * 0.03 * this.hd * m; for (let i = 0; i < 3; i++) c[i] += hu[i] * y + hx[i] * x; }
    qeul(Q1, -1.7 * (1 - Math.min(1, op * 8)), 0, 0); { const j = this.rot[INDEX.jaw], t = qmul(qt(), j, Q1); for (let i = 0; i < 4; i++) j[i] = t[i]; }
    // 眼睛瞪大又往上看时，上眼皮会整片缩进眶里，靠鼻子那头露出一块黑三角；抬到八度就慢慢停住，边始终埋在眉骨底下
    for (const s of 'LR') { const r = this.rot[INDEX['lidU' + s]], rel = qmul(qt(), qconj(qt(), h), r), a = 2 * Math.atan2(rel[0], rel[3]) * 57.3; if (a >= 0 || a < -90) continue; qeul(Q1, -8 * (1 - Math.exp(a / 8)) - a, 0, 0); const t = qmul(qt(), r, Q1); for (let i = 0; i < 4; i++) r[i] = t[i]; }
    for (const s of 'LR') { const q = A.wink[s]; if (!q) continue; const close = (b, a) => { const r = this.rot[INDEX[b + s]]; qeul(Q1, a, 0, 0); const t = qmul(qt(), h, Q1); for (let i = 0; i < 4; i++) r[i] += (t[i] - r[i]) * q; const l = Math.hypot(...r) || 1; for (let i = 0; i < 4; i++) r[i] /= l; }; close('lidU', fc.lidClose + 3 - 18 * (1 - smooth(A.grow))); /* 上眼皮只压到跟下眼皮刚好叠上，睫毛才正好排在那道缝上 */  close('lidD', -fc.lidCloseD - 12); /* 下眼皮往上挤一点，眼睛是笑着眯上的 */
      const m = s === 'L' ? 1 : -1, b = this.pos[INDEX['brow' + s]], c = this.pos[INDEX['mouth' + s]], up = qrot(v3(), h, [0, 1, 0]); for (let i = 0; i < 3; i++) { b[i] -= up[i] * 0.02 * this.hd * q; c[i] += up[i] * 0.022 * this.hd * q; } }
    // 眼皮闭了几成：按上眼皮实际转过的角度算，眨眼、困、闭单眼都管用。压扁眼皮时眼珠也往里收一截，不然角膜会顶穿；老了的眼皮另有画法，不动
    { const fz = qrot(v3(), h, [0, 0, 1]), sv = lid.userData.u.uShut.value; for (const s of 'LR') { const r = this.rot[INDEX['lidU' + s]], rel = qmul(qt(), qconj(qt(), h), r), a = 2 * Math.atan2(rel[0], rel[3]), k1 = smooth((a * 57.3 - 32) / 16) * (1 - smooth(A.grow)), e = this.pos[INDEX['eye' + s]]; const rd = qmul(qt(), qconj(qt(), h), this.rot[INDEX['lidD' + s]]), ad = 2 * Math.atan2(rd[0], rd[3]); if (s === 'L') { sv.x = k1; sv.z = a; lid.userData.u.uShD.value.x = ad; } else { sv.y = k1; sv.w = a; lid.userData.u.uShD.value.y = ad; } for (let i = 0; i < 3; i++) e[i] -= fz[i] * M.eyeR * 0.44 * k1; } }
  };
  body.userData.u.uCoat = tm.userData.u.uCoat; body.userData.u.uShut = lid.userData.u.uShut;
  const down = tm.userData.u.uDown.value; w.commit = function (t, c) { P0.commit.call(this); glint(c?.stage); for (const s of 'LR') { const x = eye.userData.u['uLd' + s].value, q = this.rot[INDEX['lidD' + s]]; this.root.matrixWorld.decompose(vA, qe, vB); qe.multiply(qg.set(q[0], q[1], q[2], q[3])); vA.set(s === 'L' ? -0.0979 : 0.0979, 0.755, 0.6484).applyQuaternion(qe); x.set(vA.x, vA.y, vA.z, vA.dot(this.point('eye' + s)) + 0.05 * M.eyeR * vB.x); } const px = seen(c), z = this.parts.rong, lo = lerp(95, 45, smooth(A.grow)); z.visible = this.parts.tuft.visible && px > lo; z.geometry.setDrawRange(0, Math.floor(nR * lerp(0.08, 1, smooth((px - lo) / 170)) / 15) * 15); /* 白毛在远处也该蓬着，小时候毛短，远了就让壳层自己糊成绒 */ const q = this.rot[INDEX.head], r = qrot(v3(), qconj(qt(), q), qrot(v3(), qconj(qt(), rootQ(this)), [0, -1, 0])); down.set(r[0], r[1], r[2]); };
  w.ageOf = () => A.grow; return w;
}
// —— 特写手的几样小工具。按几何缓存：同一只猴有好几个分身，别各造各的
const MEMO = new WeakMap(), memo = (g, key, make) => { let m = MEMO.get(g); if (!m) MEMO.set(g, (m = {})); return (m[key] ??= make()); };
/** 左手翻成右手：位置法线取反 X，三角换绕向，骨头 L 换 R */
const LR = (() => { const o = []; for (const b in INDEX) { const r = b.replace(/^(clav|arm|fore|hand|thumb|index|fing)L/, '$1R'); o[INDEX[b]] = INDEX[r]; } return o; })();
const mirror = (g) => memo(g, 'mir', () => {
  const x = new THREE.BufferGeometry(); for (const a in g.attributes) { const s = g.attributes[a]; if (a === 'position' || a === 'normal') { const A = new Float32Array(s.count * 3); for (let i = 0; i < s.count; i++) { A[i * 3] = -s.getX(i); A[i * 3 + 1] = s.getY(i); A[i * 3 + 2] = s.getZ(i); } x.setAttribute(a, new THREE.BufferAttribute(A, 3)); } else if (a === 'skinIndex') x.setAttribute(a, new THREE.BufferAttribute(s.array.map((v) => LR[v] ?? v), 4)); else x.setAttribute(a, s); }
  const I = g.index.array.slice(); for (let i = 0; i < I.length; i += 3) { const t = I[i]; I[i] = I[i + 1]; I[i + 1] = t; } x.setIndex(new THREE.BufferAttribute(I, 1)); x.computeBoundingSphere(); return x;
});
/** 去掉一只手（腕子往指尖 h 个手长单位以外）的同一张网格：特写手套上来，底下那只粗的就得让开 */
const cut = (g, m, E, W, h, kk) => memo(g, 'cut' + m + h, () => {
  const d = new THREE.Vector3(W[0] - E[0], W[1] - E[1], W[2] - E[2]).normalize(); const P = g.attributes.position, I = g.index, keep = [], far = (i) => P.getX(i) * m > 0.02 && P.getX(i) * m > Math.abs(E[0]) && (P.getX(i) - W[0]) * d.x + (P.getY(i) - W[1]) * d.y + (P.getZ(i) - W[2]) * d.z > h * kk;
  for (let i = 0; i < I.count; i += 3) { const a = I.getX(i), b = I.getX(i + 1), c = I.getX(i + 2); if (!(far(a) && far(b) && far(c))) keep.push(a, b, c); } const x = new THREE.BufferGeometry(); for (const a in g.attributes) x.setAttribute(a, g.attributes[a]); x.setIndex(keep); x.boundingSphere = g.boundingSphere; x.boundingBox = g.boundingBox;
  if (g.userData.pose) { const p = new THREE.BufferGeometry(); for (const a in g.userData.pose.attributes) p.setAttribute(a, g.userData.pose.attributes[a]); p.setIndex(x.index); x.userData.pose = p; } return x;
});
/** 长毛的底：前臂取自身体，腕子往前取自特写手，两张网格在切口处对接 */
const skinOf = (body, hand, m, E, W, kk) => memo(body, 'skin' + m, () => {
  const parts = [cut(body, m, E, W, -0.4, kk), m > 0 ? hand : mirror(hand)], x = new THREE.BufferGeometry(), nv = parts.map((g) => g.attributes.position.count), I = []; for (const [a, n, T] of [['position', 3, Float32Array], ['normal', 3, Float32Array], ['bake', 4, Uint8Array], ['skinIndex', 4, Uint8Array], ['skinWeight', 4, Uint8Array]]) { const A = new T((nv[0] + nv[1]) * n); A.set(parts[0].attributes[a].array); A.set(parts[1].attributes[a].array, nv[0] * n); x.setAttribute(a, new THREE.BufferAttribute(A, n, T === Uint8Array && a !== 'skinIndex')); }
  parts.forEach((g, j) => { for (const i of g.index.array) I.push(i + j * nv[0]); }); x.setIndex(I); return x;
});
const stage_t = () => U.uTime.value, _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3();
const rootQ = (a) => { a.root.matrixWorld.decompose(_p, _q, _s); return [_q.x, _q.y, _q.z, _q.w]; };

/** 披在肩上的草毯：领口钉在胸背，前襟两角拢在胸前 */
function blanketCloth(J, H, k) {
  const yn = J.neck[1], at = (uu, v) => { const a = (uu - 0.5) * 5.5, fr = Math.abs(uu - 0.5) * 2, r = lerp(0.062, 0.3, Math.pow(v, 0.6)) * k * (1 + 0.05 * Math.sin(uu * 40) * v), y = yn + (0.012 - 0.035 * fr * fr) * k - v * (0.42 - 0.05 * fr) * k; return [-Math.sin(a) * r * 1.2, y, -Math.cos(a) * r - 0.004 * k]; };
  return { nu: 23, nv: 12, iter: 4, bone: (uu, v) => { const x = -Math.sin((uu - 0.5) * 4.7); return v < 0.3 ? [['chest', 1], [x > 0 ? 'clavL' : 'clavR', 0.6 * Math.abs(x)]] : 'chest'; }, at, pin: (uu, v) => (v === 0 ? 1 : v < 0.1 ? 0.5 : 0), hold: [9, 0.5], gravity: 1, drag: 1.6, pad: 0.026 * k, sub: 3, bend: 0.3, skip: ['head'], mat: strawMat({ rest: true, size: [0.9 * k, 0.4 * k], fringe: 0.05 }) };
}
