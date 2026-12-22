// 尾声（上）　五百年：8-1 至 8-4。松开的手，回来的光。暖意一点点回来，但比第一幕沉
import * as THREE from 'three';
import { V, at, kf, hit, win, lerp, clamp, smooth, wob, hash } from '../lib/util.js';
import { defineFx } from '../engine/registry.js';
import { fx } from '../engine/mat.js';
import { lamps } from '../sets/kit/lamp.js';
import { goldLine } from '../sets/kit/jinxian.js';
import { WX } from '../sets/kit/wuxingshan.js';
import { stoneSkin } from '../sets/wuxing.js';
import '../sets/huaguo.js';
import '../sets/pantao.js';
import '../sets/longgong.js';
import '../sets/yinzhi.js';
import '../fx/index.js';
import '../cast/foshou.js';
import '../cast/xiaohou.js';
import '../cast/houqun.js';
import '../cast/pangma.js';
import '../cast/baima.js';
import '../cast/tangseng.js';
import '../cast/longwang.js';
import '../cast/wukong.js';
import { wk, idle, blink, cv, mixCam, bareHands, BITE, ORANGE, ORANGE_LIT } from './common.js';

// ———————————————————————————————— 本幕的小道具
/** 8-1 远处黑里隔几年亮一颗的桃核灯。set({ items:[[x,y,z]…] 由机位定一次就不再动, k:[0..1…] }) */
defineFx('a8_he', () => {
  const root = new THREE.Group(); let L = null;
  return { root, set({ items, k }) { if (!L) { L = lamps({ items: items.map((p, i) => ({ p, s: 2.3 + 0.7 * hash(i + 4), tint: ['bai', 'qing', 'fen'][i % 3], len: 34 + 14 * hash(i + 9), w: 6 + 3 * hash(i + 2) })), twig: false, cone: true, detail: 0 }); root.add(L.root); } L.set({ k: 1.25, cone: 1.1, breath: 0.25, each: (i) => k[i] ?? 0 }); } };
});
/** 芽尖飘走的那粒小光：核是一点白热，外头一层橘红。set({ p, r 米, k, halo 晕是核的几倍 }) */
defineFx('a8_guang', () => {
  const bill = 'uniform float uR; ', vs = 'vec3 rt=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]), u1=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]); p=(rt*position.x+u1*position.y)*uR;';
  const m = fx({ fog: 0, uniforms: { uR: { value: 1 }, uH: { value: 9 } }, vdecl: bill, decl: 'uniform float uH;', vs, fs: 'float r=length(vUv-.5)*2.; float c=r*uH; col=vec3(1.,.72,.42)*3.2*exp(-c*c*1.1)+vec3(1.,.195,.045)*(exp(-c*.85)*1.3+exp(-r*3.2)*.16)*(1.-smoothstep(.6,1.,r)); a=1.;' });
  const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); q.frustumCulled = false; q.renderOrder = 12;
  return { root: q, set({ p, r = 0.004, k = 1, halo = 12 }) { q.position.copy(p); q.visible = k > 0.003; m.uniforms.uR.value = r * halo; m.uniforms.uH.value = halo; m.uniforms.uK.value = k; } };
});
/** 金箍棒变成的那道金线（近处用）。参数同 goldLine */
defineFx('a8_jinxian', () => { const g = goldLine({ order: 13 }); return { root: g.root, set: (o) => g.set(o) }; });

// ———————————————————————————————— 本幕公用
const LANTERN = 0xffe2b0; // 和尚的灯笼：米黄偏白，不许偏橙
/** 画面上的一点（x、y 是 -1..1）在离镜头 d 米处的世界坐标。相机已经摆好再调 */
const scr = (m, x, y, d) => { const p = V(...m.p), f = V(...m.l).sub(p).normalize(), r = V().crossVectors(f, V(0, 1, 0)).normalize(), u = V().crossVectors(r, f), h = Math.tan((m.fov * Math.PI) / 360) * d; return p.addScaledVector(f, d).addScaledVector(r, x * h * 2.2).addScaledVector(u, y * h); };

// ———————————————————————————————— 8-1
/** 七颗核亮起的时刻：吃桃那段“叮”的节奏（BITE 的第 1.5、2.75、3.5、5.5、6、6.5、7 拍）放慢约两倍半，一拍 1.15 秒 */
const HE = BITE.filter((e) => e[1] === '叮').map((e) => 0.95 + (e[0] - 1.5) * 1.15); // 0.95 2.39 3.25 5.55 6.13 6.70 7.28
const HE_AT = [[0.80, 0.56, 560], [-0.20, 0.50, 640], [0.62, 0.20, 480], [-0.86, 0.24, 520], [0.93, 0.12, 620], [-0.34, 0.86, 700], [0.60, 0.88, 600]];

/** 三茬小猴子各在什么时候跑进来 */
const KIDS = [0.75, 1.95, 3.10];
/** 左上那根银枝：[画面横, 画面竖, 离镜头几米] */
const ROAD = [[-1.15, 0.52, 108], [-0.95, 0.60, 102], [-0.78, 0.64, 98], [-0.60, 0.645, 95], [-0.40, 0.62, 95], [-0.12, 0.60, 100]];

// ———————————————————————————————— 8-3 与 8-4 开头共用的那只手（微距，单位是米）
/** open：五指各自张开多少 [拇,食,中,无名,小]；strain 使劲时的抖；curl 食指轻轻勾一下 */
function stoneHand(c, s, t, { open, strain = 0, curl = 0 }) {
  const lp = (p, q, k) => p.map((v, i) => lerp(v, q[i], k)), o = open;
  const h = c.actor('foshou', '石手').scale(0.2).pose('fist').pose5({ pinky: lp([90, 104, 66], [16, 24, 14], o[4]), ring: lp([90, 106, 66], [12, 20, 12], o[3]), mid: lp([90, 106, 66], [9, 17, 10], o[2]), index: lp([92, 106, 66], [6 + 16 * curl, 14 + 26 * curl, 8 + 16 * curl], o[1]), thumb: lp([50, 50, 60], [0, 10, 12], o[0]), oppose: lerp(-28, 0, clamp((o[0] - 0.55) / 0.45)), hollow: 10 }).breathe(t * 9, strain); stoneSkin(h, { moss: 1, dust: 1, line: 0.12, crack: 0.3 });
  h.aim([0.93, 0.06, 0.36], [-0.20, 0.80, 0.56]).palmAt(s.anchors.pit.clone().add(V(-0.004, -0.013, -0.006))); return h;
}
const SPROUT = { size: 0.036, rot: [0.85, 0.25, 1.35], up: [0.05, 1, 0.22] };
/** 8-3、8-4 微距里他两眼正中的位置，脸朝镜头右边一点 */
const EYE3 = V(-0.215, 0.040, -0.20), FACE3 = { sc: 1.1, yaw: 24, roll: 6, k: 1.1, beam: 0, spot: 0, glow: 0.10, len: 0.4, dark: 0.93, turn: 0.10, lips: -0.45 };
/**
 * 石缝里的他（8-2、8-3、8-4 开头同一个人，不再是黑里两只没有主的眼睛）：真的脸，落满石粉，黑里只看得出眉弓、鼻梁和弯弯的眼睑；眼光用全片同一种。
 * E 两眼正中（世界），yaw 脸朝哪边（度），open 睁开几成，look 看着哪儿（世界点），warm 眼睛里的笑意，k 眼光，len 眼光走多远
 */
function inside(c, key, E, { sc = 1.1, yaw = 20, pitch = 0, roll = 0, open = 1, look, warm = 0.3, k = 1, beam = 0.5, spot = 0.4, glow = 0.3, len = 2.4, dark = 0.8, turn = 0.35, lips = 0 } = {}) {
  const w = wk(c, '8-3', key).look('bare').u('uSoot', 0).u('uDust', 0.45).scale(sc).face(yaw).pose('squat').mood('平静').mood('释然', 0.45 + 0.4 * warm).alive({ blink: 0, breathe: 0.6, drift: 0.4 });
  w.hide(...['trunk', 'f_trunk', 'hand', 'foot', 'tail', 'nail', 'f_hand', 'f_tail'].filter((q) => w.parts?.[q] || w.strands?.[q])).vis(['torso', 'f_torso'], true); // 黑里只留一张脸和一点肩膀
  w.expr({ blink: 1 - open, wide: 0.25 * open, smile: lips }).lean([0, 0, 0]).spine([-14, 0, 0]).head({ pitch, roll }); if (look) w.gaze(look, 1, { head: turn, chest: 0 }); w.at(0, 0, 0); for (let i = 0; i < 2; i++) w.at(w.w.p.clone().add(E.clone().sub(w.point('eye'))));
  w.tint(0x0b0604, dark); for (const q of ['eyeL', 'eyeR']) { const m = w.parts[q]?.material?.userData.u?.uTint; if (m) m.value.w = 0.25; }
  w.u('uEye', 0.34 * open * k).u('uCore', 1).u('uSpark', 0.22); if (open * k > 0.01) c.fx('yanguang', { from: w, to: look, k: open * k, beam, spot, glow, len }); return w;
}

export default {
  // 8-1　五百年是一只猴子每天坐在同一个地方。远近全都钉死，只有光影和季节在跑；他老了，镜头才极慢地走到他跟前
  //  0–0.8      头一夜：小猴坐着看那盏灯，小胖马趴在旁边                          左前的小猴
  //  0.5–5.2    三轮四季，每一轮只让一样东西看得清：头一轮是花（到 1.1），第二轮是叶（2.1–2.8），第三轮是雪（3.7–4.5），雪化了就是满树的花
  //             他换一个姿势就是好些年：抱膝、托腮、打盹、挠头、又托腮。2.8 秒刚见白毛，4 秒才老；马一年比一年圆。日子越过越慢，不是一下子刹住
  //             三茬小猴子跑进来闹一阵，又跑出去。山和灯一动不动                     他的背影在变，灯没变
  //  0.95 起    远处黑里亮起第一颗，之后按吃桃的节奏东一颗西一颗（HE）
  //  2.9–6.4    推近，慢得几乎不觉得：远处的山、灯、星钉在画面上不动，只有他越来越近
  //  4.2–6.0    “这盏灯，没走。”雪还在落。口型是他的：原来讲故事的就是他             他的脸
  //  5.6–8.5    左上那根银枝上，有人提着灯笼、牵着马，一步一步走过来。6.2 他先眼睛、后头，转过去看   左上角
  '8-1': (t, u, c) => {
    const L1 = c.line(1), stop = L1.at + 0.1, y = at(t, 0.5, 4.8), old = y ** 1.35, fly = win(t, 0.45, stop + 0.3, 0.35, 0.9), pass = win(t, 0.3, 5.3, 0.3, 0.5);
    const se = kf(t, [[0.5, 0.15], [1.10, 0.42, 'in'], [1.50, 2.0, 'lin'], [1.75, 3.0, 'lin'], [2.0, 4.6, 'lin'], [2.15, 5.55, 'out'], [2.80, 6.30, 'lin'], [3.05, 7.1, 'lin'], [3.35, 8.8, 'lin'], [3.62, 10.35, 'out'], [4.45, 11.35, 'lin'], [5.20, 12.15, 'io']]);
    const s = c.set('huaguo', { mode: 'lamp', years: 0.25 + 0.40 * y, season: se, sunR: 2.3, twig: 0, key: false }), a = s.anchors.seat, K = V(a.x + 0.45, a.y + 0.22, a.z + 0.05);
    const p = [K.x + 0.66, K.y + 0.34, K.z + 1.14], cam = { p, l: [p[0] - 0.10, p[1] + 0.20, p[2] - 1], fov: 53 };
    // 推近：镜头只沿着“他的头 → 镜头”那条线走，朝向不变，所以远处的一切在画面上纹丝不动
    const near = at(t, 2.9, 6.4), hd = V(K.x + 0.02, K.y + 0.40, K.z + 0.05), P1 = hd.clone().add(V(...p).sub(hd).multiplyScalar(lerp(1, 0.60, near))), C = { p: P1.toArray(), l: [P1.x - 0.10, P1.y + 0.20, P1.z - 1], fov: 53 }; cv(c, C); c.clip(0.08, 2500);
    // —— 山：苔、雪、秋色跟着季节走，位置一毫米不动
    const sq = se % 4, sw = clamp(1.3 - Math.min(Math.abs(sq - 3), 4 - Math.abs(sq - 3)) * 1.3), aw = clamp(1.2 - Math.abs(sq - 2.1) * 2.0), fw = clamp(1.2 - Math.min(sq, 4 - sq) * 1.3) * (1 - at(t, 1.0, 1.4)), h = c.actor('wuxingshan').stand().age({ moss: at(t, 0.5, 4.6), snow: sw, autumn: aw, heat: 0.10 * (1 - at(t, 0.3, 2)), pines: at(t, 0.8, 4.8) }), LP = h.point('lamp').clone();
    h.lamp(0.8, { r: 0.040, at: LP, halo: 13 }); s.set({ sunAt: LP, orb: false }, c); c.fx('wuxing_yun', { k: 0.42, fall: at(t, 2.0, 4.8) * (1 - 0.8 * sw), amb: 0.6 }); c.rays(LP, 0.10, [1, 0.42, 0.16], 0.95, 1.4); c.fog({ dens: 0.0009, sun: [0.07, 0.035, 0.03] }); const calm = at(t, stop - 0.3, stop + 0.5); c.fill({ dir: [-0.4, 0.35, 0.8], col: 0x9a9ca4, int: lerp(0.95, 0.62, calm) });
    // —— 日影飞转：灯不动，动的是云影
    const f = 24 * at(t, 0.45, stop + 0.3, 'inOut'), cloud = 1 - fly * 0.55 * smooth(0.5 + 0.5 * Math.sin(f * 1.7)); c.key({ dir: [0.62 + 0.55 * Math.sin(f) * fly, 0.72, -0.42 + 0.30 * Math.cos(f) * fly], col: 0xffac74, int: 3.1 * cloud * (1 - 0.35 * calm) }); c.shadow([K.x + 0.6, 0.6, K.z - 0.6], lerp(4.2, 3.2, near));
    // —— 他：一天一个姿势，换姿势只用一眨眼的工夫
    const x = c.actor('xiaohou').at(K).face([K.x + 2.6, 0, K.z + 2.0]).pose('houSit').age(old).alive({ blink: 0 }), LK = V(K.x + 2.2, K.y + 1.75, K.z + 0.75);
    x.mood('盼').mood('老', at(t, 2.6, 3.8)).gaze(LK, 0.9);
    const T = [0.80, 1.45, 2.10, 2.75, 3.35, 3.92], D = (i) => at(t, T[i], T[i] + 0.16) * (1 - at(t, T[i + 1], T[i + 1] + 0.18));
    const chin = (k, s2 = 'R') => x.arm(s2, { space: 'head', p: [0.18, -0.95, 0.62], pole: [0.7, -1, 0.3], fingers: [-0.2, 0.8, 0.1], palm: [-0.5, 0.2, -0.8], hand: 'relax' }, k);
    let k; if ((k = D(0)) > 0) x.pose('houHug', k).gaze(LK, 0.9 * k); if ((k = D(1)) > 0) chin(k); if ((k = D(2)) > 0) x.pose('houHug', k).head({ pitch: 26 * k, roll: 12 * k }).mood('睡', k); if ((k = D(3)) > 0) x.arm('L', { space: 'head', p: [0.75, 0.55, 0.1], pole: [1, 0.2, 0], fingers: [-0.7, 0.3, 0], palm: [-0.6, -0.6, 0], hand: 'claw' }, k).head({ roll: -10 * k }); if ((k = D(4)) > 0) chin(k, 'L').head({ roll: 7 * k });
    x.u('uFrost', 0.5 * sw * pass);
    // 静下来以后：吸一口气，说话，呼出去；嘴角慢慢松开；再转过脸去看那个走来的人，眼睛先到
    const br = win(t, L1.at - 0.45, L1.at + 0.5, 0.4, 0.5), out = win(t, L1.end, L1.end + 1.3, 0.35, 0.9), e1 = at(t, 6.12, 6.34), see = at(t, 6.22, 7.05), LT = V(K.x - 1.25, K.y + 1.05, K.z + 1.30); x.breathe?.(1 + 2.2 * br); x.spine([-4 * br + 3 * out, 0, 0]).expr({ blink: Math.max(blink(t, 0.62), blink(t, L1.at - 0.12, 0.2), blink(t, 5.02, 0.2), blink(t, 6.20, 0.22), blink(t, 7.55, 0.24)), smile: 0.30 * at(t, L1.end - 0.3, L1.end + 0.3) + 0.25 * at(t, 7.1, 7.9), brow: 0.25 * at(t, 6.5, 7.1) });
    if (t > stop - 0.2) c.say(x, '旁白'); x.gaze(LT, see, { head: 0.86, chest: 0.12 }).head({ yaw: 0, roll: -5 * win(t, 6.3, 7.6, 0.4) + 4 * win(t, L1.at + 0.7, L1.end + 0.4, 0.4) }); if (e1 > 0 && see < 1) x.eyeAdd?.(-14 * e1 * (1 - see), 0);
    const e0 = x.point('eye').clone(); c.focus(e0, lerp(0.10, 0.16, near) * (1 - 0.75 * at(t, 5.7, 6.7))); c.post({ sat: lerp(0.95, 0.86, calm) }); c.light(2, [K.x + 1.3, K.y + 1.6, K.z - 1.6], 0xffb888, 1.6, 0); c.light(1, [e0.x + lerp(0.55, 0.10, see), e0.y + lerp(0.35, 0.16, see), e0.z + lerp(0.55, 0.80, see)], 0xffa870, 0.75 + 0.35 * calm - 0.30 * see, 0);
    // —— 马：趴在老地方，一年比一年圆
    // 他开口时它也困了：眼皮沉一半，停一停，撑一下，再合上；头跟着点一点，耳朵慢慢垂。自带的眨眼关掉，免得正好撞在这几拍上
    { const nod = kf(t, [[4.85, 0], [5.55, 0.40, 'io'], [5.80, 0.40, 'lin'], [6.10, 0.26, 'io'], [7.15, 1, 'io']]), lid = kf(t, [[4.7, 0.30], [5.35, 0.52, 'io'], [5.72, 0.56, 'lin'], [6.0, 0.40, 'io'], [6.75, 1, 'io']]), hx = K.x + 2.45, hz = K.z - 3.1;
      c.actor('pangma').scale(0.70).at(hx, s.height(hx, hz), hz).face(-56).pose('lie').pose('sleep', nod).pose({ neck: [66, -12, 6], head: [-34, -6, 6] }, nod).alive({ blink: 0 }).mood('平静').mood('睡', at(t, 4.9, 7.0, 'io')).expr({ lid, blink: Math.max(blink(t, 0.25, 0.2), blink(t, 1.7, 0.2), blink(t, 3.3, 0.2), blink(t, 4.35, 0.2)) }).fat(y).pulse(t, 0.45, 0.32, 13, 2.2).ground(s.height, { shade: 0.9, glow: 0.35 }).lamp(c, 0, 0.5); }
    // —— 三茬小猴子：跑进来，闹一阵，又跑出去。跑得快，是因为日子过得快
    const q = c.fx('houqun', {}); for (let g = 0; g < 3; g++) { const T0 = KIDS[g], z = (t - T0) / 1.18; if (z < 0 || z > 1) continue; q.free(5, (i, o, r) => {
      const c0 = V(K.x + 1.15 + 1.5 * r(1), 0, K.z - 0.55 - 1.5 * r(2)), A = V(K.x + 5.2, 0, K.z - 1 - 2 * r(3)), B = g === 1 ? V(K.x - 2.2, 0, K.z - 3.6 - r(4)) : V(K.x + 5.6, 0, K.z - 0.2 - 2.5 * r(5)), i1 = clamp(z / 0.30 - 0.12 * r(6)), o1 = clamp((z - 0.68) / 0.32 - 0.1 * r(7)), P = o1 > 0 ? c0.clone().lerp(B, o1) : A.clone().lerp(c0, i1), M = o1 > 0 ? B.clone().sub(c0) : c0.clone().sub(A), run = i1 < 1 || o1 > 0;
      if (o1 >= 1 || i1 <= 0) return false; o.pos = [P.x, s.height(P.x, P.z) + (run ? 0 : 0.35 * Math.abs(Math.sin((z * 9 + r(8)) * 3.14)) * (i % 2)), P.z]; o.scale = 0.72; o.yaw = (Math.atan2(M.x, M.z) * 180) / Math.PI + (run ? 0 : 240 * z * (r(9) - 0.5)); o.clip = run ? 'run' : ['jump', 'tumble', 'cheer', 'scratch', 'jump'][(i + g) % 5]; if (run) o.dist = M.length() * (o1 > 0 ? o1 : i1); else o.rate = 2.2;
    }); }
    q.frost(0.5 * sw * pass);
    // —— 花、叶、雪从身边掠过：每一样都有一轮走得慢，看得清
    const by = [K.x + 0.6, 1.0, K.z - 0.2]; if (fw * pass > 0.02) c.fx('petals', { pos: by, area: [6, 3, 4], n: 150, k: fw * pass, wind: 1.1, size: [0.022, 0.045] }); if (sw * pass > 0.02) c.fx('snow', { pos: by, area: [6, 3, 5], n: 900, k: sw * pass, wind: 1.6, size: [0.010, 0.024] }); if (aw * pass > 0.02) c.fx('leaves', { pos: by, area: [6, 3, 4], n: 110, k: aw * pass, wind: 1.6 });
    // —— 远处的核：亮的那一下先冲过头，再稳下来。有声音的七颗之外，更远处还零零碎碎亮了些小的
    c.fx('a8_he', { items: HE_AT.map((q2) => scr(cam, ...q2)), k: HE.map((a0) => at(t, a0, a0 + 0.10, 'out') * (1 + 1.1 * hit(t, a0 + 0.08, 4))) }); HE.forEach((a0, i) => { const g = hit(t, a0, 3.2); if (g > 0.01) c.fx('lidian', { key: 'he' + i, p: scr(cam, HE_AT[i][0], HE_AT[i][1], HE_AT[i][2] - 6), col: [0xffefc4, 0xb9e6df, 0xffc3d0][i % 3], k: 1.3 * g, px: 15 }); });
    // —— 左上：银枝弯向五行山，一个提灯笼的人牵着马走来。真站在枝上，放大到剪影认得出
    const g = at(t, 5.3, 6.0), wk1 = at(t, 5.2, 9.4, 'lin'); if (g > 0) {
      const B = c.fx('huaguo_yinzhi', { pts: ROAD.map((q2) => scr(cam, ...q2).toArray()), k: 0.7 * g, r: 0.42 }), Z = 5.2, LEN = B.at(0.34).distanceTo(B.at(0.44)) / 0.10, dst = 1.15 * Z * (t - 5.2), u0 = 0.42 + dst / LEN, P = B.at(u0), Q = B.at(u0 + 0.02), H2 = B.at(u0 - (2.35 * Z) / LEN), yaw = (Math.atan2(Q.x - P.x, Q.z - P.z) * 180) / Math.PI;
      const m = c.actor('tangseng', '远').hat('wear').scale(Z).at(P).turn(yaw).stroll(dst).lantern({ side: 'L', lit: at(t, 5.6, 5.9), swing: 0.6 }), hm = c.actor('baima', '远马').scale(Z).at(H2).turn(yaw).walk(dst); hm.rein?.(m.point('handL'), 0.2);
      const l = m.lampAt(); c.fx('huaguo_dian', { p: l, r: 3.4, k: 0.8 * at(t, 5.6, 6.0), col: [1, 0.76, 0.38] }); c.light(3, l.clone().add(V(0, 1, 4)), LANTERN, 260 * at(t, 5.6, 6.0), 30); if (t < 5.35) m.root.visible = hm.root.visible = false; }
  },

  // 8-2　和尚敲了一扇热的门。先给山有多大、人有多小；之后全在石缝前，像邻居隔着门说话
  //  0–0.74     大远景：一面岩壁，右下角一盏灯牵着白马走来，灯光一路洒在地上、舔着山脚      那盏灯
  //  0.74–1.3   切近：手掌贴上石头。“这山，”——烫                                   手
  //  1.3–3.4    猛缩回来，甩一下，看看手心，“怎么是热的？”凑到嘴边吹                  他的脸：好奇 → 烫
  //  2.95–3.7   黑里有张脸，眼睛慢慢睁开。他还在吹，没看见；马先看见，耳朵竖起来         眼睛
  //  3.4–4.6    “里头有人。”和尚的嘴还撅着，停住，眼珠先转过去                         愣
  //  4.7–6.3    他不怕，弯腰把灯笼搁下，蹲成一样高，“不出来走走？”镜头跟着他低下来，整只灯笼落在两人当中  不怕了
  //  6.3–6.9    两只手摸了摸那只烫过的手，等他答
  //  6.9–9.2    “一走，”眼睛看着他，带着点笑；“家里就黑了。”眼睛滑到右下，家的方向；和尚抬头看山顶那点光
  //  9.2–10     看回来，懂了，心软了
  '8-2': (t, u, c) => {
    const [L0, L1, L2, L3] = [0, 1, 2, 3].map((i) => c.line(i)), cut = L0.at - 0.06, s = c.set('wuxing', { mode: t < cut ? 'far' : 'near', heat: 0.5 }), C = s.cams['8-2'], A = s.anchors, E = A.eyes, m = c.actor('tangseng', t < cut ? '远' : '唐僧').hat('back'), hm = c.actor('baima', t < cut ? '远马' : '白马').alive(0.6);
    if (t < cut) {
      const F = A.farMonk, Z = 2.5, go = 3.0 * (t - cut), x = F.x - 3.2 + go * -1, hx = x + 2.5 * Z; c.view(C.a, C.a2, at(t, -0.5, 2, 'lin')).hand(0.02, 0.3); c.clip(1, 900);
      m.scale(Z).at(x, s.GY(x, F.z) - 0.2, F.z).face(-90).stroll(go + 20).lantern({ side: 'L', lit: 1 }); hm.scale(Z).at(hx, s.GY(hx, F.z) - 0.2, F.z - 0.6).face(-90).walk(go + 20); const L = m.lampAt();
      c.light(0, L.clone().add(V(-1.5, 1.6, 3.5)), LANTERN, 150, 26).light(1, L.clone().add(V(-7, 3.5, -17)), 0xffcf90, 520, 46); // 一团光洒在脚前的地上，一团舔着山脚的石头：灯走到哪儿，山就亮到哪儿
      c.fx('denglong', { pos: L.clone().add(V(0, -0.22, 0.05)), k: 1.6, h: 0.9 }); c.key({ dir: [0.92, 0.42, 0.30], col: 0x93acdf, int: 1.5 }); c.shadow([5, 28, 0], 62); c.fadeIn(0.15); return;
    }
    const near = at(t, L1.end + 0.05, L2.end + 0.2, 'io'), cam = mixCam(mixCam({ p: [0.42, 1.24, 4.9], l: [0.56, 1.20, 0], fov: 19 }, { p: [0.36, 1.23, 4.75], l: [0.46, 1.19, 0], fov: 18.6 }, at(t, cut, L1.end, 'lin')), mixCam({ p: [0.10, 0.90, 4.5], l: [0.17, 0.62, 0], fov: 21 }, { p: [0.09, 0.90, 4.2], l: [0.16, 0.63, 0], fov: 20.5 }, at(t, L2.end, c.dur, 'lin')), near); cv(c, cam); c.hand(0.004, 0.4); c.clip(0.2, 300);
    const P = V(A.touch.x, A.touch.y, s.wallZ(A.touch.x, A.touch.y)), set = at(t, L1.end + 0.05, L2.at + 0.05), LA = V(A.lamp.x - 0.10, A.lamp.y, 0.72), sq = at(t, L2.at - 0.05, L2.at + 0.6), put = L2.at + 0.02, EY = V(E.x + 0.04, E.y - 0.13 * near, E.z + 0.10);
    // —— 和尚
    m.at(A.monk).face(V(E.x - 1, 0, A.monk.z + 0.45)); if (t < L1.at + 0.75) m.scald(kf(t, [[cut - 0.4, 0.12], [cut + 0.02, 0.30], [L0.at + 0.42, 0.42, 'lin'], [L0.at + 0.54, 0.49], [L0.at + 1.55, 0.53, 'lin'], [L0.at + 1.9, 0.66], [L1.at + 0.1, 0.86, 'lin']]), P, { n: [0, 0, 1], side: 'R' }); else m.blow('R', 1 - at(t, L1.at + 0.75, L1.end), 0);
    if (set > 0) m.pose('sengSet', set * (1 - sq)).pose('sengSquat', sq); t > put ? m.lantern({ at: LA, yaw: 120, lit: 1 }) : m.lantern({ side: 'L', lit: 1, swing: 0.3 + 0.6 * hit(t, L0.at + 0.5, 2) }).hold('gan', 'L');
    const rub = win(t, L2.end + 0.1, L3.at + 0.7, 0.35, 0.5), up = win(t, L3.at + 1.30, L3.end + 0.22, 0.32, 0.36); if (rub > 0) { m.arm('R', { space: 'mid', p: [0.05, -0.42, 0.42], pole: [1, -0.6, 0], fingers: [-0.5, 0.2, 0.8], palm: [-0.2, 0.9, 0.1], hand: 'relax' }, rub).arm('L', { space: 'mid', p: [0.05 + 0.03 * Math.sin(t * 8), -0.36, 0.46], pole: [1, -0.6, 0], fingers: [-0.8, 0, 0.5], palm: [0.1, -0.95, 0], hand: 'relax' }, rub); }
    // 脸：愣住 → 不怕了，眉毛一抬，像跟邻居打招呼 → 听见“家里就黑了”，嘴边的笑停住，眉心往上一软 → 看回来，眼睛弯了
    const soft = at(t, L3.at + 1.0, L3.at + 1.7), glad = at(t, L3.end + 0.05, L3.end + 0.5);
    m.gaze(V(E.x - 0.2, E.y - 0.1 - 0.06 * near, A.monk.z + 0.42), at(t, L1.at + 0.18, L1.at + 0.55)).gaze([E.x - 0.2, 3.4, A.monk.z + 1.3], up, { head: 0.6 });
    m.mood('愣', at(t, L1.at + 0.1, L1.at + 0.3) * (1 - at(t, L1.end, L1.end + 0.5))).mood('问', win(t, L2.at - 0.3, L2.end + 0.5, 0.25, 0.4)).mood('好奇', 0.45 * win(t, L2.end + 0.2, L3.at + 1.2, 0.3, 0.4)).mood('想你', soft * (1 - 0.35 * glad)).mood('温和', 0.55 * glad).expr({ open: 0.35 * (1 - at(t, L0.at + 0.4, L0.at + 0.5)) + 0.4 * at(t, L1.at + 0.15, L1.at + 0.4) * (1 - at(t, L1.end + 0.4, L2.at)), blink: Math.max(blink(t, L1.end + 0.12), blink(t, L2.end + 0.5), blink(t, L3.at + 1.12), blink(t, L3.end + 0.12, 0.24)) }); m.head({ roll: -5 * win(t, L2.at + 0.2, L3.at + 0.4, 0.4) + 5 * glad }); c.say(m, '唐僧');
    // —— 马：先看见的是它
    const hx = 2.82; hm.at(hx, 0.4 * s.GY(hx * 1.3 + 9, 0.4) - 0.02, 0.28).face(-96).pose('stand').pose('follow', 0.5).mood('温顺').mood('留神', at(t, L1.at - 0.25, L1.at) * (1 - at(t, L2.end, L2.end + 1))).gaze(E, 0.5 * at(t, L1.at - 0.3, L1.at + 0.1)).head({ pitch: -7 * at(t, L1.at - 0.28, L1.at + 0.05) * (1 - near) + 4 * near + wob(t * 0.6, 5) * 2.5, yaw: wob(t * 0.5, 8) * 3 }); hm.rein(m.point('handR'), 0.16);
    // —— 他：睁得慢，像屋里有人应门；答话时眼睛里有笑，说到家，眼睛滑过去看
    const op = kf(t, [[L1.at - 0.55, 0], [L1.at - 0.15, 0.30, 'io'], [L1.at + 0.05, 0.36, 'lin'], [L1.at + 0.5, 0.95, 'io']]), bl = Math.max(blink(t, L1.end + 0.22), blink(t, L2.at + 0.85), blink(t, L3.at - 0.18), blink(t, L3.at + 1.05), blink(t, L3.end + 0.36, 0.22)), home = win(t, L3.at + 1.0, L3.end + 0.2, 0.3, 0.35), eye = m.point('eye').clone(), wm = 0.35 + 0.65 * win(t, L2.at + 0.4, L3.at + 1.4, 0.5, 0.6) + 0.25 * at(t, L3.end, c.dur);
    const w = inside(c, '石缝', EY, { sc: 1.0, yaw: 44, pitch: -2 * near, roll: 5 * win(t, L2.at + 0.6, L3.at + 0.9, 0.5) - 3 * home, open: Math.max(0, op * (1 - bl)), look: eye.lerp(V(1.3, 0.25, 1.9), home), warm: wm, k: 0.9, beam: 0.35, spot: 0.35, glow: 0.35, len: 1.5, dark: 0.80 }); c.say(w, '悟空');
    // —— 光：灯笼照着两个人当中那块地、照着石缝的边；他脸上只沾到一点
    m.lamp(c, 0, lerp(0.55, 1.25, near)); c.light(1, [EY.x + 0.42, EY.y - 0.20, EY.z + 0.55], 0xffb070, (0.05 + 0.07 * near) * at(t, L1.at - 0.5, L1.at + 0.5), 1.2).light(2, [-2.2, 1.6, 1.6], 0x7fa4e0, 0.55); c.key({ dir: [-0.40, 0.50, 0.75], col: 0x9ab4e6, int: 0.95 }); c.light(3, [-0.05, lerp(1.35, 0.70, near), 1.5], LANTERN, lerp(1.1, 1.3, near), 0); c.post({ exposure: 1.22, mblur: 0.5 }); c.shadow([0.6, 0.9, 0.4], 2.6); c.focus(m.point('eye'), 0.10);
    c.fx('motes', { pos: [0.2, 1, 1], area: [2.4, 1.6, 1.4], n: 70, colors: [0xffe8c0, 0xb0a890, 0x403830], int: 0.35, size: [0.003, 0.008] });
  },

  // 8-3　全片最后一个扣子。100 毫米微距，机位不动，只有手在动
  //  0–0.9      黑里先有一只拳头的轮廓；灯笼凑近，米黄的光从右边漫上来                 手：和石头一个颜色，有青苔
  //  0.4–1.7    “手里是什么？”缝里那张脸，一只眼睛虚着看过来
  //  2.1–2.7    “桃核。”
  //  2.8–5.0    “五百年，没敢看。”小指、无名指、中指、食指、拇指，一根一根：先绷，粘住，扯开一点，又粘住，才起来。眼睛挪开，闭上
  //  5.0–5.3    核躺在掌心，没有动静                                               核
  //  5.3        一道细缝
  //  5.45–6.3   芽弯着腰拱出来
  //  6.35       芽尖亮了，一粒米大。磬。石头退进暗处，只剩这点橘红照着掌心的纹路            芽尖
  //  6.6–8      停住看它：灯笼晃了一下（和尚先看见的）；子叶张开；背后那只眼睛这才慢慢睁开，看它
  '8-3': (t, u, c) => {
    const L = c.line(1), s = c.set('wuxing', { mode: 'macro', heat: 0.6 }), cam = s.cams['8-3']; cv(c, cam); c.hand(0.0005, 0.35); c.clip(0.05, 60); c.shadow([0, 0, 0.03], 0.17);
    const T = [L.at + 0.72, L.at + 1.12, L.at + 1.52, L.at + 1.92, L.at + 2.24], f = (a) => kf(t, [[a - 0.22, 0], [a - 0.02, -0.035, 'io'], [a + 0.10, 0.13, 'out'], [a + 0.24, 0.15, 'lin'], [a + 0.56, 1.045, 'io'], [a + 0.80, 1, 'io']]), op = [f(T[4]), f(T[3]), f(T[2]), f(T[1]), f(T[0])], sh = 0.75 * win(t, T[0] - 0.3, T[4] + 0.3, 0.2, 0.3);
    const h = stoneHand(c, s, t, { open: op, strain: sh });
    const crack = L.end + 0.35, lit = L.end + 1.395, k = kf(t, [[crack, 0], [crack + 0.14, 0.15, 'out'], [crack + 0.30, 0.24], [lit, 0.80, 'io'], [lit + 0.55, 0.93, 'out'], [c.dur + 0.2, 1, 'out']]), dim = at(t, lit - 0.25, lit + 0.35), on = at(t, lit - 0.02, lit + 0.10, 'out'), sp = c.fx('peachsprout', { pos: s.anchors.pit, k, ...SPROUT, glow: 0.22 * (1 - on) + on * (1 + 0.5 * hit(t, lit + 0.08, 4)) }), tip = sp.tip();
    // —— 光：先只有石头自己的一点余温和一道冷边；灯笼凑近了，手才有颜色
    const near = at(t, 0.05, 0.9), jolt = hit(t, lit + 0.18, 3.5) * Math.sin((t - lit - 0.18) * 17) * (t > lit + 0.18 ? 1 : 0), lp = V(lerp(0.40, 0.17, near), lerp(-0.02, 0.055, near) + 0.008 * jolt, 0.21);
    c.key({ dir: [lerp(1.2, 0.7, near), 0.75 + 0.05 * jolt, 0.6], col: LANTERN, int: (0.7 + 0.9 * near) * (1 - 0.72 * dim) }).fill({ dir: [-0.7, 0.2, 0.5], col: 0x4a5c96, int: 1.0 - 0.55 * dim }).hemi({ int: 1 - 0.6 * dim }); c.light(0, tip.clone().add(V(0, 0.004, 0.012)), ORANGE, 0.021 * on * (1 + 0.5 * hit(t, lit + 0.08, 4))).light(1, [-0.24, 0, -0.06], 0xff5a24, 0.012);
    c.light(2, lp, 0xffd690, 0.40 * near * (1 - 0.72 * dim), 0); if (on > 0) c.fx('a8_guang', { p: tip.clone().add(V(0.001, lerp(0.013, 0.003, at(t, lit + 0.25, c.dur)), 0.004)), r: 0.0021 * (0.6 + 0.4 * on), k: on * (0.9 + 0.7 * hit(t, lit + 0.08, 4)), halo: 13 });
    // —— 缝里的他：一只眼睛虚着看灯，看别处，闭上；芽尖亮了，这才敢慢慢睁开，看它
    const eo = kf(t, [[0.5, 0], [1.0, 0.62], [L.at + 1.0, 0.62, 'lin'], [L.at + 1.6, 0.40], [L.end - 0.35, 0.34, 'lin'], [L.end + 0.05, 0], [lit + 0.22, 0, 'lin'], [lit + 0.70, 0.34, 'io'], [lit + 1.25, 0.88, 'io']]), away = at(t, L.at + 1.0, L.at + 1.5) * (1 - at(t, L.end + 0.2, L.end + 0.4)), see = at(t, lit, lit + 0.2);
    const w = inside(c, '石缝', EYE3, { ...FACE3, open: eo * (1 - blink(t, L.at - 0.25)), look: V(0.45, 0.10, 0.7).lerp(V(-0.9, 0.35, 0.6), away).lerp(tip, see), warm: 0.25 + 0.5 * at(t, lit + 0.7, lit + 1.3) }); c.say(w, '悟空');
    // —— 石屑：每松开一根，落一小撮
    T.forEach((a, i) => { const q = h.point('tip' + (4 - i)); c.fx('emitter', { key: '石屑' + i, pos: [q.x - 0.012, q.y - 0.002, q.z + 0.004], shape: 'box', area: [0.022, 0.006, 0.012], at: a + 0.02, over: 0.5, until: a + 0.6, n: 46, dir: [0, -1, 0], cone: 40, speed: [0.0, 0.06], grav: 1.1, life: [0.5, 0.9], size: [0.0006, 0.0022], sprite: 'flake', add: 0, lit: 1, colors: [0x8a8478, 0x6a6458, 0x4a463e] }); });
    c.fx('motes', { pos: [0.05, 0.02, 0.05], area: [0.2, 0.1, 0.08], n: 40, colors: [0xffe8c0, 0xb0a890, 0x403830], int: 0.3 * near, size: [0.0004, 0.0011] });
    c.focus(V(0.03, 0.01, 0.07).lerp(s.anchors.pit, at(t, T[3], L.end + 0.2)).lerp(tip, at(t, crack, lit - 0.1)), 1.1);
  },

  // 8-4　日出。三次换景都藏在速度里
  //  0–1.15     还是那只手：小光从芽尖飘起来，绕着食指转了半圈，像认得他；食指跟着勾了勾；它走了   小光
  //  1.15（一跃）–3.2  五行山：光升起来，长大；五座峰一座一座让开（峰1–5）；他蜷在花心里，站起来，
  //             一节一节伸开，骨头响三下，石屑抖落                                     他
  //  3.2（拉开）–4.8  极速后拉，家成了右下一粒橘红，整棵银河树全亮着。停住            满
  //  4.8–6.2    东海：金线抽出来，海晃了晃，自己圆住；龙王按着珠冠挥爪
  //  6.2–8.5    金线飞来，他早把耳朵凑过去了。叮。掏了掏，看看指头，两只手没处放了
  '8-4': (t, u, c) => {
    const cB = 1.15, cS = 3.35, pull = 4.28, cC = 4.50, cD = 5.75, cE = 6.95;
    if (t < cB) return leave(t, c, cB); if (t < cS) return bloom(t, c, cB, cS); if (t < cC) return bloom(3.3, c, cB, cS); if (t < cD) return full(t, c, pull, cC, cD); if (t < cE) return sea(t - cD, c, cE - cD); return ear(t - cE, c);
  },
};

/** 8-4 甲：小光离开掌心 */
function leave(t, c, end) {
  const s = c.set('wuxing', { mode: 'macro', heat: 0.6 }), base = s.cams['8-3'], P = s.anchors.pit, go = at(t, 0.02, 0.35), sp = c.fx('peachsprout', { pos: P, k: 1, ...SPROUT, glow: 1 - 0.95 * go, sway: 1 + 3 * hit(t, 0.12, 4) }), tip = sp.tip().clone();
  const h = stoneHand(c, s, t, { open: [1, 1, 1, 1, 1], curl: 0.55 * win(t, 0.28, 0.85, 0.22, 0.25) }), F = h.point('tip1').clone(), ax = F.clone().sub(h.point('index1')).normalize(), sd = V().crossVectors(ax, V(0, 0, 1)).normalize(), fw = V().crossVectors(sd, ax).normalize(), C = F.clone().addScaledVector(ax, -0.012);
  // 绕指半圈：从手心这侧上来，绕到镜头前，再从外侧走
  const on = (q) => C.clone().addScaledVector(sd, 0.021 * Math.cos(q)).addScaledVector(fw, 0.021 * Math.sin(q)).addScaledVector(ax, 0.010 * (q / Math.PI)), a = at(t, 0.05, 0.38, 'io'), q = Math.PI * at(t, 0.34, 0.80, 'lin'), up = at(t, 0.74, end + 0.12, 'in3');
  const O = t < 0.36 ? tip.clone().lerp(on(0), a).add(V(0, 0.016 * Math.sin(a * Math.PI), 0)) : on(q).add(V(0.02 * up, 0.55 * up, 0)), sw = at(t, 0.92, end, 'in3');
  c.fx('a8_guang', { p: O, r: lerp(0.0030, 0.0042, at(t, 0.05, 0.6)), k: at(t, 0, 0.08), halo: 13 }); if (up > 0.001) c.fx('trail', { path: (x) => { const k = at(x, 0.74, end + 0.12, 'in3'); return on(Math.PI * at(x, 0.34, 0.80, 'lin')).add(V(0.02 * k, 0.55 * k, 0)); }, width: 0.004, hold: 0.2, head: 0, sparks: 0, col: { hot: 0xffc890, mid: ORANGE, edge: 0x802008 } });
  cv(c, { p: base.p, l: [base.l[0] + 0.01 * sw, base.l[1] + 0.30 * sw, base.l[2]], fov: 14 }); c.clip(0.05, 60); c.shadow([0, 0, 0.03], 0.17); c.key({ dir: [0.7, 0.75, 0.6], col: LANTERN, int: 1.45 }).fill({ dir: [-0.7, 0.2, 0.5], col: 0x4a5c96, int: 1.0 }); c.light(2, [0.17, 0.055, 0.21], 0xffd690, 0.40, 0); c.light(0, O.clone().add(V(0, 0, 0.008)), ORANGE, 0.013).light(1, [-0.24, 0, -0.06], 0xff5a24, 0.012); c.focus(O, 1.0); c.post({ mblur: 0.6 });
  inside(c, '石缝', EYE3, { ...FACE3, open: 0.88 + 0.12 * at(t, 0.1, 0.5), look: O, warm: 0.75 });
}

/** 五座峰各自让开的样子与先后：先外后内，一座一声 */
const FIVE = [['thumb', [56, 16, 30], [14, -2, -8]], ['pinky', [73, 20, 28], [24, 0, -8]], ['index', [72, 19, 27], [30, 0, -10]], ['ring', [73, 19, 27], [30, 0, -10]], ['mid', [73, 18, 26], [34, -2, -10]]];
const FENG = [1.98, 2.15, 2.32, 2.49, 2.66];
/** 这一镜把五行山往前挪、收小一点：近景的花果山、远一层的五座峰、最上头的新太阳要在一张画里都看得清 */
const SHAN = { at: [24, 66, -105], S: 95, A: -12 };
/** 那粒光从哪儿升到哪儿（手长的几成，离掌心） */
const UP0 = 0.10, UP1 = 0.86;
/** 8-4 乙：光从指缝里升出来，停在山顶老地方，天亮了；五峰让开，掌心里有个小人站起来 */
function bloom(t, c, a, b) {
  const S = SHAN.S, dawn = at(t, 1.78, 2.75, 'io'), rise = at(t, a - 0.12, 2.12, 'out3');
  const s = c.set('huaguo', { mode: 'day', sun: lerp(0.10, 1, dawn), twig: 0, seeds: 1, key: false, years: 1, near: false, orb: false, air: lerp(0.4, 1, dawn) }), o = {}, open = at(t, FENG[0], FENG[4] + 0.6, 'io');
  c.look(s.LOOKS.lamp, 1 - dawn);
  FIVE.forEach(([f, x, y], i) => { const k = kf(t, [[FENG[i] - 0.06, 0], [FENG[i] + 0.46, 1.06, 'io'], [FENG[i] + 0.74, 1, 'io']]); o[f] = x.map((v, j) => lerp(v, y[j], k)); });
  const h = c.actor('wuxingshan').stand({ ...SHAN, tilt: 7 * open }).age({ moss: 1 }).pose5(o), pm = V(...SHAN.at), LP = pm.clone().add(V(-0.02 * S * rise, lerp(UP0, UP1, rise) * S, 0.04 * S * rise)); h.open = open;
  h.lamp(lerp(0.75, 0.95, rise), { r: lerp(0.026, 0.052, at(t, a, 2.4)), at: LP, halo: 13 }); s.set({ sunAt: LP, sunR: 5 }, c); c.fx('wuxing_yun', { ...SHAN, k: 0.34, fall: 1 - 0.6 * open, amb: lerp(0.5, 1, dawn) });
  const w = bareHands(wk(c)).scale(4).at(pm.clone().add(V(0, -0.02 * S, 0.05 * S))).face([-40, 0, 330]).pose('squat').pose('stand', at(t, 2.75, 3.15, 'io'));
  const W0 = { p: [pm.x - 0.10 * S, pm.y + 0.02 * S, pm.z + 1.05 * S], l: [LP.x, LP.y, LP.z], fov: 32 }, W1 = { p: [-95, 8, 190], l: [6, 50, -50], fov: 44 }, q = at(t, a, 2.45, 'io');
  cv(c, mixCam(W0, W1, q)); c.clip(2, 3500); c.fog({ dens: 0.0009 }); c.shadow([5, 0, -30], 90);
  c.key({ dir: [-0.62, 0.62, 0.45], col: 0xffd2a4, int: lerp(0.9, 5.2, dawn) }).fill({ dir: [0.6, 0.3, 0.7], int: lerp(0.4, 0.9, dawn) });
  c.fx('galaxy', { dir: [0.10, 0.16, -1], size: 1.25, axis: [0.42, 0.88, 0.14], int: 0.06, halo: 0.2 }); c.rays(LP, 0.10 + 0.05 * dawn, [1, 0.45, 0.18], 0.95, 1.3); c.post({ mblur: 0.5 });
}

/** 8-4 丙：全片最大、最满的一格 */
function full(t, c, a, cut, end) {
  const s = c.set('pantao', { full: true, near: false, wide: 1 }), K = s.cams['全貌'], q = at(t, cut - 0.10, cut + 0.95, 'out3'), go = at(t, end - 0.20, end + 0.02, 'in3'), A = { p: [10, 14, 60], l: [20, 4, -300], fov: 52 }, B = mixCam(K.b, { p: [-70, 76, 560], l: [-40, 6, -300], fov: 46 }, at(t, cut + 0.5, end, 'lin')), m = mixCam(A, B, q);
  if (go > 0) m.l = [m.l[0] + 520 * go, m.l[1] - 60 * go, m.l[2]]; cv(c, m); c.clip(1, 8000); c.shadow([0, 0, 0], 20); c.post({ mblur: 0.7 });
  // 家：从画面正中一路退到右下角，成了满天灯里唯一橘红的一粒
  const b = go > 0 ? mixCam(A, B, q) : m, H = scr(b, lerp(0.05, 0.60, q), lerp(0.10, -0.42, q), lerp(300, 520, q)); c.fx('a8_guang', { p: H, r: lerp(9, 5.2, q), k: 1, halo: 11 });
  const isle = c.fx('huaguo_mini', { sun: 0.9, lamp: 0.5, green: 1 }); isle.root.position.copy(H).add(V(-6, -20, 0)); isle.root.scale.setScalar(0.36);
}

/** 8-4 丁：x = 进东海以来的秒数（0.12 抽出，约 0.98 圆住）。金线抽走，海晃一晃，自己圆住 */
function sea(x, c, dur) {
  const sp = at(x, 0.05, 0.85, 'in') * 1.45, PT = (q) => { q = clamp(q, 0, 1); const a = (1 - q) ** 2, b = 2 * q * (1 - q), d = q * q; return [4 * b + 640 * d * q, -95 * a + 440 * b + 330 * d, 60 * d]; }, wb = x > 0.22 ? Math.exp(-(x - 0.22) * 2.6) * Math.min(1, (x - 0.22) * 7) : 0;
  c.set('longgong', { pillar: 1 - at(x, 0.05, 0.34), jig: 0.34 * wb * Math.cos((x - 0.22) * 11), wave: 1 + 1.8 * wb, lance: x > 0.08 ? { a: PT(sp - 0.38), b: PT(sp), w: 1.7, k: 1.7, halo: 6, fade: [0.7, 0.10], tip: 2.5, speed: 6 } : null });
  const inn = 1 - at(x, -0.05, 0.28, 'out3'), go = at(x, dur - 0.22, dur + 0.02, 'in3'); cv(c, { p: [52, 118, 360], l: [22 - 260 * inn + 330 * go, 86 + 60 * go, 0], fov: 37 }); c.clip(0.5, 6000); c.post({ mblur: 0.7 });
  const top = 100 * (1 + 0.05 * wb * Math.cos((x - 0.22) * 11)), lw = c.actor('longwang').at(-22, top * 0.95, 24).scale(40).face(28).trail({ len: 3.4 }).mood('吃惊', 1 - at(x, 0.7, 0.95)).mood('松快', at(x, 0.7, 0.95)).lean([0, 0, 9 * wb * Math.sin((x - 0.2) * 11)]).crown({ tilt: 16 * wb, lift: 0.05 * wb }).press(1).wave(x * 1.5, at(x, 0.72, 0.95)); lw.gaze([420, 220, 420], at(x, 0.4, 0.8));
  c.shadow([-20, 112, 24], 42); c.light(0, [6, 132, 88], 0xbfe8f0, 11000);
}

/** 8-4 戊：x = 到银枝路上以来的秒数。金线入耳 */
const ER = 0.78;
function ear(x, c) {
  const s = c.set('yinzhi'), A = s.anchors, w = bareHands(wk(c)), wait = at(x, 0.05, 0.4), n = hit(x, ER, 5) * (x > ER ? 1 : 0), dig = win(x, ER + 0.28, 1.92, 0.22, 0.2), look = win(x, 1.72, 2.3, 0.2, 0.25);
  w.at(A.rest).face(28).pose('relaxed').floor(0); idle(w, x + 4, 0.7);
  w.mood('平静').mood('得意', wait * (1 - at(x, ER, ER + 0.05))).mood('用力', 0.7 * n).expr({ squint: 0.5 * dig, blink: Math.max(n > 0.25 ? 1 : 0, blink(x, 1.66)), smile: 0.25 + 0.2 * dig, open: 0.15 * dig }).side('R', { lid: 0.7 * dig });
  w.head({ roll: -16 * wait * (1 - at(x, ER, ER + 0.2)) + 9 * dig - 6 * n, yaw: 14 * dig, pitch: 4 * n }).ears({ R: -14 * wait });
  // 小指伸进右耳，转两下
  if (dig > 0) w.arm('R', { space: 'head', p: [1.32, -0.42 + 0.03 * Math.sin(x * 24), 0.02], pole: [1, -0.5, -0.2], fingers: [-0.8, 0.55, 0.1 + 0.25 * Math.sin(x * 24)], palm: [-0.3, -0.2, 0.9], hand: 'point' }, dig); if (look > 0) w.arm('R', { p: [0.12, 0.02, 0.62], pole: [1, -0.7, 0], fingers: [-0.2, 0.95, 0.2], palm: [-0.3, 0, -0.9], hand: 'point' }, look).gaze(w.point('handR'), look);
  const E = w.point('earR').clone(), q = clamp((x + 0.05) / (ER + 0.05)), path = (k) => { k = clamp(k); const a = V(-5.5, 3.4, 3.2), b = V(-1.9, 1.0, 0.9), i = 1 - k; return a.multiplyScalar(i * i).addScaledVector(b.add(E), 2 * i * k).addScaledVector(E, k * k); }, hd = q ** 1.2 * 1.0;
  if (x < ER + 0.12) c.fx('a8_jinxian', { a: path(hd - 0.42 * (1 - 0.8 * q) + at(x, ER, ER + 0.12) * 0.2).toArray(), b: path(hd).toArray(), w: lerp(0.013, 0.005, q), k: 1.7, halo: 6, fade: [0.8, 0], tip: 2.4, speed: 6 }); if (n > 0.02) c.fx('lidian', { key: '叮', p: E, col: 0xffe2a0, k: 1.6 * n, px: 16 * (0.4 + n) });
  c.light(0, path(hd).add(V(0, 0, 0.3)), 0xffd890, 1.2 * (1 - at(x, ER, ER + 0.3)), 4); const inn = 1 - at(x, -0.05, 0.34, 'out3'); cv(c, { p: [2.05, 1.36, 2.75], l: [0.05 - 1.6 * inn, 1.25 + 0.5 * inn, 0], fov: 24 }); c.hand(0.004); c.shadow([0, 0.8, 0], 2.2); c.focus(w.point('head'), 0.4); c.clip(0.1, 3000); c.key({ dir: [0.75, 0.45, 0.55], int: 2.3 }); c.fill({ int: 0.5 }); c.rim({ int: 1.4 }); c.post({ mblur: 0.6 });
}
