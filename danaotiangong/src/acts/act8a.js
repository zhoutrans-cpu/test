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
import { wk, idle, blink, cv, mixCam, bareHands, BITE, ORANGE } from './common.js';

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

// ———————————————————————————————— 8-3 与 8-4 开头共用的那只手（微距，单位是米）
/** open：五指各自张开多少 [拇,食,中,无名,小]；strain 使劲时的抖；curl 食指轻轻勾一下 */
function stoneHand(c, s, t, { open, strain = 0, curl = 0 }) {
  const lp = (p, q, k) => p.map((v, i) => lerp(v, q[i], k)), o = open;
  const h = c.actor('foshou', '石手').scale(0.2).pose('fist').pose5({ pinky: lp([90, 104, 66], [16, 24, 14], o[4]), ring: lp([90, 106, 66], [12, 20, 12], o[3]), mid: lp([90, 106, 66], [9, 17, 10], o[2]), index: lp([92, 106, 66], [6 + 16 * curl, 14 + 26 * curl, 8 + 16 * curl], o[1]), thumb: lp([50, 50, 60], [0, 10, 12], o[0]), oppose: lerp(-28, 0, clamp((o[0] - 0.55) / 0.45)), hollow: 10 }).breathe(t * 9, strain); stoneSkin(h, { moss: 1, dust: 1, line: 0.12, crack: 0.3 });
  h.aim([0.93, 0.06, 0.36], [-0.20, 0.80, 0.56]).palmAt(s.anchors.pit.clone().add(V(-0.004, -0.013, -0.006))); return h;
}
const SPROUT = { size: 0.036, rot: [0.85, 0.25, 1.35], up: [0.05, 1, 0.22] };

export default {
  // 8-1　五百年是一只猴子每天坐在同一个地方。机位钉死，只有光影和季节在跑
  //  0–0.5      头一夜：小猴坐着看那盏灯，小胖马趴在旁边                          左前的小猴
  //  0.5–4.0    三轮花、叶、雪。他换一个姿势就是好些年：抱膝、打盹、挠头、托腮。长大，驼背，毛白；马一年比一年圆
  //             三茬小猴子跑进来闹一阵，又跑出去。山和灯一动不动                     他的背影在变，灯没变
  //  0.95 起    远处黑里亮起第一颗，之后按吃桃的节奏东一颗西一颗（HE）
  //  4.0–4.2    全停。清静的夜。老猴吸一口气
  //  4.2–6.0    “这盏灯，没走。”口型是他的：原来讲故事的就是他                      他的脸
  //  5.55–7.3   像是应他的话，远处又亮了四颗
  //  7.4–9.5    左上那根银枝上，一粒米黄的光一步一步走过来。他慢慢转过脸去看           左上角
  '8-1': (t, u, c) => {
    const L1 = c.line(1), stop = L1.at - 0.2, y = at(t, 0.45, stop, 'inOut'), fly = win(t, 0.45, stop, 0.35, 0.8), se = 0.15 + 12 * at(t, 0.45, stop, 'inOut');
    const s = c.set('huaguo', { mode: 'lamp', years: 0.25 + 0.75 * y, season: se, sunR: 2.3, twig: 0, key: false }), a = s.anchors.seat, K = V(a.x + 0.45, a.y + 0.22, a.z + 0.05);
    const p = [K.x + 0.66, K.y + 0.34, K.z + 1.14], cam = { p, l: [p[0] - 0.10, p[1] + 0.20, p[2] - 1], fov: 53 }; cv(c, cam); c.clip(0.1, 2500);
    // —— 山：苔、雪、秋色跟着季节走，位置一毫米不动
    const sq = se % 4, sw = clamp(1.3 - Math.min(Math.abs(sq - 3), 4 - Math.abs(sq - 3)) * 1.3), aw = clamp(1.2 - Math.abs(sq - 2.1) * 1.4), h = c.actor('wuxingshan').stand().age({ moss: at(t, 0.5, 3.6), snow: sw, autumn: aw, heat: 0.10 * (1 - at(t, 0.3, 2)), pines: at(t, 0.8, 3.8) }), LP = h.point('lamp').clone();
    h.lamp(0.8, { r: 0.040, at: LP, halo: 13 }); s.set({ sunAt: LP, orb: false }, c); c.fx('wuxing_yun', { k: 0.42, fall: at(t, 2.0, 3.8) * (1 - 0.8 * sw), amb: 0.6 }); c.rays(LP, 0.10, [1, 0.42, 0.16], 0.95, 1.4); c.fog({ dens: 0.0009, sun: [0.07, 0.035, 0.03] }); const calm = at(t, stop - 0.2, L1.at + 0.2); c.fill({ dir: [-0.4, 0.35, 0.8], col: 0x9a9ca4, int: lerp(0.95, 0.55, calm) });
    // —— 日影飞转：灯不动，动的是云影
    const f = 24 * at(t, 0.45, stop + 0.15, 'inOut'), cloud = 1 - fly * 0.55 * smooth(0.5 + 0.5 * Math.sin(f * 1.7)); c.key({ dir: [0.62 + 0.55 * Math.sin(f) * fly, 0.72, -0.42 + 0.30 * Math.cos(f) * fly], col: 0xffac74, int: 3.1 * cloud * (1 - 0.35 * calm) }); c.shadow([K.x + 0.6, 0.6, K.z - 0.6], 4.2);
    // —— 他：一天一个姿势，换姿势只用一眨眼的工夫
    const x = c.actor('xiaohou').at(K).face([K.x + 2.6, 0, K.z + 2.0]).pose('houSit').age(y ** 1.35), LK = V(K.x + 2.2, K.y + 1.75, K.z + 0.75), e0 = x.point('eye').clone();
    x.mood(y > 0.55 ? '老' : '盼').gaze(LK, 0.9);
    const D = (i) => { const q = [0.75, 1.25, 1.75, 2.25, 2.75, 3.3, 9][i]; return at(t, q, q + 0.12) * (1 - at(t, [1.25, 1.75, 2.25, 2.75, 3.3, stop - 0.05][i], [1.25, 1.75, 2.25, 2.75, 3.3, stop - 0.05][i] + 0.14)); };
    const chin = (k, s2 = 'R') => x.arm(s2, { space: 'head', p: [0.18, -0.95, 0.62], pole: [0.7, -1, 0.3], fingers: [-0.2, 0.8, 0.1], palm: [-0.5, 0.2, -0.8], hand: 'relax' }, k);
    let k; if ((k = D(0)) > 0) x.pose('houHug', k).gaze(LK, 0.9 * k); if ((k = D(1)) > 0) chin(k); if ((k = D(2)) > 0) x.pose('houHug', k).head({ pitch: 26 * k, roll: 12 * k }).mood('睡', k); if ((k = D(3)) > 0) x.arm('L', { space: 'head', p: [0.75, 0.55, 0.1], pole: [1, 0.2, 0], fingers: [-0.7, 0.3, 0], palm: [-0.6, -0.6, 0], hand: 'claw' }, k).head({ roll: -10 * k }); if ((k = D(4)) > 0) chin(k, 'L').head({ roll: 7 * k });
    x.u('uFrost', 0.5 * sw * fly); x.u('uSpark', 1 - 0.65 * at(t, 7.5, 8.1)); // 转过脸去时画上去的眼神光正好压在瞳仁上，像瞎了：调小
    // 静下来以后：吸一口气，说话，呼出去；远处亮一颗，眼睛就动一下；最后转过脸去看那粒走来的光
    const br = win(t, L1.at - 0.45, L1.at + 0.5, 0.4, 0.5), out = win(t, L1.end, L1.end + 1.3, 0.35, 0.9), see = at(t, 7.45, 8.25), LT = V(K.x - 1.3, K.y + 1.55, K.z + 1.2); x.breathe?.(1 + 2.2 * br); x.spine([-4 * br + 3 * out, 0, 0]).expr({ blink: Math.max(blink(t, L1.at - 0.12, 0.2), blink(t, L1.end + 0.25, 0.26), blink(t, 7.42, 0.2)), smile: 0.35 * at(t, L1.end - 0.4, L1.end + 0.3), brow: 0.30 * see });
    if (t > stop) c.say(x, '旁白'); x.gaze(LT, see).head({ yaw: 0, roll: -5 * win(t, 7.4, 8.4, 0.3) });
    c.focus(e0, 0.10); c.post({ sat: lerp(0.95, 0.82, calm) }); c.light(2, [K.x + 1.3, K.y + 1.6, K.z - 1.6], 0xffb888, 1.6, 0); c.light(1, [e0.x + lerp(0.55, -0.10, see), e0.y + lerp(0.35, -0.12, see), e0.z + lerp(0.55, 0.85, see)], 0xffa870, 0.75 + 0.5 * calm - 0.25 * see, 0);
    // —— 马：趴在老地方，一年比一年圆
    // 他开口时它也困了：眼皮沉一半，停一停，撑一下，再合上；头跟着点一点，耳朵慢慢垂。自带的眨眼关掉，免得正好撞在这几拍上
    { const nod = kf(t, [[4.85, 0], [5.55, 0.40, 'io'], [5.80, 0.40, 'lin'], [6.10, 0.26, 'io'], [7.15, 1, 'io']]), lid = kf(t, [[4.7, 0.30], [5.35, 0.52, 'io'], [5.72, 0.56, 'lin'], [6.0, 0.40, 'io'], [6.75, 1, 'io']]), hx = K.x + 2.45, hz = K.z - 3.1;
      c.actor('pangma').scale(0.70).at(hx, s.height(hx, hz), hz).face(-56).pose('lie').pose('sleep', nod).pose({ neck: [66, -12, 6], head: [-34, -6, 6] }, nod).alive({ blink: 0 }).mood('平静').mood('睡', at(t, 4.9, 7.0, 'io')).expr({ lid, blink: Math.max(blink(t, 0.25, 0.2), blink(t, 1.7, 0.2), blink(t, 3.3, 0.2), blink(t, 4.35, 0.2)) }).fat(y).pulse(t, 0.45, 0.32, 13, 2.2).ground(s.height, { shade: 0.9, glow: 0.35 }).lamp(c, 0, 0.5); }
    // —— 三茬小猴子：跑进来，闹一阵，又跑出去。跑得快，是因为日子过得快
    const q = c.fx('houqun', {}); for (let g = 0; g < 3; g++) { const T0 = [0.75, 1.8, 2.85][g], z = (t - T0) / 1.12; if (z < 0 || z > 1) continue; q.free(5, (i, o, r) => {
      const c0 = V(K.x + 1.15 + 1.5 * r(1), 0, K.z - 0.55 - 1.5 * r(2)), A = V(K.x + 5.2, 0, K.z - 1 - 2 * r(3)), B = g === 1 ? V(K.x - 2.2, 0, K.z - 3.6 - r(4)) : V(K.x + 5.6, 0, K.z - 0.2 - 2.5 * r(5)), i1 = clamp(z / 0.30 - 0.12 * r(6)), o1 = clamp((z - 0.68) / 0.32 - 0.1 * r(7)), P = o1 > 0 ? c0.clone().lerp(B, o1) : A.clone().lerp(c0, i1), M = o1 > 0 ? B.clone().sub(c0) : c0.clone().sub(A), run = i1 < 1 || o1 > 0;
      if (o1 >= 1 || i1 <= 0) return false; o.pos = [P.x, s.height(P.x, P.z) + (run ? 0 : 0.35 * Math.abs(Math.sin((z * 9 + r(8)) * 3.14)) * (i % 2)), P.z]; o.scale = 0.72; o.yaw = (Math.atan2(M.x, M.z) * 180) / Math.PI + (run ? 0 : 240 * z * (r(9) - 0.5)); o.clip = run ? 'run' : ['jump', 'tumble', 'cheer', 'scratch', 'jump'][(i + g) % 5]; if (run) o.dist = M.length() * (o1 > 0 ? o1 : i1); else o.rate = 2.2;
    }); }
    q.frost(0.5 * sw * fly);
    // —— 花、叶、雪从身边掠过
    const near = [K.x + 0.6, 1.0, K.z - 0.2]; if (sw * fly > 0.02) c.fx('snow', { pos: near, area: [6, 3, 5], n: 900, k: sw * fly, wind: 1.6, size: [0.010, 0.024] }); if (aw * fly > 0.02) c.fx('leaves', { pos: near, area: [6, 3, 4], n: 90, k: aw * fly, wind: 1.8 });
    // —— 远处的核：亮的那一下先冲过头，再稳下来
    c.fx('a8_he', { items: HE_AT.map((q2) => scr(cam, ...q2)), k: HE.map((a0) => at(t, a0, a0 + 0.10, 'out') * (1 + 1.1 * hit(t, a0 + 0.08, 4))) }); HE.forEach((a0, i) => { const g = hit(t, a0, 3.2); if (g > 0.01) c.fx('lidian', { key: 'he' + i, p: scr(cam, HE_AT[i][0], HE_AT[i][1], HE_AT[i][2] - 6), col: [0xffefc4, 0xb9e6df, 0xffc3d0][i % 3], k: 1.3 * g, px: 15 }); });
    // —— 左上：银枝弯向五行山，一粒米黄的灯笼光一颠一颠走来
    const g = at(t, 6.3, 7.5), w = at(t, 6.4, 9.9, 'lin'); if (g > 0) { const B = c.fx('huaguo_yinzhi', { pts: [[-1.12, 0.98, 420], [-0.86, 0.86, 400], [-0.60, 0.72, 370], [-0.36, 0.64, 340], [-0.10, 0.62, 310]].map((q2) => scr(cam, ...q2).toArray()), k: 0.8 * g }), P = B.at(lerp(0.12, 0.42, w)).add(V(0, 2.2 + 0.35 * Math.abs(Math.sin(t * 5)), 0)); c.fx('huaguo_dian', { p: P, r: 4.2, k: 1.7 * at(t, 6.7, 7.4), col: [1, 0.76, 0.38] }); }
  },

  // 8-2　和尚敲了一扇热的门。先给山有多大、人有多小；之后全在石缝前，像邻居隔着门说话
  //  0–0.74     大远景：一面岩壁，右下角一粒灯，牵着白马走到跟前，伸出手                那粒灯
  //  0.74–1.3   切近：手掌贴上石头。“这山，”——烫                                   手
  //  1.3–3.4    猛缩回来，甩一下，看看手心，“怎么是热的？”凑到嘴边吹                  他的脸
  //  2.95–3.7   黑里两点橘红慢慢睁开。他还在吹，没看见；马先看见，耳朵竖起来             眼睛
  //  3.4–4.6    “里头有人。”和尚的嘴还撅着，停住，眼珠先转过去
  //  4.7–6.3    他不怕，弯腰把灯笼搁下，蹲成一样高，“不出来走走？”镜头也跟着蹲下来、挪近
  //  6.3–6.9    两只手摸了摸那只烫过的手，等他答
  //  6.9–9.2    “一走，”眼睛看着他；“家里就黑了。”眼睛滑到右下，家的方向。是解释，不是诉苦
  //  9.2–10     静。和尚抬头看了看山顶那点光，再看回来，懂了
  '8-2': (t, u, c) => {
    const [L0, L1, L2, L3] = [0, 1, 2, 3].map((i) => c.line(i)), cut = L0.at - 0.06, s = c.set('wuxing', { mode: t < cut ? 'far' : 'near', heat: 0.5 }), C = s.cams['8-2'], A = s.anchors, E = A.eyes, GE = V(E.x - 0.2, E.y - 0.1, A.monk.z + 0.42), m = c.actor('tangseng', t < cut ? '远' : '唐僧').hat('back'), hm = c.actor('baima', t < cut ? '远马' : '白马').alive(0.6);
    if (t < cut) {
      const F = A.farMonk, x = F.x + 0.7 * (cut - t); c.view(C.a, C.a2, at(t, -0.5, 2, 'lin')).hand(0.02, 0.3); c.clip(1, 900);
      m.scale(1.25).at(x, s.GY(x, F.z) - 0.2, F.z).face(V(-20, 0, 0)).stroll(-x).lantern({ side: 'L', lit: 1 }); hm.scale(1.25).at(x + 2.6, s.GY(x + 2.6, F.z) - 0.2, F.z - 0.4).face(-90).walk(-x); const L = m.lampAt(); m.lamp(c, 0, 26);
      c.fx('denglong', { pos: L.clone().add(V(0, -0.22, 0.05)), k: 1.5, h: 0.42 }); c.key({ dir: [0.92, 0.42, 0.30], col: 0x93acdf, int: 1.5 }); c.shadow([5, 28, 0], 62); c.fadeIn(0.15); return;
    }
    const near = at(t, L1.end + 0.05, L2.end + 0.2, 'io'), cam = mixCam(mixCam({ p: [0.42, 1.24, 4.9], l: [0.56, 1.20, 0], fov: 19 }, { p: [0.36, 1.23, 4.75], l: [0.46, 1.19, 0], fov: 18.6 }, at(t, cut, L1.end, 'lin')), { p: [0.10, 0.84, 4.4], l: [0.20, 0.74, 0], fov: 18.6 }, near); cv(c, cam); c.hand(0.004, 0.4); c.clip(0.2, 300);
    const P = V(A.touch.x, A.touch.y, s.wallZ(A.touch.x, A.touch.y)), set = at(t, L1.end + 0.05, L2.at + 0.05), LA = V(A.lamp.x - 0.16, A.lamp.y, 0.72), sq = at(t, L2.at - 0.05, L2.at + 0.6), put = L2.at + 0.02;
    // —— 和尚
    m.at(A.monk).face(V(E.x - 1, 0, A.monk.z + 0.45)); if (t < L1.at + 0.75) m.scald(kf(t, [[cut - 0.4, 0.12], [cut + 0.02, 0.30], [L0.at + 0.42, 0.42, 'lin'], [L0.at + 0.54, 0.49], [L0.at + 1.55, 0.53, 'lin'], [L0.at + 1.9, 0.66], [L1.at + 0.1, 0.86, 'lin']]), P, { n: [0, 0, 1], side: 'R' }); else m.blow('R', 1 - at(t, L1.at + 0.75, L1.end), 0);
    if (set > 0) m.pose('sengSet', set * (1 - sq)).pose('sengSquat', sq); t > put ? m.lantern({ at: LA, yaw: 120, lit: 1 }) : m.lantern({ side: 'L', lit: 1, swing: 0.3 + 0.6 * hit(t, L0.at + 0.5, 2) }).hold('gan', 'L');
    const rub = win(t, L2.end + 0.1, L3.at + 0.7, 0.35, 0.5), up = win(t, L3.end + 0.12, c.dur - 0.05, 0.25, 0.3); if (rub > 0) { m.arm('R', { space: 'mid', p: [0.05, -0.42, 0.42], pole: [1, -0.6, 0], fingers: [-0.5, 0.2, 0.8], palm: [-0.2, 0.9, 0.1], hand: 'relax' }, rub).arm('L', { space: 'mid', p: [0.05 + 0.03 * Math.sin(t * 8), -0.36, 0.46], pole: [1, -0.6, 0], fingers: [-0.8, 0, 0.5], palm: [0.1, -0.95, 0], hand: 'relax' }, rub); }
    m.gaze(GE, at(t, L1.at + 0.18, L1.at + 0.55)).gaze([E.x - 0.2, 3.4, A.monk.z + 1.3], up); m.mood('愣', at(t, L1.at + 0.1, L1.at + 0.3) * (1 - at(t, L1.end, L1.end + 0.5))).mood('问', win(t, L2.at - 0.2, L2.end + 0.5, 0.2, 0.4)).mood('温和', at(t, L2.end + 0.2, L2.end + 0.8)).expr({ open: 0.35 * (1 - at(t, L0.at + 0.4, L0.at + 0.5)) + 0.4 * at(t, L1.at + 0.15, L1.at + 0.4) * (1 - at(t, L1.end + 0.4, L2.at)), blink: Math.max(blink(t, L2.end + 0.5), blink(t, L3.at + 1.1), blink(t, L3.end + 0.1, 0.2)), brow: 0.3 * at(t, L3.at + 1, L3.end) }); c.say(m, '唐僧');
    // —— 马：先看见的是它
    const hx = 2.82; hm.at(hx, 0.4 * s.GY(hx * 1.3 + 9, 0.4) - 0.02, 0.28).face(-96).pose('stand').pose('follow', 0.5).mood('温顺').mood('留神', at(t, L1.at - 0.25, L1.at) * (1 - at(t, L2.end, L2.end + 1))).gaze(E, 0.5 * at(t, L1.at - 0.3, L1.at + 0.1)).head({ pitch: -7 * at(t, L1.at - 0.28, L1.at + 0.05) * (1 - near) + 4 * near + wob(t * 0.6, 5) * 2.5, yaw: wob(t * 0.5, 8) * 3 }); hm.rein(m.point(t > put ? 'handR' : 'handR'), 0.16);
    // —— 他的眼睛：睁得慢，像屋里有人应门；说话时跟着字轻轻动
    const st = c.stress('悟空'), op = 0.18 * at(t, L1.at - 0.5, L1.at - 0.2) + 0.34 * at(t, L1.at - 0.15, L1.at + 0.1) + 0.40 * at(t, L1.at + 0.15, L1.at + 0.5), bl = Math.max(hit(t, L1.end + 0.25, 13), hit(t, L2.at + 0.9, 13), hit(t, L3.at + 0.85, 12), hit(t, L3.end + 0.35, 9)), home = win(t, L3.at + 0.95, L3.end + 0.3, 0.3, 0.35);
    c.fx('fengyan', { pos: V(E.x + 0.02, E.y - 0.13 * near + 0.010 * c.mouth('悟空') - 0.01 * st, E.z + 0.12), dir: [0.45, 0.02, 1], gap: 0.160, r: 0.072, open: Math.max(0, op * (1 - bl) * (1 + 0.10 * st) * (1 - 0.18 * home)), look: [lerp(lerp(0.2, 0.5, at(t, L1.at, L1.at + 0.3)), 0.75, home), lerp(lerp(0.35, 0.05, near), -0.75, home)], k: 0.95 });
    // —— 光：灯笼从下往上照着他和石头；他眼里那点光只够照亮缝口
    m.lamp(c, 0, lerp(0.55, 0.85, near)); c.light(1, [E.x, E.y - 0.13 * near, E.z + 0.25], 0xff8a4c, 0.05 * op).light(2, [-2.2, 1.6, 1.6], 0x7fa4e0, 0.55); c.key({ dir: [-0.40, 0.50, 0.75], col: 0x9ab4e6, int: 0.95 }); c.light(3, [-0.05, lerp(1.35, 0.85, near), 1.5], LANTERN, 1.1, 0); c.post({ exposure: 1.22 }); if (t < cut + 0.07) c.post({ mblur: 0 }); /* 镜内硬切后头一帧，运动模糊会拿上一个机位去算，整张糊掉 */ c.shadow([0.6, 0.9, 0.4], 2.6); c.focus(m.point('eye'), 0.10);
    c.fx('motes', { pos: [0.2, 1, 1], area: [2.4, 1.6, 1.4], n: 70, colors: [0xffe8c0, 0xb0a890, 0x403830], int: 0.35, size: [0.003, 0.008] });
  },

  // 8-3　全片最后一个扣子。100 毫米微距，机位不动，只有手在动
  //  0–0.9      黑里先有一只拳头的轮廓；灯笼凑近，米黄的光从右边漫上来                 手：和石头一个颜色，有青苔
  //  0.4–1.7    “手里是什么？”缝里那只虚着的眼睛看过来
  //  2.1–2.7    “桃核。”
  //  2.8–5.0    “五百年，没敢看。”小指、无名指、中指、食指、拇指，一根一根：先绷，粘住，扯开一点，又粘住，才起来。眼睛挪开，闭上
  //  5.0–5.85   核躺在掌心，灯光照着它。没有动静。等一秒                              核
  //  5.85       一道细缝
  //  6.2–7.0    芽弯着腰拱出来
  //  7.05       芽尖亮了，一粒米大。磬                                             芽尖
  //  7.2–8      灯笼晃了一下（和尚先看见的）；子叶张开；那只眼睛这才睁开一条缝
  '8-3': (t, u, c) => {
    const L = c.line(1), s = c.set('wuxing', { mode: 'macro', heat: 0.6 }), cam = s.cams['8-3']; cv(c, cam); c.hand(0.0005, 0.35); c.clip(0.05, 60); c.shadow([0, 0, 0.03], 0.17);
    const T = [L.at + 0.72, L.at + 1.12, L.at + 1.52, L.at + 1.92, L.at + 2.24], f = (a) => kf(t, [[a - 0.22, 0], [a - 0.02, -0.035, 'io'], [a + 0.10, 0.13, 'out'], [a + 0.24, 0.15, 'lin'], [a + 0.56, 1.045, 'io'], [a + 0.80, 1, 'io']]), op = [f(T[4]), f(T[3]), f(T[2]), f(T[1]), f(T[0])], sh = 0.75 * win(t, T[0] - 0.3, T[4] + 0.3, 0.2, 0.3);
    const h = stoneHand(c, s, t, { open: op, strain: sh });
    const crack = L.end + 0.9, lit = L.end + 2.1, k = kf(t, [[crack, 0], [crack + 0.18, 0.15, 'out'], [crack + 0.38, 0.24], [lit, 0.80, 'io'], [c.dur + 0.3, 1, 'out']]), on = at(t, lit - 0.02, lit + 0.10, 'out'), sp = c.fx('peachsprout', { pos: s.anchors.pit, k, ...SPROUT, glow: 0.22 * (1 - on) + on * (1 + 0.5 * hit(t, lit + 0.08, 4)) }), tip = sp.tip();
    // —— 光：先只有石头自己的一点余温和一道冷边；灯笼凑近了，手才有颜色
    const near = at(t, 0.05, 0.9), jolt = hit(t, lit + 0.18, 3.5) * Math.sin((t - lit - 0.18) * 17) * (t > lit + 0.18 ? 1 : 0), lp = V(lerp(0.40, 0.17, near), lerp(-0.02, 0.055, near) + 0.008 * jolt, 0.21);
    c.key({ dir: [lerp(1.2, 0.7, near), 0.75 + 0.05 * jolt, 0.6], col: LANTERN, int: 0.7 + 0.9 * near * (1 - 0.15 * on) }).fill({ dir: [-0.7, 0.2, 0.5], col: 0x4a5c96, int: 1.0 }); c.light(0, tip.clone().add(V(0, 0.004, 0.012)), ORANGE, 0.012 * on * (1 + 0.5 * hit(t, lit + 0.08, 4))).light(1, [-0.24, 0, -0.06], 0xff5a24, 0.012);
    c.light(2, lp, 0xffd690, 0.40 * near, 0); if (on > 0) c.fx('a8_guang', { p: tip.clone().add(V(0.001, lerp(0.013, 0.003, at(t, lit + 0.25, c.dur)), 0.004)), r: 0.0021 * (0.6 + 0.4 * on), k: on * (0.9 + 0.7 * hit(t, lit + 0.08, 4)), halo: 13 });
    // —— 缝里那只虚着的眼睛：看灯，看别处，闭上；最后才敢睁一条缝
    const eo = kf(t, [[0.5, 0], [1.0, 0.7], [L.at + 1.0, 0.7, 'lin'], [L.at + 1.6, 0.42], [L.end - 0.35, 0.36, 'lin'], [L.end + 0.05, 0], [lit + 0.40, 0, 'lin'], [lit + 0.85, 0.5]]), away = at(t, L.at + 1.0, L.at + 1.5) * (1 - at(t, L.end + 0.2, L.end + 0.4));
    c.fx('fengyan', { pos: V(-0.255, 0.060 + 0.003 * c.mouth('悟空'), -0.20), dir: [0.3, 0, 1], gap: 0.22, r: 0.034, open: Math.max(0, eo * (1 - hit(t, L.at - 0.25, 13))), look: [lerp(0.8, -0.9, away), lerp(-0.3, 0.5, away)], k: 0.55 });
    // —— 石屑：每松开一根，落一小撮
    T.forEach((a, i) => { const q = h.point('tip' + (4 - i)); c.fx('emitter', { key: '石屑' + i, pos: [q.x - 0.012, q.y - 0.002, q.z + 0.004], shape: 'box', area: [0.022, 0.006, 0.012], at: a + 0.02, over: 0.5, until: a + 0.6, n: 46, dir: [0, -1, 0], cone: 40, speed: [0.0, 0.06], grav: 1.1, life: [0.5, 0.9], size: [0.0006, 0.0022], sprite: 'flake', add: 0, lit: 1, colors: [0x8a8478, 0x6a6458, 0x4a463e] }); });
    c.fx('motes', { pos: [0.05, 0.02, 0.05], area: [0.2, 0.1, 0.08], n: 40, colors: [0xffe8c0, 0xb0a890, 0x403830], int: 0.3 * near, size: [0.0004, 0.0011] });
    c.focus(V(0.03, 0.01, 0.07).lerp(s.anchors.pit, at(t, T[3], L.end + 0.2)).lerp(tip, at(t, lit - 0.5, lit)), 1.1);
  },

  // 8-4　日出。三次换景都藏在速度里
  //  0–1.15     还是那只手：小光从芽尖飘起来，绕着食指转了半圈，像认得他；食指跟着勾了勾；它走了   小光
  //  1.15（一跃）–3.2  五行山：光升起来，长大；五座峰一座一座让开（峰1–5）；他蜷在花心里，站起来，
  //             一节一节伸开，骨头响三下，石屑抖落                                     他
  //  3.2（拉开）–4.8  极速后拉，家成了右下一粒橘红，整棵银河树全亮着。停住            满
  //  4.8–6.2    东海：金线抽出来，海晃了晃，自己圆住；龙王按着珠冠挥爪
  //  6.2–8.5    金线飞来，他早把耳朵凑过去了。叮。掏了掏，看看指头，两只手没处放了
  '8-4': (t, u, c) => {
    const cB = 1.15, cC = 3.42, pull = 3.2, cD = 4.80, cE = 6.20;
    if (t < cB) return leave(t, c, cB); if (t < cC) return bloom(t, c, cB, pull, cC); if (t < cD) return full(t, c, pull, cC, cD); if (t < cE) return sea(t - cD, c, cE - cD); return ear(t - cE, c);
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
  c.fx('fengyan', { pos: V(-0.255, 0.060, -0.20), dir: [0.3, 0, 1], gap: 0.22, r: 0.034, open: 0.5 + 0.35 * at(t, 0.1, 0.5), look: [0.9, lerp(0, 0.7, at(t, 0.1, 0.9))], k: 0.55 });
}

/** 五座峰各自让开的样子与先后：先外后内，一座一声 */
const FIVE = [['thumb', [56, 16, 30], [18, 0, -6]], ['pinky', [73, 20, 28], [30, 2, -6]], ['index', [72, 19, 27], [36, 2, -8]], ['ring', [73, 19, 27], [36, 2, -8]], ['mid', [73, 18, 26], [40, 0, -8]]];
const FENG = [1.40, 1.60, 1.80, 2.00, 2.20];
const NEAR = (pm, S) => ({ p: [pm.x - 0.30 * S, pm.y + 0.20 * S, pm.z + 1.30 * S], l: [pm.x + 0.02 * S, pm.y + 0.33 * S, pm.z], fov: 38 });
/** 8-4 乙：五峰让开，他站起来 */
function bloom(t, c, a, pull, cC) {
  const s = c.set('huaguo', { mode: 'lamp', twig: 0, seeds: 1, key: false, years: 1, near: false, air: lerp(0.35, 1, at(t, a + 0.6, pull)) }), S = WX.S, o = {}, open = at(t, FENG[0], FENG[4] + 0.6, 'io');
  FIVE.forEach(([f, x, y], i) => { const k = kf(t, [[FENG[i] - 0.06, 0], [FENG[i] + 0.42, 1.06, 'io'], [FENG[i] + 0.70, 1, 'io']]); o[f] = x.map((v, j) => lerp(v, y[j], k)); });
  const h = c.actor('wuxingshan').stand({ tilt: 6 * open }).age({ moss: 1 }).pose5(o), pm = h.point('palm').clone(), rise = at(t, a, a + 0.55, 'out3'), LP = pm.clone().add(V(0, lerp(0.02, 0.42, rise) * S, 0)).lerp(pm.clone().add(V(0, 0.66 * S, 0)), at(t, a + 0.5, 2.7, 'io')); h.open = open;
  h.lamp(lerp(0.70, 0.95, open), { r: lerp(0.024, 0.042, at(t, a, 2.7)), at: LP, halo: 13 }); s.set({ sunAt: LP, sunR: 4.6, orb: false }, c); c.fx('wuxing_yun', { k: 0.4, fall: 1 - open, amb: 0.7 });
  // 他跟山一般大（想多大就多大）：先蜷着，再站起来，最后一节一节伸开
  const up = at(t, 1.95, 2.45, 'io'), st = at(t, 2.38, 2.95, 'io'), J = [2.52, 2.70, 2.88], jr = J.reduce((v, q) => v + hit(t, q, 12), 0), w = bareHands(wk(c)).scale(0.29 * S).at(pm.clone().add(V(0, -0.02 * S, 0.05 * S))).face([-40, 0, 330]).pose('squat').pose('stand', up);
  w.arm('L', { p: [0.28, 0.98, 0.05], pole: [1, 0.2, -0.3], fingers: [-0.3, 1, 0], palm: [0, 0.5, 1], hand: 'fist' }, st).arm('R', { p: [0.42, 0.80, -0.15], pole: [1, 0.3, -0.4], fingers: [-0.6, 0.6, -0.2], palm: [0, 0.6, 0.8], hand: 'fist' }, st);
  w.lean([lerp(14 * (1 - up), -10, st), 0, 5 * st + 2.5 * jr * st]).spine([-12 * st, 6 * st, 6 * st * Math.sin((t - 2.4) * 7)]).head({ pitch: lerp(30, -16, up) * (1 - 0.3 * st), roll: -10 * st, yaw: 0 }).hips([0.05 * st, 0.02 * jr, 0]).mood('困', 1 - st).mood('用力', st * 0.6).expr({ blink: st > 0.3 ? 1 : 0, open: 0.55 * st, smile: 0.3 * st }).tail({ lift: 40 * st, curl: 60, side: 20 });
  // 五百年的石屑和青苔：站起来时落一层，每响一节再落一把
  const g = w.point('chest'), hd = w.point('handL'); [[2.0, g, 150], ...J.map((q, i) => [q, [hd, g, w.point('handR')][i], 90])].forEach(([q, p, n], i) => c.fx('emitter', { key: '石屑' + i, pos: p, shape: 'ball', area: 0.10 * S, at: q, over: 0.35, until: q + 0.4, n, dir: [0, 0.4, 0.3], cone: 90, speed: [3, 20], drag: 0.5, life: [0.8, 1.8], size: [0.25, 1.0], colors: [0xa8a48c, 0x8c8470, 0x6f8458], sprite: 'flake', add: 0, lit: 1, grav: 30 }));
  const N = NEAR(pm, S), far = at(t, pull - 0.12, cC + 0.02, 'in3'); const N0 = { ...N, l: [N.l[0], N.l[1] - 0.42 * S, N.l[2]] };
  cv(c, mixCam(mixCam(N0, N, at(t, a - 0.02, a + 0.42, 'out3')), { p: [-150, 90, 1250], l: [LP.x, LP.y - 10, LP.z], fov: 44 }, far)); c.clip(4, 4500); c.fog({ dens: 0.00045 }); c.shadow(pm.clone().add(V(0, 20, 0)), 95); c.key({ dir: [-0.78, 0.52, 0.34], col: 0xf4e6dc, int: lerp(1.4, 4.4, open) }); c.fill({ dir: [0.6, 0.3, 0.7], col: 0x4f86c8, int: 0.7 }); c.hemi({ int: lerp(0.4, 0.6, open) });
  const e = w.point('eye'); c.light(1, [e.x - 14, e.y + 6, e.z + 32], 0xffc090, 6000 * (0.4 + 0.6 * up), 130); c.fx('galaxy', { dir: [0.10, 0.16, -1], size: 1.25, axis: [0.42, 0.88, 0.14], int: 0.015 + 0.15 * open, halo: 0.2 }); c.rays(LP, 0.09 + 0.04 * open, [1, 0.45, 0.18], 0.95, 1.3); c.post({ mblur: 0.7 });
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
