// 唐僧：雕刻部件接材质；大袖、下裳、绦带是柔体；斗笠可戴可背；一根细竹竿挑着的小纸灯笼，自己会晃、会灭、能搁在地上。
import * as THREE from 'three';
import { defineActor } from '../engine/registry.js';
import { decodeMesh } from '../lib/meshbin.js';
import { mesh, mat, fx } from '../engine/mat.js';
import { U } from '../engine/globals.js';
import { POSES, HANDS, CH } from '../engine/actor.js';
import { clamp, smooth, lerp } from '../lib/util.js';
import { K, Actor, clothBake, strandBake } from './_elder.js';
import { INDEX } from '../lib/skeleton.js';
import { qeul, qmul, qt } from '../engine/ik.js';
import { strawMat } from './straw.js';
import bin from '../assets/mesh/tangseng.bin';

const D = Math.PI / 180, WARM = 0xfff0cf; // 灯笼光：米黄偏白，绝不偏橙
HANDS.sengPalm = [10, 6, 8, 6, 8, 8, 10, 6]; HANDS.sengOut = [4, 26, 20, 26, 28, 30, 34, 8];
Object.assign(POSES, {
  sengStand: { // 站：背微驼，头往前探一点，右手提着灯笼竿，左手松松垂着
    hips: [0.02, -0.015, 0], lean: [2, 4, 0], spine: [6, -4, 1], head: [-2, 0, -3],
    armR: { p: [-0.02, -0.5, 0.46], pole: [1, -0.6, -0.4], fingers: [-0.55, 0.1, 0.8], palm: [-0.7, 0.1, -0.5], hand: 'grip' }, armL: { p: [0.14, -0.9, 0.1], pole: [0.8, 0, -0.9], roll: 10, hand: 'relax' }, aim: [0.08, 0.42, 0.9],
    legL: { p: [0.01, 0, 0.03], foot: [0, 10] }, legR: { p: [0.02, 0, -0.05], foot: [0, 16] },
  },
  sengSquat: { // 蹲下来，像跟邻居说话：一膝高一膝低，灯笼已搁在地上，两手搭在膝上
    hips: [0, -0.56, -0.08], lean: [16, 0, 0], spine: [16, -4, 2], head: [-14, 0, -6],
    armR: { p: [0.0, -0.42, 0.62], pole: [1, -0.5, 0], fingers: [-0.3, -0.35, 0.85], palm: [-0.2, -0.95, -0.2], hand: 'relax' }, armL: { p: [0.02, -0.34, 0.62], pole: [1, -0.5, 0], fingers: [-0.35, -0.3, 0.85], palm: [-0.2, -0.95, -0.2], hand: 'relax' },
    legL: { p: [0.07, 0, 0.32], pole: [0.35, 0, 1], foot: [0, 14] }, legR: { p: [0.08, 0, -0.24], pole: [0.35, -0.2, 1], foot: [44, 14] },
  },
  sengSet: { // 弯腰把灯笼往地上搁
    base: 'sengSquat', lean: [34, 0, 0], spine: [22, -6, 2], head: [-6, 0, -4], armR: { p: [0.02, 0.36, 0.62], space: 'ground', pole: [1, -0.3, 0], fingers: [-0.3, -0.5, 0.8], palm: [-0.8, -0.3, 0], hand: 'grip' }, aim: [0.05, 0.3, 0.95],
  },
  sengPeer: { // 把灯笼举到眼前，凑近看
    base: 'sengStand', lean: [5, 0, 0], spine: [10, 0, 0], head: [2, -6, -6], armR: { p: [-0.06, -0.12, 0.42], pole: [1, -0.8, -0.1], fingers: [-0.55, 0.3, 0.7], palm: [-0.7, 0.1, -0.5], hand: 'grip' }, armL: { p: [0.02, -0.24, 0.5], pole: [1, -0.7, 0], fingers: [-0.4, 0.75, 0.4], palm: [-0.5, 0.2, 0.8], hand: 'sengPalm' }, aim: [0.05, 0.5, 0.85],
  },
  sengOops: { // 慌忙抬起一只脚：身子往后一仰，两手张开找平衡
    hips: [-0.06, -0.06, -0.06], lean: [-9, 0, -8], spine: [10, 0, 8], head: [-10, 0, 4], clavL: [10, 0], clavR: [10, 0],
    armL: { p: [0.72, -0.12, 0.3], pole: [0.5, -0.6, -0.6], fingers: [0.75, 0.35, 0.4], palm: [0.1, -0.9, 0.2], hand: 'sengOut' }, armR: { p: [0.46, -0.16, 0.44], pole: [0.8, -0.6, -0.4], fingers: [-0.2, 0.2, 0.9], palm: [-0.7, 0, -0.5], hand: 'grip' }, aim: [0.1, 0.6, 0.8],
    legL: { p: [0.08, 0.2, -0.14], pole: [0.25, 0, 1], foot: [30, 12], air: 1 }, legR: { p: [-0.02, 0, 0.0], pole: [0.2, 0, 1], foot: [0, 10] },
  },
});
// 通用几项见 actor.js 的 expr；另认三项：crescent 下睑拱上来，眼睛弯成两道；innerUp 眉头上提（度）；pu 瞳孔大小（好奇放大，吓着缩小）；jaw 额外张颌（度，打哈欠用）；cock 一边眉高一边眉低
const MOODS = {
  平静: { smile: 0.06, lid: 0.12 }, 温和: { smile: 0.5, brow: 0.12, lid: 0.12, crescent: 0.12 }, 笑: { smile: 1.05, crescent: 0.92, brow: 0.55, open: 0.32 }, 呆: { brow: 0.6, wide: 0.25, open: 0.18, smile: -0.1 },
  好奇: { brow: 0.55, wide: 0.45, open: 0.16, smile: 0.2, pucker: 0.35, pu: 0.4, cock: 1 }, 吃惊: { brow: 1.15, wide: 1, open: 0.75, smile: -0.1, pucker: 0.9, pu: 0.2 }, 愣: { brow: 0.85, wide: 0.7, open: 0.24, smile: -0.15, pucker: 0.3, pu: 0.25 },
  烫: { brow: 0.45, browIn: 0.3, innerUp: 40, squint: 0.55, lid: 0.35, open: 0.55, smile: -0.95 }, 吹: { pucker: 1, open: 0.12, brow: 0.2, browIn: 0.5, innerUp: 20, squint: 0.25 }, 慌: { brow: 0.25, browIn: 0.7, innerUp: 40, wide: 0.75, open: 0.42, smile: -1, pu: 0.21 },
  歉意: { brow: 0.1, browIn: 0.6, innerUp: 30, smile: 0.45, lid: 0.16, crescent: 0.16 }, 想你: { brow: 0.1, browIn: 0.4, innerUp: 20, smile: 0.36, lid: 0.2 }, 问: { brow: 0.35, browIn: 0.15, innerUp: 12, smile: 0.26, open: 0.1, cock: 0.3 },
  哈欠: { open: 1, jaw: 9, pucker: 0.6, smile: -0.25, lid: 0.78, crescent: 0.2, brow: 0.6, innerUp: 16, blink: false }, 困: { lid: 0.55, brow: 0.25, smile: 0.06, innerUp: 10 },
};
const EXTRA = ['crescent', 'innerUp', 'pu', 'jaw', 'cock'];

const mix3 = (a, b, t) => [0, 1, 2].map((i) => lerp(a[i], b[i], t)), add3 = (a, b, k = 1) => [0, 1, 2].map((i) => a[i] + b[i] * k), nrm = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); };
/** 布褶：把一圈角度变成深浅不匀的褶，返回 -1（谷）..1（脊）。脊圆谷尖，才像布而不像波纹板 */
const fold = (a, n, s) => { const x = a * n + 0.9 * Math.sin(a * 2 + s) + 0.5 * Math.sin(a * 3 + s * 2.1), k = Math.abs(Math.sin(x * 0.5)); return Math.pow(k, 0.7) * 2 - 1; };
/**
 * 直裰的大袖：从上臂中段接出去（与雕好的袖山断口同粗，看不出接头），上缘贴着手臂，下缘一路放宽，袖口垂下来有一尺多深。
 * 褶从肘弯往袖底散开；袖口一圈略收，布的分量坠在最下面
 */
function bigSleeve(J, H, s, { mat: m0, wide = 0.33, from = 0.41, over = 0.035, nu = 24, nv = 13 }) {
  const m = s === 'L' ? 1 : -1, A = J['arm' + s], E = J['fore' + s], W = J['hand' + s], d = nrm(add3(W, E, -1)), n = nrm([d[1] * m, -d[0] * m, 0]), P0 = mix3(A, E, from), Le = Math.hypot(...add3(E, P0, -1)), Lw = Math.hypot(...add3(W, E, -1)) + over, T = Le + Lw;
  const cen = (v) => { const l = v * T; return l < Le ? mix3(P0, E, l / Le) : add3(E, d, l - Le); };
  const at = (u, v) => { const a = u * Math.PI * 2, c = Math.cos(a), sn = Math.sin(a), g = Math.min(1, v * 9), k = Math.pow(v, 1.15), r0 = lerp(0.07, 0.078, g), rt = lerp(r0, 0.05, v), rb = lerp(r0, wide, k), rn = lerp(r0, 0.052, v), p = cen(v), dn = c < 0 ? -c : 0, f = 1 + 0.2 * Math.sqrt(v) * fold(a, 7, s === 'L' ? 1 : 2.4) * (0.4 + 0.6 * dn);
    return [p[0] + n[0] * sn * rn * f - m * 0, p[1] + n[1] * sn * rn * f - dn * wide * 0.1 * k, p[2] + (c > 0 ? c * rt : c * rb * (1 + 0.05 * Math.sin(a * 3)))]; };
  return { nu, nv, wrap: true, at, bone: (u, v) => { const k = smooth(clamp((v * T - Le) / (0.09 * H) + 0.5)); return [['arm' + s, 1 - k], ['fore' + s, k]].filter((x) => x[1] > 0.001); }, pin: (u, v) => (v === 0 ? 1 : v < 0.1 ? 0.5 : 0.16 * Math.pow(Math.max(0, Math.cos(u * Math.PI * 2)), 3)), hold: [30, 2], gravity: 1, drag: 1.5, iter: 5, bend: 0.22, pad: 0.012, skip: ['head', 'neck', 'arm' + s, 'legL', 'legR', 'fore' + (s === 'L' ? 'R' : 'L')], mat: m0, sub: 3 };
}
const HEM = 0.054;
/** 下裳：腰带里一圈褶子散开，到脚面宽成一口钟。前襟左压右，搭出一道边 */
function bell(J, H, ring, { mat: m0, rx = 0.3, rz = 0.255, nu = 48, nv = 12 }) {
  const y1 = HEM * H, n = ring.length, y00 = ring[n >> 2][1];
  const at = (u, v) => { const f = u * n, i = Math.floor(f) % n, a = ring[i], b = ring[(i + 1) % n], t = f - Math.floor(f), x = lerp(a[0], b[0], t), z = lerp(a[2], b[2], t), y0 = lerp(a[1], b[1], t) + 0.012, l = Math.hypot(x, z), an = u * Math.PI * 2, k = 0.62 * Math.pow(v, 0.55) + 0.38 * v, R = 1 / Math.hypot(Math.sin(an) / rx, Math.cos(an) / rz), lap = u > 0.5 ? 0 : 0.007 * (1 - smooth(u / 0.22)), r = lerp(l * 0.965, R, k) * (1 + (0.035 + 0.1 * v) * smooth(v * 5) * fold(an, 11, 0.7)) + lap * smooth(v * 5); return [x / l * r, lerp(y0, y1, v), z / l * r + 0.012 * v]; };
  // 左右两片更干脆地各跟一条腿走（蹲下、抬膝时前襟不落在膝盖后面）。前片、侧片一出腰带就全跟腿：只跟一半的话，大腿抬平时那截布正好落在腿的正中，会被碰撞挤到腿底下，露出光腿
  const bone = (a, v) => { const x = clamp(Math.sin(a * Math.PI * 2) * 1.9, -1, 1), f = Math.cos(a * Math.PI * 2), fr = smooth((f + 0.55) / 0.9), k = lerp(0.86, 0.97, fr) * lerp(Math.pow(v, 0.65), smooth(v * 5.5), fr), y = lerp(y00, y1, v), q = clamp((J.shinL[1] - y) / (0.12 * H) + 0.4) * (f > 0 ? 1 : 0.85), l = k * (0.5 + 0.5 * x), r = k * (0.5 - 0.5 * x); return [['hips', 1 - k], ['legL', l * (1 - q)], ['legR', r * (1 - q)], ['shinL', l * q], ['shinR', r * q]].filter((e) => e[1] > 0.001); };
  return { nu, nv, wrap: true, at, bone, hold: [46, 12], gravity: 0.9, drag: 1.5, pad: 0.02, bend: 0.2, iter: 4, sub: 3, skip: ['chest', 'spine', 'armL', 'armR', 'foreL', 'foreR', 'head', 'neck'], mat: m0 };
}
/** 把褶的明暗烙进布里：谷里暗，脊上亮，下摆蹭了一路的土。f(u,v)→[m1 镶边, 褶 -1..1, ao] */
function bakeFold(cloth, f) { const uv = cloth.geo.attributes.uv.array.slice(); clothBake(cloth, (u, v) => { const q = f(u, v); return [q[0], 0, q[2]]; }); const b = cloth.geo.attributes.bake.array; for (let i = 0; i < uv.length / 2; i++) b[i * 4 + 1] = clamp(0.56 + 0.2 * f(uv[i * 2], uv[i * 2 + 1])[1]) * 255; }
/** 补丁贴图（r 不用，g 补丁布色，b 针脚与衣缝）。patches: [中心u, 中心v, 宽, 高, 转角度]，都按 0..1 占比；lines: 衣缝折线 */
function patchTex(w, h, patches, lines = []) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#00a'; g.lineWidth = h * 0.0045; for (const l of lines) { g.beginPath(); l.forEach(([x, y], i) => (i ? g.lineTo(x * w, y * h) : g.moveTo(x * w, y * h))); g.stroke(); }
  for (const [u, v, a, b, r] of patches) { const W = a * w, L = b * h, e = Math.min(W, L); g.save(); g.translate(u * w, v * h); g.rotate(r * D); g.beginPath(); g.moveTo(-W * 0.5, -L * 0.47); g.quadraticCurveTo(0, -L * 0.53, W * 0.5, -L * 0.49); g.quadraticCurveTo(W * 0.53, 0, W * 0.48, L * 0.5); g.quadraticCurveTo(0, L * 0.47, -W * 0.49, L * 0.51); g.quadraticCurveTo(-W * 0.46, 0, -W * 0.5, -L * 0.47); g.closePath(); g.fillStyle = '#0d0'; g.fill(); g.strokeStyle = '#003'; g.lineWidth = e * 0.03; g.stroke();
    // 针脚：大针大线，一看就是自己缝的，长短不齐
    g.strokeStyle = '#00f'; g.lineWidth = e * 0.028; g.lineCap = 'round'; const q = 0.4, P = [[-q, -q], [q, -q], [q, q], [-q, q]]; for (let s = 0; s < 4; s++) { const A = P[s], B = P[(s + 1) % 4], nn = Math.round((s % 2 ? L : W) / (e * 0.15)); for (let i = 0; i < nn; i++) { const j = Math.sin(i * 7.3 + s * 3.1) * 0.12, t0 = (i + 0.2 + j) / nn, t1 = (i + 0.72 + j) / nn, o = Math.sin(i * 5.1 + s) * 0.012; g.beginPath(); g.moveTo(lerp(A[0], B[0], t0) * W, (lerp(A[1], B[1], t0) + o) * L); g.lineTo(lerp(A[0], B[0], t1) * W, (lerp(A[1], B[1], t1) - o) * L); g.stroke(); } } g.restore(); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.NoColorSpace; t.flipY = false; t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return t;
}

/** 斗笠：竹篾编的浅锥，檐口一圈竹边。原点在帽口中心，+Y 向上 */
function makeHat() {
  const R = 0.325, HH = 0.172, pt = []; for (let i = 0; i <= 14; i++) { const t = i / 14, r = R * t; pt.push(new THREE.Vector2(Math.max(1e-4, r), HH * (1 - Math.pow(t, 1.12)) - 0.012 * Math.pow(t, 6))); }
  const lathe = new THREE.LatheGeometry(pt, 56), g = new THREE.Group(), m = strawMat({ size: [0.95, 0.33], cell: 78, radial: true, color: 0xc6a06a, dark: 0x5e4428 }), cone = mesh(lathe, m); g.add(cone);
  const wood = mat({ color: 0x8a6a3c, roughness: 0.6, surf: 's.col*=.7+.5*vnoise(vec3(atan(p.x,p.z)*30.,p.y*200.,1.));' }), rim = new THREE.TorusGeometry(R, 0.0052, 7, 64); rim.rotateX(Math.PI / 2); rim.translate(0, -0.012, 0); g.add(mesh(rim, wood)); const kn = new THREE.SphereGeometry(0.013, 12, 8); kn.scale(1, 0.7, 1); kn.translate(0, HH + 0.001, 0); g.add(mesh(kn, wood));
  const inn = new THREE.TorusGeometry(0.112, 0.005, 6, 40); inn.rotateX(Math.PI / 2); inn.translate(0, 0.075, 0.004); g.add(mesh(inn, wood)); return g;
}
/** 小纸灯笼：竹圈撑着旧白纸，上下木盖。原点在提绳顶端（挂点），灯身在下方 */
const DROP = 0.21; // 挂点到灯心
function makeLantern() {
  const g = new THREE.Group(), prof = [], RR = 0.074, HB = 0.082; for (let i = 0; i <= 22; i++) { const v = i / 22, a = (v - 0.5) * 2; prof.push(new THREE.Vector2(RR * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(a), 2.6) * 0.62), 0.62) * (1 + 0.018 * Math.cos(v * Math.PI * 2 * 9)), a * HB)); }
  const lit = { value: 1 }, paper = mat({ color: 0xe9ddc0, roughness: 0.9, side: THREE.DoubleSide, sss: 0x8a7a58, rim: 0.7, uniforms: { uLit: lit }, decl: 'uniform float uLit;', surf: `float y=p.y/.082, a=atan(p.x,p.z+1e-5); float rib=smoothstep(.72,1.,cos((y*.5+.5)*6.2831853*9.)); float pap=vnoise(p*vec3(120.,60.,120.))*.6+vnoise(p*420.)*.4; s.col*=(.84+.22*pap)*(1.-.32*rib); s.col*=mix(1.,.8,smoothstep(.55,1.,abs(y)));
      float seam=1.-smoothstep(.0,.03,abs(a-2.6)); s.col*=1.-.2*seam; float core=exp(-(y+.18)*(y+.18)*2.6); s.emit+=vec3(1.,.86,.6)*(.55+1.5*core)*(.8+.3*pap)*(1.-.5*rib)*uLit*1.5; s.sss*=1.-.7*uLit;` });
  const wood = mat({ color: 0x4a3524, roughness: 0.55, surf: 's.col*=.7+.5*vnoise(vec3(p.x*60.,p.y*260.,p.z*60.));' }), body = mesh(new THREE.LatheGeometry(prof, 40), paper); body.position.y = -DROP; g.add(body); body.castShadow = false;
  for (const s of [1, -1]) { const c = new THREE.CylinderGeometry(0.042, 0.042, 0.011, 24); c.translate(0, -DROP + s * (HB + 0.002), 0); g.add(mesh(c, wood)); const r = new THREE.TorusGeometry(0.043, 0.0035, 6, 28); r.rotateX(Math.PI / 2); r.translate(0, -DROP + s * (HB + 0.006), 0); g.add(mesh(r, wood)); }
  const cord = []; for (const s of [1, -1]) cord.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(s * 0.04, -DROP + HB + 0.004, 0), new THREE.Vector3(s * 0.034, -0.06, 0), new THREE.Vector3(0, 0, 0)]), 8, 0.0016, 5)); const cm = mat({ color: 0x6a5a48, roughness: 0.9 }); for (const c of cord) g.add(mesh(c, cm));
  const tas = new THREE.CylinderGeometry(0.004, 0.009, 0.05, 8); tas.translate(0, -DROP - HB - 0.034, 0); g.add(mesh(tas, cm));
  const sm = { value: 0 }, smoke = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.42).translate(0, 0.21, 0), fx({ add: false, side: THREE.DoubleSide, depthWrite: false, uniforms: { uS: sm }, decl: 'uniform float uS;', fs: `float v=vUv.y; float x=(vUv.x-.5)*2.; float wv=(vnoise(vec3(v*4.-uTime*.9,3.,uTime*.25))-.5)*1.1*v+.12*sin(v*9.-uTime*2.); float w=.05+.3*v; float d=abs(x-wv)/w; float n=.45+.55*vnoise(vec3(x*7.,v*9.-uTime*1.8,uTime*.3)); col=vec3(.52,.55,.6); a=(1.-smoothstep(.1,1.,d))*n*smoothstep(0.,.06,v)*(1.-smoothstep(.45*uS+.1,.75*uS+.25,v))*.6*smoothstep(0.,.1,uS)*(1.-smoothstep(.65,1.,uS));` })); smoke.position.y = -DROP + HB; smoke.renderOrder = 9; g.add(smoke);
  return { g, lit, sm, smoke };
}

/** 他自己的皮：同 kit.skinMat，只多一层青茬。通用皮把发根画成一粒粒的点，特写里像雀斑；刚剃过的头皮是整片泛青、极细的绒点，所以单写一种 */
const sengSkin = (o) => mat({
  color: o.color, roughness: 0.5, bake: true, sss: o.sss, rim: 0.8, uniforms: { uHair: { value: new THREE.Color(o.hair) }, uBlush: { value: new THREE.Color(o.lip) }, uFaceK: { value: new THREE.Vector4(1 / o.u, o.cy, o.cz, 1) }, uBrowC: { value: new THREE.Vector4(...o.brow) }, ...K.stateU(o) }, decl: `uniform vec3 uHair, uBlush; uniform vec4 uFaceK, uBrowC;${K.STATE}`,
  surf: `vec3 sk=s.col*(.94+.1*vnoise(p*70.)); sk=mix(sk,uBlush,bk.w*.7*(1.-smoothstep(.85,.95,bk.w))); sk=mix(sk,vec3(.26,.035,.035),smoothstep(.85,.95,bk.w));
    /* 头高坐标：青茬与眉都按静止姿态的位置算，减面、远近都不会碎 */ vec3 f=vec3(abs(p.x)*uFaceK.x,(p.y-uFaceK.y)*uFaceK.x,(p.z-uFaceK.z)*uFaceK.x);
    float he=.33-.1*smoothstep(.12,.28,f.x)-.36*smoothstep(.26,.35,f.x), st=smoothstep(he-.1,he+.18,f.y)*smoothstep(-.36,-.1,f.y)*(1.-.75*smoothstep(.31,.36,f.x)*(1.-smoothstep(.1,.2,f.y))), dt=vnoise(p*1500.)*lod(750.)+.5*(1.-lod(750.)); sk=mix(sk,sk*vec3(.6,.7,.76),st*(.42+.4*dt));
    /* 眉：一条软边的弯，眉头浓而宽、眉梢淡而尖，毛的走向由竖渐平 */ float bt=clamp((f.x-.058)/.24,-.2,1.2), bc=uBrowC.x+f.x*(uBrowC.y+f.x*(uBrowC.z+f.x*uBrowC.w)), bs=uBrowC.y+f.x*(2.*uBrowC.z+3.*f.x*uBrowC.w), bw=mix(.0205,.0085,smoothstep(.25,1.,bt))*(.72+.28*smoothstep(0.,.18,bt));
    float bd=(f.y-bc)/sqrt(1.+bs*bs)/bw, bl=mix(.9,.12,smoothstep(0.,.55,bt)), hl=lod(260.), bh=mix(.5,vnoise(vec3((f.x-(f.y-bc)*bl)*230.,(f.y-bc)*46.,3.)),hl);
    float bra=(1.-smoothstep(.3,1.25,abs(bd)+(bh-.5)*.62))*smoothstep(-.03,.1,bt)*(1.-smoothstep(.72,1.02,bt))*mix(1.,.62,smoothstep(.35,.95,bt))*(.8+.35*bh)*smoothstep(.05,.12,f.z); bra=clamp(bra*1.12,0.,.94);
    sk*=mix(vec3(.62,.38,.32),vec3(1.),smoothstep(.15,.9,bk.x))*mix(.88,1.06,smoothstep(.28,.62,bk.y));
    /* 上睑口那道厚度面：仰头时灯从下面照上来，皮下的红光把它透成一圈橙边。这一面（雕刻时记在 bk.z）压成睫毛的影子色，只在最外沿留一线皮 */ float lidE=smoothstep(.12,.6,bk.z)*step(.05,f.z); sk=mix(sk,vec3(.115,.07,.058),lidE*.9);
    float hr=bra; s.col=mix(sk,uHair*(.7+.6*vnoise(p*vec3(700.,90.,700.))),hr);
    s.rough=mix(.42+.12*vnoise(p*300.),.7,max(hr,st*.5)); /* 主光从侧后来、补光从正前来的时候，脸颊当中有一带两头都够不着，投影的边又把它切碎，看着就是一块灰褐的脏斑。真皮肤的明暗交界处有皮下透过来的暖光：只在交界那一带补，跟着主光的强弱走，宽宽软软一道 */
    float nk=dot(n,uKeyDir), tm=exp(-nk*nk*5.)*smoothstep(-.02,.12,f.z)*smoothstep(-.5,-.38,f.y)*(1.-smoothstep(-.12,.08,f.y))*smoothstep(.05,.18,f.x); s.emit+=sk*vec3(1.,.80,.66)*uKeyCol*.05*tm;
    s.h=vnoise(p*1100.)*.00005*(1.-hr)+hr*bh*hl*.0004+st*dt*.00006; s.rim*=1.-smoothstep(.8,.9,bk.w); s.sss*=(1.-lidE)*(1.-hr)*(1.-.35*st)*(1.-.85*smoothstep(.45,.85,bk.w));
    bodyState(s,p,wp,n,bk,0.);`,
});
/** 两颊抹匀：颧下到嘴角这一片的法线与烘焙明暗，在网格上反复跟邻居取平均（遍数要够：斑有两三厘米宽，抹十几遍只磨掉毛刺）。雕刻里零点几毫米的起伏在斜光下会碎成灰褐斑，他的脸要的是从亮到暗宽宽一道过渡。法线顺手往上托一点，下颊不至于两头的光都够不着。口缝里、鼻翼、下睑、耳垂不碰 */
function softCheeks(g, u, cy, cz) {
  if (g.userData.soft) return; g.userData.soft = true; // 解出来的网格是几个分身共用的，只抹一次
  const P = g.attributes.position, N = g.attributes.normal, B = g.attributes.bake, ix = g.index.array, A = B.array, n = P.count, id = new Map(), rep = new Uint32Array(n), k = new Float32Array(n), nb = new Map();
  for (let i = 0; i < n; i++) { const X = Math.abs(P.getX(i)) / u, Y = (P.getY(i) - cy) / u, Z = (P.getZ(i) - cz) / u, h = [P.getX(i), P.getY(i), P.getZ(i)].map((v) => Math.round(v * 2e4)).join(); if (!id.has(h)) id.set(h, i); rep[i] = id.get(h);
    const w = smooth((X - 0.1) / 0.04) * smooth((Y + 0.46) / 0.05) * (1 - smooth((Y + 0.21) / 0.09)) * smooth((Z - 0.02) / 0.1) * (1 - smooth((X - 0.31) / 0.03)); k[i] = A[i * 4] < 128 ? 0 : w; } // 口腔内壁烘焙很暗，拿它认出来跳过
  for (let i = 0; i < ix.length; i += 3) for (let j = 0; j < 3; j++) { const a = rep[ix[i + j]], b = rep[ix[i + (j + 1) % 3]]; if (k[a] > 0) (nb.get(a) || nb.set(a, new Set()).get(a)).add(b); if (k[b] > 0) (nb.get(b) || nb.set(b, new Set()).get(b)).add(a); }
  const V = new Float32Array(n * 5); for (let i = 0; i < n; i++) V.set([N.getX(i), N.getY(i), N.getZ(i), A[i * 4], A[i * 4 + 1]], i * 5); const s = new Float32Array(5);
  for (let q = 0; q < 240; q++) for (const [i, l] of nb) { let c = 0; s.fill(0); for (const j of l) if (A[j * 4] >= 128) { for (let e = 0; e < 5; e++) s[e] += V[j * 5 + e]; c++; } if (c) for (let e = 0; e < 5; e++) V[i * 5 + e] += (s[e] / c - V[i * 5 + e]) * 0.6 * k[i]; }
  for (let i = 0; i < n; i++) if (k[i] > 0) { const o = rep[i] * 5, l0 = Math.hypot(V[o], V[o + 1], V[o + 2]) || 1, uy = V[o + 1] / l0 + 0.05 * k[i], l = Math.hypot(V[o] / l0, uy, V[o + 2] / l0); N.setXYZ(i, V[o] / l0 / l, uy / l, V[o + 2] / l0 / l); A[i * 4] = V[o + 3] + (240 - V[o + 3]) * 0.6 * k[i]; A[i * 4 + 1] = V[o + 4]; }
  N.needsUpdate = B.needsUpdate = true;
}
defineActor('tangseng', (stage) => {
  const d = decodeMesh(bin), J = d.joints, H = d.meta.H || 1.78, mt = d.meta, u = mt.u, hd = H / mt.heads, st = { chestP: [0, J.chest[1], 0.12] }; softCheeks(d.geos.head, u, mt.cy, mt.cz);
  const cub = (P) => { // 过四点的三次曲线，系数交给着色器画眉
    const c = [0, 0, 0, 0]; P.forEach(([xi, yi], i) => { let q = [1], den = 1; P.forEach(([xj], j) => { if (j === i) return; const n = new Array(q.length + 1).fill(0); q.forEach((v, k) => { n[k] -= v * xj; n[k + 1] += v; }); q = n; den *= xi - xj; }); q.forEach((v, k) => { c[k] += (v * yi) / den; }); }); return c; };
  const skin = sengSkin({ ...st, u, cy: mt.cy, cz: mt.cz, brow: cub(mt.brow), color: 0xeec19c, lip: 0xc65a48, hair: 0x3a3634, sss: 0x642a16 }), eye = K.eyeMat({ iris: 0x7d4e28, r: 0.55, pupil: 0.29, sclera: 0xfdf4ea, scleraRim: [1, 0.88, 0.82], spark: 1.2 }), ink = K.hairMat({ color: 0x2e2521, tip: 0x4a3c33, gloss: 0.04, rim: 0.08, sss: 0 }), teeth = K.mouthMat(0xf0e6d2), tongue = K.mouthMat(); for (const m of [teeth, tongue]) m.userData.u.uRim.value = 0.05; // 轮廓光照不进嘴里
  const EDGE = (e) => `vec3 vw=normalize(cameraPosition-vWPos); float nv0=dot(normalize(vNW),vw), kn=length(fwidth(vNW)), eg=${e}; outgoingLight=mix(outgoingLight,min(outgoingLight,reflectedLight.indirectDiffuse*1.25),eg);`;
  const cloth = { color: 0xc8d0d3, trim: 0x64798a, gold: 0x64798a, lining: 0xb4bcc0, silk: 0.05, gilt: 0, hemGold: 0, hemFreq: 1, pat: K.PAT.none, sss: 0x3c4044,
    // 布面拐到背后去的那一线，常有一两个像素轮到刚翻过去的那片三角：双面材质把它的法线掉个头，正好接住对面的灯，轮廓上就是一串断续的白点，人一动就闪。
    // 反面里法线还几乎垂直于视线的就是它：只留环境光，和旁边背光的布接成一片；敞着看得见里子的地方照常受光
    fin: EDGE('gl_FrontFacing?smoothstep(0.,-.12,nv0):smoothstep(-.20,-.06,nv0)') }, robe = K.clothMat({ ...st, ...cloth }), patched = (tex, o) => K.clothMat({ ...st, ...cloth, ...o, rest: true, uv: true, art: tex, artGold: 0, artRed: 0x8d9fac, artBlue: 0x4d5b68 });
  const blue = K.clothMat({ ...st, color: 0x64798a, silk: 0.05 }), under = K.clothMat({ ...st, color: 0xc9c6bb, silk: 0.05 }), rollM = K.clothMat({ ...st, color: 0x4f6779, silk: 0.05 }), web = K.clothMat({ ...st, color: 0x6b6250, silk: 0.05 }), shoe = K.clothMat({ ...st, color: 0x4d545c, lining: 0xd6d0c0, silk: 0.05 }), sash = K.clothMat({ ...st, color: 0x75868f, silk: 0.05 }), sashS = K.clothMat({ ...st, color: 0x75868f, silk: 0.05, rest: true, uv: true });
  const woodM = (color, roughness = 0.42) => mat({ color, roughness, bake: true, sss: 0x2a1408, surf: 's.col*=(.7+.6*vnoise(p*vec3(70.,22.,70.)))*mix(.4,1.,bk.x)*mix(.7,1.15,smoothstep(.3,.7,bk.y));' }), wood = woodM(0x6a3f26, 0.36), bamboo = woodM(0x9a7f4a), slips = woodM(0x7d5a36, 0.6), gourdM = woodM(0xa88448, 0.34), basket = strawMat({ size: [1, 1], cell: 62, color: 0xb0905a, dark: 0x4c3a22, bake: true });
  const mats = { default: robe, head: skin, hands: skin, eyeL: eye, eyeR: eye, lash: ink, teethU: teeth, teethD: teeth, tongue, robe, inner: blue, belt: sash, legs: under, cuff: under, shoes: shoe, beads: wood, pack: basket, packf: bamboo, roll: rollM, books: slips, gourd: gourdM, strap: web };
  const tail = (x, L) => ({ bone: 'hips', pts: [mt.knot, [mt.knot[0] + x * 0.4, mt.knot[1] - 0.06, mt.knot[2] + 0.045], [mt.knot[0] + x, mt.knot[1] - L * 0.55, mt.knot[2] + 0.09], [mt.knot[0] + x * 1.3, mt.knot[1] - L, mt.knot[2] + 0.125]], n: 10, kind: 'ribbon', width: 0.028, sideDir: [1, 0, 0.1], collide: false, stiff: [30, 11], hang: 0.95, gravity: 0.35, drag: 1.6, flutter: 0.35, pad: 0.05, skip: ['hips', 'spine', 'chest'], mat: sashS });
  const T1 = patchTex(1024, 512, [[0.1, 0.56, 0.085, 0.2, -7]], [[[0.985, 0], [0.972, 0.5], [0.955, 1]]]), T2 = patchTex(512, 512, [[0.36, 0.42, 0.2, 0.24, 12]]), T0 = patchTex(8, 8, []);
  const cloths = { skirt: bell(J, H, mt.waist, { mat: patched(T1) }), sleeveL: bigSleeve(J, H, 'L', { mat: patched(T0, { fin: EDGE('gl_FrontFacing?(1.-smoothstep(.15,.55,nv0))*max(1.-smoothstep(-.02,.06,nv0),smoothstep(.05,.16,kn)):0.') }) /* 左袖是右袖镜像过来的，正反面颠倒：露馅的是“正面”，而且对折的弯很急，一个像素里法线就转一大截，凭这个认 */ }), sleeveR: bigSleeve(J, H, 'R', { mat: patched(T2) }) };
  const PACK = ['pack', 'packf', 'roll', 'books', 'gourd', 'strap'], base = [...Object.keys(d.geos).filter((k) => !PACK.includes(k)), 'skirt', 'sleeveL', 'sleeveR', 'sashA', 'sashB'], gan = new THREE.Group(); { const L = 0.62, c = new THREE.CylinderGeometry(0.0055, 0.008, L, 9); gan.add(mesh(c, mat({ color: 0x9a8448, roughness: 0.5, surf: 'float k=fract(p.y*9.); s.col*=(.75+.4*vnoise(vec3(p.x*90.,p.y*30.,p.z*90.)))*(1.-.4*(1.-smoothstep(.0,.06,abs(k-.5))));' }))); const hk = new THREE.TorusGeometry(0.008, 0.002, 5, 14); hk.translate(0, L / 2 - 0.004, 0); gan.add(mesh(hk, mats.beads)); gan.userData.len = L; }
  const w = new Actor(stage, { name: 'tangseng', joints: J, geos: d.geos, mats, height: H, headH: hd, seed: 12, body: { chest: 0.08, spine: 0.082, hips: 0.08, neck: 0.034, arm: 0.036, fore: 0.028, leg: 0.062, shin: 0.05 }, face: { lidClose: 50, lidCloseD: 17, brow: 13, jaw: 14 },
    parts: { lash: { cast: false }, eyeL: { cast: false }, eyeR: { cast: false }, beads: { cast: false } }, props: { gan }, cloths, strands: { sashA: tail(-0.03, 0.4), sashB: tail(0.03, 0.31) }, sockets: { finger: { bone: 'indexL2' }, packTop: { bone: 'chest', pos: [0, mt.pack[1] + mt.packH + 0.09, mt.pack[2]] } },
    looks: { plain: base, pack: [...base, ...PACK] }, defaultLook: 'pack', moods: MOODS });
  w.addPart('brows', new THREE.Group()); w.parts.lash.userData.lod = w.parts.head.userData.lod = false; // 眉已经画进皮肤里，部件名留个空壳给旧写法；睫毛减面会断成虚线，头减面会在耳根翻出一块白
  bakeFold(w.cloths.skirt, (a, v) => [0, fold(a * Math.PI * 2, 11, 0.7) * smooth(v * 4), (0.72 + 0.28 * smooth(v * 5)) * (1 - 0.5 * Math.pow(v, 7))]);
  for (const s of 'LR') bakeFold(w.cloths['sleeve' + s], (a, v) => [v > 0.9 ? 1 : 0, 0.8 * fold(a * Math.PI * 2, 7, s === 'L' ? 1 : 2.4) * v, 1]);
  for (const s of ['skirt', 'sleeveL', 'sleeveR']) { const c = w.cloths[s], M = c.mesh.material.userData.u.uArtM.value; M.set(1 / c.size[0], 1 / c.size[1], 0, 0); } strandBake(w.strands.sashA); strandBake(w.strands.sashB);
  // —— 神态里的几项私货：弯眼、眉头、瞳孔、大张嘴、挑眉
  const X = { crescent: 0, innerUp: 0, pu: 0, jaw: 0, cock: 0 }, qx = qt(), V1 = new THREE.Vector3(), Q1 = new THREE.Quaternion(), PU = 0.29;
  // —— 斗笠：头上一顶、背上一顶，按 hat() 二选一
  const hatH = makeHat(), hatB = new THREE.Group(); hatH.position.set(mt.hat[0], mt.cy + 0.2 * u, mt.cz - 0.04 * u); hatH.rotation.x = -5 * D; w.attach('head', hatH); hatB.add(...makeHat().children); hatB.position.set(0.012, mt.pack[1] + 0.02, mt.pack[2] - mt.packD - 0.03); hatB.rotation.set(-82 * D, 0, 6 * D); w.attach('chest', hatB);
  const cordM = mat({ color: 0x7a6a52, roughness: 0.9 }), cv = (l, r = 0.0021) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(l.map((p) => new THREE.Vector3(...p))), 20, r, 5), cordM), h = (x, y, z) => [x * u, mt.cy + y * u, mt.cz + z * u], cordH = new THREE.Group(); for (const s of [1, -1]) cordH.add(cv([h(s * 0.36, 0.3, 0.03), h(s * 0.345, 0.08, 0.1), h(s * 0.312, -0.16, 0.12), h(s * 0.205, -0.37, 0.18), h(0, -0.475, 0.245)])); w.attach('head', cordH);
  // —— 灯笼
  const LN = makeLantern(); LN.g.matrixAutoUpdate = true; w.root.add(LN.g); w.track(LN.g.children.map((x) => x.material)); const gan2 = gan.clone(); w.root.add(gan2); gan2.matrixAutoUpdate = true; /* 手里那根的矩阵由骨架直接写，克隆出来的没人写，不打开就一直躺在脚底、灯笼一落地竿子便不见了 */
  const S = {}, P0 = Actor.prototype, V = new THREE.Vector3(), V2 = new THREE.Vector3(), Q = new THREE.Quaternion(), E = new THREE.Euler();
  const init = () => Object.assign(X, { crescent: 0, innerUp: 0, pu: 0, jaw: 0, cock: 0 }) && Object.assign(S, { on: true, lit: 1, side: 'R', at: null, swing: 0.35, smoke: 0, yaw: 0, hat: 'back', flick: 0 }); init();
  /** 斗笠：'wear' 戴着 | 'back' 背着 | 'none' */
  w.hat = function (m = 'wear') { S.hat = m; return this; };
  /** 行囊 */
  w.pack = function (on = true) { return this.look(on ? 'pack' : 'plain'); };
  /**
   * 灯笼。on 有没有；lit 0..1 亮度；flick 0..1 烛火抖（快烧尽时给 .6 以上）；smoke 0..1 熄灭后那缕烟的进度；swing 晃动幅度（0 静止，走路 .6，常态 .35）；
   * at:[x,y,z] 搁在地上某点（手里就空了），yaw 竿子搭的方向；不写 at 就挑在 side 手的竿头
   */
  w.lantern = function (o = {}) { if (o === false) S.on = false; else Object.assign(S, { at: null }, o); return this; };
  /** 灯笼竿此刻两头的世界坐标 [底, 梢]。接手之前先记下来 */
  w.ganEnds = function () { return [this.tip(0).clone(), this.tip(1).clone()]; };
  /**
   * 弯腰搁灯：原先提灯的 from 手送一程，另一只手凑过来捏住竿子前头接走、放到地上 at。写在姿势后面、灯笼落地前每帧调用；落地后接 lantern({at, yaw}).letGo(…)。
   * ends 是摆弯腰姿势之前的 ganEnds()：竿子走自己的一条路，不跟着弯下去的身子——跟着身子走，竿子会从袍子正面捅进去。
   * near 0..1 接手的手凑过来；move 0..1 竿子从原处到地面（near 到 1 时换手，那以后才该走远）；yaw 竿尾朝向，与 lantern 的 yaw 相同，朝镜头这边让开袍子
   */
  w.setDown = function (ends, { at, yaw = 0, near = 1, move = 1, from = 'L' } = {}) {
    const to = from === 'L' ? 'R' : 'L', [B, T] = groundGan(at, yaw), h = ends[1].clone().lerp(T, move), d0 = ends[1].clone().sub(ends[0]).normalize(), d = T.clone().sub(B).normalize().lerp(d0, 1 - smooth(move * 3.2)).normalize(), b = h.clone().addScaledVector(d, -0.62), g = 0.36, f = 0.8; // 竿梢走全程，竿尾先甩开：膝盖随后才顶上来
    // 握竿时手掌朝向由竿子定，所以改写 p（顺带清掉姿势里写死的手指指向，两样一起给，手会错位）
    this.arm(to, { p: [0.05, -0.62, 0.62], pole: [1, -0.3, 0] }, near); if (near < 1) this.arm(from, { p: [0.14, -0.9, 0.1], pole: [0.8, 0, -0.9] });
    if (near < 1) { this.hold('gan', from, { mode: 'free', pos: b, dir: d, grip: g }); return near > 0 ? this.pose({ two: f }, near) : this; }
    this.hand(from, 'grip', 1 - smooth(move * 8)); /* 送竿的手到这儿就松开、跟着身子走：再扶下去会被竿尾猛拽一把，袖子追不上，小臂就从袖子里戳出来 */ return this.hold('gan', to, { mode: 'free', pos: b, dir: d, grip: f });
  };
  /** 灯笼搁稳之后手松开：k 1→0。先摆成刚放下的样子取腕点，再慢慢让位给后面的姿势，手不会跳 */
  w.letGo = function (k, { at, yaw = 0, side = 'R' } = {}) {
    let p; if (k > 0) { const [B, T] = groundGan(at, yaw), S0 = this.S.slice(); this.arm(side, { p: [0.05, -0.62, 0.62], pole: [1, -0.3, 0] }).hold('gan', side, { mode: 'free', pos: B, dir: T.clone().sub(B).normalize(), grip: 0.8 }); p = this.point('hand' + side).clone(); this.S.set(S0); }
    this.drop(); this.dirty = true; return p ? this.arm(side, { p, space: 'world' }, k) : this;
  };
  const groundGan = (at, yaw) => { const y = yaw * D, T = new THREE.Vector3(...(at.isVector3 ? at.toArray() : at)), n = new THREE.Vector3(Math.sin(y) * Math.cos(0.3), -0.3, Math.cos(y) * Math.cos(0.3)).normalize(); T.y += DROP + 0.094; return [T.clone().addScaledVector(n, 0.62), T]; };
  /** 灯笼灯心的世界坐标（给灯光、特效用） */
  w.lampAt = function (out = new THREE.Vector3()) { this.place(); return LN.g.localToWorld(out.set(0, -DROP, 0)); };
  /** 真的照亮周围：c.light(slot, 灯心, 米黄白, 强度)。强度随 lit、flick 一起变 */
  w.lamp = function (c, slot = 0, k = 1.6, dist = 0) { const p = this.lampAt(); c.light(slot, [p.x, p.y, p.z], WARM, S.on ? k * lum() : 0, dist); return this; };
  const lum = () => { const t = U.uTime.value; return Math.max(0, S.lit * (1 - S.flick * (0.45 + 0.4 * Math.sin(t * 31) * Math.sin(t * 13.7 + 1) + 0.15 * Math.sin(t * 57)))) * (1 + 0.035 * Math.sin(t * 11) + 0.02 * Math.sin(t * 23)); };
  w.place = function () {
    this.resolve(); this.root.updateMatrixWorld(true); const on = S.on, held = on && !S.at; LN.g.visible = on; gan2.visible = on && !!S.at; if (!on) { if (this.ho?.obj === gan) this.drop(); return this; }
    this.root.getWorldQuaternion(Q).invert(); const t = U.uTime.value, a = S.swing;
    if (held) { this.tip(1, V); V.copy(this.tip(1)); this.root.worldToLocal(V); LN.g.position.copy(V); E.set(a * (0.16 * Math.sin(t * 5.6) + 0.05 * Math.sin(t * 8.9 + 1)), 0.3 * a * Math.sin(t * 1.3), a * (0.12 * Math.sin(t * 5.1 + 0.8) + 0.05 * Math.sin(t * 7.7))); LN.g.quaternion.setFromEuler(E).premultiply(Q); }
    else { V.set(...(S.at.isVector3 ? S.at.toArray() : S.at)); V.y += DROP + 0.094; this.root.worldToLocal(V2.copy(V)); LN.g.position.copy(V2); E.set(0, S.yaw * D, 0); LN.g.quaternion.setFromEuler(E).premultiply(Q);
      const L = 0.62, y = S.yaw * D, q = Math.asin(clamp((DROP - 0.09 + 0.02) / L)); V.y -= DROP - 0.085; V2.set(Math.sin(y) * Math.cos(0.3), -0.3, Math.cos(y) * Math.cos(0.3)).normalize(); V.addScaledVector(V2, L / 2 - 0.07); this.root.worldToLocal(gan2.position.copy(V)); gan2.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), V2.negate()).premultiply(Q); }
    return this;
  };
  /** 神态：通用项照旧，私货一起按 k 过渡 */
  w.mood = function (n, k = 1) { P0.mood.call(this, n, k); const m = MOODS[n] || {}; for (const a of EXTRA) X[a] += ((m[a] || 0) - X[a]) * k; return this; };
  /** 笑眼：k 0..1，下睑拱上来，眼睛弯成两道。写在 mood 之后 */
  w.crescent = function (k = 1) { X.crescent = k; this.dirty = true; return this; };
  w.faceUp = function (...a) {
    P0.faceUp.apply(this, a); const R = this.rot, tw = (b, x, z = 0) => qmul(R[INDEX[b]], R[INDEX[b]].slice(), qeul(qx, x, 0, z)); const c = X.crescent;
    for (const s of 'LR') { const m = s === 'L' ? 1 : -1; if (c) { tw('lidD' + s, -42 * c); tw('lidU' + s, 4 * c); } if (X.innerUp || X.cock) { tw('brow' + s, 0, -m * X.innerUp + X.cock * (m > 0 ? 7 : 5)); if (X.cock) this.pos[INDEX['brow' + s]][1] += X.cock * hd * (m > 0 ? 0.022 : -0.02); } } if (X.jaw) tw('jaw', X.jaw);
    // 闭眼时上睑带着睫毛盖在外面、下睑往里让一线，两片皮不互相穿插，合上的眼才是一道干净的弧
    const Q = R[INDEX.head], L = R[INDEX.lidUL], k = Math.max(c, this.S[CH.expr + 2], smooth((Math.acos(Math.min(1, Math.abs(Q[0] * L[0] + Q[1] * L[1] + Q[2] * L[2] + Q[3] * L[3]))) * 2 / D - 16) / 18));
    for (const s of 'LR') for (const [b, z] of [['lidU' + s, 0.015], ['lidD' + s, -0.004]]) { V1.set(0, 0, z * k * hd).applyQuaternion(Q1.set(Q[0], Q[1], Q[2], Q[3])); const p = this.pos[INDEX[b]]; p[0] += V1.x; p[1] += V1.y; p[2] += V1.z; }
  };
  /**
   * 蹲下以后整片垂到地面的袍摆：从腰出来，搭过两个膝头，直直落到地上，边上堆一圈。布料解算在两条折起来的腿之间只会团成几个疙瘩，这里直接给形。
   * k 0..1，蹲到哪儿就给到哪儿；写在 pose() 与 floor(地面y) 之后，每帧点名。不写就还是老样子
   */
  const sk = w.cloths.skirt, step0 = sk.simStep.bind(sk); sk.dr = 0;
  const drape = (k) => {
    const { nu, nv, x, v, g } = sk, M = w.root.matrixWorld, at = (n) => { const p = w.pos[INDEX[n]]; return new THREE.Vector3(p[0], p[1], p[2]).applyMatrix4(M); }, y = w.w.yaw, sc = w.w.sc, fl = (w.floorY > -1e8 ? w.floorY : w.w.p.y) + 0.012, sn = Math.sin(y), cs = Math.cos(y);
    const KN = [at('shinL'), at('shinR')], P = [[KN[0], 0.085], [KN[1], 0.085], [at('legL'), 0.125], [at('legR'), 0.125], [at('footL'), 0.075], [at('footR'), 0.075]], C = new THREE.Vector3(); for (const [q] of P) C.addScaledVector(q, 1 / P.length); const ka = KN.map((q) => Math.atan2((q.x - C.x) * cs - (q.z - C.z) * sn, (q.x - C.x) * sn + (q.z - C.z) * cs));
    for (let i = 0; i < nu; i++) {
      const a = (i / nu) * Math.PI * 2, X = Math.sin(a), Z = Math.cos(a), dx = X * cs + Z * sn, dz = -X * sn + Z * cs, W = [g[i * 3], g[i * 3 + 1], g[i * 3 + 2]]; let R = 0; for (const [q, r] of P) { const h = Math.max(0.01, (q.x - C.x) * dx + (q.z - C.z) * dz + r * sc); R += h ** 9; } R = R ** (1 / 9) * 0.94;
      let ys = fl + 0.50 * (W[1] - fl), top = ys; KN.forEach((q, j) => { const e = Math.abs(Math.atan2(Math.sin(a - ka[j]), Math.cos(a - ka[j]))) / 0.55; top = Math.max(top, ys + (q.y + 0.085 * sc - ys) * Math.exp(-e * e)); }); ys = top; const f = fold(a, 11, 0.7), f2 = fold(a, 5, 2.1);
      for (let j = 1; j < nv; j++) {
        const s = j / (nv - 1), q = Math.min(1, s / 0.42), h = Math.sin(q * Math.PI / 2), d = clamp((s - 0.42) / 0.44), e = clamp((s - 0.86) / 0.14), r = R + (0.030 * d * d + 0.045 * e + (0.005 + 0.024 * Math.sqrt(d) * (1 - 0.35 * e)) * f + (0.006 + 0.026 * d) * f2) * sc, o = (j * nu + i) * 3;
        const px = lerp(W[0], C.x + dx * r, h), pz = lerp(W[2], C.z + dz * r, h), py = d <= 0 ? lerp(W[1], ys, 1 - Math.cos(q * Math.PI / 2)) : lerp(ys, fl, d) + 0.012 * e * (1 + f2) * sc; const kk = k * Math.min(1, j / 1.5); for (const [c, t] of [[0, px], [1, py], [2, pz]]) { x[o + c] += (t - x[o + c]) * kk; v[o + c] *= 1 - kk; }
      }
    }
    sk.skin();
  };
  sk.simStep = (dt) => { step0(dt); if (sk.on && sk.dr > 0) drape(sk.dr); };
  w.drape = function (k = 1) { sk.dr = clamp(k); return this; };
  /** 腰弯下去多少：胸口离竖直 a 度起算，再弯 b 度算满 */
  const bend = (a = 22, b = 14) => { const R = w.rot[INDEX.chest], up = 1 - 2 * (R[0] * R[0] + R[2] * R[2]); return smooth((Math.acos(clamp(up, -1, 1)) / D - a) / b); };
  /**
   * 右腋下的衬布。直裰的袖子和身子本来是一片布裁下来的，人直着站看不出来；一弯腰、手往前够，雕好的袖根和布料袖子之间就空出一个三角，看得见背后的黑。
   * 弯腰过二十几度起，从腋窝长出一片布：一边缝在袖子底下那条线上，一边缝在身侧、再接到下裳前片上，弯得越深铺得越开。每步布料算完以后现摆，不进解算
   */
  const CB = (() => {
    const NI = 16, NJ = 18, n = (NI + 1) * (NJ + 1), g = new THREE.BufferGeometry(), P = new Float32Array(n * 3), N = new Float32Array(n * 3), uv = new Float32Array(n * 2), rest = new Float32Array(n * 3), bk = new Uint8Array(n * 4), ix = [];
    const pl = (t) => Math.sin(t * 15 + 0.6 * Math.sin(t * 9)) * 0.7 + 0.3 * Math.sin(t * 31 + 1);
    for (let j = 0; j <= NJ; j++) for (let i = 0; i <= NI; i++) { const k = j * (NI + 1) + i, t = i / NI, q = j / NJ; uv[k * 2] = t * 0.4; uv[k * 2 + 1] = q * 0.45; rest[k * 3] = t * 0.4; rest[k * 3 + 1] = -q * 0.45; bk[k * 4] = 255 * (0.62 + 0.3 * q); bk[k * 4 + 1] = 255 * (0.55 + 0.16 * pl(t) * q); if (i < NI && j < NJ) ix.push(k, k + NI + 1, k + 1, k + 1, k + NI + 1, k + NI + 2); }
    for (const [nm, a, z] of [['position', P, 3], ['normal', N, 3], ['uv', uv, 2], ['rest', rest, 3]]) g.setAttribute(nm, new THREE.BufferAttribute(a, z)); g.setAttribute('bake', new THREE.BufferAttribute(bk, 4, true)); g.setIndex(ix); g.userData.dyn = true; g.attributes.position.usage = g.attributes.normal.usage = THREE.DynamicDrawUsage;
    const m = new THREE.Mesh(g, w.cloths.sleeveL.mesh.material) /* 左袖那张料上没有补丁 */; m.matrixAutoUpdate = m.matrixWorldAutoUpdate = false; m.frustumCulled = false; m.castShadow = m.receiveShadow = true; m.visible = false; m.name = 'chenbu'; m.userData.lod = false; w.root.add(m);
    const yN = J.neck[1], yB = J.spine[1] - 0.02, arm = (q) => mix3(J.armR, J.foreR, q), T0 = new THREE.Vector3(), tmp = [0, 0, 0];
    const at = (b, p, o) => { w.skin(tmp, INDEX[b], p); return o.set(tmp[0], tmp[1], tmp[2]).applyMatrix4(w.root.matrixWorld); }, vs = (k) => Array.from({ length: k }, () => new THREE.Vector3()), A = vs(8), B = vs(8), pa = new THREE.Vector3(), pb = new THREE.Vector3();
    const on = (L, q, o) => { const f = clamp(q) * (L.length - 1), i = Math.min(L.length - 2, Math.floor(f)); return o.copy(L[i]).lerp(L[i + 1], f - i); };
    return () => {
      const k = bend(), sl = w.cloths.sleeveR, sk0 = w.cloths.skirt; m.visible = k > 0.01 && sl.on && sk0.on; if (!m.visible) return;
      // 袖子底线：雕好的袖根走两点，再接布料袖子朝下的那一列
      at('chest', [-0.118, yN - 0.15, 0.03], A[0]); at('armR', add3(arm(0.34), [0.03, -0.045, 0]), A[1]); const i0 = sl.nu >> 1; for (let j = 0; j < 6; j++) { const o = ([1, 2, 4, 5, 7, 8][j] * sl.nu + i0) * 3; A[j + 2].set(sl.x[o], sl.x[o + 1], sl.x[o + 2]); }
      // 身子这边：腋窝 → 侧腹 → 腰 → 下裳右前片
      B[0].copy(A[0]); at('chest', [-0.13, yN - 0.22, 0.05], B[1]); at('spine', [-0.122, yB + 0.07, 0.065], B[2]); at('hips', [-0.115, yB - 0.03, 0.075], B[3]); const i1 = Math.round(0.86 * sk0.nu); for (let j = 0; j < 4; j++) { const o = ((j + 1) * sk0.nu + i1) * 3; B[j + 4].set(sk0.x[o], sk0.x[o + 1], sk0.x[o + 2]); }
      const sc = w.w.sc; for (let j = 0; j <= NJ; j++) { const q = (j / NJ) * k; on(A, q, pa); on(B, q, pb); const L = pa.distanceTo(pb); T0.crossVectors(T0.copy(pb).sub(pa), V1.set(0, 1, 0)); const h = T0.length() || 1; for (let i = 0; i <= NI; i++) { const t = i / NI, o = (j * (NI + 1) + i) * 3, b = 4 * t * (1 - t), f = 0.014 * sc * pl(t) * q * b / h; P[o] = lerp(pa.x, pb.x, t) + T0.x * f; P[o + 1] = lerp(pa.y, pb.y, t) - 0.10 * L * b * q; P[o + 2] = lerp(pa.z, pb.z, t) + T0.z * f; } }
      const W = NI + 1; for (let j = 0; j <= NJ; j++) for (let i = 0; i <= NI; i++) { const l = (j * W + Math.max(0, i - 1)) * 3, r = (j * W + Math.min(NI, i + 1)) * 3, u = (Math.max(0, j - 1) * W + i) * 3, d = (Math.min(NJ, j + 1) * W + i) * 3, ax = P[r] - P[l], ay = P[r + 1] - P[l + 1], az = P[r + 2] - P[l + 2], bx = P[d] - P[u], by = P[d + 1] - P[u + 1], bz = P[d + 2] - P[u + 2], nx = by * az - bz * ay, ny = bz * ax - bx * az, nz = bx * ay - by * ax, e = Math.hypot(nx, ny, nz), o = (j * W + i) * 3; if (e > 1e-9) { N[o] = nx / e; N[o + 1] = ny / e; N[o + 2] = nz / e; } else { N[o] = 0; N[o + 1] = 1; N[o + 2] = 0; } }
      g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true;
    };
  })();
  const step1 = w.simStep, simR = w.simReset; w.simStep = function (dt) { const k = bend(10, 14); for (const q of ['sashA', 'sashB']) { const d = this.strands[q].d; d.gravity = 0.35 + 1.5 * k; d.drag = 1.6 - 1.1 * k; } step1.call(this, dt); CB(); }; /* 绦带平时轻、跟风；人往下蹲得比它落得快，它就飘在肚子前头卷成圈，所以弯腰时让它沉一点 */ w.simReset = function () { simR.call(this); CB(); };
  w.reset = function () { P0.reset.call(this); init(); sk.dr = 0; P0.pose.call(this, 'sengStand'); this.mood('温和'); this.hold('gan', 'R'); return this; };
  w.pose = function (p, k) { return P0.pose.call(this, p === 'stand' ? 'sengStand' : p, k); };
  w.commit = function () {
    hatH.visible = cordH.visible = S.hat === 'wear'; hatB.visible = S.hat === 'back'; if (S.at || !S.on) this.drop(); this.place(); eye.userData.u.uPu.value = X.pu || PU; P0.commit.call(this); const l = S.on ? lum() : 0; LN.lit.value = l; LN.sm.value = S.smoke; LN.smoke.visible = S.on && S.smoke > 0.01 && S.smoke < 0.99;
    if (LN.smoke.visible) { const c = stage.camera; if (c) { V.setFromMatrixPosition(c.matrixWorld); LN.smoke.getWorldPosition(V2); LN.g.getWorldQuaternion(Q).invert(); E.set(0, Math.atan2(V.x - V2.x, V.z - V2.z), 0); LN.smoke.quaternion.setFromEuler(E).premultiply(Q); } }
  };
  /** 走夜路：dist 走过的米数。右手挑灯笼在前，左手（lead 时）往后牵着缰绳，缰绳接在 point('handL') */
  w.stroll = function (dist, { lead = true, k = 1, ...o } = {}) {
    this.gait('walk', dist, { stride: 1.12, crouch: -0.02, lean: 3, sway: 0.03, roll: 2, ...o }, k); this.pose({ armR: POSES.sengStand.armR, aim: POSES.sengStand.aim, head: [2, 0, -2] }, k);
    if (lead) this.arm('L', { p: [0.2, -0.76, -0.5], pole: [0.5, -0.1, -1], fingers: [0.1, -0.3, -0.85], palm: [-0.8, -0.5, 0.2], hand: 'fist' }, k); if (!S.at) S.swing = 0.65; return this;
  };
  /** 伸手贴上去：p 世界点（掌心停在这），n 墙面朝外的法线（世界），side 手，k 0..1 */
  w.touch = function (p, { n = [0, 0, -1], side = 'L', k = 1 } = {}) { const q = V.copy(this.pt(p)).clone(), m = new THREE.Vector3(...(n.isVector3 ? n.toArray() : n)).normalize(); this.root.updateMatrixWorld(true); const li = this.root.getWorldQuaternion(new THREE.Quaternion()).invert(), f = m.clone().negate().applyQuaternion(li), sx = side === 'L' ? 1 : -1; q.addScaledVector(m, 0.022); q.y -= 0.085; return this.arm(side, { p: q, space: 'world', pole: [0.7, -0.8, -0.1], fingers: [-0.12, 0.95, 0.12], palm: [f.x * sx, f.y - 0.1, f.z], hand: 'sengPalm' }, k); };
  /** 把手指举到嘴边吹：side 手，k 抬手进度，puff 0..1 这一口气 */
  w.blow = function (side = 'L', k = 1, puff = 1) { this.mood('吹', k * (0.45 + 0.55 * puff)).head({ pitch: 9 * k, yaw: (side === 'L' ? 5 : -5) * k }); const m = this.point('jaw'), f = this.dir('head'), r = this.dir('head', [side === 'L' ? 1 : -1, 0, 0]); m.addScaledVector(f, 0.235).addScaledVector(r, 0.06); m.y -= 0.165; return this.arm(side, { p: m, space: 'world', pole: [0.9, -0.9, 0], fingers: [-0.34, 0.86, -0.22], palm: [-0.45, -0.1, -0.85], hand: 'sengOut' }, k); };
  /** 烫手一条龙（8-2）：u 0..1。0–.3 伸手，.3–.42 贴着，.42–.5 猛缩，.55 起吹两口。p、n 同 touch */
  w.scald = function (q, p, { n = [0, 0, -1], side = 'L' } = {}) {
    const reach = smooth(q / 0.3), back = smooth((q - 0.42) / 0.07), bl = smooth((q - 0.54) / 0.12); if (back < 1) this.touch(p, { n, side, k: reach * (1 - back) }).lean([2 + 7 * reach * (1 - back), 4, 0]);
    if (reach > 0 && back <= 0) this.mood('好奇', reach); if (back > 0) { this.pose({ lean: [-7, 0, 0], head: [6, 0, 0] }, back * (1 - bl)); this.arm(side, { p: [0.12, -0.24, 0.36], pole: [1, -0.6, -0.3], fingers: [0, 0.9, 0.2], palm: [-0.6, 0, -0.7], hand: 'sengOut' }, back * (1 - bl)); this.mood('烫', back * (1 - bl)); }
    if (bl > 0) this.blow(side, bl, 0.5 + 0.5 * Math.sin((q - 0.6) * 34)); return this;
  };
  /** 慌忙抬脚：k 0..1，foot 抬哪只脚 */
  w.oops = function (k = 1, foot = 'L') { const p = POSES.sengOops; if (foot === 'R') this.pose({ ...p, legL: p.legR, legR: p.legL, hips: [0.06, -0.06, -0.06], lean: [-9, 0, 8], spine: [10, 0, -8] }, k); else this.pose(p, k); return this.mood('慌', k); };
  w.reset(); return w;
});
