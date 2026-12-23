// 太白金星。用法见文件末尾的方法说明。
import { defineActor } from '../engine/registry.js';
import { decodeMesh } from '../lib/meshbin.js';
import { INDEX } from '../lib/skeleton.js';
import { mat } from '../engine/mat.js';
import { rng, smooth } from '../lib/util.js';
import bytes from '../assets/mesh/taibai.bin';
import { strandBake, K, Actor, silkSleeve, silkBake, openRobe, wrapLegs, innerCuff, feetIn, skirt, clothBake, beardStrand, wearHat, makeWhisk, wing, handItem, elderMoves, carry, THREE } from './_elder.js';

// —— 须发
/** 擦着看过去的那一圈（片边）不许比自己的漫反射亮：轮廓光、绒光、高光在这儿都冲到顶，边上半个像素忽有忽无，就是一串爬来爬去的白点。多斜按没有凹凸的法线认（边上的凹凸导数是乱的，法线会翻去正对着背光）；漏出来的背面一律只给环境光。a b 从多斜开始收，m 留多少 */
const EDGE = (a, b, m, e = 1.5) => `vec3 ve=normalize(vViewPosition); float ne=gl_FrontFacing?min(abs(dot(normal,ve)),abs(dot(nonPerturbedNormal,ve))):0.; vec3 cap=min(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse,reflectedLight.indirectDiffuse*${e.toFixed(2)}+.006); outgoingLight=mix(min(outgoingLight,cap+uRimCol*${m.toFixed(3)}),outgoingLight,smoothstep(${a.toFixed(3)},${b.toFixed(3)},ne));`;
/** 白须发：一根根的丝是沿着毛流拉长的噪声（grain 三个方向每米几条），绺与绺之间真的暗下去；根深梢浅 */
const xuMat = (o) => mat({ color: o.color ?? 0xdcd6c8, roughness: 0.72, bake: true, rest: o.rest, sss: 0x100d08, rim: 0.45, uniforms: { uTip: { value: new THREE.Color(0xfbf8f0) }, uGr: { value: new THREE.Vector3(...o.grain) } }, decl: 'uniform vec3 uTip, uGr;',
  surf: `float f1=vnoise(p*uGr), f2=vnoise(p*uGr*vec3(.36,.6,.36)+7.), l1=lod(max(uGr.x,uGr.z)); float st=mix(.5,f1,l1)*.55+f2*.45; vec3 c=mix(s.col,uTip,smoothstep(.0,.95,uv.y)*.85+.15*st); c*=mix(.66,1.08,smoothstep(.20,.70,st))*mix(vec3(.46,.47,.50),vec3(1.),smoothstep(.12,.90,bk.x))*mix(.70,1.,smoothstep(.28,.52,bk.y)); s.col=c; s.rough=mix(.85,.58,st); s.h=(st-.5)*.0005*l1; s.sss*=c; s.rim=smoothstep(.05,.40,abs(dot(n,normalize(cameraPosition-wp))));`, fin: EDGE(0.12, 0.62, 0, 0.9) + ' outgoingLight=min(outgoingLight,reflectedLight.directDiffuse+reflectedLight.indirectDiffuse);' }); // 白须只认漫反射：片边上半个像素的法线是外推出来的，按多斜去收仍会漏过几粒，高光一加就是一串白点
/** 衣料、皮肤是公用配方，不去改它：编译前在最后一步插上同一道收边 */
const tame = (m) => { const f = m.onBeforeCompile, k = m.customProgramCacheKey; m.onBeforeCompile = (s, g) => { f(s, g); s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `{ ${EDGE(0.08, 0.42, 0.04)} }\n#include <opaque_fragment>`); }; const c = k() + '|' + EDGE(0.08, 0.42, 0.04); m.customProgramCacheKey = () => c; return m; };
/**
 * 贴着雕出来的绺子再长一层细丝：根扎在绺面上，顺着毛流 flow(p) 贴面走，走过梢头就自己散开，越来越细直到没有。从前只有硬边的大绺，特写里像面条。
 * 每根是三棱的细管，哪面看都有厚薄。蒙皮抄最近的那个顶点，长须飘起来它跟着飘。
 */
function silk(list, seed) {
  const R = rng(seed), P = [], N = [], U = [], B = [], S = [], W = [], I = [], SG = 7, v = () => new THREE.Vector3();
  for (const { geo, n, len, w, flow, keep, lift = 0.0009, flick = 0.25 } of list) {
    const gp = geo.attributes.position, gn = geo.attributes.normal, gu = geo.attributes.uv, si = geo.attributes.skinIndex, sw = geo.attributes.skinWeight, A = gp.array, M = gp.count, near = (q) => { let b = 0, d = 9; for (let i = 0; i < M; i++) { const x = A[i * 3] - q.x, y = A[i * 3 + 1] - q.y, z = A[i * 3 + 2] - q.z, e = x * x + y * y + z * z; if (e < d) { d = e; b = i; } } return [b, Math.sqrt(d)]; };
    for (let k = 0, tr = 0; k < n && tr < n * 9; tr++) {
      let j = Math.floor(R() * M); const q = v().fromBufferAttribute(gp, j), nr = v().fromBufferAttribute(gn, j); if (keep && !keep(q, nr)) continue; k++;
      const L = len * (0.55 + 0.75 * R()), r0 = w * (0.6 + 0.8 * R()), jx = (R() - 0.5) * flick, jy = (R() - 0.5) * flick, jz = (R() - 0.5) * flick, id = R(), o = P.length / 3; let free = 0, r1 = 1; const T = v(), bn = v();
      for (let i = 0; i <= SG; i++) {
        const u = i / SG; flow(q, T); T.normalize(); T.x += jx * u; T.y += jy * u * 0.4; T.z += jz * u; T.normalize(); bn.crossVectors(T, nr).normalize(); const nn = v().crossVectors(bn, T), r = r0 * Math.pow(1 - u, 0.65) * (i ? 1 : 0.6) + 0.00002, up = i ? 0 : -0.0012;
        for (let a = 0; a < 3; a++) { const h = (a / 3) * 6.2832 + 1.5708, x = Math.cos(h), y = Math.sin(h); P.push(q.x + bn.x * x * r + nn.x * (y * r + up), q.y + bn.y * x * r + nn.y * (y * r + up), q.z + bn.z * x * r + nn.z * (y * r + up)); const e = v().copy(nr).multiplyScalar(0.9).addScaledVector(bn, x * 0.6).addScaledVector(nn, y * 0.5).normalize(); N.push(e.x, e.y, e.z); U.push(id, Math.min(1, gu.getY(j) * 0.6 + 0.4 * u)); B.push(255, 132 + 20 * id, 0, 0); for (let c = 0; c < 4; c++) { S.push(si.getComponent(j, c)); W.push(sw.getComponent(j, c)); } }
        if (i < SG) { const a = o + i * 3; for (let c = 0; c < 3; c++) { const d = (c + 1) % 3; I.push(a + c, a + d, a + 3 + c, a + d, a + 3 + d, a + 3 + c); } q.addScaledVector(T, (L / SG) * r1); if (free) r1 *= 0.7; else { const [b, d] = near(q); if (d > 0.006) { free = 1; r1 *= 0.75; } else { j = b; nr.lerp(bn.fromBufferAttribute(gn, b), 0.6).normalize(); const pj = v().fromBufferAttribute(gp, b), nj = v().fromBufferAttribute(gn, b), h = q.clone().sub(pj).dot(nj); q.addScaledVector(nj, Math.max(0, lift * (0.4 + 1.4 * id) - h)); } } }
      }
    }
  }
  const g = new THREE.BufferGeometry(), at = (k, a, n, norm) => g.setAttribute(k, new THREE.BufferAttribute(a, n, norm)); at('position', new Float32Array(P), 3); at('normal', new Float32Array(N), 3); at('uv', new Float32Array(U), 2); at('bake', new Uint8Array(B), 4, true); at('skinIndex', new Uint16Array(S), 4); at('skinWeight', new Float32Array(W), 4); g.setIndex(new THREE.BufferAttribute(new Uint32Array(I), 1)); return g;
}

defineActor('taibai', (stage) => {
  const d = decodeMesh(bytes), J = d.joints, H = 1.7, mt = d.meta, { hat, hatjade, hattrim, ...geos } = d.geos; geos.inner = innerCuff(geos.inner, J, 0.3); geos.robe = openRobe(geos.robe, J, H);
  const skin = K.skinMat({ color: 0xf0c8a8, lip: 0xd0685a, hair: 0xf0ece2, age: 0.75 }), lid = K.lidMat({ color: 0xf0c6a6, line: 0x6a3a2c, sss: 0x8a2c18 }), eye = K.eyeMat({ iris: 0x5a4632, r: 0.645, pupil: 0.345, sclera: 0xe2d8cc, uniforms: { uGl: { value: new THREE.Vector3() } }, decl: 'uniform vec3 uGl;', glint: 'gl=2.0*(1.-smoothstep(.060,.092,length(uv-uGl.xy))); s.rim*=1.-smoothstep(.55,.85,r);' }); eye.clearcoat = 0.12; eye.specularIntensity = 0.15; lid.userData.u.uRim.value = 0.15; // 眼神光只有画在瞳仁上的那一点（做法同 hou.js）：侧面机位里，玻璃似的反光会落到外眼角的眼白上，像瞎了
  const white = xuMat({ grain: [820, 20, 820] }), whiteB = xuMat({ grain: [70, 900, 420] }), whiteS = xuMat({ grain: [900, 40, 900], rest: true });
  const robeO = { color: 0xaebfca, trim: 0x2c4c66, lining: 0xefe6d2, gold: 0xd9a441, pat: K.PAT.yun, freq: 8, gilt: 0.22, silk: 0.34, hemFreq: 21, hemGold: 0.8, sss: 0x1c2630, thick: true }, robe = K.clothMat(robeO), robeC = K.clothMat({ ...robeO, rest: true, uv: true }); for (const m of [robe, robeC]) { m.sheen = 0.42; m.sheenRoughness = 0.62; } // 厚绸：绒光收住，不要塑料雨衣那层亮膜
  const red = K.clothMat({ color: 0xb02a1c, trim: 0xd9a441, silk: 0.8, pat: K.PAT.hui, freq: 26, gilt: 0.5 }), black = K.clothMat({ color: 0x1b1a22, trim: 0x15141b, hemGold: 0.95, hemFreq: 60, silk: 0.55, pat: K.PAT.gui, freq: 70, gilt: 0 }), blackS = K.clothMat({ color: 0x1b1a22, trim: 0xb88a3c, hemGold: 0, silk: 0.6, pat: K.PAT.gui, freq: 60, gilt: 0, rest: true, uv: false });
  const boots = K.clothMat({ color: 0x1b1a22, trim: 0xe8e2d2, hemGold: 0, silk: 0.3 }), gold = K.metalMat({ color: 0xd9a441, rough: 0.3 }), plaque = K.metalMat({ color: 0xd9a441, inlay: 0xdfe6d6, inlayRough: 0.2 }), jade = K.jadeMat({ color: 0xd6e4d2 }), linen = K.clothMat({ color: 0xefe6d2, trim: 0x3d5a72, hemGold: 0, silk: 0.2 });
  for (const [m, k] of [[skin, 0.22], [robe, 0.30], [robeC, 0.30], [black, 0.22], [blackS, 0.22]]) m.userData.u.uRim.value = k; // 轮廓光收到三成上下：片边上那圈冲到顶的亮，隔几个像素断一下，就是一动就闪的白点白线
  for (const m of [skin, lid, robe, robeC, black, blackS]) tame(m);
  const badge = K.clothMat({ color: 0x2c4c66, trim: 0x20384e, gold: 0xd9a441, lining: 0xefe6d2, hemFreq: 9, hemGold: 0.7, pat: K.PAT.tuan, freq: 1, gilt: 0.95, silk: 0.8, uv: true });
  const mats = { default: skin, head: skin, hands: skin, eyeL: eye, eyeR: eye, lidUL: lid, lidUR: lid, lidDL: lid, lidDR: lid, teethU: K.mouthMat(0xe6d8bc), teethD: K.mouthMat(0xe6d8bc), tongue: K.mouthMat(), beard: white, stache: white, brows: whiteB, hair: white, robe, inner: linen, belt: red, badge, plaque, boots };
  const hp = mt.hatPivot, bw = mt.brow, sw = mt.stache, sash = K.gauzeMat({ color: 0xa8281a, alpha: 1, rest: true, sss: 0x2a0804 }), wd = (u) => (u < 0.22 ? 0.005 : 0.005 + 0.019 * Math.pow(Math.sin(Math.PI * Math.min(1, (u - 0.22) / 0.78 * 0.93)), 0.7));
  const strands = { beardS: beardStrand({ carry: 0.92, zeta: 0.75, dev: [22, 78], maxBend: [14, 24] }), wingL: wing(J, 1, mt.wing, 0.36, { width: wd, mat: blackS }), wingR: wing(J, -1, mt.wing, 0.36, { width: wd, mat: blackS }) };
  for (const s of 'LR') { const m = s === 'L' ? 1 : -1;
    // 寿眉、髭的梢：每边两根细的，长短错开；眉梢从耳前垂下去，不许横在眼睛前面
    for (const [q, dx, dz, l, r] of [['S', 0, 0.002, 1, 0.0022], ['T', -0.002, 0.007, 0.7, 0.0018]]) { strands['stache' + s + q] = { bone: 'mouth' + s, pts: [[m * (sw[0] + dx * 1.6), sw[1], sw[2] - dz * 0.6], [m * (sw[0] + 0.008 + dx * 1.6), sw[1] - 0.05 * l, sw[2] + 0.012 - dz * 0.6], [m * (sw[0] + 0.004 + dx * 2), sw[1] - 0.17 * l, sw[2] + 0.02 - dz * 0.6]], n: 8, r: (u) => r * 0.95 * Math.pow(1 - u, 0.6) + 0.00015, sides: 6, stiff: [22, 6], gravity: 0.5, drag: 1.2, pad: 0.03, skip: ['head', 'neck'], mat: whiteS }; }
    strands['sash' + s] = { bone: 'hips', pts: [[m * 0.012 + 0.03, mt.beltY - 0.01, mt.waist[0][2] + 0.012], [m * 0.02 + 0.03, mt.beltY - 0.2, mt.waist[0][2] + 0.05], [m * 0.03 + 0.03, mt.beltY - 0.52 - (m > 0 ? 0.06 : 0), mt.waist[0][2] + 0.09]], n: 12, flutter: 0.2, kind: 'ribbon', width: [0.012, 0.018, 0.022, 0.024], stiff: [18, 8], zeta: 0.7, drag: 0.8, carry: 0.9, maxBend: 16, dev: [30, 50], pad: 0.05, skip: ['chest', 'armL', 'armR', 'foreL', 'foreR', 'head'], mat: sash }; }
  // 细丝：根、毛流都照雕刻文件里那几条绺子的走向（u 头的大小，cy cz 头心，由两处挂点反推）
  { const u = (bw[1] - sw[1]) / 0.465, cy = bw[1] - 0.095 * u, cz = bw[2] - 0.142 * u, line = (a) => { const c = new THREE.CatmullRomCurve3(a.map(([x, y, z]) => new THREE.Vector3(x * u, cy + y * u, cz + z * u))).getPoints(16), q = new THREE.Vector3(); return (p, T) => { const sx = p.x < 0 ? -1 : 1; q.set(Math.abs(p.x), p.y, p.z); let b = 0, d = 9; for (let i = 0; i < 16; i++) { const e = c[i].distanceToSquared(q); if (e < d) { d = e; b = i; } } T.subVectors(c[b + 1], c[b]); T.x *= sx; }; };
    const bf = line([[0.035, 0.152, 0.33], [0.1, 0.206, 0.335], [0.19, 0.202, 0.285], [0.262, 0.148, 0.205], [0.297, 0.075, 0.115], [0.31, -0.06, 0.09]]), sf = line([[0.012, -0.19, 0.345], [0.06, -0.205, 0.363], [0.13, -0.265, 0.323], [0.165, -0.36, 0.29], [0.175, -0.47, 0.28], [0.17, -0.62, 0.30]]), y0 = cy - 0.33 * u;
    geos.si = silk([{ geo: geos.beard, n: 420, len: 0.17, w: 0.00085, keep: (p, n) => n.z > -0.45, flow: (p, T) => T.set(-p.x * 0.9, -1, p.y > y0 - 0.12 ? 0.10 : -0.10) }, { geo: geos.hair, n: 260, len: 0.06, w: 0.0007, flick: 0.08, keep: (p) => p.z > cz - 0.12 * u || p.y < cy + 0.02 * u, flow: (p, T) => (p.z > cz - 0.12 * u ? T.set(-p.x * (p.y < cy ? 2.4 : 0), -1, p.y < cy - 0.05 * u ? 0.16 : 0.06) : T.set(-p.x * 0.8, -1, 0.18)) }, { geo: geos.brows, n: 170, len: 0.034, w: 0.0007, flow: bf, flick: 0.5 }, { geo: geos.stache, n: 150, len: 0.05, w: 0.0007, flow: sf, flick: 0.35 }], 71); mats.si = white; }
  const cloths = { skirt: skirt(J, H, mt.waist, { mat: robeC, bind: 1, back: 0.22, hem: 0.03 * H }), sleeveL: silkSleeve(J, H, 'L', { mat: robeC, robe: d.geos.robe }), sleeveR: silkSleeve(J, H, 'R', { mat: robeC, robe: d.geos.robe }) };
  const w = new Actor(stage, { ...d, geos, name: 'taibai', height: H, headH: mt.headH, seed: 11, mats, strands, cloths, parts: { si: { cast: false } }, face: { lidClose: 50, lidCloseD: 16, jaw: 20, brow: 14 }, body: { arm: 0.031, fore: 0.026, hips: 0.082, spine: 0.078, chest: 0.075, leg: 0.034, shin: 0.03 },
    moods: { 体面: { smile: 0.55, squint: 0.35, brow: 0.35 }, 心虚: { smile: 0.4, squint: 0.1, brow: 0.7, browIn: 0.7, mouthY: -0.1 }, 装没看见: { lid: 0.32, brow: 0.55, browIn: -0.2, smile: 0.25, pucker: 0.5 }, 难过: { brow: 0.9, browIn: 0.9, lid: 0.4, smile: -0.55, squint: 0 } } });
  clothBake(w.cloths.skirt, (u, v) => [v > 0.93 ? 1 : 0, 0]); for (const s of 'LR') silkBake(w.cloths['sleeve' + s]); feetIn(w); wrapLegs(w);
  for (const n in w.strands) strandBake(w.strands[n]);
  // 眼裂往外开得长，两只眼珠平行看出去时都像靠着鼻子：各往外拨五度，近景才不成斗鸡眼
  const faceUp = w.faceUp.bind(w); w.faceUp = (...a) => { faceUp(...a); for (const [b, d] of [[INDEX.eyeL, 0.0436], [INDEX.eyeR, -0.0436]]) { const [x, y, z, q] = w.rot[b], s = Math.sin(d), k = Math.cos(d); w.rot[b][0] = x * k - z * s; w.rot[b][1] = y * k + q * s; w.rot[b][2] = z * k + x * s; w.rot[b][3] = q * k - y * s; } eq = [w.rot[INDEX.eyeL].slice(), w.rot[INDEX.eyeR].slice()]; };
  // 侧着脸的时候眼珠往镜头这边让一点：他在看谁照样看得出来，可总有小半个瞳仁露在外头，不是一只白眼。偏离镜头的角度不许超过 52 度；头侧得再厉害，就比脸少转 18 度
  let eq = null; w.parts.si.userData.lod = false;
  const vA = new THREE.Vector3(), vB = new THREE.Vector3(), qR = new THREE.Quaternion(), qh = new THREE.Quaternion(), qe = new THREE.Quaternion(), qy = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), DEG = 180 / Math.PI, gl = eye.userData.u.uGl.value;
  const look = (s) => { if (!eq) return; const H4 = w.rot[INDEX.head]; w.root.matrixWorld.decompose(vA, qR, vB); qh.set(H4[0], H4[1], H4[2], H4[3]); const inv = qR.clone().multiply(qh).invert(), E = w.point('eye'); vA.copy(s.camPos).sub(E).normalize().applyQuaternion(inv); const yc = Math.atan2(vA.x, vA.z) * DEG, lim = Math.max(52, Math.abs(yc) - 18), hi = qh.clone().invert();
    [INDEX.eyeL, INDEX.eyeR].forEach((b, i) => { const q = eq[i]; qe.set(q[0], q[1], q[2], q[3]).premultiply(hi); vB.set(0, 0, 1).applyQuaternion(qe); const yf = Math.atan2(vB.x, vB.z) * DEG, d = Math.min(yc + lim, Math.max(yc - lim, yf)) - yf; qy.setFromAxisAngle(Y, d / DEG * smooth((118 - Math.abs(yc)) / 14)); qe.premultiply(qy).premultiply(qh); w.rot[b][0] = qe.x; w.rot[b][1] = qe.y; w.rot[b][2] = qe.z; w.rot[b][3] = qe.w; });
    // 眼神光跟着瞳仁走：从正对镜头的那一点往左上挪，再收进虹膜里
    const q = w.rot[INDEX.eyeL]; qe.copy(qR).multiply(qy.set(q[0], q[1], q[2], q[3])).invert(); vA.copy(s.camPos).sub(E).normalize().applyQuaternion(qe); vB.subVectors(s.camLook, s.camPos).cross(s.camUp).normalize().applyQuaternion(qe); let x = vA.x * 0.5 - vB.x * 0.13, y = vA.y * 0.5 - vB.y * 0.13 + 0.19; const l = Math.hypot(x, y), m = 0.42; if (l > m) { x *= m / l; y *= m / l; } gl.set(x, y, 0);
    // 脸在画面里够大才画细丝：远了一根不到半个像素，只会闪
    const k = (0.172 * w.w.sc) / 2 / Math.tan((s.fov * Math.PI) / 360) / Math.max(0.05, E.distanceTo(s.camPos)); w.parts.si.visible = w.parts.beard.visible && k > 0.165 && k * s.post.h / s.post.hh > 60; far = k < 0.30; };
  let far = false;
  const setHat = wearHat(w, [[hat, black], [hatjade, jade], [hattrim, gold]], hp, ['wingL', 'wingR']); const wood = K.metalMat({ color: 0x4a2c1a, trim: 0x4a2c1a, inlay: 0x4a2c1a, rough: 0.5, inlayRough: 0.4 }); makeWhisk(w, { wood, gold, hair: whiteS });
  // 簿子与笔：簿子摊开托在左掌上，笔捏在右手指尖
  const page = new THREE.PlaneGeometry(0.25, 0.17, 24, 1), pp = page.attributes.position; for (let i = 0; i < pp.count; i++) { const x = pp.getX(i) / 0.125; pp.setZ(i, 0.016 * Math.sqrt(Math.abs(x)) - 0.012 * x * x); } page.computeVertexNormals();
  const paper = K.clothMat({ color: 0xf1e7cf, silk: 0, bake: false, uv: true, rim: 0.3 }), cover = page.clone().scale(1.05, 1.07, 1).translate(0, 0, -0.005), bk = new THREE.Group(); bk.add(new THREE.Mesh(page, paper), new THREE.Mesh(cover, K.clothMat({ color: 0x27405a, silk: 0.4, bake: false, uv: true })));
  const book = handItem(w, bk, 'L', { a: 0.95, z: 0.05, n: 0.34, x: [0.0, 1, 0], y: [1, 0, 0] });
  const br = new THREE.Group(); br.add(new THREE.Mesh(new THREE.CylinderGeometry(0.0036, 0.0042, 0.19, 10).translate(0, 0.1, 0), wood), new THREE.Mesh(new THREE.ConeGeometry(0.0052, 0.034, 10).rotateX(Math.PI).translate(0, -0.012, 0), K.hairMat({ color: 0x1a1512, tip: 0x0a0808 })));
  const brush = handItem(w, br, 'R', { a: 1.42, z: 0.5, n: 0.62, y: [-0.3, 0.12, -1], x: [0, 1, 0] });
  bk.traverse((o) => { o.castShadow = o.receiveShadow = true; }); br.traverse((o) => { o.castShadow = true; });
  /** 帽子歪 k：0 端正，1 歪到一边眉毛上，负数歪向另一边；o.pitch 前后倾 */
  w.hat = (k, o = {}) => { setHat(7 * Math.abs(k) + (o.pitch || 0), 10 * k + (o.yaw || 0), -19 * k, 0.004 * Math.abs(k) + (o.up || 0), 0.012 * k); return w; };
  const base = elderMoves(w); carry(w); const st0 = w.stroll; w.stroll = (dist, o = {}) => st0(dist, { stride: 0.8, lift: 0.045, push: 24, strike: -12, ...o }); // 老人小步趟着走，脚后跟不往后踢
  /** 拂尘搭在左臂弯：右手握柄在腹前，柄头朝左上，白尾从左前臂上垂下 */
  w.cradle = (k = 1) => { base(k); return w.pose({ clavL: [-7, 2], clavR: [-7, 2] }, k).arm('R', { p: [-0.02, -0.56, 0.4], pole: [0.5, -0.7, -0.75], hand: 'grip' }, k).arm('L', { p: [-0.05, -0.42, 0.42], pole: [0.5, -0.8, -0.6], fingers: [-0.9, 0.1, 0.3], palm: [0, 0.3, -1], hand: 'relax' }, k).hold('fuchen', 'R', { aim: [-0.72, 0.66, 0.1], grip: 0.3 }); }; // 肘往下往后沉：两肘架开像叉着腰，肩线也被架平了
  /** 抬手扶帽子（右手捏住帽檐）。配合 w.hat(歪→0) */
  w.fixHat = (k = 1) => { base(k); return w.arm('R', { p: [0.98, 0.72, 0.42], space: 'head', pole: [1, -0.3, 0.2], fingers: [-0.55, 0.75, -0.3], palm: [-0.8, -0.5, -0.1], hand: 'pinch' }, k); };
  /** 左手捧簿、右手执笔。t 秒：笔尖一行一行地走 */
  w.write = (t, k = 1) => { base(k); const x = ((t * 0.55) % 1 + 1) % 1, y = Math.sin(t * 19) * 0.012; return w.pose({ spine: [12, 0, 0], head: [14, -3, 0] }, k).arm('L', { p: [0.04, -0.2, 0.56], space: 'mid', pole: [1, -0.8, 0], fingers: [-0.35, 0.72, 0.55], palm: [-0.05, 0.6, -0.8], hand: 'palm' }, k).arm('R', { p: [0.15 - 0.05 * x, 0.0 + y, 0.46], space: 'mid', pole: [1, -0.4, 0], fingers: [-0.7, 0.05, 0.6], palm: [-0.35, -0.72, 0.4], hand: 'pinch' }, k); };
  const wr0 = w.write; w.write = (t, k = 1) => { book.visible = brush.visible = true; return wr0(t, k); };
  const r0 = w.reset; w.reset = function () { r0.call(w); w.hat(0); w.hatGroup.visible = true; for (const g of w.items) g.visible = false; return w; };
  const cm = w.commit; w.commit = function (t, c, ...a) { this.resolve(); if (c?.stage) look(c.stage); const r = cm.call(this, t, c, ...a); for (const n of ['stacheLS', 'stacheRS', 'stacheLT', 'stacheRT']) { const q = this.strands[n]; if (q?.mesh) q.mesh.visible = q.mesh.visible && !(far && c?.stage); } return r; }; // 髭梢那四根细丝也一样：远了不到一个像素宽，断成一串点
  w.reset(); return w;
});
