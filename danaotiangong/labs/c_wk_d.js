// 悟空定稿脸的考场（与三个备选同一套镜头）。登记名 wkD。
// 另加：m/n 喷嚏 用力 笑眼 三种；近:神态名 近:神态名~方位（贴到眼前看眼皮与毛孔）；身:行头（全身）；睁合（--frames 睁合:6 看眼皮从睁到合）
import { defineActor } from '../src/engine/registry.js';
import { makeWukong } from '../src/cast/wukong.js';
import { FACE_D } from '../src/cast/wk_d.js';
import { faceLab } from './wkface.js';
import { LIGHTS } from './cast_kit.js';
defineActor('wkD', (stage) => { const w = makeWukong(stage, FACE_D); return w.faceRig ? w : FACE_D.rig(w); });
const L = faceLab('wkD'), D = Math.PI / 180, S = (id, run) => ({ id, dur: 4, lines: [], run });
const near = (c, w, r, az, el, dy = -0.035, fov = 22) => { const p = w.point('eye'), q = [p.x, p.y + dy, p.z - 0.03]; c.orbit(q, r / Math.tan((fov * D) / 2), az * D, el * D, fov); c.shadow(q, Math.max(r * 2, 0.24)); c.clip(0.03, 300); };
const get = (c, look) => { c.set('caststudio'); return c.actor('wkD').look(look).at(0, 0, 0).pose('stand').floor(0); };
for (const m of ['喷嚏', '用力', '笑眼']) for (const [p, l, g] of [['m', 'dasheng', 'hall'], ['n', 'shihou', 'day']]) L.shots.push(S(p + m, (t, u, c) => { const w = get(c, l).mood(m).alive(0); near(c, w, 0.2, 24, 1); LIGHTS[g](c, w); }));
for (const m of ['平静', '得意', '坏笑', '大笑', '憋笑', '愣', '疑惑', '馋', '心疼', '强笑', '怒', '困', '睡', '喷嚏', '用力', '笑眼']) for (const a of ['', '~0', '~45', '~80', '~-30']) L.shots.push(S('近:' + m + a, (t, u, c) => { const w = get(c, 'shihou').mood(m).alive(0); near(c, w, 0.105, a ? +a.slice(1) : 20, 0, -0.022); LIGHTS.day(c, w); }));
for (const l of ['shihou', 'dasheng', 'bagua', 'lu']) L.shots.push(S('身:' + l, (t, u, c) => { const w = get(c, l).face(18).mood('得意').pose('proud'); LIGHTS.day(c); c.cam([0, 1.0, 5.4], [0, 0.86, 0], 20); c.shadow([0, 0.8, 0], 1.2); void w; }));
L.shots.push(S('睁合', (t, u, c) => { const w = get(c, 'shihou').mood('平静').alive(0).expr({ lid: Math.min(1, t / 3.3) }); near(c, w, 0.1, 15, 0, -0.01); LIGHTS.day(c, w); }));
L.shots.push(S('官帽', (t, u, c) => { const w = get(c, 'bagua').mood('愣').alive(0).hat({}); near(c, c.actor('wkD'), 0.24, 24, 1, 0); LIGHTS.day(c, w); }));
export default L;
