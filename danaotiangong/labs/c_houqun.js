// 群猴实验台：姿态墙、歪塔（晃、塌）、围着取暖、散坐仰望、挂枝
import '../src/cast/houqun.js';
import '../src/cast/xiaohou.js';
import '../src/cast/pangma.js';
import './cast_kit.js';
import { LIGHTS } from './cast_kit.js';
const D = Math.PI / 180;
const wall = (id, l, f) => ({ id, dur: 4, run(t, u, c) { c.set('caststudio'); c.fx('houqun').list(l.map((clip, i) => ({ pos: [(i - (l.length - 1) / 2) * 0.78, /^hang/.test(clip) ? 1 : 0, 0], yaw: 25, clip, phase: 0.6, rate: 0, scale: 1 }))); c.orbit([0, 0.45, 0], l.length * 2.1, 0, 0.12, 22); c.shadow([0, 0.4, 0], l.length * 0.5); } });
const tower = (id, f) => ({ id, dur: 4, run(t, u, c) { c.set('caststudio'); LIGHTS.day(c); const q = c.fx('houqun', { mode: 'tower', yaw: 0, t, k: 0.6, ...f(t) }); const x = c.actor('xiaohou').at(q.base).turn(q.baseYaw).pose('houBase').mood('盼'); if (!q.fallen) x.floor(0); else x.pose('houSit'); const m = c.actor('xiaohou', 'top').at(q.top).tilt(q.topTilt[0], 0, q.topTilt[1]).pose('houLookup'); m.pose('relaxed', 0.0); c.cam([1.7, 0.5, 5.6], [0, 1.6, 0], 42); c.shadow([0, 1.4, 0], 2.4); } });
export default { shots: [
  wall('a', ['sit', 'sit2', 'situp', 'squat', 'stand', 'lookup']), wall('b', ['peek', 'hang', 'hang1', 'splash', 'sleep', 'nod']), wall('c', ['hug', 'cuddle', 'base', 'stack', 'tumble', 'sprawl', 'flop']), wall('d', ['walk', 'run', 'scratch', 'cheer', 'jump', 'rise']),
  { id: 'one', dur: 3, run(t, u, c) { c.set('caststudio'); c.fx('houqun').list([{ pos: [0, 0, 0], yaw: 25, clip: 'sit', phase: 0.3, rate: 0, scale: 1, tint: 0xffffff }, { pos: [0.7, 0, -0.1], yaw: -10, clip: 'stand', scale: 1 }]); c.orbit([0.3, 0.42, 0], 2.3, 0, 0.1, 26); c.shadow([0.3, 0.4, 0], 0.8); } },
  tower('tower', () => ({})), tower('lean', () => ({ lean: 0.8 })), tower('fall1', () => ({ fall: 0.35, lean: 0.8 })), tower('fall2', () => ({ fall: 0.7, lean: 0.8 })), tower('heap', () => ({ fall: 1 })), tower('build', () => ({ build: 0.6 })),
  { id: 'huddle', dur: 4, run(t, u, c) { c.set('caststudio'); LIGHTS.night(c); const p = c.actor('pangma').at(0, 0, 0).pose('side').mood('疲倦'); p.pulse?.(t, 0.7, 0.6); p.lamp?.(c, 0); const q = c.fx('houqun', { mode: 'huddle', frost: 0.35 }); c.actor('xiaohou').at(q.seat).turn(q.seatYaw).pose('houHug').mood('冷').u('uFrost', 0.4).floor(0); c.orbit([0, 0.3, 0], 5.2, 0.35, 0.3, 28); c.shadow([0, 0.3, 0], 1.8); } },
  ...[0, 0.35, 0.7, 1].map((k) => ({ id: 'cover' + k * 100, dur: 4, run(t, u, c) { c.set('caststudio'); LIGHTS.night(c); c.actor('pangma').at(0, 0, 0).pose('side'); const w = c.actor('xiaohou').at(-1.12, 0, 0.0).turn(90).pose('houCover').mood('安心').floor(0); c.fx('tanzi', { hands: [w.point('handL'), w.point('handR')], over: { c: [0, 0, -0.05], r: [0.6, 0.98, 0.78] }, size: [1.25, 1.35], shift: [-0.42, 0], lift: 0.05, k, frost: 0.25 }); c.orbit([-0.3, 0.35, 0], 4, -0.5, 0.25, 28); c.shadow([-0.2, 0.3, 0], 1.4); } })),
  { id: 'huddletop', dur: 4, run(t, u, c) { c.set('caststudio'); const p = c.actor('pangma').at(0, 0, 0).pose('side'); c.fx('houqun', { mode: 'huddle' }); c.cam([0, 9, 0.01], [0, 0, 0], 22); c.shadow([0, 0.3, 0], 1.8); } },
  { id: 'scatter', dur: 4, run(t, u, c) { c.set('caststudio'); LIGHTS.night(c); c.fx('houqun', { mode: 'scatter', n: 30, r: [0.6, 4], clips: ['situp', 'lookup', 'squat', 'sit', 'stand'], yaw: 20 }); c.cam([0.8, 0.7, 6], [0, 0.6, 0], 34); c.shadow([0, 0.4, 0], 4); } },
] };
