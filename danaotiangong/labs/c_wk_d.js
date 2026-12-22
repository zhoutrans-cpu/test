// 悟空定稿脸的考场。登记名 wkD。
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
// 大表：一格画面排八张脸，同一种条件看不同神态，省得一张张渲。表甲 / 表乙 旧的十六种，表新 后补的五种与最容易混的三种，半新 同上只给一半；表混 憋笑与怔 跟它们各自最像的几张放一起，远看也得分得开。
// 条件：正 斜 低头 仰头 倒挂 暖 冷 眼（只有自己眼里的光）
const SETS = { 甲: ['平静', '得意', '坏笑', '大笑', '憋笑', '愣', '疑惑', '馋'], 乙: ['心疼', '强笑', '怒', '困', '睡', '喷嚏', '用力', '笑眼'], 新: ['认错', '舍不得', '听懂了', '释然', '心疼', '怔', '强笑', '憋笑'], 混: ['憋笑', '坏笑', '疑惑', '得意', '怔', '愣', '笑眼', '平静'] };
const dim = (c) => { c.key({ dir: [-0.6, 0.6, -0.5], col: 0x8fb4ff, int: 0.12 }); c.fill({ col: 0x3a5a8a, int: 0.05 }); c.hemi({ sky: 0x3a5a90, gnd: 0x141820, int: 0.05 }); c.rim({ col: 0x9cc4ff, int: 0.35, dir: [-0.5, 0.5, -0.7] }); c.env('studio', 0.02); };
const COND = { 正: {}, 斜: { az: 34 }, 低头: { pitch: 22, az: 12, el: 3 }, 仰头: { pitch: -20, az: 16, el: -8 }, 倒挂: { flip: 180, az: 20 }, 暖: { az: 24, light: 'day' }, 冷: { az: 24, light: 'night', look: 'lu' }, 眼: { az: 18, light: 'dim', look: 'bagua' } };
for (const [g, list] of Object.entries(SETS)) for (const k of g === '新' ? [1, 0.5] : [1]) for (const [q, o] of Object.entries(COND)) L.shots.push(S((k < 1 ? '半' : '表') + g + ':' + q, (t, u, c) => {
  c.set('caststudio'); const X = 0.62, Y = 0.56; list.forEach((m, i) => { const w = c.actor('wkD', i ? 'b' + i : '').look(o.look || 'shihou').at(0, 0, 0).face(o.az || 0).pose('stand').mood(m, k).alive(0); if (o.pitch) w.head({ pitch: o.pitch }); if (o.flip) w.tilt([0, 0, o.flip]); if (o.light === 'dim') w.u('uEye', 0.3).u('uCore', 1); if (o.look === 'bagua') w.u('uSoot', 0.35); const e = w.point('eye').clone(); w.at(((i % 4) - 1.5) * X - e.x, 1.6 - Math.floor(i / 4) * Y - e.y, (o.flip ? 1 - Math.floor(i / 4) : Math.floor(i / 4)) * 0.5 - e.z); });
  const F0 = 9, d = 0.57 / Math.tan((F0 * D) / 2), el = (o.el || 0) * D; c.cam([0, 1.29 + d * Math.sin(el), d * Math.cos(el)], [0, 1.29, 0], F0); c.shadow([0, 1.3, 0], 1.5); c.clip(1, 300); if (o.light === 'dim') dim(c); else if (o.light) LIGHTS[o.light](c); else { c.key({ dir: [0.8, 0.75, 0.55] }); c.fill({ dir: [-0.5, 0.3, 0.8] }); }
}));
// 鬓：侧脸暖、背后冷（6-9 捧桃的光），看耳前到鬓角那一片毛
for (const [q, az, look] of [['鬓', -48, 'bagua'], ['鬓2', -75, 'bagua'], ['鬓3', 52, 'lu']]) L.shots.push(S(q, (t, u, c) => { const w = get(c, look).mood('心疼').alive(0).head({ pitch: 10 }); if (look === 'bagua') w.u('uSoot', 0.35).u('uCore', 0.3); near(c, w, 0.17, az, -4); LIGHTS.night(c); const p = w.point('chest'); c.light(0, [p.x, p.y, p.z + 0.42], 0xfff0d0, 1.6, 3); }));
// 动作：咽一下、松一口气（--frames 咽:9 看过程）；面光0 / 1 / 2 夜里关掉、自动、再硬加一点
L.shots.push({ ...S('咽', (t, u, c) => { const w = get(c, 'dasheng').alive(0).mood('平静').mood('听懂了', Math.min(1, t / 0.5)); w.gulp(t - 0.55); near(c, w, 0.17, 28, -4); LIGHTS.day(c, w); }), dur: 1.3 });
L.shots.push({ ...S('松', (t, u, c) => { const w = get(c, 'lu').alive(0).mood('听懂了').relief(t); near(c, w, 0.3, 18, 0, -0.1); LIGHTS.day(c, w); }), dur: 2.6 });
for (const [q, a] of [['面光0', [0]], ['面光1', [1]], ['面光2', [1, 0.08]]]) L.shots.push(S(q, (t, u, c) => { const w = get(c, 'dasheng').mood('平静').alive(0).u('uEye', 0.3); w.faceLight(...a); near(c, w, 0.3, 18, 0, -0.1); dim(c); }));
export default L;
