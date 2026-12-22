// 悟空·身：毛、体态、手脚、藤叶裙的验收台。--lab c_wk_body
//   p:正/四/侧/背<造型>  p:近背 近胸 近臂 近腿 近尾 近裙 近手 近脚  p:跑 蹲 倒挂 蜷 挥手 扛棍 风  p:剪影 远  p:比（左旧右新，需要 globalThis.__OLD）
import { castLab, LIGHTS } from './cast_kit.js';
import '../src/cast/wukong.js';
import '../src/cast/wk_body_t.js';
import { hang } from './c_wukong.js';

const D = Math.PI / 180, N = 'wkBody', LOOKS = ['shihou', 'dasheng', 'bagua', 'lu'];
const studio = (c, az) => { const a = az * D; c.key({ dir: [Math.sin(a + 1.9), 0.75, Math.cos(a + 1.9)] }); c.fill({ dir: [Math.sin(a - 0.6), 0.3, Math.cos(a - 0.6)] }); };
const cam = (c, p, r, az, el, fov = 26) => { c.orbit(p, r / Math.tan((fov * D) / 2), az * D, el * D, fov); c.shadow(p, Math.max(r * 2, 0.4)); c.clip(0.03, 400); studio(c, az); };
const at = (c, w, name, r, az, el, d = [0, 0, 0]) => { const q = w.point(name); cam(c, [q.x + d[0], q.y + d[1], q.z + d[2]], r, az, el); };
const poses = {};
for (const l of LOOKS) for (const [n, az] of [['正', 0], ['四', 35], ['侧', 90], ['背', 180], ['后四', 215]]) poses[n + l] = (w, t, c) => { w.look(l).pose('stand').mood('平静'); cam(c, [0, 0.86, 0], 0.98, az, 4); };
const near = (n, pt, r, az, el, d, pose = 'stand') => { poses[n] = (w, t, c) => { w.look('shihou').pose(pose).mood('平静'); at(c, w, pt, r, az, el, d); }; };
near('近背', 'chest', 0.3, 200, 8); near('近胸', 'chest', 0.26, 20, 2, [0, 0.04, 0]); near('近臂', 'foreR', 0.22, -60, 2); near('近腿', 'shinL', 0.26, 130, 4); near('近尾', 'tail7', 0.24, 120, 6); near('近尾侧', 'tail6', 0.26, 60, 2); near('近胸傲', 'chest', 0.3, 28, 2, [0, 0.06, 0], 'proud'); near('近裙', 'hips', 0.2, 20, 2); near('近手', 'handL', 0.11, 40, 8); near('近掌', 'palmR', 0.11, -20, 5, [0, 0, 0], 'cheer'); near('近脚', 'footL', 0.13, 40, 18);
for (const [n, pt, r, az, el] of [['甲肘', 'foreL', 0.2, 60, 4], ['甲肘后', 'foreR', 0.2, 200, 6], ['甲腕', 'handL', 0.13, 60, 6], ['甲尾根', 'hips', 0.22, 160, 14]]) poses[n] = (w, t, c) => { w.look('dasheng').pose('stand').mood('平静'); at(c, w, pt, r, az, el); };
for (const [n, l, az] of [['布尾根', 'lu', 160], ['布腕', 'lu', 60]]) poses[n] = (w, t, c) => { w.look(l).pose('stand'); at(c, w, n === '布腕' ? 'handL' : 'hips', n === '布腕' ? 0.16 : 0.24, az, 8); };
near('近尾根', 'hips', 0.12, 200, 20, [0.02, 0, -0.1]); poses.尾根裸 = (w, t, c) => { w.look('shihou').hide('f_tail').pose('stand'); at(c, w, 'hips', 0.12, 200, 20, [0.02, 0, -0.1]); };
for (const [n, u, v] of [['粉', 'uDust', 0.9], ['裂', 'uCrack', 1], ['霜', 'uFrost', 0.8], ['桃', 'uChest', 1], ['烟', 'uSoot', 0.7]]) poses['态' + n] = (w, t, c) => { w.look('shihou').pose('stand').u(u, v); cam(c, [0, 0.95, 0], 0.75, 35, 3); if (n === '裂' || n === '桃') LIGHTS.night(c); };
poses.甲抬 = (w, t, c) => { w.look('dasheng').pose('cheer').mood('大笑'); cam(c, [0, 1.15, 0], 0.8, 20, 3); };
Object.assign(poses, {
  跑: (w, t, c) => { w.look('shihou').gait('run', t * 2.4).mood('得意'); cam(c, [0, 0.8, 0], 0.95, 65, 4); },
  蹲: (w, t, c) => { w.look('shihou').pose('squat').mood('坏笑'); cam(c, [0, 0.55, 0], 0.72, 35, 6); },
  扛棍: (w, t, c) => { w.look('shihou').pose('shoulder').mood('得意').hold('staff', 'R'); cam(c, [0, 0.9, 0], 1.02, 30, 3); },
  倒挂: (w, t, c) => { hang(w.look('shihou')).mood('坏笑'); cam(c, [0, 1.5, 0], 1.05, 50, -2); LIGHTS.hall(c); },
  蜷: (w, t, c) => { w.look('shihou').pose('curlUp').mood('睡').tailNose(); const p = w.point('chest'); cam(c, [p.x, p.y, p.z], 0.62, -60, 28); },
  高跳: (w, t, c) => { w.look('shihou').pose('leap').hop(t, 0.6, 2.6, 0.9).mood('大笑'); const p = w.point('hips'); cam(c, [0, 1.2, 0], 1.2, 60, 4); },
  挥手: (w, t, c) => { w.look('shihou').pose('stand').mood('笑眼').arm('R', { p: [0.35, 0.75, 0.25], fingers: [0.2, 1, 0], palm: [0, 0, 1], hand: 'open' }); cam(c, [0, 0.95, 0], 1.0, 15, 3); },
  风: (w, t, c) => { c.wind(0.45, 0.25, -0.85, 2.4); w.look('shihou').pose('proud').mood('得意'); cam(c, [0, 0.86, 0], 0.98, 100, 3); },
  剪影: (w, t, c) => { w.look('shihou').pose('stand'); cam(c, [0, 0.86, 0], 0.98, 30, 2); c.key({ dir: [-0.25, 0.45, -0.85], col: 0xffc890, int: 6 }); c.fill({ int: 0.1 }); c.hemi({ int: 0.15 }); c.rim({ int: 2, dir: [-0.2, 0.4, -0.8] }); c.env('studio', 0.06); },
  远: (w, t, c) => { w.look('shihou').pose('stand'); cam(c, [0, 0.8, 0], 3.2, 30, 4); },
});
for (const p of ['stand', 'neutral', 'relaxed', 'proud', 'sit', 'squat', 'perch']) for (const [n, az] of [['比', 35], ['侧比', 90]]) poses[n + p] = (w, t, c) => { // 左旧右新，同机位
  const o = c.actor('wukong'), a = (az * D), dx = Math.cos(a) * 0.62, dz = -Math.sin(a) * 0.62; o.at(-dx, 0, -dz).look('shihou').pose(p).floor(0); w.at(dx, 0, dz).look('shihou').pose(p); if (az === 35 && t > 1.6) { const A = o.point('head'), B = w.point('head'); console.warn(`[头位] ${p} dx ${((B.x - A.x - 2 * dx) * 100).toFixed(1)} dy ${((B.y - A.y) * 100).toFixed(1)} dz ${((B.z - A.z - 2 * dz) * 100).toFixed(1)} cm`); } cam(c, [0, 0.86, 0], 0.98, az, 4); };
for (const k of Object.keys(poses)) if (!k.includes('比')) poses['旧' + k] = (w, t, c) => { w.at(0, -60, 0); poses[k](c.actor('wukong').floor(0), t, c); };
export default castLab(N, { look: 'shihou', poses });
