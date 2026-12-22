// 悟空的脸：统一考场。不管哪一版脸，都在同样的光、同样的表情、同样与小猴同框的条件下看。
//   import '../src/cast/<某版>.js'; import { faceLab } from './wkface.js'; export default faceLab('<登记名>');
// 镜头：正 q 侧 仰 俯（石猴，影棚光）｜m神态名（大圣装，天庭光）｜n神态名（石猴，花果山光）｜duo duo2（与小猴同框）｜全（四套行头）｜远（人只有 200 像素高）｜说（嘴型，连拍 --frames 说:6）
//      戏0-4 戏1-1 戏4-4 戏6-1 戏6-5 戏7-3 戏7-5 戏8-4：分镜里最要紧的几张脸
import '../src/cast/xiaohou.js';
import '../src/fx/index.js';
import { LIGHTS, talk } from './cast_kit.js';
const D = Math.PI / 180, MOOD = ['平静', '得意', '坏笑', '大笑', '憋笑', '愣', '疑惑', '馋', '心疼', '强笑', '怒', '困', '睡'];
/** 对着脸取景：r 半幅高（米），az 方位、el 仰角（度，正为俯拍），dy 往下看一点好带上肩 */
const near = (c, w, r, az, el, dy = -0.035, fov = 22) => { const p = w.point('eye'), q = [p.x, p.y + dy, p.z - 0.03]; c.orbit(q, r / Math.tan((fov * D) / 2), az * D, el * D, fov); c.shadow(q, Math.max(r * 2, 0.24)); c.clip(0.03, 300); };
const studio = (c, az) => { const a = az * D; c.key({ dir: [Math.sin(a + 1.9), 0.75, Math.cos(a + 1.9)] }); c.fill({ dir: [Math.sin(a - 0.6), 0.3, Math.cos(a - 0.6)] }); };
export function faceLab(name) {
  const S = (id, run) => ({ id, dur: 4, lines: [], run }), get = (c, look, key = '') => { c.set('caststudio'); return c.actor(name, key).look(look).at(0, 0, 0).pose('stand').floor(0); };
  const view = (id, az, el) => S(id, (t, u, c) => { const w = get(c, 'shihou').mood('平静').alive(0); near(c, w, 0.2, az, el); studio(c, az); });
  const mood = (pre, look, light) => MOOD.map((m) => S(pre + m, (t, u, c) => { const w = get(c, look).mood(m).alive(0); near(c, w, 0.2, 24, 1); LIGHTS[light](c, w); }));
  const duo = (id, f1, f2, m1, m2) => S(id, (t, u, c) => { const w = get(c, 'shihou').at(-0.42, -0.62, 0).face(f1).mood(m1), x = c.actor('xiaohou').at(0.36, 0, 0.1).face(f2).pose('stand').mood(m2); w.gaze(f1 > 20 ? x : [0.3, 0.9, 4]); x.gaze(f1 > 20 ? w : [0, 0.9, 4]); LIGHTS.day(c); c.cam([0, 0.8, 2.9], [0, 0.72, 0], 17); c.shadow([0, 0.6, 0], 1); });
  return { shots: [view('正', 0, 0), view('q', 35, 3), view('侧', 88, 0), view('仰', 20, -22), view('俯', -25, 24), ...mood('m', 'dasheng', 'hall'), ...mood('n', 'shihou', 'day'), duo('duo', 12, -14, '平静', '好奇'), duo('duo2', 38, -50, '坏笑', '盼'),
    S('全', (t, u, c) => { c.set('caststudio'); ['shihou', 'dasheng', 'bagua', 'lu'].forEach((l, i) => c.actor(name, i ? 'k' + i : '').look(l).at(-1.65 + i * 1.1, 0, 0).face(12).pose('proud').mood('得意').floor(0)); c.cam([0, 1.0, 8.2], [0, 0.92, 0], 17); c.shadow([0, 0.8, 0], 2.6); }),
    S('远', (t, u, c) => { const w = get(c, 'dasheng').face(20).pose('proud').mood('得意'); LIGHTS.day(c); c.cam([0, 1.1, 12], [0, 1.0, 0], 20); c.shadow([0, 0.8, 0], 1.2); void w; }),
    S('说', (t, u, c) => { const w = get(c, 'dasheng').mood('得意').expr({ open: talk(t) }); near(c, w, 0.2, 24, 1); LIGHTS.hall(c, w); }),
    S('戏0-4', (t, u, c) => { const w = get(c, 'shihou').mood('愣').u('uDust', 0.85).head({ roll: 8 }); near(c, w, 0.24, 18, 2); LIGHTS.day(c); }),
    S('戏1-1', (t, u, c) => { const w = get(c, 'shihou').mood('平静').wink('R', 1).head({ pitch: -8 }); near(c, w, 0.24, -30, 0); LIGHTS.day(c); }),
    S('戏4-4', (t, u, c) => { const w = get(c, 'dasheng').mood('馋').chew(t).u('uCheek', 1).u('uChest', 1).gaze([-0.4, 1.1, 1]); near(c, w, 0.19, 30, 1); LIGHTS.hall(c); }),
    S('戏6-1', (t, u, c) => { const w = get(c, 'bagua').mood('大笑').u('uEye', 0.12).u('uCore', 0.3).u('uSoot', 0.35).u('uChest', 1); near(c, w, 0.3, 6, 0, -0.1); LIGHTS.hall(c); }),
    S('戏6-5', (t, u, c) => { const w = get(c, 'bagua').mood('心疼').u('uEye', 0.12).u('uCore', 0.3).u('uSoot', 0.35).u('uChest', 0.7).head({ pitch: 12, yaw: -10 }); near(c, w, 0.19, 32, -2); LIGHTS.night(c); const p = w.point('chest'); c.light(0, [p.x, p.y + 0.02, p.z + 0.4], 0xfff0d0, 0.8, 3); }),
    S('戏7-3', (t, u, c) => { const w = get(c, 'bagua').mood('愣').u('uEye', 0.35).u('uCore', 1).u('uSoot', 0.35).head({ pitch: 16 }); near(c, w, 0.2, 20, 0); LIGHTS.night(c); const e = w.point('eye'); c.light(0, [e.x, e.y - 0.06, e.z + 0.2], 0xff9458, 0.35, 2); }),
    S('戏7-5', (t, u, c) => { const w = get(c, 'bagua').mood('平静').u('uEye', 0.3).u('uCore', 1).u('uSoot', 0.35).head({ pitch: -10 }); near(c, w, 0.22, -28, -8); LIGHTS.night(c); }),
    S('戏8-4', (t, u, c) => { const w = get(c, 'lu').mood('大笑').head({ pitch: -12, yaw: 10 }); near(c, w, 0.26, 25, -6); LIGHTS.day(c); }),
  ] };
}
