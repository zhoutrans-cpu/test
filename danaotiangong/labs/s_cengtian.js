// 重重天实验台：5-10
import * as THREE from 'three';
import { SHOTS } from '../src/script.js';
import '../src/fx/index.js';
import '../src/cast/wukong.js';
import { makeMannequin } from '../src/cast/mannequin.js';
import { defineActor } from '../src/engine/registry.js';
import { yOf, leadOf, phiOf, camPhi, footAt, BREAK, SLAB, GUAN, ROD, DUR, COLS } from '../src/sets/cengtian.js';
import { at, kf, V, clamp, lerp, smooth, wob2, hit, DEG } from '../src/lib/util.js';
const S = (id) => { const s = SHOTS.find((s) => s.id === id); return { id, dur: s.dur, lines: s.lines }; };
defineActor('_guan', (st) => makeMannequin(st, { H: 1.75, heads: 7, tail: false, color: 0xd8e4e2, look: 'bare' }));
export default { shots: [
  { ...S('5-10'), run(t, u, c) {
    const s = c.set('cengtian', { t, bing: at(t, 4.4, 5.6) }), y = yOf(t), a = phiOf(t), ca = camPhi(t), lead = leadOf(t);
    const rc = lerp(3.55, 3.9, u), P = V(Math.sin(ca) * rc, y - 2.9, Math.cos(ca) * rc), L = V(Math.sin(a) * 1.5, y + 4.6, Math.cos(a) * 1.5);
    c.cam(P, L, lerp(48, 56, at(t, 4, 9)), 0.10 * Math.sin(t * 0.9) + 0.05); c.clip(0.1, 900);
    // 悟空踩着柱壁往上跑：身体的“上”朝外，脸朝天
    const f = footAt(t), w = c.actor('wukong').at(...f).face(a / DEG + 180).tilt([-90, 0, 0]); w.look('dasheng').run(t * 6.5);
    GUAN.forEach((g, i) => { if (Math.abs(t - g.t) < 1.6) c.actor('_guan', i).at(...g.stand).face([0, g.p[1], 0]).pose('stand').arm('R', { p: [0.2, 0.1, 0.9], hand: 'palm' }); });
    BREAK.forEach((b, i) => { if (t > b && t < b + 1.6) { c.fx('debris', { key: i, kind: 'wood', pos: [0, SLAB[i], 0], dir: [0, 1, 0], at: b, n: 90, area: 3, cone: 80, speed: [6, 26], size: [0.1, 0.5], grav: 14 }); } c.flash(0.16 * hit(t, b, 9), new THREE.Color(COLS[i + 1]).toArray()); c.shake(0.22 * hit(t, b, 6)); });
    c.light(0, [Math.sin(ca + 1) * 4, y + 3, Math.cos(ca + 1) * 4], 0xffe8c0, 40, 30); c.shadow([f[0], y, f[2]], 7);
    c.post({ radial: 0.02 + 0.03 * u, radialC: [0.5, 0.6], mblur: lerp(0.35, 0.18, at(t, 7.5, 8.5)) });
  } },
] };
