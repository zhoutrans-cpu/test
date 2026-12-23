// 尾声（上）　五百年：8-1 至 8-4。松开的手，回来的光。暖意一点点回来，但比第一幕沉
import * as THREE from 'three';
import { V, at, kf, hit, win, lerp, clamp, smooth, wob, hash, noise3 } from '../lib/util.js';
import { defineFx } from '../engine/registry.js';
import { fx, mat, mesh } from '../engine/mat.js';
import { lamps } from '../sets/kit/lamp.js';
import { goldLine } from '../sets/kit/jinxian.js';
import '../sets/kit/wuxingshan.js';
import { stoneSkin } from '../sets/wuxing.js';
import '../sets/huaguo.js';
import '../sets/pantao.js';
import '../sets/longgong.js';
import '../sets/yinzhi.js';
import '../fx/index.js';
import '../cast/foshou.js';
import '../cast/xiaohou.js';
import '../cast/houqun.js';
import '../cast/pangma.js';
import '../cast/baima.js';
import '../cast/tangseng.js';
import '../cast/longwang.js';
import '../cast/wukong.js';
import { wk, idle, blink, cv, mixCam, bareHands, BITE, ORANGE, ORANGE_LIT } from './common.js';

// ———————————————————————————————— 本幕的小道具
/** 8-1 远处黑里隔几年亮一颗的桃核灯。set({ items:[[x,y,z]…] 由机位定一次就不再动, k:[0..1…] }) */
defineFx('a8_he', () => {
  const root = new THREE.Group(); let L = null;
  return { root, set({ items, k }) { if (!L) { L = lamps({ items: items.map((p, i) => ({ p, s: 2.3 + 0.7 * hash(i + 4), tint: ['bai', 'qing', 'fen'][i % 3], len: 34 + 14 * hash(i + 9), w: 6 + 3 * hash(i + 2) })), twig: false, cone: true, detail: 0 }); root.add(L.root); } L.set({ k: 1.25, cone: 1.1, breath: 0.25, each: (i) => k[i] ?? 0 }); } };
});
/** 芽尖飘走的那粒小光：核是一点白热，外头一层橘红。set({ p, r 米, k, halo 晕是核的几倍 }) */
defineFx('a8_guang', () => {
  const bill = 'uniform float uR; ', vs = 'vec3 rt=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]), u1=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]); p=(rt*position.x+u1*position.y)*uR;';
  const m = fx({ fog: 0, uniforms: { uR: { value: 1 }, uH: { value: 9 } }, vdecl: bill, decl: 'uniform float uH;', vs, fs: 'float r=length(vUv-.5)*2.; float c=r*uH; col=vec3(1.,.72,.42)*3.2*exp(-c*c*1.1)+vec3(1.,.195,.045)*(exp(-c*.85)*1.3+exp(-r*3.2)*.16)*(1.-smoothstep(.6,1.,r)); a=1.;' });
  const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); q.frustumCulled = false; q.renderOrder = 12;
  return { root: q, set({ p, r = 0.004, k = 1, halo = 12 }) { q.position.copy(p); q.visible = k > 0.003; m.uniforms.uR.value = r * halo; m.uniforms.uH.value = halo; m.uniforms.uK.value = k; } };
});
/** 金箍棒变成的那道金线（近处用）。参数同 goldLine */
defineFx('a8_jinxian', () => { const g = goldLine({ order: 13 }); return { root: g.root, set: (o) => g.set(o) }; });

/**
 * 石手的袖子：烂了五百年、落满石粉的旧布。set({ h 那只石手, d 从手往外的方向, b 缝里深处的肩 })，几何按头一次给的数建好，之后不变。
 * 袖口照着手腕的皮一圈圈量出来的粗细贴上去，薄薄一层：从前是一圈离腕子半指远的厚壳，敞着口，看着像空心树桩里插着一只手。
 * 袖口正好压住腕横纹（那儿的褶子是一排锯齿），边上三处撕口、一片耷拉下来的布，底下钻出一圈短毛。
 */
defineFx('a8_xiu', () => {
  const root = new THREE.Group(); let g = null;
  return { root, set({ h, d, b }) {
    if (g) return; const w0 = h.point('wrist').clone(), at0 = (s) => w0.clone().addScaledVector(d, s), up = V(0, 1, 0), X = V().crossVectors(up, d).normalize(), Y = V().crossVectors(d, X), NA = 28, NS = 12, S0 = -0.03, S1 = 0.075, R = new Float32Array(NA * NS), p = V(), q = V(), o = V();
    { const G = h.pi?.old ?? h.parts.skin.geometry, A = G.attributes, M = h.skel.bones.map((x, i) => x.matrixWorld.clone().multiply(h.skel.boneInverses[i])); // 量手腕：离腕多远、朝哪个方向，皮有多厚
      for (let i = 0; i < A.position.count; i++) { p.fromBufferAttribute(A.position, i); if (p.y > 0.2) continue; o.set(0, 0, 0); for (let k = 0; k < 4; k++) { const w = A.skinWeight.getComponent(i, k); if (w) o.addScaledVector(q.copy(p).applyMatrix4(M[A.skinIndex.getComponent(i, k)]), w); } o.sub(w0); const s = o.dot(d); if (s < S0 || s >= S1) continue; const x = o.dot(X), y = o.dot(Y), a = Math.floor(((Math.atan2(y, x) / 6.2832 + 1) % 1) * NA) % NA, j = Math.floor((s - S0) / (S1 - S0) * NS); R[j * NA + a] = Math.max(R[j * NA + a], Math.hypot(x, y)); }
      for (let n = 0; n < 3; n++) for (let i = 0; i < R.length; i++) if (!R[i]) { const j = Math.floor(i / NA), a = i % NA; R[i] = Math.max(R[j * NA + (a + 1) % NA], R[j * NA + (a + NA - 1) % NA], j ? R[i - NA] : 0); } }
    const skin = (an, s) => { const a = ((an / 6.2832 + 2) % 1) * NA - 0.5, j = clamp((s - S0) / (S1 - S0) * NS - 0.5, 0, NS - 1.001), j0 = Math.floor(j), a0 = Math.floor(a), f = (u, v) => R[u * NA + ((v + NA) % NA)] || 0.027; return lerp(lerp(f(j0, a0), f(j0, a0 + 1), a - a0), lerp(f(j0 + 1, a0), f(j0 + 1, a0 + 1), a - a0), j - j0); };
    const cv3 = new THREE.CatmullRomCurve3([at0(-0.02), at0(0.02), at0(0.06), at0(0.112), at0(0.152).lerp(b, 0.35), b], false, 'centripetal'), LEN = cv3.getLength(); cv3.arcLengthDivisions = 400; cv3.updateArcLengths();
    const NU = 132, NV = 84, P = [], I = [], B = [], uv = [], N3 = (x, y, z) => noise3(x, y, z) - 0.5;
    /** 撕口：[朝哪边（弧度）, 半宽, 多深]；第四处是反过来的，一片布耷拉在手背外头 */ const TEAR = [[1.15, 0.13, 0.016], [2.35, 0.09, 0.022], [5.0, 0.16, 0.012], [0.35, 0.34, -0.007]];
    const edge = (an) => { let e = -0.0065 + 0.005 * N3(Math.cos(an) * 2 + 9, Math.sin(an) * 2, 1) + 0.0035 * N3(Math.cos(an) * 9, Math.sin(an) * 9, 4); for (const [a, w, k] of TEAR) { const x = Math.abs(((an - a + 9.4248) % 6.2832) - 3.1416) / w; if (x < 1) e += k * (1 - x) ** 0.8; } return e; };
    let fv = 0.5; const rad = (an, s, e) => { const c = Math.cos(an), n = Math.sin(an), k = smooth((s - 0.004) / 0.075), f = smooth((s - e) / 0.022), dn = Math.max(0, -n), fo = (z, sk, sd) => { const r = 1 - Math.abs(2 * noise3(c * 0.9 + sd, n * 0.9 + sk * s * 9, s * z + 1.3 * c + sd) - 1); return r * r; };
      // 褶有两样：袖口那儿抽着的一道道竖褶，顺着胳膊往后化开；再往后是垂着的布一折一折搭下来，斜的，有长有断。一圈圈箍着的就成了树根，全抹平了就成了石头
      const ga = 0.5 + 0.5 * Math.sin(an * 11 + 5 * N3(c * 1.5 + 2, n * 1.5, 7) + s * 22), gk = Math.exp(-Math.max(0, s - e) / 0.045) * smooth((s - e) / 0.007), wr = fo(24, 1, 3) * 0.8 + fo(46, -1.3, 17) * 0.35, wk2 = smooth((s - e - 0.012) / 0.04); fv = clamp(0.5 + (ga - 0.5) * 0.9 * gk + (wr - 0.5) * 0.9 * wk2);
      return lerp(skin(an, s) + 0.0014 + 0.04 * Math.max(0, s - e), 0.0325 + 0.035 * s, k) + 0.0030 * ga * gk + 0.0070 * (wr - 0.35) * wk2 + f * (0.003 * N3(c * 1.2, n * 1.2, s * 13) + 0.007 * dn * dn * smooth(s / 0.06)); };
    for (let j = 0; j <= NV; j++) { const v = Math.max(0, j - 1) / (NV - 1); for (let i = 0; i <= NU; i++) { const an = ((i % NU) / NU) * 6.2832, c = Math.cos(an), n = Math.sin(an), e = edge(an), s = e + (LEN - 0.03 - e) * v ** 2.3, u = (s + 0.02) / LEN, C = cv3.getPointAt(clamp(u)), T = cv3.getTangentAt(clamp(u)); o.crossVectors(up, T).normalize(); q.crossVectors(T, o); const r = j ? rad(an, s, e) : skin(an, s) - 0.002; P.push(C.x + (o.x * c + q.x * n) * r, C.y + (o.y * c + q.y * n) * r, C.z + (o.z * c + q.z * n) * r); B.push(1 - 0.9 * smooth((s - 0.075) / 0.11), fv, 0, 0); uv.push(an, s - e); if (i < NU && j < NV) { const k = j * (NU + 1) + i; I.push(k, k + 1, k + NU + 1, k + 1, k + NU + 2, k + NU + 1); } } }
    // 袖口底下钻出来的短毛：一根一片小三角，贴着腕子往手的方向倒
    for (let i = 0; i < 520; i++) { const an = 6.2832 * hash(i + 3), c = Math.cos(an), n = Math.sin(an), e = edge(an) + 0.004, L = 0.006 + 0.007 * hash(i + 700), w = 0.00045, sw = (hash(i + 90) - 0.5) * 0.007, r = skin(an, e) + 0.0004, A = at0(e).addScaledVector(X, c * r).addScaledVector(Y, n * r), t2 = V().addScaledVector(X, -n).addScaledVector(Y, c), r2 = skin(an, e - L) + 0.0006 + 0.0032 * hash(i + 41), E = at0(e - L).addScaledVector(X, c * r2).addScaledVector(Y, n * r2).addScaledVector(t2, sw), k = P.length / 3; for (const [Q, y] of [[A.clone().addScaledVector(t2, w), 0], [A.clone().addScaledVector(t2, -w), 0], [E, 1]]) { P.push(Q.x, Q.y, Q.z); B.push(1, 0.5, 1, hash(i + 11)); uv.push(an, y); } I.push(k, k + 1, k + 2); }
    g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('bake', new THREE.Float32BufferAttribute(B, 4)); g.setIndex(I); g.computeVertexNormals(); { const n = g.attributes.normal; for (let j = 0; j <= NV; j++) { const a = j * (NU + 1), z = a + NU; o.set(n.getX(a) + n.getX(z), n.getY(a) + n.getY(z), n.getZ(a) + n.getZ(z)).normalize(); n.setXYZ(a, o.x, o.y, o.z); n.setXYZ(z, o.x, o.y, o.z); }
      // 袖口这一截的法线往灯那边偏一点：腕子底下背着光，窄窄一圈忽明忽暗，成了一块方方正正的蓝黑，短毛也变成一排黑齿
      const NC = (NU + 1) * (NV + 1); for (let i = 0; i < n.count; i++) { const w = i < NC ? 0.62 * smooth(1 - uv[i * 2 + 1] / 0.055) : 0.95; if (w > 0) { o.set(n.getX(i) + 0.42 * w, n.getY(i) + 0.40 * w, n.getZ(i) + 0.35 * w).normalize(); n.setXYZ(i, o.x, o.y, o.z); } } }
    root.add(mesh(g, mat({ color: 0x8a857a, roughness: 0.97, side: THREE.DoubleSide, bake: true, rim: 0.12, envMapIntensity: 0.25, surf: `float m=fbm3(p*34.), g=vnoise(p*150.), g3=vnoise(p*420.);
      if(bk.z>.5){ s.col=mix(vec3(.075,.055,.030),vec3(.30,.215,.115),uv.y*.8+.2*bk.w)*(.7+.6*bk.w); s.rim=.2; } else {
        vec3 c=mix(vec3(.175,.165,.150),vec3(.390,.378,.350),clamp(m*1.25-.12+.25*(g-.5),0.,1.)); /* 灰白旧布，压着石粉 */ c=mix(c,vec3(.13,.105,.080),.55*smoothstep(.52,.74,vnoise(p*22.+5.)));
        c=mix(vec3(.165,.142,.118)*(.75+.5*g),c,smoothstep(.0,.020,uv.y+(m-.5)*.010)); /* 靠手的一指宽，慢慢变成手背的颜色 */
        float up=smoothstep(-.1,.8,n.y+(m-.5)*.8), ms=smoothstep(.46,.68,vnoise(p*24.+9.)*.55+g*.20+up*.28)*smoothstep(-.35,.35,n.y); ms=max(ms,.85*smoothstep(.010,.0,uv.y)*smoothstep(.42,.62,vnoise(p*60.)*.7+up*.3)); c=mix(c,mix(vec3(.030,.050,.016),vec3(.135,.175,.050),g*.6+g3*.4),ms*.85);
        vec2 wv=vec2(uv.x*150.,uv.y*4200.); float l=lod(700.); c*=1.-.12*l*(sin(wv.x)*sin(wv.y)*.5+.5); { vec3 k=p*150.; float v0=vnoise(k), l1=lod(150.); s.g+=l1*(.0010+.0016*ms)*150.*(vec3(vnoise(k+vec3(.25,0.,0.)),vnoise(k+vec3(0.,.25,0.)),vnoise(k+vec3(0.,0.,.25)))-v0)/.25; }
        s.col=c*bk.x*mix(.38,1.18,smoothstep(.12,.72,bk.y))*mix(.55,1.,smoothstep(-.002,.012,uv.y)); s.ao=mix(.5,1.,bk.y); s.rim=1.-ms; } s.rough=.98; s.metal=0.;` }), { receive: false }));
  } };
});

// ———————————————————————————————— 本幕公用
const LANTERN = 0xffe2b0; // 和尚的灯笼：米黄偏白，不许偏橙
/** 画面上的一点（x、y 是 -1..1）在离镜头 d 米处的世界坐标。相机已经摆好再调 */
const scr = (m, x, y, d) => { const p = V(...m.p), f = V(...m.l).sub(p).normalize(), r = V().crossVectors(f, V(0, 1, 0)).normalize(), u = V().crossVectors(r, f), h = Math.tan((m.fov * Math.PI) / 360) * d; return p.addScaledVector(f, d).addScaledVector(r, x * h * 2.2).addScaledVector(u, y * h); };

// ———————————————————————————————— 8-1
/** 七颗核亮起的时刻：吃桃那段“叮”的节奏（BITE 的第 1.5、2.75、3.5、5.5、6、6.5、7 拍）放慢约两倍半，一拍 1.15 秒 */
const HE = BITE.filter((e) => e[1] === '叮').map((e) => 0.95 + (e[0] - 1.5) * 1.15); // 0.95 2.39 3.25 5.55 6.13 6.70 7.28
const HE_AT = [[0.80, 0.56, 560], [-0.20, 0.50, 640], [0.62, 0.20, 480], [-0.86, 0.24, 520], [0.93, 0.12, 620], [-0.34, 0.86, 700], [0.60, 0.88, 600]];

/** 三茬小猴子各在什么时候跑进来 */
const KIDS = [0.75, 1.95, 3.10];
/** 左上那根银枝：[画面横, 画面竖, 离镜头几米] */
const ROAD = [[-1.15, 0.52, 108], [-0.95, 0.60, 102], [-0.78, 0.64, 98], [-0.60, 0.645, 95], [-0.40, 0.62, 95], [-0.12, 0.60, 100]];

// ———————————————————————————————— 8-3 与 8-4 开头共用的那只手（微距，单位是米）
/** open：五指各自张开多少 [拇,食,中,无名,小]；strain 使劲时的抖；curl 食指轻轻勾一下 */
function stoneHand(c, s, t, { open, strain = 0, curl = 0 }) {
  const lp = (p, q, k) => p.map((v, i) => lerp(v, q[i], k)), o = open;
  const h = c.actor('foshou', '石手').scale(0.2).pose('fist').pose5({ pinky: lp([90, 104, 66], [16, 24, 14], o[4]), ring: lp([90, 106, 66], [12, 20, 12], o[3]), mid: lp([90, 106, 66], [9, 17, 10], o[2]), index: lp([92, 106, 66], [6 + 16 * curl, 14 + 26 * curl, 8 + 16 * curl], o[1]), thumb: lp([50, 50, 60], [0, 10, 12], o[0]), oppose: lerp(-28, 0, clamp((o[0] - 0.55) / 0.45)), hollow: 10 }).breathe(t * 9, strain); stoneSkin(h, { moss: 1, dust: 1, line: 0.12, crack: 0.3 });
  h.aim([0.93, 0.06, 0.36], [-0.20, 0.80, 0.56]).palmAt(s.anchors.pit.clone().add(V(-0.004, -0.013, -0.006)));
  c.fx('a8_xiu', { h, d: ARM, b: V(-0.42, -0.16, -0.62) }); return h;
}
/** 前臂往哪边去：顺着手往左、往缝里 */
const ARM = V(-0.93, -0.06, -0.36).normalize();
const SPROUT = { size: 0.036, rot: [0.85, 0.25, 1.35], up: [0.05, 1, 0.22] };
/** 8-3、8-4 微距里他坐在缝的深处，整张脸都在画面左上：额毛、眉、腮毛认得出是他。EYE3 两眼正中，脸朝镜头右边一点 */
/** 照脸的两盏：FLAMP 从右下往上，像灯笼的光漫进缝里，鼻梁、颧骨才有明暗；BLAMP 在左后，勾出沉在黑里的那半边鬓毛。都有射程，照不到外头的石手 */
const FLAMP = [-0.10, -0.14, -1.02], BLAMP = [-0.70, 0.10, -1.52];
const EYE3 = V(-0.379, -0.074, -1.46), FACE3 = { sc: 0.80, yaw: 22, roll: 6, k: 1.0, beam: 0, spot: 0, glow: 0.03, len: 0.8, dark: 0.45, col: [0.200, 0.142, 0.082], turn: 0.30, lips: 0.12, mane: true, body: 0.10 };
/**
 * 石缝里的他（8-2、8-3、8-4 开头同一个人，不再是黑里两只没有主的眼睛）：真的脸，落满石粉，黑里只看得出眉弓、鼻梁和弯弯的眼睑；眼光用全片同一种。
 * E 两眼正中（世界），yaw 人朝哪边（度），side 头再偏多少，open 睁开几成，look 看着哪儿（世界点），warm 眼睛里的笑意，k 眼光，len 眼光走多远
 * 脸是什么颜色：dark 压掉几成本色，压成 col（不给就是近乎黑）。脸亮不亮靠灯照，不靠 glow：glow 是加在脸上的一片橘光，多了就把五官糊成一张红照片
 * veil 0..1 他从黑里显出来几成：0 时整个人连边光都沉在黑里（不是一张没睁眼的灰绿脸坐在那儿）
 * spark 眼珠上的高光，cres 弯眼，body 颈、肩、胸口露出几成；fist { k 眼光落到拳头上几成 }，给了它才有手
 */
function inside(c, key, E, { sc = 1.1, yaw = 20, pitch = 0, roll = 0, side = 0, open = 1, look, warm = 0.3, k = 1, beam = 0.5, spot = 0.4, glow = 0.3, len = 2.4, dark = 0.8, turn = 0.35, lips = 0, mane = false, brow = 0, col = null, spark = 0.22, eye = 0.34, body = 0, fist = null, cres = 0, veil = 1 } = {}) {
  const rob = body > 0, w = wk(c, '8-3', key).look(rob ? 'lu' : 'bare').u('uSoot', 0).u('uDust', 0.45).scale(sc).face(yaw).pose('squat').mood('平静').mood('释然', 0.45 + 0.4 * warm).mood('睡', clamp(1 - open * 4)).alive({ blink: 0, breathe: 0.6, drift: 0.4 });
  if (rob) bareHands(w).hide('tail', 'f_tail', 'teethU', 'teethD'); else w.hide(...['trunk', 'f_trunk', ...(mane ? [] : ['mao']), 'maoD', 'maoL', 'foot', 'tail', 'nail', 'f_tail', 'f_hand', 'hand', 'teethU', 'teethD'].filter((q) => w.parts?.[q] || w.strands?.[q]));
  w.X.innerUp += 18 * brow; w.expr({ blink: 1 - open, wide: 0.25 * open, smile: lips, brow, browIn: -0.6 * brow }).lean([0, 0, 0]).spine([-14, 0, 0]).head({ pitch, roll, yaw: side }); if (cres) w.crescent(cres);
  const seat = () => { w.at(0, 0, 0); for (let i = 0; i < 2; i++) w.at(w.w.p.clone().add(E.clone().sub(w.point('eye')))); }; let to = look;
  // 攥着的那只拳头：和石头长成了一个颜色，搁在胸前。眼睛要落上去，得先坐定了才知道它在哪儿
  if (fist) { w.show('hand', 'f_hand').arm('R', { space: 'mid', p: [0.08, -0.22, 0.46], pole: [1, -0.9, 0.1], fingers: [-0.88, 0.34, 0.33], palm: [0.10, 0.72, -0.68], hand: 'fist' }).arm('L', { p: [0.10, -0.95, -0.25], pole: [0.6, 0, -1], hand: 'fist' }); } // 左手撑在身后的黑里，画面上只有一只拳头
  if (look && !(fist?.k >= 1)) w.gaze(look, 1, { head: turn, chest: 0 });
  seat(); if (fist?.k > 0) { const F = w.point('handR').clone(); w.gaze(F, fist.k, { head: 0.62, chest: 0 }); seat(); to = look.clone().lerp(F, fist.k); }
  if (col) col = col.map((v) => v * veil); for (const m of w.mats) { const u = m.userData.u; if (u?.uRim) u.uRim.value = (m.userData.rim0 ??= u.uRim.value) * veil; }
  w.tint(0x0b0604, dark); if (col) for (const m of w.mats) m.userData.u.uTint?.value.set(...col, dark); for (const [q, k2] of [['tuft', 0.45], ['f_tuft', 0.45], ['lockM', 0.45], ['f_head', 0.75], ['mao', 0.22]]) { const m = w.parts[q]?.material?.userData.u?.uTint; if (m) m.value.w = 1 - (1 - dark) * k2; }
  if (rob) { const face = new Set(['head', 'f_head', 'tuft', 'f_tuft', 'lockM', 'mao', 'ear', 'eyeL', 'eyeR', 'lidUL', 'lidUR', 'lidDL', 'lidDR', 'browL', 'browR', 'teethU', 'teethD', 'tongue', 'hand', 'f_hand', 'nail'].map((q) => w.parts[q]?.material).filter(Boolean)); for (const m of w.mats) if (!face.has(m)) m.userData.u.uTint?.value.set(0.030 * veil, 0.024 * veil, 0.018 * veil, 1 - body * veil); for (const q of ['kulu', 'hupi', 'hupiF', 'foot', 'budai', 'buT', 'buA', 'buB']) { const M = (w.parts[q] ?? w.cloths?.[q]?.mesh ?? w.strands?.[q]?.mesh)?.material, u = M?.userData.u; if (M?.sheen > 0) M.sheen = 0.02; if (u?.uTint) { u.uTint.value.set(0.007 * veil, 0.006 * veil, 0.005 * veil, 1 - body * veil * 0.22); if (u.uRim) u.uRim.value = 0.08; } } } // 身上是 8-4 走出来时那件旧直裰，落满石粉，大半沉在黑里：领口、肩、胸提起来几成，脸才有个身子接着；腰以下沉回黑里，石粉底色只留四分之一，边光和布面的绒光也收掉（绒光留一点点，免得多编一个着色程序）：腿一亮、边一勾，就像罩着透明的纱裤（这个替身只在石缝里用，边光不必还原）
  else { const u = w.parts.f_trunk?.material?.userData.u; if (u?.uTint) { u.uTint.value.set(0.004, 0.002, 0.001, 1); if (u.uRim) u.uRim.value = 0.15; } } // 只拍脸时身子整个沉在黑里，只剩一点肩膀的影子；头发、牙再压一档，只留眉弓、鼻梁和眼睑
  if (fist) for (const q of ['hand', 'f_hand']) w.parts[q]?.material?.userData.u?.uTint?.value.set(0.115 * veil, 0.086 * veil, 0.060 * veil, lerp(1, q === 'hand' ? 0.70 : 0.55, veil));
  for (const q of ['eyeL', 'eyeR']) { const m = w.parts[q]?.material?.userData.u?.uTint; if (m) m.value.w = 0.25; }
  w.u('uEye', eye * open * k).u('uCore', 1).u('uSpark', spark); if (open * k > 0.01) c.fx('yanguang', { from: w, to, k: open * k, beam, spot, glow, len }); return w;
}

export default {
  // 8-1　五百年是一只猴子每天坐在同一个地方。远近全都钉死，只有光影和季节在跑；他老了，镜头才极慢地走到他跟前
  //  0–0.8      头一夜：小猴坐着看那盏灯，小胖马趴在旁边                          左前的小猴
  //  0.5–5.2    三轮四季，每一轮只让一样东西看得清：头一轮是花（到 1.1），第二轮是叶（2.1–2.8），第三轮是雪（3.7–4.5），雪化了就是满树的花
  //             他换一个姿势就是好些年：抱膝、托腮、打盹、挠头、又托腮。2.8 秒刚见白毛，4 秒才老；马一年比一年圆。日子越过越慢，不是一下子刹住
  //             三茬小猴子跑进来闹一阵，又跑出去。山和灯一动不动                     他的背影在变，灯没变
  //  0.95 起    远处黑里亮起第一颗，之后按吃桃的节奏东一颗西一颗（HE）
  //  2.9–6.4    推近，慢得几乎不觉得：远处的山、灯、星钉在画面上不动，只有他越来越近
  //  4.2–6.0    “这盏灯，没走。”雪还在落。口型是他的：原来讲故事的就是他             他的脸
  //  5.6–8.5    左上那根银枝上，有人提着灯笼、牵着马，一步一步走过来。6.2 他先眼睛、后头，转过去看   左上角
  '8-1': (t, u, c) => {
    const L1 = c.line(1), stop = L1.at + 0.1, y = at(t, 0.5, 4.8), old = kf(t, [[0.4, 0], [1.3, 0.16, 'in'], [2.1, 0.34, 'lin'], [2.9, 0.50, 'lin'], [3.7, 0.68, 'lin'], [4.5, 0.88, 'lin'], [5.2, 1, 'out']]), grey = kf(t, [[1.3, 0], [2.1, 0.06, 'in'], [2.8, 0.20, 'lin'], [3.4, 0.38, 'lin'], [4.1, 0.62, 'lin'], [4.7, 0.84, 'lin'], [5.2, 0.96, 'out']]), fly = win(t, 0.45, stop + 0.3, 0.35, 0.9), pass = win(t, 0.3, 5.3, 0.3, 0.5);
    const se = kf(t, [[0.5, 0.15], [1.10, 0.42, 'in'], [1.50, 2.0, 'lin'], [1.75, 3.0, 'lin'], [2.0, 4.6, 'lin'], [2.15, 5.55, 'out'], [2.80, 6.30, 'lin'], [3.05, 7.1, 'lin'], [3.35, 8.8, 'lin'], [3.62, 10.35, 'out'], [4.45, 11.35, 'lin'], [5.20, 12.15, 'io']]);
    const s = c.set('huaguo', { mode: 'lamp', years: 0.25 + 0.40 * y, season: se, sunR: 2.3, twig: 0, key: false }), a = s.anchors.seat, K = V(a.x + 0.45, a.y + 0.22, a.z + 0.05);
    const p = [K.x + 0.66, K.y + 0.34, K.z + 1.14], cam = { p, l: [p[0] - 0.10, p[1] + 0.20, p[2] - 1], fov: 53 };
    // 推近：镜头只沿着“他的头 → 镜头”那条线走，朝向不变，所以远处的一切在画面上纹丝不动
    const near = at(t, 2.9, 6.4), hd = V(K.x + 0.02, K.y + 0.40, K.z + 0.05), P1 = hd.clone().add(V(...p).sub(hd).multiplyScalar(lerp(1, 0.60, near))), C = { p: P1.toArray(), l: [P1.x - 0.10, P1.y + 0.20, P1.z - 1], fov: 53 }; cv(c, C); c.clip(0.08, 2500);
    // —— 山：苔、雪、秋色跟着季节走，位置一毫米不动
    const sq = se % 4, sw = clamp(1.3 - Math.min(Math.abs(sq - 3), 4 - Math.abs(sq - 3)) * 1.3), aw = clamp(1.2 - Math.abs(sq - 2.1) * 2.0), fw = clamp(1.2 - Math.min(sq, 4 - sq) * 1.3) * (1 - at(t, 1.0, 1.4)), h = c.actor('wuxingshan').stand().age({ moss: at(t, 0.5, 4.6), snow: sw, autumn: aw, heat: 0.10 * (1 - at(t, 0.3, 2)), pines: at(t, 0.8, 4.8) }), LP = h.point('lamp').clone();
    h.lamp(0.8, { r: 0.040, at: LP, halo: 13 }); s.set({ sunAt: LP, orb: false }, c); c.fx('wuxing_yun', { k: 0.42, fall: at(t, 2.0, 4.8) * (1 - 0.8 * sw), amb: 0.6 }); c.rays(LP, 0.10, [1, 0.42, 0.16], 0.95, 1.4); c.fog({ dens: 0.0009, sun: [0.07, 0.035, 0.03] }); const calm = at(t, stop - 0.3, stop + 0.5); c.fill({ dir: [-0.4, 0.35, 0.8], col: 0x9a9ca4, int: lerp(0.95, 0.62, calm) });
    // —— 日影飞转：灯不动，动的是云影
    const f = 24 * at(t, 0.45, stop + 0.3, 'inOut'), cloud = 1 - fly * 0.55 * smooth(0.5 + 0.5 * Math.sin(f * 1.7)); c.key({ dir: [0.62 + 0.55 * Math.sin(f) * fly, 0.72, -0.42 + 0.30 * Math.cos(f) * fly], col: 0xffac74, int: 3.1 * cloud * (1 - 0.35 * calm) }); c.shadow([K.x + 0.6, 0.6, K.z - 0.6], lerp(4.2, 2.3, near));
    // —— 他：一天一个姿势，换姿势只用一眨眼的工夫
    const x = c.actor('xiaohou').at(K).face([K.x + 2.6, 0, K.z + 2.0]).pose('houSit').age(old).u('uGrey', grey).alive({ blink: 0 }), LK = V(K.x + 2.2, K.y + 1.75, K.z + 0.75);
    x.mood('盼').mood('老', at(t, 2.4, 5.0)).gaze(LK, 0.9);
    const T = [0.80, 1.45, 2.10, 2.75, 3.35, 3.92], D = (i) => at(t, T[i], T[i] + 0.16) * (1 - at(t, T[i + 1], T[i + 1] + 0.18));
    const chin = (k, s2 = 'R') => x.arm(s2, { space: 'head', p: [0.18, -0.95, 0.62], pole: [0.7, -1, 0.3], fingers: [-0.2, 0.8, 0.1], palm: [-0.5, 0.2, -0.8], hand: 'relax' }, k);
    let k; if ((k = D(0)) > 0) x.pose('houHug', k).gaze(LK, 0.9 * k); if ((k = D(1)) > 0) chin(k); if ((k = D(2)) > 0) x.pose('houHug', k).head({ pitch: 26 * k, roll: 12 * k }).mood('睡', k); if ((k = D(3)) > 0) x.arm('L', { space: 'head', p: [0.75, 0.55, 0.1], pole: [1, 0.2, 0], fingers: [-0.7, 0.3, 0], palm: [-0.6, -0.6, 0], hand: 'claw' }, k).head({ roll: -10 * k }); if ((k = D(4)) > 0) chin(k, 'L').head({ roll: 7 * k });
    x.u('uFrost', 0.5 * sw * pass);
    // 静下来以后：吸一口气，说话，呼出去；嘴角慢慢松开；再转过脸去看那个走来的人，眼睛先到
    const br = win(t, L1.at - 0.45, L1.at + 0.5, 0.4, 0.5), out = win(t, L1.end, L1.end + 1.3, 0.35, 0.9), e1 = at(t, 6.12, 6.34), see = at(t, 6.22, 7.05), LT = V(K.x - 1.25, K.y + 1.05, K.z + 1.30); x.breathe?.(1 + 2.2 * br); x.spine([-4 * br + 3 * out, 0, 0]).expr({ blink: Math.max(blink(t, 0.62), blink(t, L1.at - 0.12, 0.2), blink(t, 5.02, 0.2), blink(t, 6.20, 0.22), blink(t, 7.55, 0.24)), smile: 0.30 * at(t, L1.end - 0.3, L1.end + 0.3) + 0.25 * at(t, 7.1, 7.9), brow: 0.25 * at(t, 6.5, 7.1) });
    if (t > stop - 0.2) c.say(x, '旁白'); x.gaze(LT, see, { head: 0.86, chest: 0.12 }).head({ yaw: 0, roll: -5 * win(t, 6.3, 7.6, 0.4) + 4 * win(t, L1.at + 0.7, L1.end + 0.4, 0.4) }); if (e1 > 0 && see < 1) x.eyeAdd?.(-14 * e1 * (1 - see), 0);
    const e0 = x.point('eye').clone(); c.focus(e0, lerp(0.10, 0.16, near) * (1 - 0.75 * at(t, 5.7, 6.7))); c.post({ sat: lerp(0.95, 0.86, calm) }); c.light(2, [K.x + 1.3, K.y + 1.6, K.z - 1.6], 0xffb888, 1.6, 0); c.light(1, [e0.x + lerp(0.55, 0.10, see), e0.y + lerp(0.35, 0.16, see), e0.z + lerp(0.55, 0.80, see)], 0xffa870, 0.75 + 0.35 * calm - 0.30 * see, 0);
    // —— 马：趴在老地方，一年比一年圆
    // 他开口时它也困了：眼皮沉一半，停一停，撑一下，再合上；头跟着点一点，耳朵慢慢垂。自带的眨眼关掉，免得正好撞在这几拍上
    { const nod = kf(t, [[4.85, 0], [5.55, 0.40, 'io'], [5.80, 0.40, 'lin'], [6.10, 0.26, 'io'], [7.15, 1, 'io']]), lid = kf(t, [[4.7, 0.30], [5.35, 0.52, 'io'], [5.72, 0.56, 'lin'], [6.0, 0.40, 'io'], [6.75, 1, 'io']]), hx = K.x + 2.45, hz = K.z - 3.1;
      const pm = c.actor('pangma'); pm.parts.lidUL?.material?.userData.u?.uTint?.value.set(0.30, 0.46, 0.84, 0.74 * at(t, 4.9, 5.6)); /* 眼皮闭上正对镜头时，毛根缝里露出一小团灰皮：把皮染成毛色 */ pm.scale(0.70).at(hx, s.height(hx, hz), hz).face(-56).pose('lie').pose('sleep', nod).pose({ neck: [66, -12, 6], head: [-34, -6, 6] }, nod).alive({ blink: 0 }).mood('平静').mood('睡', at(t, 4.9, 7.0, 'io')).expr({ lid, blink: Math.max(blink(t, 0.25, 0.2), blink(t, 1.7, 0.2), blink(t, 3.3, 0.2), blink(t, 4.35, 0.2)) }).fat(y).pulse(t, 0.45, 0.32, 13, 2.2).ground(s.height, { shade: 0.9, glow: 0.35 }).lamp(c, 0, 0.5); }
    // —— 三茬小猴子：跑进来，闹一阵，又跑出去。跑得快，是因为日子过得快
    const q = c.fx('houqun', {}); for (let g = 0; g < 3; g++) { const T0 = KIDS[g], z = (t - T0) / 1.18; if (z < 0 || z > 1) continue; q.free(5, (i, o, r) => {
      const c0 = V(K.x + 1.15 + 1.5 * r(1), 0, K.z - 0.55 - 1.5 * r(2)), A = V(K.x + 5.2, 0, K.z - 1 - 2 * r(3)), B = g === 1 ? V(K.x - 2.2, 0, K.z - 3.6 - r(4)) : V(K.x + 5.6, 0, K.z - 0.2 - 2.5 * r(5)), i1 = clamp(z / 0.30 - 0.12 * r(6)), o1 = clamp((z - 0.68) / 0.32 - 0.1 * r(7)), P = o1 > 0 ? c0.clone().lerp(B, o1) : A.clone().lerp(c0, i1), M = o1 > 0 ? B.clone().sub(c0) : c0.clone().sub(A), run = i1 < 1 || o1 > 0;
      if (o1 >= 1 || i1 <= 0) return false; o.pos = [P.x, s.height(P.x, P.z) + (run ? 0 : 0.35 * Math.abs(Math.sin((z * 9 + r(8)) * 3.14)) * (i % 2)), P.z]; o.scale = 0.72; o.yaw = (Math.atan2(M.x, M.z) * 180) / Math.PI + (run ? 0 : 240 * z * (r(9) - 0.5)); o.clip = run ? 'run' : ['jump', 'tumble', 'cheer', 'scratch', 'jump'][(i + g) % 5]; if (run) o.dist = M.length() * (o1 > 0 ? o1 : i1); else o.rate = 2.2;
    }); }
    q.frost(0.5 * sw * pass);
    // —— 花、叶、雪从身边掠过：每一样都有一轮走得慢，看得清
    const by = [K.x + 0.6, 1.0, K.z - 0.2]; if (fw * pass > 0.02) c.fx('petals', { pos: by, area: [6, 3, 4], n: 150, k: fw * pass, wind: 1.1, size: [0.022, 0.045] }); if (sw * pass > 0.02) c.fx('snow', { pos: by, area: [6, 3, 5], n: 900, k: sw * pass, wind: 1.6, size: [0.010, 0.024] }); if (aw * pass > 0.02) c.fx('leaves', { pos: by, area: [6, 3, 4], n: 110, k: aw * pass, wind: 1.6 });
    // —— 远处的核：亮的那一下先冲过头，再稳下来。有声音的七颗之外，更远处还零零碎碎亮了些小的
    c.fx('a8_he', { items: HE_AT.map((q2) => scr(cam, ...q2)), k: HE.map((a0) => at(t, a0, a0 + 0.10, 'out') * (1 + 1.1 * hit(t, a0 + 0.08, 4))) }); HE.forEach((a0, i) => { const g = hit(t, a0, 3.2); if (g > 0.01) c.fx('lidian', { key: 'he' + i, p: scr(cam, HE_AT[i][0], HE_AT[i][1], HE_AT[i][2] - 6), col: [0xffefc4, 0xb9e6df, 0xffc3d0][i % 3], k: 1.3 * g, px: 15 }); });
    // —— 左上：银枝弯向五行山，一个提灯笼的人牵着马走来。真站在枝上，放大到剪影认得出
    const g = at(t, 5.3, 6.0), wk1 = at(t, 5.2, 9.4, 'lin'); if (g > 0) {
      const B = c.fx('huaguo_yinzhi', { pts: ROAD.map((q2) => scr(cam, ...q2).toArray()), k: 0.7 * g, r: 0.42 }), Z = 5.2, LEN = B.at(0.34).distanceTo(B.at(0.44)) / 0.10, dst = 1.15 * Z * (t - 5.2), u0 = 0.42 + dst / LEN, P = B.at(u0), Q = B.at(u0 + 0.02), H2 = B.at(u0 - (2.35 * Z) / LEN), yaw = (Math.atan2(Q.x - P.x, Q.z - P.z) * 180) / Math.PI;
      const m = c.actor('tangseng', '远').hat('wear').scale(Z).at(P).turn(yaw).stroll(dst).lantern({ side: 'L', lit: at(t, 5.6, 5.9), swing: 0.6 }), hm = c.actor('baima', '远马').scale(Z).at(H2).turn(yaw).walk(dst); hm.rein?.(m.point('handL'), 0.2);
      const l = m.lampAt(); c.fx('huaguo_dian', { p: l, r: 3.4, k: 0.8 * at(t, 5.6, 6.0), col: [1, 0.76, 0.38] }); c.light(3, l.clone().add(V(0, 1, 4)), LANTERN, 260 * at(t, 5.6, 6.0), 30); if (t < 5.35) m.root.visible = hm.root.visible = false; }
  },

  // 8-2　和尚敲了一扇热的门。先给山有多大、人有多小；之后全在石缝前，像邻居隔着门说话
  //  0–0.74     大远景：一面岩壁，右下角一盏灯牵着白马走来，灯光一路洒在地上、舔着山脚      那盏灯
  //  0.74–1.3   切近：手掌贴上石头。“这山，”——烫                                   手
  //  1.3–3.4    猛缩回来，甩一下，看看手心，“怎么是热的？”凑到嘴边吹                  他的脸：好奇 → 烫
  //  2.95–3.7   黑里有张脸，眼睛慢慢睁开。他还在吹，没看见；马先看见，耳朵竖起来         眼睛
  //  3.4–4.6    “里头有人。”他的脸从黑里侧着转过来，歪着头；和尚的嘴还撅着，停住，眼珠先转过去                         愣
  //  4.7–6.3    他不怕，弯腰把灯笼搁下，蹲成一样高，“不出来走走？”镜头跟着他低下来，整只灯笼落在两人当中  不怕了
  //  6.3–6.9    两只手摸了摸那只烫过的手，等他答
  //  6.3–9.1    镜头很慢地往他那边挪，停在他的脸和拳头上
  //  6.9–9.2    “一走，”下巴往洞外一抬，带着点笑；“家里就黑了。”眼睛落到自己攥着的拳头上；和尚抬头看山顶那点光      那只拳头
  //  9.2–10     两个人都看回来，和尚懂了，心软了
  '8-2': (t, u, c) => {
    const [L0, L1, L2, L3] = [0, 1, 2, 3].map((i) => c.line(i)), cut = L0.at - 0.06, s = c.set('wuxing', { mode: t < cut ? 'far' : 'near', heat: 0.5 }), C = s.cams['8-2'], A = s.anchors, E = A.eyes, m = c.actor('tangseng', t < cut ? '远' : '唐僧').hat('back'), hm = c.actor('baima', t < cut ? '远马' : '白马').alive(0.6);
    if (t < cut) {
      const F = A.farMonk, Z = 3.4, go = 2.7 * (t - cut), x = F.x - 4.4 - go, hx = x + 2.5 * Z, gy = s.GY(F.x - 4.4, F.z), hy = s.GY(F.x - 4.4 + 2.5 * Z, F.z); /* 最后两步走在平处：脚下高低不跟着变，蹄子才踩得实 */ c.view(C.a, C.a2, at(t, -0.5, 2, 'lin')).hand(0.02, 0.3); c.clip(1, 900);
      m.scale(Z).at(x, gy - 0.2, F.z).face(-90).stroll(go + 20).lantern({ side: 'L', lit: 1 }); hm.scale(Z).at(hx, hy - 0.2, F.z - 0.6).face(-90).walk(go + 21.2, { lift: 0.24 }); const L = m.lampAt();
      c.light(0, L.clone().add(V(-1.5, 1.6, 3.5)), LANTERN, 150, 26).light(1, L.clone().add(V(-7, 3.5, -17)), 0xffcf90, 520, 46); // 一团光洒在脚前的地上，一团舔着山脚的石头：灯走到哪儿，山就亮到哪儿
      c.fx('denglong', { pos: L.clone().add(V(0, -0.22, 0.05)), k: 1.8, h: 1.2 }); c.key({ dir: [0.92, 0.42, 0.30], col: 0x93acdf, int: 1.5 }); c.shadow([5, 28, 0], 62); c.fadeIn(0.15); return;
    }
    const near = at(t, L1.end - 0.05, L2.at + 0.85, 'io'), cam = mixCam(mixCam({ p: [0.42, 1.24, 4.9], l: [0.56, 1.20, 0], fov: 19 }, { p: [0.36, 1.23, 4.75], l: [0.46, 1.19, 0], fov: 18.6 }, at(t, cut, L1.end, 'lin')), mixCam({ p: [0.10, 0.90, 4.5], l: [0.17, 0.62, 0], fov: 21 }, { p: [-0.18, 0.82, 4.35], l: [-0.04, 0.72, 0], fov: 18.6 }, at(t, 6.3, L3.end - 0.1, 'io')), near); /* 他说着，镜头很慢地往他那边挪；说到“黑了”，画面里最要紧的是他的脸和那只拳头，说完停住 */ cv(c, cam); c.hand(0.004, 0.4); c.clip(0.2, 300);
    const P = V(A.touch.x, A.touch.y, s.wallZ(A.touch.x, A.touch.y)), set = at(t, L1.end + 0.05, L2.at + 0.05), LA = V(A.lamp.x - 0.10, A.lamp.y, 0.72), sq = at(t, L2.at - 0.05, L2.at + 0.6), put = L2.at + 0.02, EY = V(E.x + 0.04, E.y - 0.13 * near, E.z + 0.10);
    // —— 和尚
    m.at(A.monk).face(V(E.x - 1, 0, A.monk.z + 0.45)); if (t < L1.at + 0.75) m.scald(kf(t, [[cut - 0.4, 0.12], [cut + 0.02, 0.30], [L0.at + 0.42, 0.42, 'lin'], [L0.at + 0.54, 0.49], [L0.at + 1.55, 0.53, 'lin'], [L0.at + 1.9, 0.66], [L1.at + 0.1, 0.86, 'lin']]), P, { n: [0, 0, 1], side: 'R' }); else m.blow('R', 1 - at(t, L1.at + 0.75, L1.end), 0);
    m.lantern({ side: 'L', lit: 1, swing: 0.3 + 0.6 * hit(t, L0.at + 0.5, 2) }).hold('gan', 'L'); const YG = 26, ends = t > L1.end - 0.36 && t <= put ? m.ganEnds() : 0; // 弯腰之前先记下竿子在哪；竿尾朝镜头这边搁，再往右就插进袍摆里了
    if (set > 0) m.pose('sengSet', set * (1 - sq)).pose('sengSquat', sq).floor(0.4 * s.GY(A.monk.x * 1.3 + 9, A.monk.z * 1.3)).drape(at(t, L1.end + 0.12, L2.at + 0.10)); if (set > 0) { const q = at(t, L1.end + 0.08, L1.end + 0.40); m.leg('L', { p: [lerp(0.01, 0.07, q), 0.13 * Math.sin(Math.PI * q), lerp(0.03, 0.32, q)] }); } /* 左脚是迈出去的一小步，不是蹭过去的 */
    if (t > put) m.lantern({ at: LA, yaw: YG, lit: 1 }).letGo(1 - at(t, put, put + 0.24), { at: LA, yaw: YG }); else if (ends) m.setDown(ends, { at: LA, yaw: YG, near: at(t, L1.end - 0.36, L1.end + 0.08), move: at(t, L1.end + 0.08, put, 'io') }); /* 右手凑过来接住竿子前头再放到地上：竿子不跟着身子弯下去，也就不从袍子里穿过 */
    const rub = win(t, L2.end + 0.1, L3.at + 0.7, 0.35, 0.5), up = win(t, L3.at + 1.30, L3.end + 0.22, 0.32, 0.36); if (rub > 0) { m.arm('R', { space: 'mid', p: [0.05, -0.42, 0.42], pole: [1, -0.6, 0], fingers: [-0.5, 0.2, 0.8], palm: [-0.2, 0.9, 0.1], hand: 'relax' }, rub).arm('L', { space: 'mid', p: [0.05 + 0.03 * Math.sin(t * 8), -0.36, 0.46], pole: [1, -0.6, 0], fingers: [-0.8, 0, 0.5], palm: [0.1, -0.95, 0], hand: 'relax' }, rub); }
    // 脸：愣住 → 不怕了，眉毛一抬，像跟邻居打招呼 → 听见“家里就黑了”，嘴边的笑停住，眉心往上一软 → 看回来，眼睛弯了
    const soft = at(t, L3.at + 1.0, L3.at + 1.7), glad = at(t, L3.end + 0.05, L3.end + 0.5);
    m.gaze(V(E.x - 0.2, E.y - 0.1 - 0.06 * near, A.monk.z + 0.42), at(t, L1.at + 0.18, L1.at + 0.55)).gaze([E.x - 0.2, 3.4, A.monk.z + 1.3], up, { head: 0.6 });
    m.mood('愣', at(t, L1.at + 0.1, L1.at + 0.3) * (1 - at(t, L1.end, L1.end + 0.5))).mood('问', win(t, L2.at - 0.3, L2.end + 0.5, 0.25, 0.4)).mood('好奇', 0.45 * win(t, L2.end + 0.2, L3.at + 1.2, 0.3, 0.4)).mood('想你', soft * (1 - 0.35 * glad)).mood('温和', 0.55 * glad).expr({ open: 0.35 * (1 - at(t, L0.at + 0.4, L0.at + 0.5)) + 0.4 * at(t, L1.at + 0.15, L1.at + 0.4) * (1 - at(t, L1.end + 0.4, L2.at)), blink: Math.max(blink(t, L1.end + 0.12), blink(t, L2.end + 0.5), blink(t, L3.at + 1.12), blink(t, L3.end + 0.12, 0.24)) }); m.head({ roll: -5 * win(t, L2.at + 0.2, L3.at + 0.4, 0.4) + 5 * glad }); c.say(m, '唐僧');
    // —— 马：先看见的是它
    const hx = 2.82; hm.at(hx, 0.4 * s.GY(hx * 1.3 + 9, 0.4) - 0.02, 0.28).face(-96).pose('stand').pose('follow', 0.5).mood('温顺').mood('留神', at(t, L1.at - 0.25, L1.at) * (1 - at(t, L2.end, L2.end + 1))).gaze(E, 0.5 * at(t, L1.at - 0.3, L1.at + 0.1)).head({ pitch: -7 * at(t, L1.at - 0.28, L1.at + 0.05) * (1 - near) + 4 * near + wob(t * 0.6, 5) * 2.5, yaw: wob(t * 0.5, 8) * 3 }); hm.rein(m.point('packTop'), 0.16); /* 缰绳拴在背架上：两只手一只摸石头、一只提灯笼，都不得空。原来牵在右手里，绳子从胸口穿过去，一弯腰就在腋下露出一截，像根杆子 */
    // —— 他：睁得慢，像屋里有人应门；答话时眼睛里有笑，说到家，眼睛滑过去看
    const op = kf(t, [[L1.at - 0.55, 0], [L1.at - 0.15, 0.30, 'io'], [L1.at + 0.05, 0.36, 'lin'], [L1.at + 0.5, 0.95, 'io']]), bl = Math.max(blink(t, L1.end + 0.22), blink(t, L2.at + 0.85), blink(t, L3.at - 0.18), blink(t, L3.at + 1.05), blink(t, L3.end + 0.36, 0.22)), eye = m.point('eye').clone(), wm = 0.35 + 0.65 * win(t, L2.at + 0.4, L3.at + 1.4, 0.5, 0.6) + 0.25 * at(t, L3.end, c.dur);
    // 三句话三个样子：头一句，脸从黑里侧着转过来，歪着打量；第二句“一走”，下巴往洞外一抬；“家里就黑了”，眼光落到自己攥着的拳头上，停一停，再抬回来
    const come = at(t, L1.at - 0.12, L1.at + 0.62, 'io'), tilt = win(t, L1.at + 0.1, L2.at + 0.9, 0.5, 0.6), chin = kf(t, [[L3.at - 0.22, 0], [L3.at - 0.06, -0.22, 'io'], [L3.at + 0.26, 1.08, 'io'], [L3.at + 0.42, 1, 'io'], [L3.at + 0.78, 0.9, 'lin'], [L3.at + 1.25, 0, 'io']]), look = kf(t, [[L3.at + 1.20, 0], [L3.at + 1.66, 1, 'io'], [L3.end + 0.06, 1, 'lin'], [L3.end + 0.46, 0, 'io']]);
    const w = inside(c, '石缝', EY, { mane: true, sc: 1.0, yaw: 44, side: -34 * (1 - come) + 7 * chin, pitch: -2 * near - 10 * chin + 7 * look, roll: 11 * tilt + 4 * win(t, L2.at + 0.9, L3.at, 0.4) - 4 * chin - 5 * look, open: Math.max(0, op * (1 - 0.20 * look) * (1 - bl)), look: eye, warm: wm, lips: 0.20 * come + 0.10 * tilt - 0.10 * look, brow: 0.55 * look + 0.45 * (1 - at(t, L2.at, L2.at + 0.8)), cres: lerp(0.62, 0.24, come) - 0.06 * look, k: 0.9, eye: 0.18, spark: 0.13, beam: 0.12, spot: 0.35, glow: 0.10, len: 1.5, body: lerp(0.05, 0.20, near), fist: { k: look }, veil: lerp(0.07, 1, at(t, L1.at - 0.55, L1.at + 0.12)), col: [0.120, 0.072, 0.036], dark: lerp(1, lerp(0.70, 0.42, near), at(t, L1.at - 0.50, L1.at + 0.3)) }); c.say(w, '悟空');
    // —— 光：灯笼照着两个人当中那块地、照着石缝的边；搁下以后，光从下头漫上去，照见他的脸、脖子和拳头
    m.lamp(c, 0, lerp(0.55, 1.25, near)); c.light(1, [EY.x + 0.34, EY.y - lerp(0.05, 0.34, near), EY.z + 0.62], 0xffd9a0, lerp(0.10, 0.34, near) * at(t, L1.at - 0.5, L1.at + 0.5), 1.7).light(2, [-2.2, 1.6, 1.6], 0x7fa4e0, 0.55); c.key({ dir: [-0.40, 0.50, 0.75], col: 0x9ab4e6, int: 0.95 }); c.light(3, [-0.05, lerp(1.35, 0.70, near), 1.5], LANTERN, lerp(1.1, 1.3, near), 0); c.post({ exposure: 1.22, mblur: 0.5 }); c.shadow([0.6, 0.9, 0.4], 2.6); c.focus(m.point('eye'), 0.10);
    c.fx('motes', { pos: [0.2, 1, 1], area: [2.4, 1.6, 1.4], n: 70, colors: [0xffe8c0, 0xb0a890, 0x403830], int: 0.35, size: [0.003, 0.008] });
  },

  // 8-3　全片最后一个扣子。100 毫米微距，机位不动，只有手在动
  //  0–0.9      黑里先有一只拳头的轮廓；灯笼凑近，米黄的光从右边漫上来                 手：和石头一个颜色，有青苔
  //  0.4–1.7    “手里是什么？”缝里那张脸虚着，眼睛里带笑，看过来
  //  2.1–2.7    “桃核。”
  //  2.8–5.0    “五百年，没敢看。”小指、无名指、中指、食指、拇指，一根一根：先绷，粘住，扯开一点，又粘住，才起来。眼睛挪开，闭上
  //  5.0–5.3    核躺在掌心，没有动静                                               核
  //  5.3        一道细缝
  //  5.45–6.3   芽弯着腰拱出来
  //  6.35       芽尖亮了，一粒米大。磬。石头退进暗处，只剩这点橘红照着掌心的纹路            芽尖
  //  6.6–8      停住看它：灯笼晃了一下（和尚先看见的）；子叶张开；背后那双眼睛这才慢慢睁开，看它
  '8-3': (t, u, c) => {
    const L = c.line(1), s = c.set('wuxing', { mode: 'macro', heat: 0.6, hole: true }), cam = s.cams['8-3']; cv(c, cam); c.hand(0.0005, 0.35); c.clip(0.05, 60); c.shadow([0, 0, 0.03], 0.17);
    const T = [L.at + 0.72, L.at + 1.12, L.at + 1.52, L.at + 1.92, L.at + 2.24], f = (a) => kf(t, [[a - 0.22, 0], [a - 0.02, -0.035, 'io'], [a + 0.10, 0.13, 'out'], [a + 0.24, 0.15, 'lin'], [a + 0.56, 1.045, 'io'], [a + 0.80, 1, 'io']]), op = [f(T[4]), f(T[3]), f(T[2]), f(T[1]), f(T[0])], sh = 0.75 * win(t, T[0] - 0.3, T[4] + 0.3, 0.2, 0.3);
    const h = stoneHand(c, s, t, { open: op, strain: sh });
    const crack = L.end + 0.35, lit = L.end + 1.395, k = kf(t, [[crack, 0], [crack + 0.14, 0.15, 'out'], [crack + 0.30, 0.24], [lit, 0.80, 'io'], [lit + 0.55, 0.93, 'out'], [c.dur + 0.2, 1, 'out']]), dim = at(t, lit - 0.25, lit + 0.35), on = at(t, lit - 0.02, lit + 0.10, 'out'), sp = c.fx('peachsprout', { pos: s.anchors.pit, k, ...SPROUT, glow: 0.22 * (1 - on) + on * (1 + 0.5 * hit(t, lit + 0.08, 4)) }), tip = sp.tip();
    const up8 = at(t, lit + 0.25, lit + 0.9); // 芽亮之前他只有六成亮，沉在石头深处；芽亮了才被照出来
    // —— 光：先只有石头自己的一点余温和一道冷边；灯笼凑近了，手才有颜色
    const near = at(t, 0.05, 0.9), jolt = hit(t, lit + 0.18, 3.5) * Math.sin((t - lit - 0.18) * 17) * (t > lit + 0.18 ? 1 : 0), lp = V(lerp(0.40, 0.17, near), lerp(-0.02, 0.055, near) + 0.008 * jolt, 0.21);
    c.key({ dir: [lerp(1.2, 0.7, near), 0.75 + 0.05 * jolt, 0.6], col: LANTERN, int: (0.7 + 0.9 * near) * (1 - 0.72 * dim) }).fill({ dir: [-0.7, 0.2, 0.5], col: 0x585c66, int: 1.0 - 0.55 * dim }).hemi({ int: 1 - 0.6 * dim }); c.light(0, tip.clone().add(V(0, 0.004, 0.012)), ORANGE, 0.021 * on * (1 + 0.5 * hit(t, lit + 0.08, 4))).light(1, FLAMP, 0xffd9a0, 0.15 + 0.35 * up8, 0.95).look({ bg: 0x030306 });
    c.light(2, lp, 0xffd690, 0.40 * near * (1 - 0.72 * dim), 0); if (on > 0) c.fx('a8_guang', { p: tip.clone().add(V(0.001, lerp(0.013, 0.003, at(t, lit + 0.25, c.dur)), 0.004)), r: 0.0021 * (0.6 + 0.4 * on), k: on * (0.9 + 0.7 * hit(t, lit + 0.08, 4)), halo: 13 });
    // —— 缝里的他：看问话的人，看拳头，看别处，闭上；芽尖亮了，这才敢慢慢睁开，看它
    const eo = kf(t, [[0.5, 0], [1.05, 0.80], [L.at + 1.25, 0.80, 'lin'], [L.at + 1.6, 0.50], [L.end - 0.30, 0.42, 'lin'], [L.end + 0.10, 0], [lit + 0.22, 0, 'lin'], [lit + 0.70, 0.40, 'io'], [lit + 1.25, 0.95, 'io']]), fist = win(t, L.at - 0.12, L.at + 0.86, 0.16, 0.16), away = at(t, L.at + 1.30, L.at + 1.55) * (1 - at(t, L.end + 0.2, L.end + 0.4)), see = at(t, lit, lit + 0.2), sad = at(t, L.at + 1.0, L.at + 1.6);
    // 先看问话的人，眼睛里有笑；说“桃核”时瞄一眼自己的拳头，又看回来；说到“没敢看”，笑没了，眼睛垂下去，闭上
    const w = inside(c, '石缝', EYE3, { ...FACE3, col: FACE3.col.map((v, i) => v * lerp([0.50, 0.62, 0.62][i], 1, up8)), open: eo * (1 - Math.max(blink(t, 1.55), blink(t, L.at - 0.20), blink(t, L.at + 0.80))), look: V(0.75, 0.10, 0.9).lerp(s.anchors.pit, fist).lerp(V(-0.34, -0.62, 0.4), away).lerp(tip, see), spark: 0.16, warm: 0.55 * (1 - sad) + 0.8 * at(t, lit + 0.7, lit + 1.3), lips: 0.16 * (1 - sad) + 0.10 * at(t, lit + 0.9, lit + 1.5), brow: 0.25 + 0.45 * sad, eye: lerp(0.20, 0.34, up8), dark: lerp(0.84, 0.72, near) + 0.04 * dim - 0.40 * up8 }); c.say(w, '悟空'); c.light(3, BLAMP, 0xffd9a0, 0.46 + 0.04 * up8, 0.9); // 芽亮了，他的脸才跟着亮起来
    // —— 石屑：每松开一根，落一小撮
    T.forEach((a, i) => { const q = h.point('tip' + (4 - i)); c.fx('emitter', { key: '石屑' + i, pos: [q.x - 0.012, q.y - 0.002, q.z + 0.004], shape: 'box', area: [0.022, 0.006, 0.012], at: a + 0.02, over: 0.5, until: a + 0.6, n: 46, dir: [0, -1, 0], cone: 40, speed: [0.0, 0.06], grav: 1.1, life: [0.5, 0.9], size: [0.0006, 0.0022], sprite: 'flake', add: 0, lit: 1, colors: [0x8a8478, 0x6a6458, 0x4a463e] }); });
    c.fx('motes', { pos: [0.05, 0.02, 0.05], area: [0.2, 0.1, 0.08], n: 40, colors: [0xffe8c0, 0xb0a890, 0x403830], int: 0.3 * near, size: [0.0004, 0.0011] });
    c.focus(V(0.03, 0.01, 0.07).lerp(s.anchors.pit, at(t, T[3], L.end + 0.2)).lerp(tip, at(t, crack, lit - 0.1)), 0.30); // 光圈收了一档：后头那张脸虚着，但眉弓、鼻梁、弯弯的眼睛要看得清
  },

  // 8-4　日出。全片只有这一次“天亮”：芽尖那粒光，就是山顶那颗小太阳。换景都藏在速度里
  //  0–1.15     还是那只手：芽尖的光鼓成一颗小桃，离开掌心，往上走；镜头跟着它             那粒光
  //  1.15–2.1   还是这粒光：从五行山的指缝里升出来，一路升到山顶老地方，停住，长成小太阳    那粒光
  //  1.8–2.8    天亮了：花果山从墨蓝变成有颜色的早晨，水帘、桥、桃花一样一样亮出来         家
  //  1.95–3.2   五座峰像手指，一根一根张开；掌心里有个小人站起来                      掌心
  //  2.95–4.28  镜头一口气推到他跟前：伸一个五百年的懒腰，骨头响三下，石屑抖落             他
  //  4.28–5.75  极速后拉，满天的灯一颗接一颗亮过来，最后亮到右下角那一粒橘红：家           家
  //  5.75–6.95  东海：金箍棒从水里抽出来，海晃了晃，自己圆住；龙王按着珠冠挥爪
  //  6.95–7.6   一道金线飞来，他早把耳朵凑过去了。叮
  //  7.6–9.0    掏了掏耳朵，手停在半道，抬头看见那颗小太阳：吸一口气，肩膀落下来，眉头松开了
  //  9.0–9.4    转身就走
  '8-4': (t, u, c) => {
    const cB = 1.15, pull = 4.28, cC = 4.50, cD = 5.75, cE = 6.95;
    if (t < cB) return leave(t, c, cB); if (t < cC) return bloom(t, c, cB, pull, cC); if (t < cD) return full(t, c, cC, cD); if (t < cE) return sea(t - cD, c, cE - cD); return ear(t - cE, c);
  },
};

/** 8-4 甲：芽尖那粒光鼓成一颗小桃，离开掌心，往上走。镜头跟着它 */
function leave(t, c, end) {
  const s = c.set('wuxing', { mode: 'macro', heat: 0.6, hole: true }), base = s.cams['8-3'], P = s.anchors.pit, off = at(t, 0.34, 0.60, 'io'), sp = c.fx('peachsprout', { pos: P, k: 1, ...SPROUT, glow: 1 - 0.9 * off, sway: 1 + 4 * hit(t, 0.42, 4) }), tip = sp.tip().clone(), swell = kf(t, [[0, 0], [0.30, 1.12, 'io'], [0.42, 1, 'io']]);
  stoneHand(c, s, t, { open: [1, 1, 1, 1, 1], curl: 0.45 * win(t, 0.45, 1.1, 0.25, 0.25) });
  const rise = 0.016 * at(t, 0.05, 0.40) + 0.034 * at(t, 0.36, 0.95, 'io') + 0.10 * at(t, 0.58, end + 0.10, 'in'), O = tip.clone().add(V(0.006 * Math.sin(t * 5) * off, 0.004 + rise, 0.006)), dim = 1;
  c.fx('tao', { p: O, s: lerp(0.004, 0.0125, swell), tint: 'home', k: 1.25, halo: 1.1, twig: false, rot: [0.12, 0, 0.16 * Math.sin(t * 5)] }); c.fx('a8_guang', { p: O.clone().add(V(0, 0, 0.012)), r: lerp(0.0021, 0.0032, swell), k: lerp(1, 0.55, swell), halo: 15 });
  const up = O.y - tip.y, w = Math.min(0.142, up * 1.08 + 0.006 * at(t, 0.5, 1.1)); /* 镜头跟着那粒光走，它一直停在画面上三分之一；到石壁上沿就不再抬，免得看见布景的边 */ cv(c, { p: [base.p[0], base.p[1] + 0.85 * w, base.p[2]], l: [base.l[0], base.l[1] + w, base.l[2]], fov: 14 }); c.clip(0.05, 60); c.shadow([0, 0, 0.03], 0.17);
  c.key({ dir: [0.7, 0.8, 0.6], col: LANTERN, int: 1.6 * 0.28 }).fill({ dir: [-0.7, 0.2, 0.5], col: 0x585c66, int: 0.45 }).hemi({ int: 0.4 * dim }); c.light(2, [0.17, 0.055, 0.21], 0xffd690, 0.112, 0); c.light(0, O.clone().add(V(0, 0.002, 0.014)), ORANGE, 0.024 + 0.020 * swell).light(1, FLAMP, 0xffd9a0, 0.50, 0.95).look({ bg: 0x030306 }); c.focus(O, 0.30); c.post({ mblur: 0.6 });
  inside(c, '石缝', EYE3, { ...FACE3, open: 0.95, look: O, warm: 0.8, lips: 0.10 + 0.08 * at(t, 0.1, 0.8), brow: lerp(0.70, 0.35, at(t, 0.1, 0.9)), spark: 0.16, dark: 0.36, turn: 0.30 }); c.light(3, BLAMP, 0xffd9a0, 0.5, 0.9); // 头一格与 8-3 末一格是同一张脸：不眨眼，看着同一粒光
}

/** 8-4 乙用的五行山：往前挪、收小一点，近处的花果山、远一层的五座峰、最上头的新太阳才装得进一张画。S 是手长（米） */
const SHAN = { at: [12, 40, -56], S: 52, A: -12 };
/** 五座峰：合着的样子 → 张开的样子（根、中、梢三节各弯多少度，再往外撇几度）。一座一声，从拇指数到小指。
 *  张开时三节是直的，指头之间撇得开：从前中节、梢节往回卷，五座峰一虚就成了几片卷边的菜叶 */
const FIVE = [['thumb', [56, 16, 30], [12, 2, 2], 6], ['index', [72, 19, 27], [64, 3, 3], -30], ['mid', [73, 18, 26], [70, 3, 3], -9], ['ring', [73, 19, 27], [67, 3, 3], 12], ['pinky', [73, 20, 28], [62, 3, 3], 27]];
const FENG = [1.95, 2.12, 2.29, 2.46, 2.63];
/** 那粒光从哪儿升到哪儿（离掌心，手长的几成） */
const UP0 = 0.12, UP1 = 0.84;
/** 伸懒腰，骨头响三下 */
const GU = [3.55, 3.72, 3.90];
/** 8-4 乙：光从指缝里升出来，停在山顶老地方，天亮了；五峰张开，掌心里的小人站起来；镜头一口气推到他跟前看他伸懒腰 */
function bloom(t, c, a, pull, end) {
  const S = SHAN.S, dawn = at(t, 1.80, 2.75, 'io'), rise = at(t, a - 0.25, 2.05, 'out3'), grow = at(t, 1.85, 2.5, 'back');
  const s = c.set('huaguo', { mode: 'day', sun: lerp(0.08, 1, dawn), twig: 0, seeds: lerp(1, 0.45, dawn), key: false, years: 1, near: false, orb: false, air: lerp(0.3, 1, dawn) }), o = { yaw: [] }; c.look(s.LOOKS.lamp, 1 - dawn);
  FIVE.forEach(([f, x, y, yw], i) => { const k = kf(t, [[FENG[i] - 0.06, 0], [FENG[i] + 0.46, 1.07, 'io'], [FENG[i] + 0.74, 1, 'io']]); o[f] = x.map((v, q) => lerp(v, y[q], k)); o.yaw.push(yw * k); });
  const pm = V(...SHAN.at), LP = pm.clone().add(V(0, lerp(UP0, UP1, rise) * S, 0.03 * S * rise)), h = c.actor('wuxingshan').stand(SHAN).age({ moss: 1 }).pose5(o); h.open = at(t, FENG[0], FENG[4] + 0.6, 'io');
  h.lamp(lerp(0.75, 0.95, rise), { r: lerp(0.026, 0.050, grow), at: LP, halo: 13 }); s.set({ sunAt: LP, sunR: 5 }, c); c.fx('wuxing_yun', { ...SHAN, k: lerp(0.26, 0.42, dawn), fall: 0, amb: lerp(0.5, 2.8, dawn) });
  // 天：夜里是墨蓝，灯停住的那一刻从它周围烧开一圈桃红，再往外是透亮的青蓝。比 1-1 的早晨再亮、再暖一档：那天是等来的，这天是点亮的
  { const k = s.sky.u; k.uAirW.value = lerp(0.5, 1.9, dawn); k.uAirS.value = lerp(0.75, 1.2, dawn); k.uAirT.value.setRGB(lerp(0.012, 0.055, dawn), lerp(0.035, 0.225, dawn), lerp(0.075, 0.345, dawn)); k.uAir.value = lerp(0.45, 2.7, dawn); }
  // —— 他：真的只有山的十分之一不到。先蜷着，站起来，再一节一节伸开
  const SC = 3.2, P0 = pm.clone().add(V(-0.02 * S, -0.005 * S, 0.08 * S)), up = at(t, 2.70, 3.15, 'io'), st = at(t, 3.32, 3.92, 'io'), jr = GU.reduce((v, q) => v + hit(t, q, 12), 0), dir = V(-0.58, 0, 0.82).normalize(), w = bareHands(wk(c)).scale(SC).at(P0).face(-35 + 32).pose('squat').pose('stand', up);
  w.arm('L', { p: [0.28, 0.98, 0.05], pole: [1, 0.2, -0.3], fingers: [-0.3, 1, 0], palm: [0, 0.5, 1], hand: 'fist' }, st).arm('R', { p: [0.42, 0.80, -0.15], pole: [1, 0.3, -0.4], fingers: [-0.6, 0.6, -0.2], palm: [0, 0.6, 0.8], hand: 'fist' }, st);
  w.lean([lerp(14 * (1 - up), -9, st), 0, 5 * st + 2.5 * jr * st]).spine([-11 * st, 6 * st, 6 * st * Math.sin((t - 3.4) * 7)]).head({ pitch: lerp(24, -6, up) * (1 - 0.3 * st), roll: -9 * st }).hips([0.05 * st, 0.02 * jr, 0]).mood('困', 1 - st).mood('释然', 0.7 * st).expr({ blink: st > 0.25 ? 1 : 0, open: 0.62 * st }).tail({ lift: 40 * st, curl: 60, side: 20 });
  const g = w.point('chest'), hd = w.point('handL'); [[2.85, g, 110], ...GU.map((q, i) => [q, [hd, g, w.point('handR')][i], 80])].forEach(([q, p, n], i) => c.fx('emitter', { key: '石屑' + i, pos: p, shape: 'ball', area: 0.28 * SC, at: q, over: 0.25, until: q + 0.3, n, dir: [0, 0.4, 0.3], cone: 90, speed: [0.5, 4], drag: 0.5, life: [0.6, 1.4], size: [0.03, 0.12], colors: [0xa8a48c, 0x8c8470, 0x6f8458], sprite: 'flake', add: 0, lit: 1, grav: 9 }));
  // —— 机位：贴着那粒光从指缝里钻出来 → 退到看得见整座家 → 一口气推到他跟前 → 弹开
  const W0 = { p: [pm.x - 0.10 * S, pm.y + 0.10 * S, pm.z + 1.10 * S], l: [LP.x, LP.y - 0.11 * S, LP.z], fov: 32 }, W1 = { p: [-86, -3, 65], l: [2, 22, -30], fov: 49 }, W2 = { p: [-80, 0, 61], l: [3, 23, -31], fov: 48 }, N = { p: P0.clone().addScaledVector(dir, 6.5).add(V(0, 2.0, 0)).toArray(), l: P0.clone().add(V(0, 3.95, 0)).toArray(), fov: 48.5 }; // 走近、放宽：他在画面里一样大，背后的五座峰却退远了，装得下，数得出是五根指头
  const x = at(t, 2.92, 3.52, 'io'), e = (1 - Math.exp(-2.7 * x)) / (1 - Math.exp(-2.7)), wide = mixCam(mixCam(W0, W1, at(t, a + 0.05, 2.35, 'io')), W2, at(t, 2.2, 3.2, 'lin')), near = { p: V(...wide.p).lerp(V(...N.p), e).add(V(0, 17 * Math.sin(Math.PI * x) * (1 - x ** 4), 0)).toArray(), /* 快到跟前时早些落下来，免得最后一下从俯看猛地甩成仰看 */ /* 从掌沿上头翻进去：看得见掌心和他，看不见掌底 */ l: V(...wide.l).lerp(V(...N.l), at(t, 2.88, 3.36, 'io')).toArray(), fov: lerp(wide.fov, N.fov, x) }, far = at(t, pull - 0.02, end + 0.02, 'in3');
  c.fx('wuxing_yun', { key: '掌心', at: pm.clone().add(V(0, 0.066 * S, 0.02 * S)).toArray(), S: S * 0.62, A: SHAN.A + 40, k: 0.50 * dawn * (1 - 0.45 * at(x, 0.45, 0.8)), fall: 0, amb: 2.6, floor: [P0.y - 0.4, 2.2] }); c.fx('wuxing_yun', { key: '脚下', at: P0.clone().add(V(0, 0.034 * S, 0)).toArray(), S: S * 0.36, A: 0, k: 0.34 * dawn * at(t, 2.6, 3.0), fall: 0, amb: 2.6, floor: [P0.y - 0.2, 1.5] }); // 掌心里也浮着一圈薄云，盖住峰脚和掌面的接缝；推到跟前淡成薄薄一层，留在山脚
  cv(c, far > 0 ? mixCam(near, { p: V(...N.p).addScaledVector(dir, 900).add(V(0, 120, 0)).toArray(), l: V(...N.l).add(V(0, 11 * at(far, 0, 0.12), 0)).toArray(), fov: 46 }, far) : near); c.clip(1, 3500); c.fog({ dens: lerp(0.0022, 0.0012, dawn) }); c.focus(w.point('eye'), 0.22 * x * (1 - far));
  if (x > 0.5) c.shadow(P0.clone().add(V(0, 2.4, 0)), 11); else c.shadow([2, 5, -30], 80);
  c.key({ dir: V(...(s.FAR_KEY.toArray?.() ?? s.FAR_KEY)).lerp(V(-0.62, 0.62, 0.45), x).toArray(), col: 0xffcf9e, int: lerp(lerp(0.7, 9.5, dawn), 4.6, x) }).fill({ dir: [-0.75, 0.15, 0.65], col: 0xffd9c4, int: lerp(0.15, 1.7, dawn) * (1 - 0.45 * x) }).hemi({ sky: 0xb9c8ea, gnd: 0x7a5a48, int: lerp(0.12, 0.42, dawn) }); c.light(1, P0.clone().add(V(-4, 6, 6)), 0xffbf8a, 34 * x, 30);
  c.fx('a8_guang', { p: LP, r: 4.6, k: 0.55 * dawn * (1 - x), halo: 15 }); c.light(0, LP, ORANGE_LIT, 2600 * dawn * (1 - x), 130); c.rays(LP, 0.10 + 0.07 * dawn, [1, 0.45, 0.18], 0.95, 1.3); c.post({ mblur: 0.6, exposure: lerp(1.05, 1.42, dawn), sat: lerp(1.08, 1.2, dawn) });
}

/** 8-4 丙：满天的灯一颗接一颗亮过来，最后亮到右下角：家 */
function full(t, c, cut, end) {
  const s = c.set('pantao', { full: true, near: false, wide: 1, wake: at(t, cut + 0.02, cut + 0.98, 'lin') }), K = s.cams['全貌'], q = at(t, cut - 0.10, cut + 0.80, 'out3'), go = at(t, end - 0.16, end + 0.02, 'in3'), A = { p: [10, 14, 60], l: [20, 4, -300], fov: 52 }, B = mixCam(K.b, { p: [-70, 76, 560], l: [-40, 6, -300], fov: 46 }, at(t, cut + 0.4, end, 'lin')), m = mixCam(A, B, q);
  if (go > 0) m.l = [m.l[0] + 520 * go, m.l[1] - 60 * go, m.l[2]]; cv(c, m); c.clip(1, 8000); c.shadow([0, 0, 0], 20); c.post({ mblur: 0.7 });
  // 家：从画面正中一路退到右下角，成了满天灯里唯一橘红的一粒；最后一颗灯亮完，它自己也亮了一下，像在答应
  const b = go > 0 ? mixCam(A, B, q) : m, H = scr(b, lerp(0.05, 0.60, q), lerp(0.10, -0.42, q), lerp(300, 520, q)), yes = hit(t, cut + 0.92, 4) * at(t, cut + 0.86, cut + 0.94); c.fx('a8_guang', { p: H, r: lerp(9, 5.6, q) * (1 + 0.45 * yes), k: 1 + 0.5 * yes, halo: 11 });
  const isle = c.fx('huaguo_mini', { sun: 0.9, lamp: 0.5, green: 1 }); isle.root.position.copy(H).add(V(-6, -20, 0)); isle.root.scale.setScalar(0.36);
}

/** 8-4 丁：x = 进东海以来的秒数。金箍棒从水里抽出来（看得清两头的金箍），飞远了才收成一道金线；海晃一晃，自己圆住 */
function sea(x, c, dur) {
  const TY = 84 + 470 * at(x, 0, 0.80, 'in'), LEN = 150, wb = x > 0.20 ? Math.exp(-(x - 0.20) * 2.8) * Math.min(1, (x - 0.20) * 7) : 0, jig = Math.cos((x - 0.20) * 11), tail = TY - LEN;
  c.set('longgong', { pillar: 1 - at(x, 0, 0.10), jig: 0.34 * wb * jig, wave: 1 + 1.8 * wb, lance: tail > 60 && x < 0.95 ? { a: [4, Math.max(96, tail - 160), 0], b: [4, tail, 0], w: 1.5, k: 1.3 * (1 - at(x, 0.7, 0.95)), halo: 6, fade: [0.7, 0.10], tip: 1.2, speed: 6 } : null });
  if (x < 0.9) { c.fx('ruyi', { from: [4, tail, 0], to: [4, TY, 0], thick: 250, hot: 0.18, flow: 0, spin: x * 1.3 }); if (x > 0.05 && x < 0.7) c.fx('emitter', { key: '抽水', pos: [4, 97, 0], shape: 'ball', area: 7, at: 0.06, over: 0.4, until: 0.7, n: 160, dir: [0, 1, 0.2], cone: 70, speed: [20, 90], drag: 0.6, life: [0.5, 1.0], size: [0.6, 2.4], colors: [0xe8fbff, 0x9fe4f4, 0x57b8d8], grav: 150 }); }
  const inn = 1 - at(x, -0.05, 0.24, 'out3'), go = at(x, dur - 0.16, dur + 0.02, 'in3'); cv(c, { p: [52, 118, 360], l: [22 - 200 * inn + 330 * go, 92 + 60 * go, 0], fov: 38 }); c.clip(0.5, 6000); c.post({ mblur: 0.7 });
  const top = 100 * (1 + 0.05 * wb * jig), calm = at(x, 0.68, 0.92), lw = c.actor('longwang').at(-30, top * 0.93, 28).scale(46).face(34).trail({ len: 3.4 }).mood('吃惊', 1 - calm).mood('松快', calm).lean([0, 0, 9 * wb * Math.sin((x - 0.2) * 11)]).crown({ tilt: 16 * wb, lift: 0.05 * wb }).press(1).wave(x * 1.5, at(x, 0.70, 0.92)).expr({ open: 0.95 * at(x, 0.72, 0.94), smile: 0.5 * calm }); lw.strand('beardS')?.stiff(4); lw.gaze([4, lerp(150, 420, at(x, 0.15, 0.7)), 200], at(x, 0.1, 0.3)).gaze([40, 116, 360], at(x, 0.58, 0.84, 'io'), { head: 0.9 }); // 先仰头送那根棍子，再低下头朝这边笑着挥手：一直仰着，看见的只是下巴底。山羊胡子绷紧些：头一低，软胡子会甩上去糊住张开的嘴
  c.shadow([-20, 112, 24], 42); c.light(0, [6, 132, 88], 0xbfe8f0, 11000); { const e = lw.point('eye').clone(); c.light(1, e.clone().add(V(16, -30, 36)), 0xd0f6ff, 11500, 110).light(2, e.clone().add(V(48, 12, -34)), 0xffe39c, 12000, 130); } // 脚下的水球从前下方把脸和胸口映亮；右上那颗亮星给须、角勾一道淡黄的边
}

/** 8-4 戊：x = 到银枝路上以来的秒数。金线在 ER 入耳；GO 转身迈步 */
const ER = 0.65, GO = 2.03;
function ear(x, c) {
  const s = c.set('yinzhi'), A = s.anchors, go = at(x, GO, GO + 0.55, 'io'), w = bareHands(wk(c)), wait = at(x, -0.25, 0.05), n = hit(x, ER, 5) * (x > ER ? 1 : 0), dig = win(x, ER + 0.10, ER + 0.72, 0.20, 0.26), see = at(x, ER + 0.42, ER + 0.72);
  // 机位齐肩，与眼睛一样高；那颗小太阳挂在右上角，和 8-5 是同一个位置，他脸上的暖光就是它照的
  const inn = 1 - at(x, -0.05, 0.30, 'out3'), C = { p: [1.62, 1.27, 2.05], l: [0.10, 1.25, 0], fov: 19 }, C2 = { p: [1.50, 1.27, 1.90], l: [0.10, 1.25, 0], fov: 18.5 }, K = mixCam(C, C2, at(x, 0.4, 2.45, 'io')); s.set({ sunAt: scr(C, 0.70, 0.62, 130), sunR: 1.05, breath: 0.4 }, c); cv(c, { ...K, l: [K.l[0] - 1.3 * inn, K.l[1] + 0.4 * inn, K.l[2]] });
  const F = V(...C.l).sub(V(...C.p)).normalize(), RT = V().crossVectors(F, V(0, 1, 0)).normalize(), SD = RT.clone().multiplyScalar(0.80).add(V(0, 0.50, 0)).addScaledVector(F, -0.42).normalize();
  w.at(V(0.35 * go, 0, 0.10 * go).add(A.rest)).face(lerp(60, 98, go)).pose('relaxed').floor(0); if (x > GO) w.gait('swagger', 0.42 * go, { arms: 0.6, stride: 1.2 }, at(x, GO, GO + 0.2)); idle(w, x + 4, 0.6);
  const hd0 = w.point('eye').clone(); w.gaze(hd0.clone().addScaledVector(SD, 6), see, { head: 0.75, chest: 0.15 });
  // 等的时候眼睛是亮的、嘴边含着笑，像听见熟人的脚步；入耳一激灵；掏耳朵舒服得眼睛弯成两道；抬头看见那颗小太阳，这口气才真正松下来，笑慢慢化开
  w.mood('平静').mood('释然', 0.4 * wait).expr({ wide: 0.6, smile: 0.5, brow: 0.25 }, wait * (1 - at(x, ER - 0.02, ER + 0.10))).mood('笑眼', Math.min(1, 1.8 * dig) * (1 - see)).expr({ open: 0, teeth: 0, smile: 0.55 }, dig * (1 - see)).expr({ browIn: -0.75, brow: 0.7 }, wait * (1 - see)).expr({ blink: Math.max(win(x, ER - 0.02, ER + 0.66, 0.06, 0.16), blink(x, 0.34, 0.16), blink(x, GO - 0.02, 0.18)) }); w.X.innerUp += 15 * wait * (1 - see); w.relief((x - ER - 0.46) * 1.7); { const k = at(x, 1.35, 1.95); w.expr({ smile: 1.1, brow: 0.45, browIn: -0.6, lid: 0.10, open: 0, teeth: 0 }, k); w.crescent(0.42 * k); w.X.innerUp += 5 * k; }
  w.head({ roll: -14 * wait * (1 - at(x, ER, ER + 0.2)) + 7 * dig * (1 - see) - 5 * n, yaw: 10 * dig * (1 - see), pitch: 3 * n }).ears({ R: -14 * wait * (1 - see) });
  if (dig > 0) w.arm('R', { space: 'head', p: [1.42, 0.02 + 0.03 * Math.sin(x * 24) * (1 - see), -0.28], pole: [1, -0.5, -0.4], fingers: [-0.8, 0.55, 0.1 + 0.25 * Math.sin(x * 24) * (1 - see)], palm: [-0.3, -0.2, 0.9], hand: 'point' }, dig); // 小指伸进右耳，转两下
  const E = w.point('earR').clone(), q = clamp((x + 0.05) / (ER + 0.05)), path = (k) => { k = clamp(k); const a = V(-5.5, 3.4, 3.2), b = V(-1.9, 1.0, 0.9), i = 1 - k; return a.multiplyScalar(i * i).addScaledVector(b.add(E), 2 * i * k).addScaledVector(E, k * k); }, hd = q ** 1.2;
  if (x < ER) c.fx('ruyi', { from: path(hd - 0.10 * (1 - 0.85 * q)).toArray(), to: path(hd).toArray(), thick: lerp(0.8, 0.10, q), hot: 0.5 });
  if (x < ER + 0.12) c.fx('a8_jinxian', { a: path(hd - 0.42 * (1 - 0.8 * q) + at(x, ER, ER + 0.12) * 0.2).toArray(), b: path(hd).toArray(), w: lerp(0.013, 0.005, q), k: 1.5, halo: 6, fade: [0.8, 0], tip: 2.0, speed: 6 }); if (n > 0.02) c.fx('lidian', { key: '叮', p: E, col: 0xffe2a0, k: 1.6 * n, px: 16 * (0.4 + n) });
  c.light(0, path(hd).add(V(0, 0, 0.3)), 0xffd890, 1.2 * (1 - at(x, ER, ER + 0.3)), 4).light(1, hd0.clone().addScaledVector(SD, 0.9), 0xffb27a, lerp(0.35, 0.80, see), 3);
  c.hand(0.003); c.shadow([0, 0.9, 0], 1.6); c.focus(w.point('eye'), 0.4); c.clip(0.1, 3000); c.key({ dir: SD.toArray(), col: 0xffd0a0, int: 2.6 }); c.fill({ dir: [F.x * -1 - RT.x, 0.2, F.z * -1 - RT.z], int: 0.65 }); c.rim({ int: 1.2 }); c.post({ mblur: 0.6 });
}
