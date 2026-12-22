// 困惑的鱼：海没了，它还在。圆眼、厚嘴唇、一脸“嗯？”。Beast 的骨架最简版：没有腿，身子会摆尾，胸鳍慢慢划。
import * as THREE from 'three';
import { defineActor } from '../engine/registry.js';
import { decodeMesh } from '../lib/meshbin.js';
import { mat, fx } from '../engine/mat.js';
import { U } from '../engine/globals.js';
import { INDEX } from '../lib/skeleton.js';
import { clamp, smooth } from '../lib/util.js';
import { v3, vset, vsub, vadd, qeul, qmul, qrot, qcopy } from '../engine/ik.js';
import bytes from '../assets/mesh/yu.bin';
import * as K from './kit.js';
import { Beast, QCH as CH } from './quad.js';

const C = (c) => ({ value: new THREE.Color(c) });
const fishMat = () => mat({
  color: 0x4f8fa8, roughness: 0.3, bake: true, clearcoat: 0.7, clearcoatRoughness: 0.18, sss: 0x1a4a52, rim: 1.4, uniforms: { uBack: C(0x1d4f74), uBelly: C(0xf0ead6), uLip: C(0xc98f92) }, decl: 'uniform vec3 uBack, uBelly, uLip;',
  surf: `float a=atan(p.x,p.y-.5+1e-5); vec2 q=vec2(a*5.2,p.z*44.); vec3 l=lin(q); float ld=lod(40.), fs=bk.z*ld; float up=clamp((p.y-.5)/.17,-1.,1.); float bl=smoothstep(.25,.75,bk.w)*(1.-smoothstep(.85,.95,bk.w));
    float pat=smoothstep(.45,.62,vnoise(p*vec3(11.,13.,11.)+3.)+up*.16); vec3 c=mix(s.col,uBack,clamp(pat*.8+smoothstep(.2,.95,up)*.7,0.,1.)); c=mix(c,uBelly,bl);
    vec3 V=normalize(cameraPosition-wp); float nv=clamp(dot(n,V),0.,1.); vec3 ir=.5+.5*cos(6.2831*(vec3(.0,.33,.62)+nv*1.1+l.x*.5+p.z*2.)); c=mix(c,c*(.65+.7*l.x),fs); c=mix(c,c*.35,l.y*fs*.8); c+=ir*.13*fs*(.3+l.x)*(1.-bl*.4); 
    float lip=(1.-smoothstep(.030,.036,abs(p.y-.5+.056+.03*min(1.,p.x*p.x/.0041))))*smoothstep(.2,.222,p.z)*(1.-smoothstep(.058,.072,abs(p.x))); c=mix(c,uLip*(.9+.2*vnoise(p*120.)),lip*.85); float ck=exp(-pow(length(vec3(abs(p.x)-.1,p.y-.455,p.z-.175))/.035,2.)); c=mix(c,uLip*1.05,ck*.45);
    c*=mix(.45,1.,smoothstep(0.,.8,bk.x)); c=mix(c,vec3(.05,.015,.02),smoothstep(.85,.95,bk.w)); s.col=c; s.rough=mix(.28,.36,l.y*fs); s.h=l.x*.0016*fs+vnoise(p*300.)*.00012*(1.-bk.z);`,
});
const finMat = () => mat({ color: 0x6fb0c0, roughness: 0.35, bake: true, side: THREE.DoubleSide, transparent: true, depthWrite: true, sss: 0x4fa0a8, rim: 1.2, uniforms: { uBack: C(0x1d4f74) }, decl: 'uniform vec3 uBack;', surf: 'float r=abs(sin(uv.x*34.)); s.col=mix(uBack,s.col*1.25,smoothstep(.0,.75,uv.y))*(.55+.5*r); s.col=mix(s.col,vec3(.9,.95,.88),smoothstep(.86,1.,uv.y)*.6); s.h=r*.0012; s.a=mix(.96,.55,smoothstep(.15,.9,uv.y)*(1.-.45*r)); s.sss*=1.2;' });
const T1 = v3(), E1 = [0, 0, 0, 1];

class Fish extends Beast {
  resolve() {
    if (!this.dirty || this.busy) return this; this.busy = true; this.dirty = false; const Z = this.Z, I = INDEX, P = this.pos, Q = this.rot, R = this.rest, T = U.uTime.value, sd = this.seed * 7.31, f = this.fish, A = Math.PI * 2;
    this.LL = 0.3; this.rootMatrix([0, 0.5, 0]); const ph = f.ph ?? T * f.rate, H = I.hips, wag = Math.sin(ph * A); vadd(P[H], R[H], [0, 0.006 * Math.sin(T * 1.7 + sd), 0]);
    const le = this.get('lean'), hd = this.get('head'), nk = this.get('neck'); qeul(Q[H], le[0], le[1] - wag * 5 * f.amp, le[2] + Math.sin(T * 0.9 + sd) * 2); const kid = (c, p, rx = 0, ry = 0, rz = 0) => { vsub(T1, R[c], R[p]); qrot(T1, Q[p], T1); vadd(P[c], P[p], T1); qeul(E1, rx, ry, rz); qmul(Q[c], Q[p], E1); };
    const h2 = [0, 0, 0], n2 = [0, 0, 0], [eg, ek] = this.gazeAt(Q[H], vset(v3(), 0, 0.56, 0.1), h2, n2, 0); hd[0] += h2[0] + nk[0]; hd[1] += h2[1] + nk[1] + wag * 2 * f.amp; hd[2] += nk[2];
    for (const b of ['spine', 'chest', 'neck']) kid(I[b], I.hips, hd[0] * 0.3, hd[1] * 0.3, hd[2] * 0.3); kid(I.head, H, hd[0] * 0.75, hd[1] * 0.75, hd[2] * 0.75);
    const fl = f.fin; for (const s of 'LR') { const m = s === 'L' ? 1 : -1, w = Math.sin(T * f.finRate + (m > 0 ? 0 : 0.6)); kid(I['clav' + s], H, 0, 0, Math.sin(T * 2.1) * 3); kid(I['arm' + s], H, w * 12, m * (-14 - 24 * Math.cos(T * f.finRate + 0.5) * fl), m * (w * 30 * fl + f.shrug * 42)); kid(I['leg' + s], H, 6 * Math.sin(T * 2.3 + m), 0, m * 8 * Math.sin(T * 2.6)); }
    for (let i = 1; i <= 8; i++) kid(I['tail' + i], i === 1 ? H : I['tail' + (i - 1)], 0, (Math.sin(ph * A - i * 0.62) * (3 + i * 2.1) + f.bend * 9) * f.amp ** 0.7, 0);
    for (const b of ['shin', 'foot', 'toe', 'fore', 'hand']) for (const s of 'LR') { const i = I[b + s]; vsub(P[i], R[i], [0, 0, 0]); qcopy(Q[i], [0, 0, 0, 1]); } this.faceUp(eg, ek, T, sd); this.busy = false; return this;
  }
}
defineActor('yu', (stage) => {
  const d = decodeMesh(bytes), body = fishMat(), fin = finMat(), lid = mat({ color: 0x2f6c88, roughness: 0.35, bake: true, sss: 0x123c48, clearcoat: 0.6, surf: 's.col*=.85+.3*vnoise(p*60.); s.col=mix(s.col,vec3(.02,.05,.07),bk.z*.8);' }), eye = K.eyeMat({ iris: 0xb9b56a, r: 0.62, pupil: 0.36, sclera: 0xf4f0e4, scleraRim: [0.8, 0.85, 0.9] });
  const fins = ['tail', 'dorsal', 'anal', 'pecL', 'pecR', 'pelL', 'pelR'], mats = { default: body, eyeL: eye, eyeR: eye, lidUL: lid, lidUR: lid, lidDL: lid, lidDR: lid }; for (const f of fins) mats[f] = fin; const { tail, ...g } = d.geos, geos = { ...g, caudal: tail }; mats.caudal = fin;
  const w = new Fish(stage, { joints: d.joints, geos, mats, name: 'yu', height: 0.7, headH: 0.36, eyeYaw: d.meta.eyeYaw, breath: 0, seed: 2, gaze: { yaw: 40, pitch: 25, head: 0.4 }, face: { lidClose: 62, lidCloseD: 26, brow: -22, jaw: 18, eyeMax: 26, smile: 0.05, lidTilt: -16 },
    looks: { fish: Object.keys(geos), qiu: [...Object.keys(geos), 'ball'] }, defaultLook: 'fish', glowAt: ['hips', [0, 0.5, 0]], moods: { 困惑: { lid: 0.1, brow: 0.6, browIn: 0.35, smile: -0.7 }, 惊: { wide: 1, brow: 1, open: 0.8 }, 木: { lid: 0.42, smile: -0.4 } } });
  w.fish = { ph: null, rate: 0.7, amp: 0.6, fin: 1, finRate: 3.2, shrug: 0, bend: 0 };
  // 包着它的水球：菲涅尔边、缓缓起伏、一弯高光
  const bu = { uR: { value: 0.52 }, uWob: { value: 1 } }, ball = new THREE.Mesh(new THREE.SphereGeometry(1, 72, 48), fx({ add: false, depthWrite: false, uniforms: bu, vdecl: 'uniform float uR, uWob;', vs: 'vec3 q=normalize(p); float d=(vnoise(q*2.2+uTime*.7)-.5)*.16+(vnoise(q*4.5-uTime*.9)-.5)*.05; p=q*uR*(1.+d*uWob); n=normalize(q+(vec3(vnoise(q*2.2+uTime*.7+7.),vnoise(q*2.2+uTime*.7+17.),vnoise(q*2.2+uTime*.7+27.))-.5)*.5*uWob);', fs: `float nv=clamp(dot(normalize(vNW),vView),0.,1.), f=pow(1.-nv,2.4); vec3 r=reflect(-vView,normalize(vNW)); float hi=smoothstep(.955,.999,dot(r,normalize(vec3(-.62,.7,.1))))*.8+.25*smoothstep(.97,1.,dot(r,normalize(vec3(.75,-.6,.05)))); float st=smoothstep(.8,.86,vnoise(r*22.))*f*.8;
    col=mix(vec3(.08,.34,.46),vec3(.55,.9,1.),f)+vec3(1.4)*hi+st; a=clamp(.1+.72*f+hi*.9,0.,1.);` })); ball.renderOrder = 6; const hold = new THREE.Group(); hold.position.y = 0.5; hold.add(ball); w.root.add(hold); w.parts.ball = ball; ball.frustumCulled = false; w.look('fish');
  const reset = w.reset.bind(w); w.reset = () => { reset(); Object.assign(w.fish, { ph: null, rate: 0.7, amp: 0.6, fin: 1, finRate: 3.2, shrug: 0, bend: 0 }); bu.uR.value = 0.52; bu.uWob.value = 1; return w; };
  /** 一脸困惑：左看 → 停 → 眨眼 → 右看 → 停 → 看镜头。t 本镜秒数，一轮 5 秒；k 融入 */
  w.puzzle = (t, k = 1) => {
    const x = ((t % 5) + 5) % 5, e = (a, b) => smooth(clamp((x - a) / (b - a))), yaw = 34 * e(0.35, 0.7) - 68 * e(1.75, 2.15) + 34 * e(3.4, 3.8), tl = 9 * e(0.5, 1.0) - 20 * e(2.0, 2.5) + 11 * e(3.5, 4.1), ey = 24 * e(0.2, 0.4) - 48 * e(1.55, 1.75) + 24 * e(3.2, 3.4), bl = Math.max(Math.sin(Math.PI * clamp((x - 1.35) / 0.26)), Math.sin(Math.PI * clamp((x - 3.0) / 0.26)), Math.sin(Math.PI * clamp((x - 4.4) / 0.3)));
    w.mood('困惑', k).expr({ wide: 0.35, open: 0.14 + 0.12 * Math.sin(t * 2.4), brow: 0.35 + 0.5 * e(3.7, 4.0) * (1 - e(4.7, 5)), blink: bl * k }, k).eyes({ yaw: ey * k, pitch: -3 }).head({ yaw: yaw * k, roll: tl * k }); w.asym = (0.9 * e(0.5, 0.9) - 1.8 * e(1.9, 2.3) + 1.7 * e(3.5, 4.0)) * k; w.fish.shrug = 0.7 * e(3.8, 4.1) * (1 - e(4.6, 4.95)) * k; w.fish.amp = 0.45; return w;
  };
  /** 游：dist 游过的米数（摆尾按距离）；amp 摆幅；bend -1..1 转弯时弓身 */
  w.swim = (dist, { amp = 1, bend = 0 } = {}) => { Object.assign(w.fish, { ph: dist / 0.55, amp, bend, fin: 0.4 }); return w; }; w.walk = w.gallop = w.run = (d) => w.swim(d);
  /** 水球：r 半径(0 不显示)，wob 晃动 */
  w.water = (r = 0.52, wob = 1) => { ball.visible = r > 0; bu.uR.value = r; bu.uWob.value = wob; return w; };
  w.tail = (o = {}) => { if (o.side !== undefined) w.fish.bend = o.side / 40; return w; }; w.H = 0.62; w.headH = 0.5; w.reset(); return w;
});
