// 悟空的脸·甲“小猴长大了”：换头版演员。身体、披挂、本事都用 wukong.js 的，这里只给头部网格，与皮毛、眼睛、须发、神态的参数。
import { defineActor } from '../engine/registry.js';
import { CH } from '../engine/actor.js';
import { INDEX } from '../lib/skeleton.js';
import { qeul, qmul, qrot, qt, v3 } from '../engine/ik.js';
import { makeWukong } from './wukong.js';
import head from '../assets/mesh/wk_a.bin';

/** 毛流：脸周先贴着往外，再往后上方卷，像火；头顶从额往后梳 */
const COMB = `mix(vec3(0.,-1.,-.25),(abs(p.x)>.05&&p.y<1.42&&p.y>1.2?mix(vec3(sign(p.x)*1.,(p.y-1.34)*4.,-.75),vec3(sign(p.x)*.5,1.,-.75),smoothstep(.085,.17,abs(p.x))):vec3(p.x*5.,mix(-1.1,.5,smoothstep(1.17,1.36,p.y)),-1.)),smoothstep(1.13,1.2,p.y))`;
/** 眼里的光：上方一大一小，主要跟着瞳仁、略微跟着镜头，两只眼永远一样 */
const GLINT = 's.col*=1.-.8*min(uCore*uEye*3.,1.); s.emit*=1.-.35*min(uCore*uEye*3.,1.); vec3 gv=normalize((viewMatrix*vec4(n,0.)).xyz); vec2 gp=mix(uv,gv.xy,.3); s.emit+=vec3(1.,.95,.88)*(3.2*smoothstep(.13,.1,length(gp-vec2(-.19,.27)))+1.6*smoothstep(.068,.045,length(gp-vec2(.13,.37))));';
/** 脸边的绒毛：越靠近裸皮越短、越稀、越像皮肤的桃粉色，没有边线 */
const EDGE = 's.a*=smoothstep(.06,.46,bk.z+(t.g-.5)*.4); if(s.a<.06) discard; { float e=1.-smoothstep(.1,.7,bk.z); s.col=mix(s.col,mix(vec3(.9,.44,.25),vec3(.36,.05,.02),bk.w*.6)*(1.05+.2*t.g),e); s.ao=mix(s.ao,1.,e); }';

/**
 * 神态。除通用参数外另有几项只归这张脸（见 makeWkA）：
 *   up   下眼睑另外往上顶的角度（笑弯了眼）
 *   tilt 眉绕眉心转的角度（正 = 眉头抬起、眉梢垂下，忧；负 = 眉头压低，怒）  droop 上睑外角垂下的角度（负 = 内角压低，凶）
 */
const MOODS = {
  平静: { smile: 0.34, brow: 0.45, tilt: 9, lid: -0.05 },
  得意: { smile: 0.95, squint: 0.3, lid: 0.08, brow: 0.6, tilt: 0, L: { brow: 0.7, smile: 0.35 } },
  坏笑: { smile: 0.55, squint: 0.5, lid: 0.1, brow: -0.3, tilt: -4, R: { smile: -0.35, brow: -0.2 }, L: { smile: 0.85, brow: 1.5 } },
  大笑: { smile: 1.2, open: 0.85, squint: 0.3, up: 14, brow: 1.3, tilt: -2 },
  憋笑: { smile: 0.9, squint: 0.9, brow: 1.1, tilt: 8, pucker: 0.75, mouthY: 0.35, open: -0.03, L: { smile: 0.3 }, R: { smile: 0.3 } },
  愣: { brow: 1.2, wide: 0.8, open: 0.3, smile: -0.6, pucker: 0.45 },
  疑惑: { brow: 0.2, browIn: 0.4, squint: 0.15, smile: -0.55, L: { brow: 1.7, lid: -0.1 }, R: { brow: -0.8, lid: 0.16 } },
  馋: { brow: 1.0, wide: 0.6, smile: 0.8, open: 0.32, tilt: 6 },
  心疼: { brow: -0.35, tilt: 27, droop: 10, browIn: 0.35, lid: 0.12, smile: -0.05, L: { smile: 0.3 } },
  强笑: { brow: -0.2, tilt: 24, droop: 9, browIn: 0.3, smile: 1.05, wide: 0.1, open: 0.13 },
  怒: { brow: -1.0, tilt: -14, droop: -9, browIn: 0.9, squint: 0.4, smile: -0.8 },
  困: { lid: 0.6, brow: 0.7, tilt: 14, droop: 12, smile: -0.7, open: 0.2, pucker: 0.35, L: { lid: 0.14 } },
  睡: { lid: 1, brow: 0.3, smile: 0.4, blink: false },
};

const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const XK = ['tilt', 'droop', 'up'];
/** 给演员接上这张脸多出来的几项表情。逐帧无状态：reset 归零，mood 写入 */
export function makeWkA(stage, tw = {}) {
  const w = makeWukong(stage, {
    head,
    skin: { color: 0xa0601f, pale: 0xe8be84, skin: 0xf4b088, blush: 0xa62e14 },
    eye: { iris: 0xd98a10, r: 0.78, pupil: 0.36, sclera: 0xb8946a, spark: 0, art: GLINT },
    lid: { color: 0xb0583c, sss: 0xa84428, lidArt: 's.rim=.3*(1.-bk.z); s.rough=mix(.6,1.,bk.z);', line: 0x140604 },
    brow: { color: 0x3c1a08, tip: 0x9c5a20, streak: 12 }, tuft: { color: 0xac681e, tip: 0xffcf80 },
    headFur: [0.02, 700, { clump: 0.55, comb: COMB, mask: 'bk.z*(1.-.55*smoothstep(.15,.24,abs(p.x)))', faceGLSL: EDGE, colorGLSL: 'c*=.78+.42*vnoise(vec3(p.x*46.,p.y*20.,p.z*20.));' }],
    moods: MOODS, face: { lidClose: 48, lidCloseD: 16, brow: 7, jaw: 24 }, ...tw,
  });
  const X = Object.fromEntries(XK.map((k) => [k, 0])), F = { reset: w.reset, mood: w.mood, faceUp: w.faceUp }, q1 = qt();
  w.reset = function () { F.reset.call(w); for (const k of XK) X[k] = 0; return w; };
  w.mood = function (n, k = 1) { const m = w.def.moods?.[n]; for (const a of XK) X[a] += ((m?.[a] || 0) - X[a]) * k; return F.mood.call(w, n, k); };
  w.faceUp = function (...a) {
    F.faceUp.apply(this, a); const Q = this.rot;
    const h = Q[INDEX.head], S = this.S, e = CH.expr, sm0 = S[e + 5], up = qrot(v3(), h, [0, 1, 0]), fw = qrot(v3(), h, [0, 0, 1]), rot = (b, x, z) => { qeul(q1, x, 0, z); const q = Q[INDEX[b]]; qmul(q, q.slice(), q1); };
    rot('jaw', -1.3 * (1 - Math.min(1, Math.max(0, S[e + 6]) * 8)), 0); // 闭嘴时下颌再抬一点，唇缝合成一道细线
    for (const s of 'LR') {
      const m = s === 'L' ? 1 : -1, sm = sm0 + (w.X.side[s].smile || 0) + w.X.wink[s] * 0.35, c = this.pos[INDEX['mouth' + s]], pos = Math.max(0, sm), neg = Math.min(0, sm);
      const lift = 0.02 * (S[e] + (w.X.side[s].brow || 0)) + 0.045 * S[e + 4], b = this.pos[INDEX['brow' + s]], cut = 0.65 * Math.max(0, lift - 0.016) * this.hd; for (let i = 0; i < 3; i++) b[i] -= up[i] * cut; // 眉再高也不钻进冠箍里
      if (X.tilt) rot('brow' + s, 0, m * X.tilt); if (X.droop) rot('lidU' + s, 0, m * X.droop); if (X.up) rot('lidD' + s, -X.up, 0);
      const wk = w.X.wink[s], dn = -Math.asin(Math.max(-1, Math.min(1, dot(qrot(v3(), Q[INDEX['eye' + s]], [0, 0, 1]), up)))) * 57.3; // 眼往下看多少度
      rot('lidU' + s, 7 * wk - 0.44 * Math.max(0, dn) * (1 - Math.min(1, Math.max(0, S[e + 2], wk))), 0); if (wk) rot('lidD' + s, -9 * wk, 0); // 眼大，往下看时上睑少跟一点，才不像瞧不起人；挤眼要挤严
      if (sm) { rot('mouth' + s, 14 * pos, 0); for (let i = 0; i < 3; i++) c[i] += fw[i] * 0.03 * pos * this.hd + up[i] * 0.045 * neg * this.hd; } // 笑：颧肉往前往上鼓，顶住下眼睑；撇嘴：吻部厚，多往下拽一点才看得出
    }
  };
  w.reset(); return w;
}
defineActor('wkA', (stage) => makeWkA(stage));
