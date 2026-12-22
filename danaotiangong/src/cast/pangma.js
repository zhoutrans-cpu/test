// 小胖马：圆滚滚、短腿、一脸不情愿。冰蓝的光从身子里透出来，像呼吸一样一明一暗。五百年后长成大胖马（fat）。
import * as THREE from 'three';
import { defineActor } from '../engine/registry.js';
import { decodeMesh } from '../lib/meshbin.js';
import { clamp, smooth, hash, lerp } from '../lib/util.js';
import { INDEX } from '../lib/skeleton.js';
import bytes from '../assets/mesh/pangma.bin';
import bytesZi from '../assets/mesh/pangma_zi.bin';
import bytesZi2 from '../assets/mesh/pangma_zi2.bin';
import * as K from './kit.js';
import { Quad, QPOSES, QGAITS, QCH } from './quad.js';
import { iceMat, iceFur, LightHair } from './_ice.js';
import { fx } from '../engine/mat.js';

const _f = new THREE.Vector3(), _q = new THREE.Quaternion();
// 卧与坐不靠腿骨硬折（四条短腿折到底，皮会扯成一片片碎面），而是各换一身已经把腿收好、褶子捏好的肉（sculpt/chars/pangma_zi.mjs）。LIE = 卧时躯干下沉多少米，与雕刻里的地面高度同一个数
const LIE = 0.195, FORM = { lie: 'lie', sleep: 'lie', sit: 'sit', ball: 'ball', side: 'side' }, SKIN = { stand: ['body', 'fur', 'hooves'], lie: ['lie', 'lieFur', 'lieHoof'], sit: ['sit', 'sitFur', 'sitHoof'], ball: ['ball', 'ballFur', 'ballHoof'], side: ['side', 'sideFur', 'sideHoof'] };
// 半透的冰糯米：肚皮薄，光从里头透得最亮，往背上渐渐沉成深蓝；轮廓一圈毛梢兜着光
const GLOW = `{ vec3 V2=normalize(cameraPosition-wp); float nv=clamp(dot(normalize(vFn),V2),0.,1.), by=smoothstep(.64,.26,p.y)*smoothstep(.10,.27,p.y)*smoothstep(.72,.36,abs(p.z+.02)), th=.55+.45*vnoise(p*5.+vec3(0.,-uTime*.10,uTime*.16));
  s.emit+=(mix(uDeep,uIce,.35+.5*by)*(by*th*(.35+.65*nv)*1.5*uBelly)+mix(uDeep,uIce,.55)*pow(max(1.-nv,0.),2.2)*(.25+.5*h)*.75)*(.15+uGlow/(1.+.7*uGlow))*smoothstep(.1,.6,bk.z); s.col=mix(s.col,s.col*vec3(.62,.80,1.06),(1.-by)*.7)*mix(1.,.58,(1.-by)*clamp(uBelly-1.,0.,1.)); }`;
/** 毛底下的皮：毛的最里一层本来就不透明，皮只该在鼻唇、耳内这些裸处露面。两层网格疏密不同，一弯就东一块西一块地戳出来，
 *  所以主画面里只留裸处的三角；影子和倒影（倒影里短毛不画）仍用整张 */
function bare(geo) {
  const g = new THREE.BufferGeometry(), B = geo.attributes.bake, I = geo.index.array, out = []; for (const k in geo.attributes) g.setAttribute(k, geo.attributes[k]); g.name = geo.name;
  const m = (i) => B.array[i * 4 + 2] < 90; for (let t = 0; t < I.length; t += 3) if (m(I[t]) || m(I[t + 1]) || m(I[t + 2])) out.push(I[t], I[t + 1], I[t + 2]);
  const P = geo.attributes.position, N = geo.attributes.normal, a = new Float32Array(P.array); for (let i = 0; i < P.count; i++) { const k = 0.005 * smooth((B.array[i * 4 + 2] / 255 - 0.06) / 0.22); a[i * 3] -= N.getX(i) * k; a[i * 3 + 1] -= N.getY(i) * k; a[i * 3 + 2] -= N.getZ(i) * k; } g.setAttribute('position', new THREE.BufferAttribute(a, 3)); // 裸皮与毛交界处往里收半分，毛梢盖过来才没有锯齿边
  g.setIndex(new THREE.BufferAttribute(new I.constructor(out), 1)); g.boundingSphere = geo.boundingSphere; g.boundingBox = geo.boundingBox; g.userData.shadow = g.userData.mirror = geo; return g;
}
/** 眼皮的短绒：光皮的眼皮一合就像颗玻璃球，得长上和脸一样的毛。只取朝外的一面，再抬高三毫米：离远了毛的底网会减面，抬少了底下的光皮就从正中戳出来，像眼皮底下透着瞳仁 */
function lidCoat(g, C) {
  const r = new THREE.BufferGeometry(), I = g.index.array, P = g.attributes.position, N = g.attributes.normal, a = new Float32Array(P.array), idx = []; for (const k in g.attributes) r.setAttribute(k, g.attributes[k]); r.name = 'lidFur';
  const out = (i) => (P.getX(i) - Math.sign(P.getX(i)) * C[0]) * N.getX(i) + (P.getY(i) - C[1]) * N.getY(i) + (P.getZ(i) - C[2]) * N.getZ(i) > 0;
  for (let i = 0; i < P.count; i++) { a[i * 3] += N.getX(i) * 3e-3; a[i * 3 + 1] += N.getY(i) * 3e-3; a[i * 3 + 2] += N.getZ(i) * 3e-3; } for (let t = 0; t < I.length; t += 3) if (out(I[t]) && out(I[t + 1]) && out(I[t + 2])) idx.push(I[t], I[t + 1], I[t + 2]);
  r.setAttribute('position', new THREE.BufferAttribute(a, 3)); r.setIndex(idx); r.boundingSphere = g.boundingSphere; return r;
}
defineActor('pangma', (stage) => {
  const uBelly = { value: 1 }; // 肚皮比别处再亮几倍：夜里只剩身子自己的光时开大，背同时沉下去
  const d = decodeMesh(bytes), z = { ...decodeMesh(bytesZi).geos, ...decodeMesh(bytesZi2).geos }, J = d.joints, CORE = [0, 0.38, -0.02, 0.42], body = iceMat({ glow: 0.5, color: 0x86b2e6, core: CORE, vein: [3.2, 0.1] }), lid = iceMat({ color: 0x1a2850, bare: 0x6f9ce0, ice: 0x0e1830, deep: 0x0a1226, glow: 0.25, thick: 0.2, rough: 0.95, rim: 0.15 }), mane = iceMat({ color: 0xdcefff, ice: 0xe6f6ff, deep: 0x5aa0f0, glow: 0.95, rough: 0.4, thick: 1.3, core: [0, 1.1, 0.4, 0.6] }), hoof = iceMat({ color: 0x3a64a8, glow: 0.35, core: [0, 0, 0, 1], rough: 0.25, thick: 0.5 }), eye = K.eyeMat({ iris: 0x5aa6f0, r: 0.84, pupil: 0.46, sclera: 0xdce8f4, scleraRim: [0.6, 0.75, 1] });
  const { pelt, lidPelt, ...geos } = d.geos, coat = (g, bright = 0) => iceFur(g, body, { length: 0.019, density: 270, dark: lerp(0.72, 1.05, bright), clump: 0.3, after: GLOW + 's.ao=mix(s.ao,1.,uGen);', decl: 'uniform float uBelly, uGen;', uniforms: { uBelly, uGen: { value: bright } } }); geos.body = bare(geos.body);
  for (const f of ['lie', 'sit', 'ball', 'side']) Object.assign(geos, { [f]: bare(z[f]), [f + 'Fur']: coat(z[f + 'Fur']), [f + 'Hoof']: z[f + 'Hoof'] });
  const w = new Quad(stage, {
    joints: J, name: 'pangma', height: 1.24, headH: d.meta.headH, eyeYaw: d.meta.eyeYaw, seed: 5, breath: 0.022, glowAt: ['spine', [0, 0.5, -0.05]],
    geos: { ...geos, fur: coat(pelt), lidFur: coat(lidCoat(lidPelt, J.eyeL), 0.85) /* 眼皮正中的毛直冲镜头，离远了层数一减就看见发黑的毛根，像眼皮底下透出瞳仁：毛根提亮 */ }, mats: { body, lie: body, sit: body, ball: body, side: body, hooves: hoof, lieHoof: hoof, sitHoof: hoof, ballHoof: hoof, sideHoof: hoof, mane, braid: mane, bow: K.clothMat({ color: 0x1f5f8b, trim: 0xefe6d2, silk: 0.9, pat: K.PAT.none }), eyeL: eye, eyeR: eye, lidUL: lid, lidUR: lid, lidDL: lid, lidDR: lid },
    face: { lidClose: 66, lidCloseD: 16, brow: 10, jaw: 16, eyeMax: 22 }, ball: { c: [0, 0.6, 0], r: [0.44, 0.47, 0.56] }, legK: { F: [0.7, 1.2], H: [1, 1.1] },
    strands: { tail: { bones: [1, 2, 3, 4, 5, 6, 7, 8].map((i) => 'tail' + i), stiff: [20, 8], gravity: 0.3 } }, defaultLook: 'loose',
    looks: { loose: ['tail', 'body', 'fur', 'hooves', 'mane', 'eyeL', 'eyeR', 'lidUL', 'lidUR', 'lidDL', 'lidDR', 'lidFur'], braided: ['tail', 'body', 'fur', 'hooves', 'mane', 'braid', 'bow', 'eyeL', 'eyeR', 'lidUL', 'lidUR', 'lidDL', 'lidDR', 'lidFur'] },
    sockets: { nose: { bone: 'head', pos: [0, J.mouthL[1] + 0.09, J.mouthL[2] + 0.12] }, rump: { bone: 'hips', pos: [0, 0.6, -0.62] }, belly: { bone: 'spine', pos: [0.38, 0.45, -0.05] }, bow: { bone: 'tail6' } },
    moods: { 不情愿: { lid: 0.42, brow: 0.35, browIn: -0.2, smile: -0.6, ears: { fwd: -0.25, droop: 0.55 } }, 困惑: { lid: 0.1, brow: 0.6, wide: 0.3, smile: -0.2, ears: { fwd: 0.5, droop: 0.1 } }, 疲倦: { lid: 0.62, brow: 0.45, browIn: 0.35, smile: -0.12, ears: { fwd: -0.2, droop: 0.75 } }, 温柔: { lid: 0.45, brow: 0.4, browIn: 0.2, smile: 0.5, ears: { fwd: 0.1, droop: 0.5 } }, 惊: { wide: 1, brow: 0.8, open: 0.55, ears: { fwd: 1 } }, 睡: { lid: 1, brow: 0.2, smile: 0.25, blink: false, ears: { fwd: -0.2, droop: 0.85 } }, 平静: { lid: 0.3, smile: -0.25, ears: { droop: 0.25 } } },
    gaits: { walk: { ...QGAITS.walk, stride: 1.25, lift: 0.14, roll: 4.5, sway: 0.05, bounce: 0.02 }, trot: { ...QGAITS.trot, stride: 1.9, lift: 0.24, bounce: 0.09, crouch: 0.03, roll: 4 }, gallop: { ...QGAITS.gallop, stride: 3.2, lift: 0.3, crouch: 0.06, bounce: 0.14, pitch: 11, spine: 8, fly: 0.3 } },
    poses: {
      sit: { ...QPOSES.stand, hips: [0, -0.3, -0.05], lean: [-30, 0, 0], neck: [16, 0, 0], head: [12, 0, 0], F: { p: [0.02, 0, -0.1] }, HL: { fk: [-78, 44, -30, 60, 16] }, HR: { fk: [-78, 44, -30, 60, 16] }, tail: { lift: -10, curl: -10 } },
      lie: { ...QPOSES.stand, hips: [0, -LIE / 0.44, 0], lean: [0, 0, 0], F: { fk: [-74, -8, 12, 66, 2] }, H: { fk: [-80, 44, -30, 60, 20] }, neck: [8, 0, 0], head: [6, 0, 0], tail: { lift: -20 } },
      sleep: { ...QPOSES.stand, hips: [0, -LIE / 0.44, 0], F: { fk: [-74, -8, 12, 66, 2] }, H: { fk: [-80, 44, -30, 60, 20] }, neck: [58, -12, 6], head: [-32, -6, 6], tail: { lift: -34 } },
      ball: { ...QPOSES.square, spine: [32, 0, 0], neck: [56, 0, 0], head: [30, 0, 0], F: { fk: [-40, -80, 130, 30, -8] }, H: { fk: [-96, 96, -90, 50, -6] }, ears: [-40, 0, 40] },
      side: { ...QPOSES.square, lift: -0.34, flip: [0, 0, 76], spine: [10, 0, 0], neck: [10, 30, 0], head: [8, 16, 0], FL: { fk: [-34, -24, 52, 20, -4] }, FR: { fk: [-52, -16, 60, 20, -34] }, HL: { fk: [-30, 26, -22, 24, -4] }, HR: { fk: [-44, 30, -28, 24, -34] } },
    },
  });
  // 尾巴的光：散开时是一把短短的光穗；脑后几缕飘着的光丝
  const locks = []; for (let i = 0; i < 22; i++) { const a = (i / 22) * 6.283, r = 0.03 * hash(i); locks.push({ bone: 'hips', p: [J.tail1[0] + Math.cos(a) * r, J.tail1[1] + Math.sin(a) * r - 0.02, J.tail1[2] + 0.1], dir: [Math.cos(a) * 0.45, 0.25 + Math.sin(a) * 0.4, -0.75], len: 0.55 + 0.25 * hash(i + 9), w: 0.045 + 0.03 * hash(i + 4), k: 0.85 }); }
  const tail = new LightHair(w, { bones: ['hips'], locks, int: 1.4, name: 'tailLight' });
  const wl = []; for (let i = 0; i < 16; i++) { const t = i / 15, b = t > 0.5 ? 'head' : 'fingL1', A = [0, 1.16 - 0.0 * t, 0.42], y = 0.93 + t * 0.26, z = 0.13 + t * 0.32; wl.push({ bone: b, p: [(hash(i) - 0.5) * 0.09, y, z], dir: [(hash(i + 3) - 0.5) * 0.9, 0.8, -0.7], len: 0.2 + 0.14 * hash(i + 7), w: 0.022, k: 0.6 }); }
  const wisp = new LightHair(w, { bones: ['fingL1', 'head'], locks: wl, int: 1.2, name: 'wisp' });
  // —— 专属方法
  let S = { fat: 0, flow: 0, pulse: null }, on = 'stand'; const mix = { lie: 0, sit: 0, ball: 0, side: 0 }; const pose = w.pose.bind(w), resolve = w.resolve.bind(w), reset = w.reset.bind(w), commit = w.commit.bind(w), look = w.look.bind(w), gait = w.gait.bind(w);
  w.look = (n) => { look(n); w.loose = n !== 'braided'; return w; };
  w.reset = () => { reset(); S.fat = 0; for (const f in mix) mix[f] = 0; S.flow = 0; S.pulse = null; w.fatS = null; w.glowK = 0.5; uBelly.value = 1; if (pool) pool.visible = false; tail.reset(); wisp.reset(); return w; };
  /** 整套姿势换到卧/坐时、团身、侧躺时记下程度：过半就换那一身肉。零碎的微调（对象写法、颈、头）不算 */
  w.pose = (p, k = 1) => { pose(p, k); if (typeof p === 'string') { const m = FORM[p], q = clamp(k); for (const f in mix) mix[f] += ((m === f ? 1 : 0) - mix[f]) * q; } return w; };
  // 变胖是把躯干骨放大，收在身下的腿跟着往下沉；按各姿势量好的数把身子抬回地面
  // 合眼时眼珠连眼皮往眼窝里退一点：眼皮只微微鼓起，边缘陷进眼眶那圈毛里
  const faceUp = w.faceUp.bind(w), YE = d.meta.eyeYaw * Math.PI / 180, EYE = ['L', 'R'].map((q, i) => ({ m: i ? -1 : 1, h: INDEX.head, u: INDEX['lidU' + q], d: INDEX['lidD' + q], e: INDEX['eye' + q] })), RE = d.meta.eyeR;
  w.faceUp = (...a) => { faceUp(...a); for (const { m, h, u, d: dn, e } of EYE) { const A = w.rot[h], B = w.rot[u], c = Math.abs(A[0] * B[0] + A[1] * B[1] + A[2] * B[2] + A[3] * B[3]), k = smooth((2 * Math.acos(Math.min(1, c)) - 0.45) / 0.65) * RE * 0.13; if (k <= 0) continue; const x = -Math.sin(YE) * m * k, z = -Math.cos(YE) * k; _f.set(x, 0, z).applyQuaternion(_q.set(...A)); for (const i of [u, dn, e]) { w.pos[i][0] += _f.x; w.pos[i][1] += _f.y; w.pos[i][2] += _f.z; } } };
  const LIFT = { lie: 0, sit: 0 }; w.resolve = () => { const y = S.fat * (mix.lie * LIFT.lie + mix.sit * LIFT.sit) / w.LL; if (!w.dirty || w.busy || !y) return resolve(); w.Z[QCH.hips + 1] += y; resolve(); w.Z[QCH.hips + 1] -= y; return w; };
  /** 0 小胖马 … 1 五百年后的大胖马：整体长大、肚子与屁股更圆、腮更鼓 */
  w.fat = (k) => { S.fat = k; w.scale(1 + 0.62 * k); const q = (x, y, z) => [1 + x * k, 1 + y * k, 1 + z * k]; w.fatS = { spine: q(0.42, 0.24, 0.08) }; w.bone('spine', ...w.fatS.spine).bone('hips', ...q(0.36, 0.2, 0.1)).bone('chest', ...q(0.28, 0.16, 0.06)); return w; };
  /** 光随呼吸一明一暗：t 秒，base 平均亮度 0..1，amp 起伏，rate 每分钟次数，belly 肚皮再亮几倍（1 照常，2 肚亮背暗）。也可直接 w.u('uGlow', k) */
  w.pulse = (t, base = 0.5, amp = 0.5, rate = 14, belly = 1) => { uBelly.value = belly; const x = (t * rate) / 60 % 1, y = (x + 1) % 1, e = y < 0.42 ? smooth(y / 0.42) : 1 - smooth((y - 0.42) / 0.58); w.glowK = base * (1 - amp + amp * e * 1.6); return w.u('uGlow', w.glowK); };
  /** 鬃尾的光被风带走的程度 0..1 */
  w.flow = (k) => { S.flow = k; return w; };
  w.gait = (n, dist, o, k = 1) => { S.flow = Math.max(S.flow, (n === 'gallop' ? 1 : n === 'trot' ? 0.6 : 0.25) * k); return gait(n, dist, o, k); };
  w.commit = () => { on = 'stand'; for (const f in mix) if (mix[f] > 0.5) on = f; for (const m in SKIN) for (const n of SKIN[m]) w.parts[n].visible = m === on; commit(); const y = w.w.yaw, k = S.flow; _f.set(-Math.sin(y) * (0.12 + k), 0.12 - 0.5 * (1 - k) * 0.7, -Math.cos(y) * (0.12 + k)); tail.commit(_f); wisp.commit(_f.setY(0.3 + 0.1 * k)); tail.mesh.visible = !!w.loose; };
  /** 让它真的照亮四周：占用第 i 盏点光源，放在肚皮外侧，亮度跟着身上的光走 */
  w.lamp = (c, i = 0, k = 1) => { const p = w.point('spine'); c.light(i, [p.x, p.y + 0.12 * w.w.sc, p.z], 0x9fd0ff, 2.6 * k * (w.glowK ?? 0.5) * w.w.sc ** 2, 0); return w; };
  // 身下那一小片地：贴着身子一圈是压出来的暗影，再往外是肚皮的光洒在草上。没有它，卧着的身子像贴在画面上的
  const PR = 2.0, PN = 26, pg = new THREE.PlaneGeometry(2 * PR, 2 * PR, PN, PN).rotateX(-Math.PI / 2), pu = { uAt: { value: new THREE.Vector4() }, uExt: { value: new THREE.Vector4(1, 1, 0.6, 0) } };
  const pm = fx({ add: false, uniforms: pu, decl: 'uniform vec4 uAt, uExt;', fs: `vec2 d=vWPos.xz-uAt.xy; d=vec2(d.x*uAt.w-d.y*uAt.z,d.x*uAt.z+d.y*uAt.w)/uExt.xy; float r=length(d)*(1.+.10*(vnoise2(vWPos.xz*3.1)-.5)), k=smoothstep(${PR.toFixed(1)},${(PR * 0.7).toFixed(2)},length(vWPos.xz-uAt.xy));
    float sh=uExt.z*(.62*smoothstep(1.32,.96,r)+.30*smoothstep(1.75,1.,r))*k; vec3 g=vec3(.30,.62,1.)*uExt.w*exp(-max(r-1.,0.)*2.6)*smoothstep(.9,1.25,r)*k*(.7+.6*vnoise2(vWPos.xz*9.)); a=clamp(sh,.002,.98); col=g/a;` });
  pm.polygonOffset = true; pm.polygonOffsetFactor = -2; pm.polygonOffsetUnits = -4; const pool = new THREE.Mesh(pg, pm); pool.matrixAutoUpdate = pool.matrixWorldAutoUpdate = false; pool.frustumCulled = false; pool.castShadow = pool.receiveShadow = false; pool.renderOrder = -1; pool.userData.lod = false; pool.userData.mirror = false; pool.visible = false; w.root.add(pool); let pk = '';
  /** 卧着时身下的暗影与冰蓝光。h(x,z) 地面高度；shade 暗影 0..1；glow 地上那片光，亮度跟着 pulse 走。写在 at/fat/pulse 之后 */
  w.ground = (h, { shade = 1, glow = 1 } = {}) => { const { x, z } = w.w.p, key = x.toFixed(3) + ',' + z.toFixed(3); if (key !== pk) { pk = key; const P = pg.attributes.position; for (let j = 0, i = 0; j <= PN; j++) for (let q = 0; q <= PN; q++, i++) { const X = x + (q / PN * 2 - 1) * PR, Z = z + (j / PN * 2 - 1) * PR; P.setXYZ(i, X, h(X, Z) + 0.025, Z); } P.needsUpdate = true; }
    const y = w.w.yaw, sc = w.w.sc, f = S.fat, cz = -0.1 * sc; pu.uAt.value.set(x + Math.sin(y) * cz, z + Math.cos(y) * cz, Math.sin(y), Math.cos(y)); pu.uExt.value.set(0.53 * (1 + 0.36 * f) * sc, 0.6 * (1 + 0.1 * f) * sc, shade, glow * (w.glowK ?? 0.5)); pool.visible = true; return w; };
  for (const n of ['lidUL', 'lidUR', 'lidDL', 'lidDR', 'lidFur', 'mane', 'braid']) w.parts[n].userData.lod = false; // 眼睑和鬃毛三角本来就不多，再减就有棱有角，特写里最显眼
  w.tailLight = tail; w.headH = 0.6;
  { const low = (m, f) => { w.reset(); w.life.breathe = w.life.drift = 0; w.pose(m).fat(f); w.resolve(); let y = 9; for (const n of SKIN[m]) { const g = w.parts[n].geometry, P = g.attributes.position, I = g.attributes.skinIndex, W = g.attributes.skinWeight, M = w.bm; for (let i = 0; i < P.count; i += 3) { let v = 0; for (let j = 0; j < 4; j++) { const q = W.array[i * 4 + j] / 255, o = I.array[i * 4 + j] * 16; if (q) v += q * (M[o + 1] * P.getX(i) + M[o + 5] * P.getY(i) + M[o + 9] * P.getZ(i) + M[o + 13]); } if (v < y) y = v; } } return y; };
    for (const m of ['lie', 'sit']) { const a = low(m, 0), b = low(m, 1); LIFT[m] = a - b; } }
  w.reset(); return w;
});
