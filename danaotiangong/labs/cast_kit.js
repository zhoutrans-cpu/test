// 角色实验台公用件：一行代码得到整套标准视图与四种剧中光线，所有角色都在同一间影棚里验收，光色口径才一致。
//   import { castLab, talk } from './cast_kit.js';
//   import '../src/cast/taibai.js';
//   export default castLab('taibai', { poses: { bow(w, t, c) { w.pose('bow'); … } }, extra: [ …自己的镜头 ] });
// 得到镜头：front q side back face faceq faces（影棚）；day hall night one（四种剧中光，3/4 半身）；每个 poses 一个 p:名（默认影棚 3/4 全身，函数里可再改机位）。
import * as THREE from 'three';
import { defineSet } from '../src/engine/registry.js';
import { mat, mesh } from '../src/engine/mat.js';
import { makeSky, SKIES } from '../src/engine/sky.js';

const D = Math.PI / 180;
defineSet('caststudio', (stage) => {
  const root = new THREE.Group(), floor = mesh(new THREE.CircleGeometry(30, 72), mat({ color: 0x45464c, roughness: 0.62, rim: 0, surf: 's.rim=0.; float g=fbm(wp*1.7); s.col*=.72+.5*g; s.rough=.45+.35*g;' }), { cast: false }); floor.rotation.x = -Math.PI / 2; root.add(floor);
  const sky = makeSky(stage, { ...SKIES['天宫夜'], top: 0x0a1428, mid: 0x24406a, bot: 0x0a0e16, gain: 0.55, nebK: 0.35, starK: 0.35 }); root.add(sky.root);
  return { root, floor, look: { key: { dir: [0.7, 0.8, -0.3], col: 0xffdcae, int: 3.8 }, fill: { dir: [-0.6, 0.25, 0.8], col: 0x9db4ff, int: 0.8 }, hemi: { sky: 0xa8bce8, gnd: 0x5a463a, int: 0.5 }, env: { id: 'studio', k: 0.5 }, rim: { col: 0xffe2b8, int: 1.3 }, fog: { col: 0x16243a, sun: [0.2, 0.12, 0.06], dens: 0.02, hk: 0.2, hy: 0 }, bg: 0x101a26 } };
});
/** 剧中光线：day 花果山日光（橘红暖阳从右后）；hall 天庭白金（几乎无影）；night 星光；one 黑暗里只有一盏灯从下方来 */
export const LIGHTS = {
  day: (c) => { c.key({ dir: [0.75, 0.5, -0.35], col: 0xffb070, int: 5 }); c.fill({ dir: [-0.6, 0.3, 0.7], col: 0x86b6c8, int: 0.9 }); c.hemi({ sky: 0x9cc4c0, gnd: 0x4a5a34, int: 0.6 }); c.rim({ col: 0xffc890, int: 1.6, dir: [0.5, 0.4, -0.7] }); },
  hall: (c) => { c.key({ dir: [0.2, 0.9, 0.35], col: 0xfff2dc, int: 3.2 }); c.fill({ dir: [-0.4, 0.2, 0.9], col: 0xfff0dc, int: 1.6 }); c.hemi({ sky: 0xfff8ea, gnd: 0xd8c8a8, int: 1.3 }); c.rim({ col: 0xfff4dc, int: 1.2 }); c.env('studio', 0.9); },
  night: (c) => { c.key({ dir: [-0.6, 0.6, -0.5], col: 0x8fb4ff, int: 2.2 }); c.fill({ dir: [0.6, 0.2, 0.7], col: 0x3a5a8a, int: 0.5 }); c.hemi({ sky: 0x3a5a90, gnd: 0x141820, int: 0.45 }); c.rim({ col: 0x9cc4ff, int: 2.2, dir: [-0.5, 0.5, -0.7] }); c.env('studio', 0.2); },
  one: (c, w) => { c.key({ dir: [-0.6, 0.6, -0.6], col: 0x7fa0e0, int: 0.5 }); c.fill({ int: 0.12 }); c.hemi({ sky: 0x24344e, gnd: 0x0a0a0c, int: 0.25 }); c.rim({ col: 0x7fa0e0, int: 1.1 }); c.env('studio', 0.08); const p = w.point('chest'); c.light(0, [p.x + 0.12 * w.H, p.y - 0.02, p.z + 0.32 * w.H], 0xfff0d0, 3.2 * w.H, 0); },
};
/** 说话时的嘴型试演 */
export const talk = (t) => Math.max(0, Math.sin(t * 9) * 0.5 + Math.sin(t * 23) * 0.3 + 0.2) * 0.8;
/**
 * name 角色名；opts: { look 默认造型, poses:{名:(w,t,c)=>{}}, extra:[镜头…], face:[关注点名] , stand: 站姿名, prep:(w,t,c)=>{} 每个标准镜头先执行 }
 */
export function castLab(name, opts = {}) {
  const base = (c, t) => { c.set('caststudio'); const w = c.actor(name); w.at(0, 0, 0); if (opts.look) w.look(opts.look); w.pose(opts.stand || 'stand').floor?.(0); opts.prep?.(w, t, c); return w; };
  const frame = (c, w, az, el, k, who = 'body', fov = 24) => {
    const H = w.H, hh = w.headH || H / 6; const ctr = who === 'body' ? [w.w?.p?.x || 0, H * 0.52, w.w?.p?.z || 0] : (() => { const e = w.point('eye'); return [e.x, e.y - hh * 0.12, e.z - hh * 0.1]; })(), r = (who === 'body' ? H * 0.62 : who === 'bust' ? H * 0.3 : hh * 0.72) * k;
    c.orbit(ctr, r / Math.tan((fov * D) / 2), az * D, el * D, fov); c.shadow(ctr, Math.max(r * 1.9, 0.2)); c.clip(0.05, 400); const a = az * D; c.key({ dir: [Math.sin(a + 1.9), 0.75, Math.cos(a + 1.9)] }); c.fill({ dir: [Math.sin(a - 0.6), 0.3, Math.cos(a - 0.6)] }); c.post({ vig: 0.3, bloom: 0.4 });
  };
  const view = (id, az, el, k, who) => ({ id, dur: 3, run(t, u, c) { const w = base(c, t); frame(c, w, az, el, k, who); } });
  const lit = (id) => ({ id, dur: 3, run(t, u, c) { const w = base(c, t); frame(c, w, 28, 4, 1, 'bust'); LIGHTS[id](c, w); } });
  const shots = [view('front', 0, 4, 1), view('q', 35, 7, 1), view('side', 90, 4, 1), view('back', 180, 8, 1), view('face', 0, 0, 1, 'face'), view('faceq', 35, 4, 1, 'face'), view('faces', 88, 0, 1, 'face'), lit('day'), lit('hall'), lit('night'), lit('one')];
  for (const [k, f] of Object.entries(opts.poses || {})) shots.push({ id: `p:${k}`, dur: f.dur || 3, run(t, u, c) { const w = base(c, t); frame(c, w, 28, 5, 1); f(w, t, c); } });
  return { shots: [...shots, ...(opts.extra || [])] };
}
