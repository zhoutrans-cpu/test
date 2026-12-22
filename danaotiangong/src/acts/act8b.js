// 尾声（下）　五百年：8-5 至 8-8。补完的动作。比第一幕沉，但是暖的
import * as THREE from 'three';
import { V, at, kf, hit, win, lerp, clamp, smooth, wob, hash } from '../lib/util.js';
import { SHOTS } from '../script.js';
import { U } from '../engine/globals.js';
import { huiA, nieA } from './common.js';
import '../sets/yinzhi.js';
import '../sets/huaguo.js';
import '../fx/index.js';
import '../cast/wukong.js';
import '../cast/tangseng.js';
import '../cast/baima.js';
import '../cast/xiaohou.js';
import { wk, wave, WAVE_STOP, giggle, idle, blink, cv, mixCam, bareHands, pov, nieHand, ORANGE, ORANGE_LIT } from './common.js';
import { CUP } from './act6a.js';
import { DARK } from './act1.js';

const D = Math.PI / 180, A22 = 2.2;
/** 机位里的画面点（sx sy 为 -1..1，离镜头 d 米）→ 世界坐标：摆“家”、摆远处那颗星用 */
const scr = (k, sx, sy, d) => { const p = V(...k.p), f = V(...k.l).sub(p).normalize(), r = V().crossVectors(f, V(0, 1, 0)).normalize(), v = V().crossVectors(r, f), h = Math.tan(k.fov * D / 2) * d; return p.addScaledVector(f, d).addScaledVector(r, sx * h * A22).addScaledVector(v, sy * h); };
/** 正对着拍：看点 (x,y,z)、画面在那里有 H 米高、镜头退 d 米 */
const front = (x, y, z, H, d, dy = 0) => ({ p: [x, y + dy, z + d], l: [x, y, z], fov: 2 * Math.atan(H / 2 / d) / D });

export default {
  '8-5': (t, u, c) => {
    const s = c.set('yinzhi', { sunAt: V(0, 0, -200) }), L0 = c.line(0), L1 = c.line(1), OUT = 0.6;
    const q = at(t, 3.1, 4.5, 'io'), C0 = front(0.0, 1.16, 0, 2.35, 7.4), C1 = front(-0.12, 1.36, 0, 1.55, 7.4), C = mixCam(C0, C1, q); cv(c, C); c.clip(0.2, 3000);
    s.set({ sunAt: scr(C1, 0.80, -0.30, 130), sunR: 0.7 }, c);
    const m = c.actor('tangseng').at(-0.72, 0, 0).face(-40).lantern({ lit: 1 - at(t, OUT, OUT + 0.06), flick: at(t, 0, 0.4), smoke: at(t, OUT, OUT + 2.8, 'lin') }), w = bareHands(wk(c)).at(1.35, 0.45, 0).face(55).pose('squat').floor(0), h = c.actor('baima').at(0.45, 0, -0.95).face(-86).pose('follow').alive(0.6);
    if (t > 3.2) w.at(0.45, 0, 0.05).face(-40).pose('stand').floor(0);
    h.rein(m.point('handL'), 0.12);
    console.log('# saddle', ['saddle', 'chin', 'eye'].map((n) => h.point(n).toArray().map((v) => v.toFixed(2)).join()).join(' | '), 'stone', s.anchors.stone.toArray().join());
    c.focus(7.4, 0.3); c.shadow([0, 0.8, 0], 2.4); c.say(m, '唐僧'); c.say(w, '悟空');
  },
  '8-7': (t, u, c) => {
    const s = c.set('yinzhi', {}), A = s.anchors;
    const d = 34, W = A.onRoad(d, 0), yaw = A.yawAt(d) + Math.PI + 0.35, H = huiA([W.x, W.y, W.z], yaw);
    cv(c, H); c.clip(0.2, 3000); s.set({ sunAt: scr(H, 0.66, -0.34, 150), stone: false }, c);
    const w = bareHands(wk(c)).at(W).turn(yaw / D).pose('stand').floor(W.y); wave(w, { cup: 0, up: 1, a: WAVE_STOP }); w.arm('L', CUP);
    for (const [i, dd] of [[0, 7], [1, 12]]) { const P = A.onRoad(d + dd, 0.4 * (i ? -1 : 1)); if (!i) c.actor('tangseng').at(P).face(A.yawAt(d + dd) / D); else c.actor('baima').at(P).face(A.yawAt(d + dd) / D); }
    c.focus(V(W.x, W.y + 1.3, W.z), 0.35); c.shadow([W.x, W.y + 0.8, W.z], 2.4);
  },
};
void THREE; void kf; void hit; void win; void clamp; void smooth; void wob; void hash; void SHOTS; void U; void nieA; void giggle; void idle; void blink; void pov; void nieHand; void ORANGE; void ORANGE_LIT; void DARK;
