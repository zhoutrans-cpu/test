// 太白金星。用法见文件末尾的方法说明。
import { defineActor } from '../engine/registry.js';
import { decodeMesh } from '../lib/meshbin.js';
import { INDEX } from '../lib/skeleton.js';
import bytes from '../assets/mesh/taibai.bin';
import { strandBake, K, Actor, silkSleeve, silkBake, openRobe, wrapLegs, innerCuff, feetIn, skirt, clothBake, beardStrand, wearHat, makeWhisk, wing, handItem, elderMoves, carry, THREE } from './_elder.js';

defineActor('taibai', (stage) => {
  const d = decodeMesh(bytes), J = d.joints, H = 1.7, mt = d.meta, { hat, hatjade, hattrim, ...geos } = d.geos; geos.inner = innerCuff(geos.inner, J, 0.3); geos.robe = openRobe(geos.robe, J, H);
  const skin = K.skinMat({ color: 0xf0c8a8, lip: 0xd0685a, hair: 0xf0ece2, age: 0.75 }), lid = K.lidMat({ color: 0xf0c6a6, line: 0x6a3a2c, sss: 0x8a2c18 }), eye = K.eyeMat({ iris: 0x5a4632, r: 0.56, pupil: 0.3, sclera: 0xefe6da });
  const white = K.hairMat({ color: 0xe9e4d8, tip: 0xffffff, gloss: 0.45, streak: 26, bake: true }), whiteS = K.hairMat({ color: 0xe9e4d8, tip: 0xffffff, gloss: 0.45, streak: 14, rest: true, rim: 0.35, sss: 0x14120e });
  const robeO = { color: 0xaebfca, trim: 0x2c4c66, lining: 0xefe6d2, gold: 0xd9a441, pat: K.PAT.yun, freq: 8, gilt: 0.22, silk: 0.34, hemFreq: 21, hemGold: 0.8, sss: 0x1c2630, thick: true }, robe = K.clothMat(robeO), robeC = K.clothMat({ ...robeO, rest: true, uv: true }); for (const m of [robe, robeC]) { m.sheen = 0.42; m.sheenRoughness = 0.62; } // 厚绸：绒光收住，不要塑料雨衣那层亮膜
  const red = K.clothMat({ color: 0xb02a1c, trim: 0xd9a441, silk: 0.8, pat: K.PAT.hui, freq: 26, gilt: 0.5 }), black = K.clothMat({ color: 0x1b1a22, trim: 0x15141b, hemGold: 0.95, hemFreq: 60, silk: 0.55, pat: K.PAT.gui, freq: 70, gilt: 0 }), blackS = K.clothMat({ color: 0x1b1a22, trim: 0xb88a3c, hemGold: 0, silk: 0.6, pat: K.PAT.gui, freq: 60, gilt: 0, rest: true, uv: false });
  const boots = K.clothMat({ color: 0x1b1a22, trim: 0xe8e2d2, hemGold: 0, silk: 0.3 }), gold = K.metalMat({ color: 0xd9a441, rough: 0.3 }), plaque = K.metalMat({ color: 0xd9a441, inlay: 0xdfe6d6, inlayRough: 0.2 }), jade = K.jadeMat({ color: 0xd6e4d2 }), linen = K.clothMat({ color: 0xefe6d2, trim: 0x3d5a72, hemGold: 0, silk: 0.2 });
  const badge = K.clothMat({ color: 0x2c4c66, trim: 0x20384e, gold: 0xd9a441, lining: 0xefe6d2, hemFreq: 9, hemGold: 0.7, pat: K.PAT.tuan, freq: 1, gilt: 0.95, silk: 0.8, uv: true });
  const mats = { default: skin, head: skin, hands: skin, eyeL: eye, eyeR: eye, lidUL: lid, lidUR: lid, lidDL: lid, lidDR: lid, teethU: K.mouthMat(0xe6d8bc), teethD: K.mouthMat(0xe6d8bc), tongue: K.mouthMat(), beard: white, stache: white, brows: white, hair: white, robe, inner: linen, belt: red, badge, plaque, boots };
  const hp = mt.hatPivot, bw = mt.brow, sw = mt.stache, sash = K.gauzeMat({ color: 0xa8281a, alpha: 1, rest: true, sss: 0x2a0804 }), wd = (u) => (u < 0.22 ? 0.005 : 0.005 + 0.019 * Math.pow(Math.sin(Math.PI * Math.min(1, (u - 0.22) / 0.78 * 0.93)), 0.7));
  const strands = { beardS: beardStrand({ carry: 0.92, zeta: 0.75, dev: [22, 78], maxBend: [14, 24] }), wingL: wing(J, 1, mt.wing, 0.36, { width: wd, mat: blackS }), wingR: wing(J, -1, mt.wing, 0.36, { width: wd, mat: blackS }) };
  for (const s of 'LR') { const m = s === 'L' ? 1 : -1;
    strands['brow' + s + 'S'] = { bone: 'brow' + s, pts: [[m * bw[0], bw[1], bw[2]], [m * (bw[0] + 0.012), bw[1] - 0.03, bw[2] + 0.004], [m * (bw[0] + 0.017), bw[1] - 0.1, bw[2] + 0.0]], n: 7, r: (u) => 0.0056 * Math.pow(1 - u, 0.7) + 0.0004, sides: 7, stiff: [26, 8], gravity: 0.4, drag: 1.2, pad: 0.004, skip: ['head'], mat: whiteS };
    strands['stache' + s + 'S'] = { bone: 'mouth' + s, pts: [[m * sw[0], sw[1], sw[2]], [m * (sw[0] + 0.008), sw[1] - 0.05, sw[2] + 0.012], [m * (sw[0] + 0.004), sw[1] - 0.17, sw[2] + 0.02]], n: 8, r: (u) => 0.0048 * Math.pow(1 - u, 0.6) + 0.0004, sides: 7, stiff: [22, 6], gravity: 0.5, drag: 1.2, pad: 0.03, skip: ['head', 'neck'], mat: whiteS };
    strands['sash' + s] = { bone: 'hips', pts: [[m * 0.012 + 0.03, mt.beltY - 0.01, mt.waist[0][2] + 0.012], [m * 0.02 + 0.03, mt.beltY - 0.2, mt.waist[0][2] + 0.05], [m * 0.03 + 0.03, mt.beltY - 0.52 - (m > 0 ? 0.06 : 0), mt.waist[0][2] + 0.09]], n: 12, flutter: 0.2, kind: 'ribbon', width: [0.012, 0.018, 0.022, 0.024], stiff: [18, 8], zeta: 0.7, drag: 0.8, carry: 0.9, maxBend: 16, dev: [30, 50], pad: 0.05, skip: ['chest', 'armL', 'armR', 'foreL', 'foreR', 'head'], mat: sash }; }
  const cloths = { skirt: skirt(J, H, mt.waist, { mat: robeC, bind: 1, back: 0.22, hem: 0.03 * H }), sleeveL: silkSleeve(J, H, 'L', { mat: robeC, robe: d.geos.robe }), sleeveR: silkSleeve(J, H, 'R', { mat: robeC, robe: d.geos.robe }) };
  const w = new Actor(stage, { ...d, geos, name: 'taibai', height: H, headH: mt.headH, seed: 11, mats, strands, cloths, face: { lidClose: 50, lidCloseD: 16, jaw: 20, brow: 14 }, body: { arm: 0.031, fore: 0.026, hips: 0.082, spine: 0.078, chest: 0.075, leg: 0.034, shin: 0.03 },
    moods: { 体面: { smile: 0.55, squint: 0.35, brow: 0.35 }, 心虚: { smile: 0.4, squint: 0.1, brow: 0.7, browIn: 0.7, mouthY: -0.1 }, 装没看见: { lid: 0.32, brow: 0.55, browIn: -0.2, smile: 0.25, pucker: 0.5 }, 难过: { brow: 0.9, browIn: 0.9, lid: 0.4, smile: -0.55, squint: 0 } } });
  clothBake(w.cloths.skirt, (u, v) => [v > 0.93 ? 1 : 0, 0]); for (const s of 'LR') silkBake(w.cloths['sleeve' + s]); feetIn(w); wrapLegs(w);
  for (const n in w.strands) strandBake(w.strands[n]);
  // 眼裂往外开得长，两只眼珠平行看出去时都像靠着鼻子：各往外拨五度，近景才不成斗鸡眼
  const faceUp = w.faceUp.bind(w); w.faceUp = (...a) => { faceUp(...a); for (const [b, d] of [[INDEX.eyeL, 0.0436], [INDEX.eyeR, -0.0436]]) { const [x, y, z, q] = w.rot[b], s = Math.sin(d), k = Math.cos(d); w.rot[b][0] = x * k - z * s; w.rot[b][1] = y * k + q * s; w.rot[b][2] = z * k + x * s; w.rot[b][3] = q * k - y * s; } };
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
  w.reset(); return w;
});
