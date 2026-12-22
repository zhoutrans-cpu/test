// 瑶池蟠桃宴（镜 4-5）：一张白玉长桌直直伸进光里，两排众仙被身后那轮柔白的大圆光剪成黑影，
// 举着筷子，体面地夹起空气。桌面如镜，低雾贴地；尽头是玉帝的珠帘。
// 坐标：长桌沿 -z，桌面 y=TOP；镜头从 z=+5 贴着桌面往里推；玉帝坐在 z=EMP。
import * as THREE from 'three';
import { defineSet } from '../engine/registry.js';
import { mat, mesh } from '../engine/mat.js';
import { makeSky } from '../engine/sky.js';
import { Kit, Geo, box, prism, lathe, sweep, nets, M4, M4e } from './kit/arch.js';
import { memo, smin, sdCap, sdEll } from './kit/arch/prim.js';
import { baiyu, farPalaces, lightDisc, cloudBands } from './kit/baiyu.js';
import { DAIS } from '../cast/yudi_pose.js';
import { ENV_BAIYU } from './nantianmen.js';
import { V, TAU, hash, smooth, lerp } from '../lib/util.js';

export const LOOK = {
  key: { dir: [0.0, 0.36, -1], col: 0xfff4e0, int: 4.2, shadow: 0.5 }, fill: { dir: [0.3, 0.5, 0.8], col: 0xb4cede, int: 0.12 },
  hemi: { sky: 0xcfe2ea, gnd: 0xf0e8d4, int: 0.34 }, env: { id: 'baiyu', k: 0.2 },
  fog: { col: 0xc3dbe2, sun: [0.75, 0.68, 0.5], dens: 0.0165, hk: 0, hy: 0, max: 0.94, dir: [0, 0.08, -1] },
  rim: { col: 0xfff4dc, int: 2.0, dir: [0, 0.35, -1], p: 2.6 }, bg: 0xd2e0e2,
  post: { exposure: 1.0, bloom: 0.42, bloomThr: 1.7, bloomWide: 0.8, sat: 1.3, con: 1.2, power: 1.12, vig: 0.24, grain: 0.02, ca: 0.12 },
};
export const TOP = 0.74, LEN = 23.4, SEATS = 17, GAP = 1.32, EMP = -25.6, HALF = 0.92;

defineSet('yaochi', function* (stage) {
  const t0 = performance.now(), root = new THREE.Group(), M = baiyu(), k = new Kit(M);
  if (!stage.envDefs.baiyu) stage.defEnv('baiyu', ENV_BAIYU);
  root.add(makeSky(stage, { top: 0x6fb4d2, mid: 0xfff3da, bot: 0xd4e0e2, midH: 0.16, gain: 1.5, stars: 0 }).root);
  const disc = lightDisc({ pos: [0, 5.2, -75], r: 14, k: 3.0, ext: 4, halo: 0xf4ead2 }); root.add(disc);

  yield;
  // —— 长桌：镜面玉板，金线镶边，壸门腿
  const z0 = 1.5, z1 = z0 - LEN, zc = (z0 + z1) / 2, tb = new Geo(), v = (x, z) => tb.v(x, TOP, z, 0, 1, 0, x, z, 1, 0, 9, 9); tb.q(v(-HALF, z0), v(HALF, z0), v(HALF, z1), v(-HALF, z1));
  const TABLE = mat({ color: 0xaeb9ba, roughness: 0.22, bake: true, surf: `s.rim=0.; float ve=smoothstep(.42,.62,fbm3(vec3(uv*vec2(1.7,.55),2.))); s.col*=.86+.2*ve; float e=${HALF.toFixed(2)}-abs(uv.x); float g=1.-smoothstep(.008,.014,abs(e-.075)); s.col=mix(s.col,vec3(.62,.46,.2),g); s.metal=g*.8; vec3 nn=vec3((vnoise(wp*vec3(2.,1.,.8))-.5)*.012,1.,0.); s.emit+=mirror(wp,nn,.12)*.95;` });
  const top = mesh(tb.build(), TABLE, { cast: false }); root.add(top);
  k.put('jade', box(HALF * 2 + 0.06, 0.07, LEN + 0.06, 0.02), M4(0, TOP - 0.037, zc)); k.put('jade', box(HALF * 2 - 0.2, 0.16, LEN - 0.2, 0.02, 4), M4(0, TOP - 0.15, zc)); for (let i = 0; i <= 12; i++) for (const s of [1, -1]) k.inst('jade', 'leg', () => box(0.12, 0.6, 0.12, 0.02), M4(s * (HALF - 0.16), 0.3, z0 - 0.2 - (i / 12) * (LEN - 0.4)));
  yield;
  // 地：玉石，雾气盖住大半
  const fl = new Geo(), f = (x, z) => fl.v(x, 0, z, 0, 1, 0, x, z, 1, 0, 9, 9); fl.q(f(-60, 14), f(60, 14), f(60, -70), f(-60, -70)); k.put('jadeFloor', fl);
  yield;
  // —— 空盘：每人面前一只，浅浅的一弯
  const seats = []; for (let i = 0; i < SEATS; i++) for (const s of [-1, 1]) seats.push({ x: s * 1.34, z: 0.4 - i * GAP, s, i, yaw: -s * Math.PI / 2 });
  const dish = lathe([[0.0, 0.012], [0.09, 0.012], [0.095, 0.0], [0.105, 0.0], [0.11, 0.012], [0.19, 0.035], [0.225, 0.052], [0.232, 0.058], [0.226, 0.062], [0.19, 0.046], [0.11, 0.024], [0.001, 0.02]], 36, { sharp: 60 });
  for (const q of seats) k.inst('jade', 'dish', dish, M4(q.s * (HALF - 0.34), TOP + 0.001, q.z)); for (const q of seats) k.inst('gold', 'dishrim', () => lathe([[0.228, 0.056], [0.235, 0.0595], [0.228, 0.064]], 36), M4(q.s * (HALF - 0.34), TOP + 0.001, q.z));
  yield;
  // 长桌正中一溜高足盘，也全是空的；每人手边一只小盏
  for (let i = 0; i < 8; i++) { const z = -0.9 - i * GAP * 2; k.inst('jade', 'gaozu', () => lathe([[0.12, 0], [0.125, 0.012], [0.07, 0.03], [0.034, 0.07], [0.03, 0.12], [0.045, 0.16], [0.09, 0.175], [0.2, 0.2], [0.235, 0.225], [0.228, 0.232], [0.17, 0.212], [0.001, 0.196]], 40, { sharp: 60 }), M4(0, TOP + 0.001, z)); k.inst('gold', 'gzrim', () => lathe([[0.231, 0.222], [0.239, 0.227], [0.231, 0.2335]], 40), M4(0, TOP + 0.001, z)); }
  for (const q of seats) k.inst('jade', 'cup', () => lathe([[0.022, 0], [0.024, 0.006], [0.012, 0.014], [0.014, 0.022], [0.036, 0.042], [0.041, 0.066], [0.037, 0.066], [0.03, 0.044], [0.001, 0.03]], 20, { sharp: 60 }), M4(q.s * (HALF - 0.42), TOP + 0.001, q.z - 0.34));
  yield;
  // —— 御座：低矮的圆靠，好让身后的大圆光整个儿露出来；四级玉阶（尺寸按玉帝的坐姿来）
  const D = DAIS, Y0 = D.steps * D.rise, bx = (x0, x1, y0, y1, z0, z1, n = 'jade', m = 4) => k.put(n, box(x1 - x0, y1 - y0, z1 - z0, 0.03, m), M4((x0 + x1) / 2, Y0 + (y0 + y1) / 2, EMP + (z0 + z1) / 2));
  bx(-3.2, 3.2, -Y0 - 0.1, 0, -2.2, D.edgeZ, 'jade', 0); bx(-3.0, 3.0, -0.145, -0.02, D.edgeZ - 0.02, D.edgeZ + 0.012); for (let i = 1; i <= D.steps; i++) { bx(-3.2 - i * 0.16, 3.2 + i * 0.16, -Y0 - 0.1, -i * D.rise, -2, D.edgeZ + i * D.tread, 'jade', 0); bx(-3.2 - i * 0.16, 3.2 + i * 0.16, -i * D.rise - 0.012, -i * D.rise + 0.004, D.edgeZ + i * D.tread - 0.03, D.edgeZ + i * D.tread + 0.006, 'gold', 0); }
  bx(-0.98, 0.98, 0, D.seatY, -0.62, D.seatFront, 'jade', 0); bx(-D.footHalf, D.footHalf, -0.02, D.footY, ...D.footZ); const qy = []; for (let i = 0; i <= 28; i++) { const a = Math.PI * (i / 28); qy.push(V(Math.cos(a) * 0.98, D.seatY + 0.36 + 0.1 * Math.sin(a), -0.14 - Math.sin(a) * 0.5)); }
  k.put('gold', sweep(Array.from({ length: 10 }, (_, i) => [Math.cos((i / 10) * TAU) * 0.05, Math.sin((i / 10) * TAU) * 0.05]), qy, { up: V(0, 1, 0) }), M4(0, Y0, EMP)); for (let i = 0; i <= 8; i++) { const p = qy[2 + i * 3]; k.inst('jade', 'jz', () => lathe([[0.022, 0], [0.034, 0.1], [0.02, 0.2], [0.03, 0.3], [0.022, 0.46]], 12), M4(p.x, Y0 + D.seatY - 0.06, EMP + p.z)); }
  const zhuo = k.done('zhuo'); zhuo.traverse((o) => { if (/dish|cup|gaozu|rim|leg/.test(o.name)) o.castShadow = false; }); root.add(zhuo);
  yield;
  // 两侧远处压一线云，把地平线收进白里
  root.add(cloudBands([[-33, -46, 34, 2.6], [34, -46, 34, 2.7], [-22, -26, 24, 2.2], [22, -27, 24, 2.3], [-15, -9, 17, 1.35], [15.5, -10, 17, 1.4]].map(([x, z, w, h], i) => ({ p: [x, -0.35, z], w, h, seed: i * 0.27 + 0.11 })), { top: 0xfffcf4, bot: 0xd3e6ee, gain: 1.45, flow: 0.08 }));

  yield;
  // —— 众仙：七种侧影，左右各一排；离镜头近的几位可以藏掉换真人（hide）
  const INK = mat({ color: 0xffffff, roughness: 0.8, bake: true, side: THREE.DoubleSide, sss: 0x2a3438, surf: `float m=bk.y, kd=uv.x; vec3 rb=kd<.5?vec3(.070,.105,.125):kd<1.5?vec3(.085,.040,.034):kd<2.5?vec3(.060,.115,.110):kd<3.5?vec3(.115,.092,.052):kd<4.5?vec3(.050,.082,.062):kd<5.5?vec3(.048,.062,.105):kd<6.5?vec3(.105,.075,.085):vec3(.075,.092,.105);
    float fd=vnoise(vec3(atan(p.x,p.z-.05)*6.,p.y*1.3,kd)); s.col=rb*(.55+.8*fd)*.85; s.rim=1.15; if(kd<6.5&&m<.5&&p.z>-.02){ float vx=abs(p.x)-(1.13-p.y)*.30-.018; float cl=smoothstep(.004,.0,abs(vx)-.013)*step(.72,p.y)+step(1.118,p.y); s.col=mix(s.col,vec3(.30,.31,.30),clamp(cl,0.,1.)*.75); }
    if(m>.5){ if(m<1.5){ s.col=vec3(.185,.132,.108); s.sss=vec3(.13,.085,.065); s.rough=.5; float ax=abs(p.x); if(kd<6.5&&p.z>.04&&p.y<1.42){ float ey=smoothstep(.0032,.0012,abs(p.y-1.326+(ax-.032)*(ax-.032)*9.))*step(.014,ax)*step(ax,.055); float bw=smoothstep(.0050,.0022,abs(p.y-1.357-.2*(ax-.034)))*step(.012,ax)*step(ax,.060)*step(.5,abs(kd-3.)); s.col*=1.-.85*max(ey,bw); } } else if(m<2.5){ s.col=vec3(.30,.31,.31); s.sss=vec3(.45,.43,.38); s.rim=1.6; } else if(m<3.5){ s.col=vec3(.020,.022,.028); s.rough=.45; s.rim=1.1; } else if(m<4.5){ s.col=vec3(.42,.27,.09); s.metal=.8; s.rough=.35; } else if(m<5.5){ s.col=vec3(.065,.105,.060); s.sss=vec3(.16,.26,.10); } else { s.col=vec3(.26,.028,.018); s.sss=vec3(.4,.04,.02); s.rim=1.3; } }
    /* 贴着镜头掠过的那两排压成真正的逆光剪影：正面的光收掉两档，只留帽子和肩头朝天的一线冷边。近看细节撑不住，剪影才撑得住 */ float nr=1.-smoothstep(3.2,6.4,distance(wp,cameraPosition)); s.col*=mix(1.,.24,nr); s.sss*=mix(1.,.12,nr); s.rough=mix(s.rough,.95,nr*.8); s.rim*=mix(1.,smoothstep(.2,.8,n.y)*1.3,nr);` });
  const guests = new THREE.Group(); root.add(guests); const NK = 7, kinds = Array.from({ length: NK }, (_, i) => i), who = seats.map((q) => +(q.s < 0 ? '03261450326145032' : '24516032451603245')[q.i]);
  const bods = kinds.map((q) => { const m = mesh(guest(q).build(), INK, { count: Math.max(1, who.filter((x) => x === q).length), cast: false, receive: false }); m.frustumCulled = false; guests.add(m); return m; }), part = (g, m) => { const x = mesh(g.build(), m, { count: seats.length, cast: false, receive: false }); x.frustumCulled = false; guests.add(x); return x; }, ups = part(upper(), INK), fores = part(fore(), INK);
  const STICK = mat({ color: 0xe8dcc0, roughness: 0.35, surf: 's.rim=1.8; s.emit+=vec3(.9,.85,.72)*.12;' }), sticks = part(chop(), STICK);

  root.add(farPalaces([[-52, 0, -110, 0.9, 4], [52, 0, -110, 0.9, 4], [-30, -4, -90, 0.42, 3], [30, -4, -90, 0.42, 3], [-86, 2, -140, 1.4, 5], [86, 2, -140, 1.4, 5]].map(([x, y, z, s, n]) => ({ p: [x, y, z], s, n }))));

  const anchors = { seats: seats.map((q) => ({ p: [q.x, 0, q.z], yaw: (q.yaw * 180) / Math.PI, side: q.s, row: q.i, plate: [q.s * (HALF - 0.34), TOP, q.z] })), tableTop: TOP, tableLen: LEN, tableHalf: HALF, tableFrom: [0, TOP, z0], tableTo: [0, TOP, z1], yudi: [0, Y0, EMP], beads: [0, Y0 + 1.5, EMP + 0.42], taibai: [-1.42, 0, EMP + 3.05], disc: [0, 5.2, -75] };
  const cams = { '4-5': { a: { p: [0, 1.2, 4.4], l: [0, 1.42, -8], fov: 34 }, b: { p: [0, 1.24, EMP + 7], l: [0, 1.7, EMP], fov: 34 }, c: { p: [0, Y0 + 1.36, EMP + 2.5], l: [0, Y0 + 1.47, EMP + 0.2], fov: 17.5 } } };
  const m4 = new THREE.Matrix4(), m5 = new THREE.Matrix4(), qt = new THREE.Quaternion(), eu = new THREE.Euler(0, 0, 0, 'YXZ'), [P, S1, H, T0, SH, X, Y, EL, ax, ay, az] = Array.from({ length: 11 }, () => V());
  /** 从 a 指向 b 的朝向（+z 对准 b，y 尽量朝上）写进 m */
  const aim = (m, a, b) => { az.copy(b).sub(a).normalize(); ax.set(0, 1, 0).cross(az).normalize(); ay.copy(az).cross(ax); return m.makeBasis(ax, ay, az).setPosition(a); };
  console.log(`# 构建 yaochi ${(performance.now() - t0).toFixed(0)} ms`);
  let S;
  return {
    root, look: LOOK, anchors, cams,
    reset() { S = { eat: 0, chew: 0, guests: true, hide: [], mist: 1, glow: 1, mirror: 1 }; },
    /** eat 夹菜的相位（周期 1：0 伸向空盘 .12 夹住 .52 送到唇边 .66 抿进去 → 放下品味；停在 .40 筷子正悬在半空）；chew 咀嚼幅度；guests 是否画众仙；hide 不画的座次编号（anchors.seats 的下标，换真人用） */
    set(o = {}, c) { Object.assign(S, o); disc.material.uniforms.uK.value = S.glow; guests.visible = S.guests; 
      if (c) { c.wind(1, 0, 0, 0); if (S.mirror) c.mirror(TOP, S.mirror); if (S.mist) c.vol('sea', { y: -0.7, h: 0.75, size: 3.2, softness: 2.4, dens: 0.8 * S.mist, billow: 0.7, cover: 0.7, flow: [0.3, 0, 0.35], far: 90, lit: 0xfff8ea, ambT: 0xd6e4ea, ambB: 0x9eb2bc, amb: 0.7 }); } },
    commit(t) {
      const n = kinds.map(() => 0), cz = stage.camPos.z + 1.6; let na = 0; cyc(HAND, S.eat, H); cyc(TIP, S.eat, T0); const p = ((S.eat % 1) + 1) % 1, up = smooth((p - 0.24) / 0.28) * (1 - smooth((p - 0.66) / 0.2)), dip = smooth(p / 0.12) * (1 - smooth((p - 0.12) / 0.12)), sav = smooth((p - 0.66) / 0.1) * (1 - smooth((p - 0.92) / 0.08));
      seats.forEach((q, i) => { if (q.z > cz || S.hide.includes(i)) return; const kd = who[i], r = hash(i * 3.1), sc = 0.97 + 0.07 * r, fl = Math.sin(t * 9 + r * 2) * 0.005 * S.chew * sav;
        eu.set(0.02 + 0.05 * dip - 0.05 * sav + fl, q.yaw, 0); m4.compose(P.set(q.x, 0, q.z), qt.setFromEuler(eu), S1.setScalar(sc)); bods[kd].setMatrixAt(n[kd]++, m4);
        // 两段手臂：肩 → 肘（朝外下方撇）→ 手
        SH.set(-0.175, 0.965, -0.02); X.copy(H).sub(SH); const d = Math.min(X.length(), L1 + L2 - 0.004); X.normalize(); const a = Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d)))); Y.set(-0.62, -1, -0.1); Y.addScaledVector(X, -Y.dot(X)).normalize(); EL.copy(SH).addScaledVector(X, Math.cos(a) * L1).addScaledVector(Y, Math.sin(a) * L1);
        aim(m5, SH, EL); ups.setMatrixAt(na, m5.premultiply(m4)); aim(m5, EL, H); X.copy(PINCH).applyMatrix4(m5); fores.setMatrixAt(na, m5.premultiply(m4));
        // 筷子从拇指与食指之间穿过去（不是从腕子），上头三分之一露在虎口外
        Y.copy(T0).sub(X); const re = Math.max(0.236, Math.min(0.262, Y.length())); Y.normalize(); X.addScaledVector(Y, re); aim(m5, X, EL.copy(X).add(Y)); sticks.setMatrixAt(na, m5.premultiply(m4)); na++; });
      kinds.forEach((q) => { bods[q].count = n[q]; }); for (const x of [ups, fores, sticks]) x.count = na;
      for (const x of [...bods, ups, fores, sticks]) x.instanceMatrix.needsUpdate = true;
    },
  };
});

/**
 * 坐着的众仙，面朝 +z，脚在 y=0。镜头看到的永远是侧面，所以认人全靠侧影：
 * 0 老道：莲花冠横插子午簪，长须  1 仙官：朝天幞头  2 仙娥：高耸的云髻、步摇  3 寿星：大额头、长眉长须、蟠桃拐杖
 * 4 散仙：双丫髻、大肚子、肩后一柄芭蕉扇  5 天将：凤翅盔、护肩、盔缨  6 荷仙姑：低髻，肩后斜出一枝荷花荷叶
 * 部件的颜色靠 bake 的第二格（0 袍 1 肉 2 白须 3 黑发黑冠 4 金 5 叶/扇），uv.x 记是第几种
 */
function guest(kind) {
  return memo('guestC' + kind, () => {
    const G = new Geo(), F = kind === 2 || kind === 6, fat = [1, 1, 0.84, 1.08, 1.3, 1.12, 0.86][kind], uvf = (x, y) => [kind, y], N = (f, lo, hi, c, mode) => G.add(nets(f, lo, hi, c, { mode, uvf })), W = 0.185 * (F ? 0.86 : 1) * (0.7 + 0.3 * fat);
    // 袍：盘坐的下摆、挺直的背、溜肩、搭在桌沿的左袖；交领高高地护着脖子
    N((x, y, z) => { const a = Math.abs(x);
      let d = sdEll(x, y, z, [0, 0.26, 0.10], [0.40 * (0.8 + 0.2 * fat), 0.26, 0.42]); d = smin(d, sdCap(x, y, z, [0, 0.42, -0.05], [0, 0.90, -0.045], 0.205 * fat, 0.15 * (0.6 + 0.4 * fat)), 0.14); if (kind === 4 || kind === 3) d = smin(d, sdEll(x, y, z, [0, 0.60, 0.08], [0.2 * fat, 0.2, 0.17 * fat]), 0.08);
      d = smin(d, sdCap(a, y, z, [0, 1.045, -0.035], [W, 0.975, -0.03], 0.075, 0.078), 0.06); d = smin(d, sdCap(x, y, z, [0, 1.06, -0.03], [0, 1.135, -0.012], F ? 0.066 : 0.086, F ? 0.054 : 0.07), 0.035); // 领
      d = smin(d, sdCap(x, y, z, [W + 0.02, 0.95, -0.02], [W + 0.05, 0.74, 0.14], 0.078, 0.082), 0.05); d = smin(d, sdCap(x, y, z, [W + 0.05, 0.74, 0.14], [0.14, 0.80, 0.40], 0.075, 0.062), 0.05); d = smin(d, sdCap(x * 1.6, y, z, [0.30, 0.68, 0.24], [0.26, 0.42, 0.27], 0.10, 0.12), 0.06); // 左袖
      const fold = 0.006 * Math.sin(Math.atan2(x, z - 0.05) * 11 + y * 5) * Math.min(1, Math.max(0, (0.85 - y) * 2)); return d + fold; }, [-0.56, 0.02, -0.42], [0.56, 1.24, 0.6], 0.03, 0);
    if (kind === 5) for (const q of [1, -1]) N((x, y, z) => Math.max(sdEll(x, y, z, [q * (W + 0.03), 0.985, -0.03], [0.125, 0.10, 0.14]), -(y - 0.93)), [q * (W + 0.03) - 0.16, 0.9, -0.2], [q * (W + 0.03) + 0.16, 1.11, 0.14], 0.022, 4);
    // 头：脑壳 + 脸。额、鼻、唇、下巴在侧面都有起伏；脖子有正常粗细
    const nk = F ? 0.046 : 0.058; N((x, y, z) => { const a = Math.abs(x); let d = sdEll(x, y, z, [0, 1.355, -0.012], [0.078, 0.094, 0.102]); d = smin(d, sdEll(x, y, z, [0, 1.30, 0.034], [0.060, 0.086, 0.070]), 0.03); if (kind === 3) d = smin(d, sdEll(x, y, z, [0, 1.462, 0.030], [0.092, 0.112, 0.112]), 0.035);
      d = smin(d, sdCap(x, y, z, [0, 1.08, -0.022], [0, 1.25, -0.006], nk + 0.008, nk), 0.03); d = smin(d, sdEll(x, y, z, [0, 1.228, 0.072], [0.030, 0.024, 0.028]), 0.02); // 颈、下巴
      d = smin(d, sdCap(x, y, z, [0, 1.338, 0.094], [0, 1.298, 0.116], 0.008, 0.0135), 0.014); d = smin(d, sdEll(x, y, z, [0, 1.349, 0.080], [0.040, 0.012, 0.018]), 0.014); d = smin(d, sdEll(x, y, z, [0, 1.268, 0.096], [0.020, 0.0095, 0.012]), 0.008); d = smin(d, sdEll(x, y, z, [0, 1.252, 0.093], [0.017, 0.009, 0.011]), 0.007); // 鼻、眉骨、唇
      d = smin(d, sdEll(a, y, z, [0.077, 1.306, -0.016], [0.011, 0.034, 0.021]), 0.006); return d; }, [-0.12, 1.07, -0.15], [0.12, kind === 3 ? 1.60 : 1.47, 0.16], 0.0135, 1);
    // 须发
    // 胡子：下巴上一把须，七绺，往下收成尖，贴着胸口垂；绺与绺之间留着竖沟，长短参差。从前是一根粗圆柱，近看像挂了个布袋
    const beard = (len, w = 1) => { const T = Array.from({ length: 7 }, (_, i) => { const e = i - 3, q = [0.3, -1, 0.8, -0.2, 1, -0.7, 0.1][i], l = len * (1 - 0.055 * e * e + 0.05 * q); return [[e * 0.0125 * w, 1.236 + 0.004 * Math.abs(e), 0.078 + 0.011 * q], [e * 0.0110 * w, 1.236 - l * 0.45, 0.100 + 0.013 * q], [e * 0.0060 * w, 1.236 - l, 0.104 + len * 0.05 + 0.010 * q]]; });
      N((x, y, z) => { let d = sdEll(x, y, z, [0, 1.240, 0.070], [0.047 * w, 0.030, 0.034]); for (const [a, b, c] of T) { d = smin(d, sdCap(x, y, z, a, b, 0.0150, 0.0122), 0.010); d = smin(d, sdCap(x, y, z, b, c, 0.0122, 0.0014), 0.009); } return smin(d, sdCap(Math.abs(x), y, z, [0.006, 1.279, 0.112], [0.040, 1.225, 0.108], 0.007, 0.003), 0.006); }, [-0.085, 1.225 - len, 0.02], [0.085, 1.3, 0.165 + len * 0.06], 0.0078, kind === 4 || kind === 1 ? 3 : 2); };
    if (kind === 0) beard(0.26); if (kind === 1) beard(0.115, 0.6); if (kind === 3) beard(0.32, 1.15); if (kind === 4) beard(0.12, 1.1);
    const hair = (extra, hi = 1.5, lo = 1.24, back = -0.17) => N((x, y, z) => { let d = Math.max(sdEll(x, y, z, [0, 1.366, -0.020], [0.088, 0.100, 0.108]), -(y - 1.30 - Math.max(0, z + 0.02) * 1.1)); d = smin(d, sdEll(x, y, z, [0, 1.30, -0.075], [0.070, 0.052, 0.045]), 0.02); return extra ? Math.min(d, extra(x, y, z, d)) : d; }, [-0.16, lo, back], [0.16, hi, 0.14], 0.0145, 3);
    if (kind === 0) { hair((x, y, z) => sdEll(x, y, z, [0, 1.485, -0.020], [0.040, 0.034, 0.040]), 1.54); const pt = []; for (let i = 0; i <= 12; i++) { const u = i / 12; pt.push([-0.066 + 0.132 * u, 1.496 + 0.036 * Math.abs(Math.sin(u * Math.PI * 2.5)) + 0.030 * Math.sin(u * Math.PI)]); } G.add(tint(prism([[0.05, 1.452], ...pt.reverse(), [-0.05, 1.452]], 0.078, 0.008, { smoothDeg: 40 }), 4, kind), M4(0, 0, -0.02, -Math.PI / 2)); G.add(tint(sweep(ring(0.0055, 6), [V(0, 1.488, -0.15), V(0, 1.490, 0), V(0, 1.496, 0.13)], { up: V(1, 0, 0) }), 4, kind)); }
    if (kind === 1) { N((x, y, z) => { let d = Math.max(sdEll(x, y, z, [0, 1.382, -0.012], [0.094, 0.082, 0.112]), -(y - 1.352)); d = smin(d, sdEll(x, y, z, [0, 1.485, -0.045], [0.074, 0.070, 0.060]), 0.018); return Math.min(d, sdEll(x, y, z, [0, 1.31, -0.08], [0.066, 0.055, 0.04])); }, [-0.13, 1.24, -0.16], [0.13, 1.58, 0.13], 0.0145, 3); for (const q of [1, -1]) G.add(tint(sweep([[0.004, -0.017], [0.004, 0.017], [-0.004, 0.017], [-0.004, -0.017]], [V(q * 0.04, 1.44, -0.105), V(q * 0.075, 1.49, -0.17), V(q * 0.085, 1.60, -0.205), V(q * 0.07, 1.72, -0.185), V(q * 0.045, 1.79, -0.135)], { up: V(0, 0, 1) }), 3, kind)); }
    if (kind === 2) { hair((x, y, z) => { let d = sdEll(x, y, z, [0, 1.475, -0.030], [0.070, 0.050, 0.075]); d = smin(d, sdEll(x, y, z, [0, 1.555, -0.020], [0.052, 0.052, 0.060]), 0.022); d = smin(d, sdEll(x, y, z, [0, 1.630, 0.012], [0.042, 0.042, 0.055]), 0.02); d = smin(d, sdEll(x, y, z, [0, 1.655, 0.066], [0.032, 0.030, 0.034]), 0.014); d = smin(d, sdEll(Math.abs(x), y, z, [0.062, 1.40, -0.085], [0.040, 0.060, 0.045]), 0.02); return d; }, 1.72, 1.22, -0.18);
      G.add(tint(sweep(ring(0.0045, 5), [V(0.05, 1.53, -0.12), V(0.055, 1.54, 0.02), V(0.05, 1.555, 0.12)], { up: V(1, 0, 0) }), 4, kind)); for (const [z, n] of [[0.118, 7], [0.098, 5]]) for (let i = 0; i < n; i++) G.add(tint(lathe([[0.001, -0.0085], [0.0085, 0], [0.001, 0.0085]], 6), 4, kind), M4(0.05, 1.538 - i * 0.019, z)); G.add(tint(lathe([[0.001, 0], [0.02, 0.012], [0.028, 0.03], [0.012, 0.034], [0.001, 0.026]], 10), 4, kind), M4(0, 1.60, -0.075, 0, -0.9)); }
    if (kind === 3) { N((x, y, z) => { const a = Math.abs(x); let d = sdEll(x, y, z, [0, 1.312, -0.078], [0.078, 0.060, 0.040]); d = Math.min(d, sdCap(a, y, z, [0.034, 1.352, 0.098], [0.062, 1.265, 0.112], 0.010, 0.004)); return d; }, [-0.11, 1.22, -0.15], [0.11, 1.4, 0.14], 0.0145, 2); // 长眉、脑后一圈白发
      const st = [[0.27, 0.10, 0.16], [0.275, 0.6, 0.02], [0.26, 1.1, -0.13], [0.27, 1.45, -0.21], [0.25, 1.68, -0.24], [0.24, 1.81, -0.29], [0.24, 1.82, -0.38], [0.24, 1.75, -0.42]].map((q) => V(...q)); G.add(tint(sweep(ring(0.017, 7), st, { up: V(1, 0, 0) }), 5, kind)); N((x, y, z) => { let d = smin(sdEll(x, y, z, [0.24, 1.655, -0.42], [0.056, 0.058, 0.062]), sdCap(x, y, z, [0.24, 1.645, -0.42], [0.24, 1.58, -0.43], 0.030, 0.004), 0.03); return d; }, [0.16, 1.55, -0.51], [0.32, 1.74, -0.33], 0.016, 1); }
    if (kind === 4) { hair((x, y, z) => { const a = Math.abs(x); let d = sdEll(a, y, z, [0.062, 1.485, -0.012], [0.046, 0.048, 0.048]); return smin(d, sdEll(a, y, z, [0.05, 1.44, -0.012], [0.03, 0.02, 0.03]), 0.012); }, 1.55); const f = []; for (let i = 0; i <= 34; i++) { const a = (i / 34) * Math.PI * 1.72 - Math.PI * 0.36, r = 0.235 * (1 + 0.10 * Math.cos(a * 2 - Math.PI)) * (1 + 0.035 * Math.abs(Math.sin(a * 7))); f.push([Math.cos(a) * r * 0.92, Math.sin(a) * r]); } f.push([-0.02, -0.21], [0.02, -0.21]); // 芭蕉扇：扇面有棱
      const m = M4e([0.27, 1.40, -0.30], [0.50, -Math.PI / 2, 0]); G.add(tint(prism(f, 0.012, 0.004, { smoothDeg: 30 }), 5, kind), m); for (let i = -3; i <= 3; i++) { const a = i * 0.34; for (const q of [1, -1]) G.add(tint(sweep(ring(0.0045, 4), [V(0, -0.20, q * 0.008), V(Math.sin(a) * 0.2, Math.cos(a) * 0.2, q * 0.008)], { up: V(0, 0, 1) }), 4, kind), m); } G.add(tint(sweep(ring(0.013, 6), [V(0, -0.18, 0), V(0, -0.50, 0)], { up: V(0, 0, 1) }), 4, kind), m); }
    if (kind === 5) { N((x, y, z) => { let d = Math.max(sdEll(x, y, z, [0, 1.372, -0.014], [0.102, 0.112, 0.122]), -(y - 1.345)); d = Math.min(d, Math.max(sdEll(x, y, z, [0, 1.32, -0.045], [0.112, 0.13, 0.105]), y - 1.35, -(y - 1.225), z - 0.0)); d = smin(d, sdCap(x, y, z, [0, 1.47, -0.014], [0, 1.565, -0.014], 0.024, 0.011), 0.02); d = smin(d, sdEll(x, y, z, [0, 1.352, 0.096], [0.07, 0.013, 0.03]), 0.01); return d; }, [-0.14, 1.2, -0.17], [0.14, 1.59, 0.15], 0.0145, 4);
      for (const q of [1, -1]) for (let i = 0; i < 4; i++) G.add(tint(sweep([[0.003, -0.011], [0.003, 0.011], [-0.003, 0.011], [-0.003, -0.011]], [V(q * 0.095, 1.36 + i * 0.012, 0.035 - i * 0.02), V(q * (0.125 + i * 0.006), 1.43 + i * 0.026, -0.02 - i * 0.035), V(q * (0.115 + i * 0.006), 1.475 + i * 0.048, -0.095 - i * 0.045)], { up: V(0, 0, 1) }), 4, kind));
      N((x, y, z) => { let d = sdCap(x, y, z, [0, 1.575, -0.014], [0, 1.63, -0.05], 0.018, 0.034); d = smin(d, sdCap(x, y, z, [0, 1.63, -0.05], [0, 1.56, -0.15], 0.036, 0.024), 0.03); d = smin(d, sdCap(x, y, z, [0, 1.56, -0.15], [0, 1.40, -0.20], 0.024, 0.004), 0.03); return d; }, [-0.06, 1.38, -0.24], [0.06, 1.69, 0.03], 0.0155, 6); }
    if (kind === 6) { hair((x, y, z) => { let d = sdEll(x, y, z, [0, 1.40, -0.125], [0.062, 0.058, 0.052]); d = smin(d, sdEll(x, y, z, [0, 1.462, -0.055], [0.050, 0.034, 0.052]), 0.02); return d; }, 1.52, 1.22, -0.2); G.add(tint(sweep(ring(0.0045, 5), [V(0.0, 1.43, -0.20), V(0, 1.43, -0.06)], { up: V(1, 0, 0) }), 4, kind));
      G.add(tint(sweep(ring(0.0085, 6), [V(0.22, 0.75, 0.10), V(0.24, 1.10, -0.08), V(0.23, 1.45, -0.22), V(0.21, 1.70, -0.25)], { up: V(1, 0, 0) }), 5, kind)); const o = M4e([0.21, 1.69, -0.25], [-0.25, 0, 0]); for (let j = 0; j < 3; j++) for (let i = 0; i < 8; i++) { const a = (i + j * 0.5) / 8 * TAU, r = [0.035, 0.062, 0.095][j], h = [0.125, 0.115, 0.080][j]; const g = lathe([[0.001, 0], [0.018, 0.02], [0.030, h * 0.5], [0.022, h * 0.82], [0.001, h]], 6); G.add(tint(g, 1, kind), o.clone().multiply(M4e([Math.sin(a) * r * 0.35, 0, Math.cos(a) * r * 0.35], [0, a, 0])).multiply(M4e([0, 0, 0], [[0.18, 0.5, 0.95][j], 0, 0]))); }
      G.add(tint(sweep(ring(0.007, 5), [V(0.23, 1.2, -0.13), V(0.25, 1.40, -0.36), V(0.25, 1.50, -0.42)], { up: V(1, 0, 0) }), 5, kind)); G.add(tint(lathe([[0.001, 0], [0.09, 0.012], [0.155, 0.045], [0.175, 0.03], [0.15, 0.055], [0.08, 0.022], [0.001, 0.01]], 18), 5, kind), M4e([0.25, 1.49, -0.42], [-0.5, 0, 0])); }
    return G; }, true);
}
const ring = (r, m = 8) => Array.from({ length: m }, (_, i) => [Math.cos((i / m) * TAU) * r, Math.sin((i / m) * TAU) * r]);
/** 给一块现成的几何打上部件号与种类 */
const tint = (g, mode, kind) => { for (let j = 0; j < g.count; j++) { g.b[j * 4 + 1] = mode; g.u[j * 2] = kind; } return g; };
const L1 = 0.29, L2 = 0.27; // 上臂、前臂
const PINCH = V(0.003, 0.013, L2 + 0.064); // 拇指与食指指腹之间，前臂坐标（与 fore() 里的指头对得上）
/** 上臂的袖管，沿 +z；前臂带一幅垂下来的大袖，手捏着筷子 */
function upper() { return memo('gup', () => nets((x, y, z) => sdCap(x, y, z, [0, 0, 0], [0, 0, L1], 0.082, 0.080), [-0.11, -0.11, -0.11], [0.11, 0.11, L1 + 0.11], 0.026, { uvf: () => [7, 0] }), true); }
function fore() { return memo('gfo', () => { const G = new Geo(); G.add(nets((x, y, z) => { let d = sdCap(x, y, z, [0, 0, 0], [0, 0, L2 * 0.72], 0.078, 0.062); const hang = Math.max(0, 1 - Math.abs(z - 0.13) / 0.2); d = smin(d, sdCap(x * 2.1, y, z, [0, -0.02, 0.07], [0, -0.26, 0.10], 0.10, 0.085), 0.05); d = smin(d, sdCap(x * 2.1, y, z, [0, -0.02, 0.18], [0, -0.25, 0.17], 0.075, 0.07), 0.05); return d + 0.004 * Math.sin(z * 60) * hang; }, [-0.12, -0.38, -0.12], [0.12, 0.12, 0.32], 0.024, { uvf: () => [7, 0] }));
  G.add(nets((x, y, z) => { let d = sdCap(x, y, z, [0, 0, 0.18], [0, 0, 0.225], 0.023, 0.025); d = smin(d, sdEll(x, y, z, [0, 0.0, L2], [0.021, 0.036, 0.040]), 0.015); d = smin(d, sdCap(x, y, z, [0.0, 0.026, L2 + 0.015], [0.012, 0.018, L2 + 0.082], 0.0105, 0.008), 0.006); d = smin(d, sdCap(x, y, z, [0.004, 0.008, L2 + 0.025], [0.014, 0.002, L2 + 0.078], 0.0105, 0.008), 0.005); d = smin(d, sdCap(x, y, z, [-0.012, 0.022, L2 - 0.01], [-0.008, 0.010, L2 + 0.062], 0.011, 0.009), 0.006); d = smin(d, sdCap(x, y, z, [0.006, -0.014, L2 + 0.02], [0.006, -0.032, L2 + 0.045], 0.010, 0.009), 0.006); return d; }, [-0.05, -0.06, 0.15], [0.05, 0.06, L2 + 0.1], 0.0095, { mode: 1, uvf: () => [7, 0] })); return G; }, true); }
/** 一双筷子：尖头在 z=0，手捏在 z=-0.27，沿 +z 指出去 */
function chop() { return memo('gchop', () => { const g = new Geo(); for (const s of [1, -1]) g.add(lathe([[0.001, 0.001], [0.0036, 0], [0.0062, -0.16], [0.0072, -0.38], [0.001, -0.381]].map(([r, y]) => [r, y]).reverse(), 7), M4e([s * 0.0075, 0, 0], [Math.PI / 2, 0, s * 0.012])); return g; }); }
/** 一轮吃法（周期 1）：0 伸向空盘 → .12 夹住一口空气 → .52 稳稳送到唇边 → .66 抿进去 → 放下，细细品味。返回手与筷尖（坐者坐标系） */
const HAND = [[0, [-0.07, 0.945, 0.46]], [0.12, [-0.07, 0.915, 0.48]], [0.24, [-0.07, 0.985, 0.46]], [0.52, [-0.155, 1.165, 0.33]], [0.64, [-0.155, 1.175, 0.32]], [0.86, [-0.075, 0.965, 0.45]], [1, [-0.07, 0.945, 0.46]]], TIP = [[0, [0.0, 0.83, 0.69]], [0.12, [0, 0.785, 0.70]], [0.24, [0, 0.90, 0.71]], [0.52, [-0.01, 1.262, 0.135]], [0.64, [-0.01, 1.262, 0.115]], [0.86, [0, 0.89, 0.69]], [1, [0, 0.83, 0.69]]];
const cyc = (K, p, o) => { p = ((p % 1) + 1) % 1; let i = 0; while (i < K.length - 2 && p > K[i + 1][0]) i++; const [a, A] = K[i], [b, B] = K[i + 1], k = smooth((p - a) / (b - a)); return o.set(lerp(A[0], B[0], k), lerp(A[1], B[1], k), lerp(A[2], B[2], k)); };
