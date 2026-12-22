// 第六幕（上）　这儿高：6-1 至 6-5。笑停在 6-1 的第 6 秒；从那一刻起，所有人的动作量只剩平时的三分之一
import * as THREE from 'three';
import { V, at, kf, hit, win, lerp, clamp, smooth, wob, hash, path } from '../lib/util.js';
import { defineFx } from '../engine/registry.js';
import { fx } from '../engine/mat.js';
import '../sets/lingxiao.js';
import '../sets/longgong.js';
import '../sets/pantao.js';
import '../sets/huaguo.js';
import '../fx/index.js';
import '../cast/wukong.js';
import '../cast/taibai.js';
import '../cast/yudi.js';
import '../cast/xianguan.js';
import '../cast/longwang.js';
import '../cast/xiaohou.js';
import '../cast/pangma.js';
import '../cast/houqun.js';
import '../cast/straw.js';
import { wk, taibai, kid, wave, WAVE_STOP, huiA, idle, blink, cv, mixCam, bareHands } from './common.js';

/** 第六幕的殿内：比前五幕压下来一档，灯河更亮，人才站得住（与下半幕一致） */
const DUSKY = { hemi: { int: 0.95 }, key: { int: 1.1, shadow: 0.7 }, fill: { int: 0.2 }, env: { k: 0.4 }, post: { exposure: 1.05, con: 1.16 } };
/** 悟空：手和尾巴都要露出来 */
const wu = (c, id) => bareHands(wk(c, id)).alive(0);

export default {
  '6-1': (t, u, c) => {
    const STOP = 6.0, T = Math.min(t, STOP), L = c.line(0), s = c.set('lingxiao', { cut: 1, lampK: 1.7, halo: 1.5 }), W = s.anchors.sill, H = huiA([W.x, W.y, W.z], Math.PI); c.look(DUSKY);
    // —— 人
    const HOP = [0.92, 1.40], up = clamp((T - HOP[0]) / (HOP[1] - HOP[0])), air = up > 0 && up < 1 ? Math.sin(up * Math.PI) : 0, yaw = lerp(34, 180, at(T, HOP[0] + 0.02, HOP[1], 'io')), land = hit(T, HOP[1], 7) * (T >= HOP[1] ? 1 : 0), w = wu(c);
    const lau = 1 - at(T, 0.55, 0.95), slap = (x) => { const q = (T - x) / 0.30; return q > 0 && q < 1 ? Math.sin(q * Math.PI) ** 2 : 0; }, sl = Math.max(slap(-0.22), slap(0.10), slap(0.42)), chk = Math.sin(T * 26) * lau;
    w.at(W.x, W.y + 0.16 * air, W.z).floor(W.y).turn(yaw).pose('stand').mood('大笑');
    w.pose('laugh', 0.7 * lau); w.hips([0.02 * chk, -0.10 * lau - 0.16 * land - 0.10 * win(T, HOP[0] - 0.16, HOP[0] + 0.05, 0.1), 0]);
    // 两手：先拍腿，落地时张开找平衡
    w.arm('R', { p: [0.10, -0.62 + 0.42 * (1 - sl), 0.40], pole: [1, 0.2, -0.4], fingers: [-0.3, -0.5, 0.8], palm: [-0.1, -1, -0.2], hand: 'flat' }, lau);
    w.arm('LR', { p: [0.62, -0.42 + 0.3 * air, 0.12], pole: [1, -0.2, -0.4], hand: 'palm' }, win(T, HOP[0], HOP[1] + 0.7, 0.2, 0.55) * 0.85);
    const cup = at(T, L.end - 0.05, L.end + 0.4), raise = at(T, 2.72, 3.24, 'io'), t0 = STOP - 2.857; let a = -WAVE_STOP;
    if (T > t0) { const x = (T - t0) / 2.857, y = x < 0.94 ? x * 1.022 : lerp(0.94 * 1.022, 1, 1 - (1 - (x - 0.94) / 0.06) ** 2.0); a = Math.sin(Math.asin(WAVE_STOP) - 7 * Math.PI * (1 - Math.min(y, 1))) * lerp(0.75, 1, at(T, t0, t0 + 1)); }
    wave(w, { cup, up: raise, a });
    // 脸：从大笑，到看呆，到得意
    const awe = win(T, HOP[1] - 0.05, 2.55, 0.18, 0.5), joy = at(T, 2.2, 2.9);
    w.mood('得意', at(T, 0.7, 1.2)).mood('愣', 0.75 * awe).expr({ smile: 0.85, wide: 0.5 * awe }).mood('大笑', 0.55 * joy).crescent(0.2 * joy);
    c.say(w, '悟空');
    w.expr({ open: lerp(0, 0.42, at(T, L.end + 0.5, STOP - 0.1)), blink: Math.max(blink(T, 0.95), blink(T, 2.62)) });
    // 眼睛：先看满殿的人，再被整个宇宙抓住，再往右下找家
    const HOME = V(W.x - 9, W.y - 7, W.z - 26), SKY = V(W.x + 3, W.y + 6, W.z - 20);
    w.gaze(SKY, at(T, 0.98, 1.25)).gaze(HOME, at(T, 2.45, 2.8)); idle(w, T, 0.6); w.u('uEye', lerp(0.12, 0.26, at(T, 1.4, 1.9)));
    // —— 镜头：从他身前绕过去，绕出窗外，落在挥A；最后几秒还在极慢地蹭，手一停，它也停死
    const end = Math.atan2(H.p[0] - W.x, H.p[2] - W.z), k = 0.95 * at(T, 0.55, 3.7, 'io') + 0.05 * clamp((T - 2.4) / (STOP - 2.4)), az = lerp(0.72, end, k), r1 = Math.hypot(H.p[0] - W.x, H.p[2] - W.z), r = lerp(3.3, r1, k);
    c.cam([W.x + Math.sin(az) * r, lerp(W.y + 1.12, H.p[1], k), W.z + Math.cos(az) * r], [lerp(W.x, H.l[0], k), lerp(W.y + 1.08, H.l[1], k), W.z], lerp(27, H.fov, k)); c.clip(0.1, 3000);
    // —— 光
    c.key({ dir: [0.55, 0.6, 0.75], col: 0xfff0d8, int: 2.6 }); c.fill({ dir: [0.6, 0.2, -1], col: 0x9db8ff, int: 0.9 }); c.rim({ col: 0xfff0d4, int: 1.5, dir: [0.2, 0.5, -1], p: 2.6 });
    c.focus(w.point('eye'), 0.6); c.shadow([W.x, W.y + 0.8, W.z], 2.4);
  },
};
