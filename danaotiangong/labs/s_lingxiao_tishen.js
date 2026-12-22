// 凌霄殿实验台的小助手：把真角色摆到 anchors 上，外加 3-4 满天乱飞的帽子、笏板和那只靴子。
import * as THREE from 'three';
import { defineFx } from '../src/engine/registry.js';
import { mat, mesh } from '../src/engine/mat.js';
import { Geo, lathe, box, M4 } from '../src/sets/kit/arch.js';
import '../src/cast/taibai.js';
import '../src/cast/wukong.js';
import '../src/cast/yudi.js';
import '../src/cast/xianguan.js';
import '../src/cast/rulai.js';
import '../src/cast/tianmaqun.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
/** 满殿仙官；look 0..1 抬头看天花板，wind 0..1 被风掀 */
export const guan = (c, s, look = 0, wind = 0, o = {}) => c.fx('xianguan', { places: s.anchors.officials, look, wind, ...o });
/** 太白：p 脚底，ry 弧度 */
export const taibai = (c, p, ry = 0) => c.actor('taibai').at(p.x, p.y, p.z).turn((ry * 180) / Math.PI);
/** 玉帝坐在御座上；rise 0..1 起身，aside 0..1 往画面左让开 1.3 米 */
export const yudi = (c, s, rise = 0, aside = 0) => { const p = s.anchors.throne, w = c.actor('yudi').at(p.x, p.y, p.z); return aside > 0 ? w.aside(aside) : w.rise(rise); };
/** 悟空：p 脚底。披挂的 look 若没列手脚皮肉就补上 */
export const wukong = (c, p, look = 'bagua') => { const w = c.actor('wukong'); w.look(look); for (const k of ['uarm', 'farm', 'torso', 'thigh', 'hand', 'nail', 'f_uarm', 'f_farm', 'f_hand', 'tail', 'f_tail']) if (w.parts[k]) w.show(k); return w.at(p.x, p.y, p.z); };
// 飞在半空的朝笏、帽子（3-4 的乱劲儿），和最后掉下来自己站好的一只靴子
defineFx('ts_luan', () => { const root = new THREE.Group(), k = [box(0.055, 0.42, 0.012, 0.004), lathe([[0.118, 0.0], [0.124, 0.03], [0.12, 0.11], [0.09, 0.2], [0.001, 0.21]], 14), box(0.30, 0.008, 0.42, 0.002)], c = [0xd9caa0, 0x111116, 0xf4ecd8], n = 26, Ms = k.map((g, i) => { const M = mesh(g.build(), mat({ color: c[i], bake: true, roughness: 0.6, side: THREE.DoubleSide }), { count: n }); root.add(M); return M; }), shoe = mesh(new Geo().add(lathe([[0.075, 0.0], [0.08, 0.02], [0.07, 0.14], [0.085, 0.42], [0.08, 0.43]], 18)).add(box(0.15, 0.10, 0.27, 0.04), M4(0, 0.05, 0.09)).build(), mat({ color: 0x15151b, bake: true, roughness: 0.55, side: THREE.DoubleSide })); root.add(shoe); const q = new THREE.Quaternion(), e = new THREE.Euler(), H = (x) => { const s = Math.sin(x * 127.1) * 43758.5453; return s - Math.floor(s); };
  return { root, set({ t, xue = null }) { Ms.forEach((M, g) => { for (let i = 0; i < n; i++) { const s = g * 100 + i, u = (t * (0.55 + 0.35 * H(s)) + H(s + 0.3)) % 1, on = t > 0.05 + 0.5 * H(s + 0.9) && t < 2.6 ? 1 : 0; e.set(t * 7 * (H(s + 2) - 0.5) + s, t * 9 * (H(s + 3) - 0.5), t * 6 * (H(s + 4) - 0.5)); q.setFromEuler(e); M.setMatrixAt(i, new THREE.Matrix4().compose(V(-13 + 27 * (u < 0 ? u + 1 : u), 1.5 + 4.2 * H(s + 1) + 0.5 * Math.sin(t * 6 + s), -4 + 12 * H(s + 5)), q, V(on, on, on))); } M.instanceMatrix.needsUpdate = true; M.visible = t > 0 && t < 2.6; });
    shoe.visible = !!xue; if (xue) { shoe.position.copy(xue.p); shoe.rotation.set(xue.rx ?? 0, xue.ry ?? 0, xue.rz ?? 0); } } }; });
