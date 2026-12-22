// 群众：把一组姿态/循环动作烘成骨骼矩阵贴图，用 InstancedMesh 一次画出成百上千个角色。
// 只借用 mat() 的 vert/vdecl 扩展点做蒙皮，所以雾、轮廓光、阴影（深度材质）与主角完全一致，不需要改引擎。
import * as THREE from 'three';
import { U } from './globals.js';
import { mat, mesh } from './mat.js';
import { Actor } from './actor.js';
import { hash } from '../lib/util.js';

export const VDECL = /* glsl */`
attribute vec4 skinIndex; attribute vec4 skinWeight; attribute vec4 iA; attribute vec4 iB; attribute vec3 iC;
uniform highp sampler2D uBones; uniform float uClock; varying vec3 vCrowd;
mat4 cBone(int b, int row){ int x=b*3; return transpose(mat4(texelFetch(uBones,ivec2(x,row),0),texelFetch(uBones,ivec2(x+1,row),0),texelFetch(uBones,ivec2(x+2,row),0),vec4(0.,0.,0.,1.))); }
mat4 cSkin(int row){ mat4 m=cBone(int(skinIndex.x),row)*skinWeight.x; if(skinWeight.y>.01) m+=cBone(int(skinIndex.y),row)*skinWeight.y; if(skinWeight.z>.01) m+=cBone(int(skinIndex.z),row)*skinWeight.z; if(skinWeight.w>.01) m+=cBone(int(skinIndex.w),row)*skinWeight.w; return m; }
/* 一段动作在相位 ph 的蒙皮矩阵：相邻两帧插值；n<0 表示不循环 */
mat4 cClip(float row0, float n, float ph){ float N=abs(n); float f=n>0.?fract(ph)*N:clamp(ph,0.,1.)*(N-1.); float i=min(floor(f),N-1.); float j=n>0.?mod(i+1.,N):min(i+1.,N-1.); float k=f-i; mat4 a=cSkin(int(row0+i+.5)); if(k<.004||N<1.5) return a; return a*(1.-k)+cSkin(int(row0+j+.5))*k; }
`;
export const VERT = /* glsl */`
float ph=iA.z+uClock*iA.w; mat4 M=cClip(iA.x,iA.y,ph); if(iB.z>.001) M=M*(1.-iB.z)+cClip(iB.x,iB.y,iB.w)*iB.z;
p=(M*vec4(p,1.)).xyz; n=normalize(mat3(M)*n+vec3(0.,1e-5,0.)); vCrowd=iC;
`;

/** 常用群众动作。pose(w, u)：u 为循环内 0..1；stride 有值时表示一个循环走过的腿长数，用于按距离驱动 */
const S = (u, k = 1, p = 0) => Math.sin((u * k + p) * Math.PI * 2);
export const CROWD_CLIPS = {
  idle: { dur: 3.2, frames: 16, pose: (w, u) => w.pose('stand').lean([S(u) * 1.5, S(u, 1, 0.2) * 3, 0]).tail({ side: S(u) * 26 }) },
  look: { dur: 4, frames: 20, pose: (w, u) => w.pose('lookout').head({ yaw: S(u) * 28 }) },
  squat: { dur: 3, frames: 14, pose: (w, u) => w.pose('squat').head({ yaw: S(u) * 20, pitch: S(u, 2) * 4 }).tail({ side: S(u) * 30 }) },
  scratch: { dur: 1.2, frames: 16, pose: (w, u) => w.pose('scratch').arm('R', { p: [1.2 + S(u, 3) * 0.08, 0.62 + S(u, 3) * 0.16, 0.08], space: 'head', pole: [1, -0.1, 0.1], fingers: [-0.8, 0.45, -0.25], palm: [-0.5, -0.85, 0] }).head({ roll: S(u, 3) * 3 }) },
  cheer: { dur: 0.9, frames: 18, pose: (w, u) => { const b = Math.max(0, S(u)); w.pose('cheer').pose('squat', 0.35 * Math.max(0, -S(u))).hop(u, 0, 0.5, 0.22).arm('R', { p: [0.3, 0.8 + 0.14 * b, 0.1], hand: 'fist' }).squash(0.05 * S(u)); } },
  jump: { dur: 0.8, frames: 18, pose: (w, u) => w.pose('crouchJump', 0.6 * Math.max(0, S(u, 1, 0.5))).pose('leap', Math.max(0, S(u)) * 0.7).hop(u, 0, 0.5, 0.34) },
  wave: { dur: 0.8, frames: 16, pose: (w, u) => w.pose('cheer').arm('R', { p: [0.3 + 0.24 * S(u), 0.86, 0.1], hand: 'palm' }) },
  bow: { dur: 2.4, frames: 20, pose: (w, u) => { const k = 0.5 - 0.5 * Math.cos(u * 2 * Math.PI); w.pose('kneelBoth').pose('bow', k * k * (3 - 2 * k)); } },
  walk: { dur: 0.9, frames: 20, stride: 1.5, pose: (w, u) => w.gait('walk', 0, { phase: u }) },
  swagger: { dur: 1, frames: 20, stride: 1.55, pose: (w, u) => w.gait('swagger', 0, { phase: u }) },
  march: { dur: 0.9, frames: 20, stride: 1.35, pose: (w, u) => w.gait('march', 0, { phase: u }) },
  run: { dur: 0.5, frames: 20, stride: 3.1, pose: (w, u) => w.gait('run', 0, { phase: u }) },
  prowl: { dur: 1, frames: 20, stride: 1.7, pose: (w, u) => w.gait('prowl', 0, { phase: u }) },
  guard: { dur: 1.6, frames: 14, pose: (w, u) => w.pose('guard').hips([0.02 * S(u), -0.32 + 0.02 * S(u, 2), -0.08]) },
  hold: { dur: 2.6, frames: 10, pose: (w, u) => w.pose('salute_staff').lean([-2 + S(u), -18, 5]) }, // 持兵器肃立（配合 props）
};

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _e = new THREE.Euler(0, 0, 0, 'YXZ'), _c = new THREE.Color();
export class Crowd {
  /**
   * o: { joints, geos:{部件:低模几何(带 skinIndex/skinWeight)}, mats:{部件: mat() 的参数对象（不是材质）}, height, max:500,
   *      clips: CROWD_CLIPS 里的名字数组，或 { 名: {dur, frames, pose(w,u), once, stride} }, props:{部件:{geo, mat, bone}} 刚性随骨道具（兵器）, cast }
   */
  constructor(stage, o) {
    this.max = o.max ?? 500; this.root = new THREE.Group(); this.count = 0;
    const lib = Array.isArray(o.clips) ? Object.fromEntries(o.clips.map((k) => [k, CROWD_CLIPS[k]])) : o.clips || CROWD_CLIPS, w = new Actor(stage, { joints: o.joints, height: o.height, headH: o.headH, geos: {} }), nb = w.n, rows = []; this.clips = {}; this.LL = w.LL;
    const t0 = U.uTime.value; U.uTime.value = 0;
    for (const k in lib) { const c = lib[k]; if (!c) throw new Error('没有这个群众动作：' + k); const n = c.frames ?? 16; this.clips[k] = { row: rows.length, n: c.once ? -n : n, dur: c.dur ?? 1, stride: c.stride ? c.stride * w.LL : 0 }; for (let f = 0; f < n; f++) { w.reset(); w.alive(0); w.tail({ wave: 0 }); c.pose(w, c.once ? f / (n - 1) : f / n); w.commit(); rows.push(this.bake(w, nb)); } }
    U.uTime.value = t0; w.tex.dispose();
    const data = new Float32Array(rows.length * nb * 12); rows.forEach((r, i) => data.set(r, i * nb * 12)); const tex = this.tex = new THREE.DataTexture(data, nb * 3, rows.length, THREE.RGBAFormat, THREE.FloatType); tex.needsUpdate = true;
    const attr = (n) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(this.max * n), n); a.usage = THREE.DynamicDrawUsage; return a; }; this.A = attr(4); this.B = attr(4); this.C = attr(3); this.I = attr(1); this.M = attr(16); for (let i = 0; i < this.max; i++) this.I.array[i] = hash(i + 0.5);
    const one = new Map(); this.clock = { value: 0 }; this.meshes = {}; const parts = { ...o.geos }; for (const k in o.props || {}) parts[k] = rigid(o.props[k].geo, o.props[k].bone);
    for (const k in parts) {
      const src = parts[k], g = new THREE.BufferGeometry(); g.setIndex(src.index); for (const a of ['position', 'normal', 'uv', 'bake', 'skinIndex', 'skinWeight']) if (src.attributes[a]) g.setAttribute(a, src.attributes[a]); if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
      g.setAttribute('iA', this.A); g.setAttribute('iB', this.B); g.setAttribute('iC', this.C); g.setAttribute('iid', this.I);
      const mo = o.props?.[k]?.mat || o.mats?.[k] || o.mats?.default || {}, same = one.get(mo), m = same && !!same.bk === !!g.attributes.bake ? same.m : mat({ ...mo, iid: true, bake: !!g.attributes.bake, vdecl: VDECL + (mo.vdecl || ''), vert: VERT + (mo.vert || ''), decl: 'varying vec3 vCrowd;' + (mo.decl || ''), surf: 's.col*=vCrowd;' + (mo.surf || ''), uniforms: { uBones: { value: tex }, uClock: this.clock, ...mo.uniforms } }); one.set(mo, { m, bk: !!g.attributes.bake }); // 参数对象相同的部件（两只眼、几片眼皮）共用一份材质，引擎会把它们合成一次画
      const x = mesh(g, m, { count: this.max, cast: o.cast ?? true }); x.instanceMatrix = this.M; x.frustumCulled = false; x.userData.cull = true; x.name = k; this.meshes[k] = x; this.root.add(x);
    }
    this.k = 1;
  }
  bake(w, nb) { const r = new Float32Array(nb * 12), b = w.bm, M = w.root.matrix; for (let i = 0; i < nb; i++) { _m.fromArray(b, i * 16).premultiply(M); const e = _m.elements; for (let q = 0; q < 3; q++) for (let c = 0; c < 4; c++) r[i * 12 + q * 4 + c] = e[c * 4 + q]; } return r; }
  /** 放一个：i 号，{ pos:[x,y,z], yaw 角度, tilt:[俯仰,侧], scale, clip, phase, rate 速度倍率(0=停在 phase), dist 走过米数（走跑类动作，脚不打滑）, tint, clip2, phase2, mix 混入另一动作 } */
  place(i, { pos, yaw = 0, tilt, scale = 1, clip = 'idle', phase = 0, rate = 1, dist, tint = 0xffffff, clip2, phase2 = 0, mix = 0 }) {
    if (i >= this.max) return this; const c = this.clips[clip]; if (!c) throw new Error(`群众没有烘这个动作：${clip}。已有：${Object.keys(this.clips).join(' ')}`);
    _e.set((tilt?.[0] || 0) * Math.PI / 180, yaw * Math.PI / 180, -(tilt?.[1] || 0) * Math.PI / 180); pos.isVector3 ? _p.copy(pos) : _p.set(pos[0], pos[1], pos[2]); _m.compose(_p, _q.setFromEuler(_e), _s.setScalar(scale)).toArray(this.M.array, i * 16);
    const A = this.A.array, B = this.B.array, C = this.C.array, j = i * 4; if (dist !== undefined) { phase += dist / ((c.stride || 1) * scale); rate = 0; }
    A[j] = c.row; A[j + 1] = c.n; A[j + 2] = phase; A[j + 3] = rate / c.dur; const d = clip2 && this.clips[clip2]; B[j] = d ? d.row : 0; B[j + 1] = d ? d.n : 1; B[j + 2] = d ? mix : 0; B[j + 3] = phase2; _c.set(tint); C[i * 3] = _c.r; C[i * 3 + 1] = _c.g; C[i * 3 + 2] = _c.b;
    if (i >= this.count) this.count = i + 1; this.dirty = true; return this;
  }
  /** 批量摆放：each(n, (i, o, r) => { o.pos=[…]; o.clip=… })，r(k) 给出该角色固定的随机数 0..1。每帧调用即可做群体动画，也可 each([起,止], …) 只更新一段 */
  each(n, fn) { const [a, b] = Array.isArray(n) ? n : [0, n]; for (let i = a; i < Math.min(b, this.max); i++) { const o = { pos: [0, 0, 0] }; if (fn(i, o, (k = 0) => hash(i * 1.37 + k * 71.3 + 0.21)) !== false) this.place(i, o); else this.place(i, { pos: [0, -999, 0], scale: 0.0001, clip: Object.keys(this.clips)[0] }); } if (!Array.isArray(n)) this.count = Math.min(n, this.max); return this; }
  clear() { this.count = 0; return this; }
  // 实体接口：可直接当 defineFx/defineActor 的返回值
  reset() { this.count = 0; }
  commit() { this.clock.value = U.uTime.value; for (const k in this.meshes) this.meshes[k].count = this.count; if (this.dirty) { for (const a of [this.A, this.B, this.C, this.M]) { a.clearUpdateRanges(); a.addUpdateRange(0, this.count * a.itemSize); a.needsUpdate = true; } this.dirty = false; } }
}
/** 刚性道具：按静止姿态模型坐标建模的几何，整体绑到一根骨头 */
import { INDEX } from '../lib/skeleton.js';
function rigid(geo, bone) { const g = geo.clone(), n = g.attributes.position.count, i = new Uint16Array(n * 4), w = new Float32Array(n * 4); for (let k = 0; k < n; k++) { i[k * 4] = INDEX[bone]; w[k * 4] = 1; } g.setAttribute('skinIndex', new THREE.BufferAttribute(i, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(w, 4)); return g; }
