// 演出系统实验台之三：用雕刻同事的小猴验证同一套接口（蒙皮、眼睑、尾骨、壳层毛发、群众）。
import * as THREE from 'three';
import './rig.js';
import BIN from '../src/assets/mesh/xiaohou.bin';
import { decodeMesh } from '../src/lib/meshbin.js';
import { defineActor, defineFx } from '../src/engine/registry.js';
import { mat } from '../src/engine/mat.js';
import { fur } from '../src/engine/fur.js';
import { Actor } from '../src/engine/actor.js';
import { Crowd } from '../src/engine/crowd.js';
import { makeStaff } from '../src/cast/mannequin.js';

const SKIN = 's.col=mix(vec3(.62,.36,.24),vec3(.75,.24,.16),bk.w*(1.-bk.z)*.6); s.col=mix(s.col,mix(vec3(.2,.095,.035),vec3(.55,.36,.2),bk.w),bk.z); s.col*=.75+.35*bk.y;';
// 只为实验台：现有小猴的尾巴上半截被绑到了 head（sculpt 的 over() 只看高度），这里在副本上改绑到最近的尾骨，好单独检验尾骨驱动。雕刻那边修好后删掉。
const retail = (d) => { const g = d.geos.body.clone(), P = g.attributes.position, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, H = d.bones.indexOf('head'), T = [1, 2, 3, 4, 5, 6, 7, 8].map((i) => [d.bones.indexOf('tail' + i), d.joints['tail' + i], d.joints['tail' + (i + 1)] || d.joints.tail8]); let n = 0;
  for (let i = 0; i < P.count; i++) { if (P.getZ(i) > -0.19) continue; let h = 0; for (let k = 0; k < 4; k++) if (si.getComponent(i, k) === H) h += sw.getComponent(i, k); if (h < 0.02) continue; n++;
    const p = [P.getX(i), P.getY(i), P.getZ(i)], w = T.map(([b, a, c]) => { const e = c.map((x, q) => x - a[q]), L = e.reduce((s, x) => s + x * x, 0) || 1, u = Math.min(1, Math.max(0, e.reduce((s, x, q) => s + x * (p[q] - a[q]), 0) / L)); return [b, 1 / (0.0005 + a.reduce((s, x, q) => s + (x + e[q] * u - p[q]) ** 2, 0)) ** 2]; }).sort((a, b) => b[1] - a[1]).slice(0, 2), S = w[0][1] + w[1][1];
    si.setXYZW(i, w[0][0], w[1][0], 0, 0); sw.setXYZW(i, w[0][1] / S, w[1][1] / S, 0, 0); }
  return { ...d, geos: { ...d.geos, body: g }, fixed: n }; };
defineActor('testMonkey', (stage) => {
  const d = retail(decodeMesh(BIN)), geos = {}, mats = {}; for (const k in d.geos) { geos[k] = d.geos[k]; mats[k] = /eye/i.test(k) ? mat({ color: 0xf2e8d0, roughness: 0.1 }) : mat({ color: 0x9a5a34, roughness: 0.75, bake: true, sss: 0x4a1608, surf: SKIN }); }
  for (const k in d.geos) if (/body|head|tail|^skin/i.test(k) && d.geos[k].index.count / 3 > 4000) geos['fur_' + k] = fur(d.geos[k], { layers: 14, length: 0.017, density: 460, color: 0x7a4018, tip: 0xe0a050, colorGLSL: 'c=mix(c,c*1.2+vec3(.25,.17,.09),bk.w);' });
  return new Actor(stage, { name: 'testMonkey', joints: d.joints, height: 0.85, geos, mats, strands: { tail: { bones: [1, 2, 3, 4, 5, 6, 7, 8].map((i) => 'tail' + i) } }, props: { staff: makeStaff({ len: 0.95, r: 0.009 }) } });
});
defineFx('realCrowd', (stage) => { const d = decodeMesh(BIN), geos = {}, mats = {}; for (const k in d.geos) { geos[k] = d.geos[k]; mats[k] = { color: 0x9a5a34, roughness: 0.8, surf: /eye/i.test(k) ? 's.col=vec3(.05);' : SKIN }; } return new Crowd(stage, { joints: d.joints, height: 0.85, geos, mats, max: 60, clips: ['cheer', 'jump', 'squat', 'scratch', 'run'] }); });
const one = (id, f, az = 0.5, r = 3, y = 0.45, fov = 24) => ({ id, dur: 4, run(t, u, c) { c.set('rigStage'); const w = c.actor('testMonkey'); f(w, t, c); w.floor(0); c.orbit([0, y, 0], r, az, 0.08, fov); c.shadow([0, 0.4, 0], 1); } });
const wall = (id, l, az) => ({ id, dur: 4, run(t, u, c) { c.set('rigStage'); l.forEach((p, i) => { const x = (i - (l.length - 1) / 2) * 0.95, w = c.actor('testMonkey', i).at(x * Math.cos(az), 0, -x * Math.sin(az)).pose(p).floor(0); if (['ready', 'chop', 'shoulder', 'leapChop', 'crane'].includes(p)) w.hold('staff', 'R'); }); c.orbit([0, 0.45, 0], 7, az, 0.1, 15); c.shadow([0, 0.4, 0], 2.6); } });
export default { shots: [
  wall('a', ['relaxed', 'ready', 'scratch', 'lookout'], 0.35), wall('b', ['squat', 'proud', 'chop', 'salute'], 0.35), wall('c', ['laugh', 'leap', 'lift', 'pointAt'], 0.35), wall('d', ['shoulder', 'crane', 'kneel', 'throne'], -0.4),
  one('salute', (w) => w.pose('salute'), 0.5, 1.8, 0.55), one('pray', (w) => w.pose('pray'), 0.5, 1.8, 0.55), one('laugh', (w) => w.pose('laugh'), 0.3, 2.2, 0.5), one('lookout', (w) => w.pose('lookout'), 0.5, 2.2, 0.5),
  one('close', (w) => w.pose('scratch').gaze([0.8, 0.9, 2.5]).expr({ brow: 0.5, smile: 0.6 }), 0.3, 1.5, 0.58, 24),
  one('tail', (w) => w.pose('squat'), 1.7, 2.2, 0.4), one('tail2', (w) => w.pose('ready').hold('staff', 'R'), 2.6, 2.6, 0.5), one('hold', (w) => w.pose('ready').hold('staff', 'R'), -0.4, 2.2, 0.5),
  one('back', (w) => w.pose('relaxed').hold('staff', 'R', { mode: 'back' }), 2.0, 2.4, 0.5), one('eyes', (w) => w.pose('squat').gaze([-1, 0.4, 2]).expr({ lid: 0.55, brow: -0.6 }), 0.1, 1.1, 0.5, 24),
  { id: 'crowd', dur: 3, run(t, u, c) { c.set('rigStage'); c.fx('realCrowd').each(40, (i, o, r) => { o.pos = [(i % 10 - 4.5) * 0.75 + r(1) * 0.3, 0, -Math.floor(i / 10) * 0.8]; o.clip = ['cheer', 'jump', 'squat', 'scratch'][Math.floor(r(2) * 4)]; o.phase = r(3); o.yaw = (r(4) - 0.5) * 50; o.tint = r(5) > 0.5 ? 0xffffff : 0xc8a888; }); c.cam([0.8, 1.1, 5], [0, 0.4, -0.8], 30); c.shadow([0, 0.4, -1], 4); } },
] };
