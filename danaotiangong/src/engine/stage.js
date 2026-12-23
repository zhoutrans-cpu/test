// 舞台：一个场景、一套固定灯位（数量恒定，避免换景时重新编译着色器）、环境反射、大气、相机。
// 每帧先 reset() 回到默认，再由“光色方案 look”和镜头逐项覆盖。
import * as THREE from 'three';
import { U, Q, MIR, YAN } from './globals.js';
import { Post, postDefaults } from './post.js';
import { Passes } from './passes.js';
import './mat.js';

const col = (c) => (c && c.isColor ? c : Array.isArray(c) ? new THREE.Color(c[0], c[1], c[2]) : new THREE.Color(c));
const vec = (v) => (v && v.isVector3 ? v.clone() : new THREE.Vector3(...v));

export const LOOK0 = {
  key: { dir: [0.5, 0.8, 0.45], col: 0xfff0dc, int: 3 },
  fill: { dir: [-0.6, 0.25, 0.5], col: 0x88a8ff, int: 0.5 },
  hemi: { sky: 0x9db8ff, gnd: 0x4a3a30, int: 0.35 },
  env: { id: 'studio', k: 0.6, rot: 0 },
  fog: { col: 0x101828, sun: [0, 0, 0], dens: 0, hk: 0, hy: 0, max: 1 },
  rim: { col: 0xbfd4ff, int: 0.6, dir: [0, 0.4, -1], p: 3 },   // dir 为相机空间：x 右 y 上 z 朝镜头；默认从背后上方
  bg: 0x05070d,
  post: {},
};

const A0 = 2.2; // 原画幅
export class Stage {
  constructor(renderer) {
    this.r = renderer; this.scene = new THREE.Scene(); this.scene.background = new THREE.Color(0);
    this.camera = new THREE.PerspectiveCamera(35, 16 / 9, 0.1, 6000);
    const key = this.key = new THREE.DirectionalLight(0xffffff, 3); key.castShadow = true;
    key.shadow.mapSize.set(Q.shadow, Q.shadow); key.shadow.radius = 2.2; key.shadow.autoUpdate = true;
    const fill = this.fill = new THREE.DirectionalLight(0xffffff, 0.5), hemi = this.hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 0.3);
    this.scene.add(key, key.target, fill, fill.target, hemi);
    this.pts = [0, 1, 2, 3].map(() => { const p = new THREE.PointLight(0xffffff, 0, 0, 2); this.scene.add(p); return p; });
    this.post = new Post(renderer); this.pmrem = new THREE.PMREMGenerator(renderer);
    this.envs = {}; this.envDefs = {}; this.aspect = 16 / 9; this.win = null; this.peek = { yaw: 0, pitch: 0 }; // peek：暂停时观众拖动环视；win：取景窗，见 commit()
    this.defEnv('studio', { top: 0x6f86b8, mid: 0xb9b4b0, bot: 0x2a2220, soft: [{ dir: [0.6, 0.7, 0.5], col: 0xfff2e0, int: 9, size: 0.35 }, { dir: [-0.8, 0.3, 0.2], col: 0x9cc0ff, int: 4, size: 0.4 }, { dir: [0, 0.2, -1], col: 0xffffff, int: 5, size: 0.25 }] });
    this.passes = new Passes(this); this.reset();
  }
  /** 环境反射预设：top/mid/bot 渐变 + 若干柔光块 soft:[{dir,col,int,size(弧度半径)}]。金属的质感主要来自这里。 */
  defEnv(id, def) { this.envDefs[id] = def; }
  envTex(id) {
    if (this.envs[id]) return this.envs[id];
    const d = this.envDefs[id]; if (!d) throw new Error('没有这个环境预设：' + id);
    const n = d.soft?.length || 0;
    const m = new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, uniforms: { a: { value: col(d.top) }, b: { value: col(d.mid) }, c: { value: col(d.bot) }, g: { value: d.gain ?? 1 }, sd: { value: (d.soft || []).map((s) => vec(s.dir).normalize()) }, sc: { value: (d.soft || []).map((s) => col(s.col).clone().multiplyScalar(s.int ?? 5)) }, ss: { value: (d.soft || []).map((s) => s.size ?? 0.3) }, sp: { value: d.sharp ?? 2.2 } },
      vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `varying vec3 d; uniform vec3 a,b,c; uniform float g,sp; ${n ? `uniform vec3 sd[${n}]; uniform vec3 sc[${n}]; uniform float ss[${n}];` : ''}
        void main(){ vec3 q=normalize(d); vec3 o=q.y>0.?mix(b,a,1.-pow(max(1.-q.y,0.),sp)):mix(b,c,1.-pow(max(1.+q.y,0.),sp*1.6)); o*=g;
        ${n ? `for(int i=0;i<${n};i++){ float w=acos(clamp(dot(q,sd[i]),-1.,1.)); o+=sc[i]*(1.-smoothstep(ss[i]*.72,ss[i],w)); }` : ''} gl_FragColor=vec4(o,1.); }`,
    });
    const s = new THREE.Scene(), b = new THREE.Mesh(new THREE.SphereGeometry(10, 48, 32), m); s.add(b);
    const rt = this.pmrem.fromScene(s, 0, 0.1, 50); b.geometry.dispose(); m.dispose();
    return (this.envs[id] = rt.texture);
  }
  /** 用实际场景内容（如烘好的星云天空）生成环境反射 */
  envFromScene(id, scene, blur = 0.02) { this.envs[id] = this.pmrem.fromScene(scene, blur, 0.1, 8000).texture; return this.envs[id]; }

  reset() {
    this.post.p = postDefaults(); this.L = null; this.sh = { c: new THREE.Vector3(0, 1, 0), r: 6 };
    this.camPos = new THREE.Vector3(0, 1.6, 6); this.camLook = new THREE.Vector3(0, 1.2, 0); this.camUp = new THREE.Vector3(0, 1, 0);
    this.fov = 35; this.roll = 0; this.jit = new THREE.Vector3(); this.jitR = 0; this.clip = [0.1, 6000]; this.focusAt = null;
    for (const p of this.pts) { p.intensity = 0; p.position.set(0, -999, 0); p.distance = 0; p.decay = 2; }
    U.uWind.value.set(1, 0, 0.3, 1); U.uLidK.value.set(0, 1, 0.03, 0); YAN.uYanP.value.w = YAN.uYe.value = 0; this.rimCam = [0, 0.4, -1]; this.mir = null;
    this.applyLook(LOOK0);
  }
  applyLook(look, k = 1) {
    const L = look;
    const c3 = (dst, src) => (k >= 1 ? dst.copy(col(src)) : dst.lerp(col(src), k)), n = (a, b) => (b === undefined ? a : a + (b - a) * k);
    if (L.key) { if (L.key.dir) { const d = vec(L.key.dir).normalize(); this.keyDir = k >= 1 || !this.keyDir ? d : this.keyDir.lerp(d, k).normalize(); } if (L.key.col !== undefined) c3(this.key.color, L.key.col); this.key.intensity = n(this.key.intensity, L.key.int); if (L.key.soft !== undefined) this.key.shadow.radius = L.key.soft; else if (k >= 1) this.key.shadow.radius = 2.2; if (L.key.shadow !== undefined) this.key.shadow.intensity = L.key.shadow; else if (k >= 1) this.key.shadow.intensity = 1; }
    if (L.fill) { if (L.fill.dir) this.fill.position.copy(vec(L.fill.dir)); if (L.fill.col !== undefined) c3(this.fill.color, L.fill.col); this.fill.intensity = n(this.fill.intensity, L.fill.int); }
    if (L.hemi) { if (L.hemi.sky !== undefined) c3(this.hemi.color, L.hemi.sky); if (L.hemi.gnd !== undefined) c3(this.hemi.groundColor, L.hemi.gnd); this.hemi.intensity = n(this.hemi.intensity, L.hemi.int); }
    if (L.env) { if (L.env.id && k > 0.5) this.scene.environment = this.envTex(L.env.id); this.scene.environmentIntensity = n(this.scene.environmentIntensity, L.env.k); if (L.env.rot !== undefined) this.scene.environmentRotation.set(0, L.env.rot, 0); }
    if (L.fog) { const f = U.uFogK.value; if (L.fog.col !== undefined) c3(U.uFogCol.value, L.fog.col); if (L.fog.sun !== undefined) c3(U.uFogSun.value, L.fog.sun); f.set(n(f.x, L.fog.dens), n(f.y, L.fog.hk), n(f.z, L.fog.hy), n(f.w, L.fog.max)); if (L.fog.dir) this.fogDir = vec(L.fog.dir).normalize(); else if (k >= 1) this.fogDir = null; }
    if (L.rim) { if (L.rim.col !== undefined || L.rim.int !== undefined) { const t = col(L.rim.col ?? 0xffffff).clone().multiplyScalar(L.rim.int ?? 1); k >= 1 ? U.uRimCol.value.copy(t) : U.uRimCol.value.lerp(t, k); } if (L.rim.dir) this.rimCam = L.rim.dir; if (L.rim.p !== undefined) U.uRimP.value = L.rim.p; }
    if (L.bg !== undefined && L.bg !== null) c3(this.scene.background, L.bg);
    if (L.post) this.postSet(L.post, k);
    if (L.wind) U.uWind.value.set(...L.wind);
  }
  postSet(o, k = 1) { const p = this.post.p; for (const key in o) { const a = p[key], b = o[key]; p[key] = k >= 1 || a === null || b === null || b.isVector3 ? b : Array.isArray(b) ? b.map((x, i) => a[i] + (x - a[i]) * k) : typeof b === 'number' ? a + (b - a) * k : b; } }
  resize(w, h) { this.aspect = w / h; this.post.size(w, h); }

  /** 把本帧参数落实到灯光、相机、uniform，然后渲染 */
  commit() {
    const cam = this.camera, f = cam.fov;
    let fov = this.fov; const A = this.aspect, W = this.win, hh = W ? (W.k * A0) / A : 1;
    // 取景窗 { x, y, k }（竖屏导出用，见 shuping.js）：机位、朝向、透视一概不动，只在同一张底片上换一扇窗来看。窗心 x、y 在原画幅里 -1..1（右、上为正），k 是窗宽占原画幅宽的几成；
    // 窗的高度跟着输出画幅走，多半比原画幅高：天和地都多看见一截。hh = 窗高是原画幅高的几倍
    this.post.hh = hh; this.post.win = W; U.uResH.value = this.post.h / hh;
    if (W) cam.setViewOffset(A0, 1, ((W.x + 1 - W.k) / 2) * A0, (1 - W.y - hh) / 2, W.k * A0, hh); else if (cam.view) cam.clearViewOffset();
    // 竖着的屏幕：按水平视野保底，画面主体不出框
    if (!W && A < 2.1) { const h = 2 * Math.atan(Math.tan((this.fov * Math.PI) / 360) * A0); const keep = 2 * Math.atan(Math.tan(h / 2) * 0.72 / A) * 180 / Math.PI; fov = Math.min(78, Math.max(this.fov, keep)); }
    cam.fov = fov; cam.aspect = W ? A0 : A; cam.near = this.clip[0]; cam.far = this.clip[1]; cam.updateProjectionMatrix();
    if (this.peek.yaw || this.peek.pitch) {
      const o = this.camPos.clone().sub(this.camLook), ax = new THREE.Vector3().crossVectors(this.camUp, o).normalize();
      this.camPos.copy(this.camLook).add(o.applyAxisAngle(ax, this.peek.pitch).applyAxisAngle(this.camUp, this.peek.yaw));
    }
    cam.position.copy(this.camPos).add(this.jit); cam.up.copy(this.camUp); cam.lookAt(this.camLook.clone().addScaledVector(this.jit, 0.6)); cam.rotateZ(this.roll + this.jitR); cam.updateMatrixWorld(true);
    this.post.subj = this.focusAt?.isVector3 ? this.focusAt : null; this.post.aimed = this.focusAt !== null; this.post.lookD = this.camPos.distanceTo(this.camLook); // 跟拍时哪儿算“人”、镜头看着多远，运动模糊要用
    if (this.focusAt !== null) this.post.p.focus = typeof this.focusAt === 'number' ? this.focusAt : Math.max(0.05, -this.focusAt.clone().applyMatrix4(cam.matrixWorldInverse).z);
    U.uRimDir.value.set(...this.rimCam).applyQuaternion(cam.quaternion).normalize();
    U.uKeyDir.value.copy(this.keyDir); U.uKeyCol.value.copy(this.key.color).multiplyScalar(this.key.intensity / Math.PI);
    U.uFogDir.value.copy(this.fogDir || this.keyDir);
    // 阴影相机：跟随主体，按贴图像素取整避免抖动
    const { c, r } = this.sh, sc = this.key.shadow.camera, D = r * 4, tx = (2 * r) / Q.shadow;
    const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(this.keyDir, new THREE.Vector3(), Math.abs(this.keyDir.y) > 0.98 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0)));
    const p = c.clone().applyQuaternion(q.clone().invert()); p.x = Math.round(p.x / tx) * tx; p.y = Math.round(p.y / tx) * tx; p.applyQuaternion(q);
    this.key.target.position.copy(p); this.key.position.copy(p).addScaledVector(this.keyDir, D);
    if (sc.right !== r || sc.far !== D * 2) { sc.left = -r; sc.right = r; sc.top = r; sc.bottom = -r; sc.near = 0.05; sc.far = D * 2; sc.updateProjectionMatrix(); }
    this.key.shadow.normalBias = tx * (this.sh.nb ?? 1.6); this.key.shadow.bias = this.sh.bias ?? -0.00035; // 布景可在 commit 里写 stage.sh.nb / bias：大全景里陡峭的崖面要给大一点，否则满是锯齿状的自阴影
    this.key.target.updateMatrixWorld(); this.key.updateMatrixWorld();
  }
  /** 平面镜：以 y=h 水平面为镜面，先用镜像相机画一遍（分辨率随画质档 Q.mirror） */
  renderMirror() {
    const { y, k } = this.mir, cam = this.camera, m = (this.mcam ??= new THREE.PerspectiveCamera()), W = Math.max(16, Math.round(this.post.w * Q.mirror)), H = Math.max(16, Math.round(this.post.h * Q.mirror));
    if (!this.mrt || this.mrt.width !== W || this.mrt.height !== H) { this.mrt?.dispose(); this.mrt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: Q.msaa > 2 ? 2 : 0 }); MIR.uMir.value = this.mrt.texture; }
    if (cam.position.y <= y + 0.01) { MIR.uMirK.value = 0; return; }
    const dir = cam.getWorldDirection(new THREE.Vector3()), up = new THREE.Vector3(0, 1, 0).applyQuaternion(cam.quaternion), R = (v, p) => new THREE.Vector3(v.x, p ? 2 * y - v.y : -v.y, v.z);
    m.position.copy(R(cam.position, true)); m.up.copy(R(up)).negate().negate(); m.lookAt(m.position.clone().add(R(dir))); m.near = cam.near; m.far = cam.far; m.fov = cam.fov; m.aspect = cam.aspect; m.view = cam.view && { ...cam.view, offsetX: A0 - cam.view.offsetX - cam.view.width }; /* 镜中左右是反的 */ m.updateProjectionMatrix(); m.updateMatrixWorld(true); m.matrixWorldInverse.copy(m.matrixWorld).invert();
    // 斜近裁剪面：切掉镜面以下的东西
    const pl = new THREE.Plane(new THREE.Vector3(0, 1, 0), -(y + 0.01)).applyMatrix4(m.matrixWorldInverse), c = new THREE.Vector4(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant), e = m.projectionMatrix.elements;
    const q = new THREE.Vector4((Math.sign(c.x) + e[8]) / e[0], (Math.sign(c.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]); c.multiplyScalar(2 / c.dot(q)); e[2] = c.x; e[6] = c.y; e[10] = c.z + 1; e[14] = c.w; m.projectionMatrixInverse.copy(m.projectionMatrix).invert();
    MIR.uMirVP.value.multiplyMatrices(m.projectionMatrix, m.matrixWorldInverse); MIR.uMirK.value = 0; // 镜中不再套镜；渲染期间换成空贴图，否则会形成反馈回路而整块地面不画
    MIR.uMir.value = this.mblank ??= new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); if (!this.mblank.version) this.mblank.needsUpdate = true;
    this.r.setRenderTarget(this.mrt); this.r.clear(); this.passes.apply('mirror', m); this.r.render(this.scene, m); MIR.uMirK.value = k; MIR.uMir.value = this.mrt.texture;
  }
  /** 三遍共用一份物件清单：阴影（一帧只画一次）→ 倒影 → 主画面。每遍画多细由 passes.js 决定 */
  render(out = null) {
    const P = this.passes; P.begin();
    try { if (this.mir) this.renderMirror(); else MIR.uMirK.value = 0; P.apply('main', this.camera); this.post.render(this.scene, this.camera, this.post.p, out); } finally { P.restore(); P.end(); }
  }
  /** 只走一遍取舍、不画：预热时用它把这一帧要用的减面网格都排进队里 */
  plan() { const P = this.passes; P.begin(); try { P.apply('main', this.camera); if (this.mir) P.apply('mirror', this.camera); P.apply('shadow', this.camera); } finally { P.restore(); P.end(); } }
}
