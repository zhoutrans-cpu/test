// 小鱼群：几种小鱼绕着大殿慢慢游。全在顶点着色器里：绕圈、起伏、摆尾、偶尔成团；一次绘制。
import * as THREE from 'three';
import { defineFx } from '../engine/registry.js';
import { mat } from '../engine/mat.js';
import { Q } from '../engine/globals.js';
import { hash } from '../lib/util.js';

const MAX = 1200;
/** 一条小鱼：身子一圈圈截面 + 尾鳍背鳍胸鳍的薄片。bake.z=1 是鳍，uv.y 沿鳍长；长 1 米，头朝 +Z */
function fishGeo() {
  const P = [], N = [], T = [], B = [], I = [], prof = [[-0.36, 0.035, 0.012], [-0.24, 0.06, 0.03], [-0.06, 0.135, 0.07], [0.12, 0.165, 0.088], [0.27, 0.135, 0.078], [0.39, 0.075, 0.05], [0.46, 0.012, 0.01]], n = 9;
  prof.forEach(([z, h, w], i) => { for (let j = 0; j <= n; j++) { const a = (j / n) * Math.PI * 2; P.push(Math.sin(a) * w, Math.cos(a) * h, z); const l = Math.hypot(Math.sin(a) / w, Math.cos(a) / h); N.push(Math.sin(a) / w / l, Math.cos(a) / h / l, z > 0.2 ? 0.5 : z < -0.1 ? -0.25 : 0); T.push(j / n, i / 6); B.push(1, 0.5, 0, 0); if (i < 6 && j < n) { const q = i * (n + 1) + j; I.push(q, q + n + 1, q + 1, q + 1, q + n + 1, q + n + 2); } } });
  const fin = (pts, nx) => { const b = P.length / 3; pts.forEach(([x, y, z, v]) => { P.push(x, y, z); N.push(...nx); T.push(0.5, v); B.push(1, 0.5, 1, 0); }); for (let i = 1; i < pts.length - 1; i++) I.push(b, b + i, b + i + 1); };
  fin([[0, 0, -0.33, 0], [0, 0.2, -0.56, 1], [0, 0.05, -0.47, 0.8], [0, -0.05, -0.47, 0.8], [0, -0.2, -0.56, 1]], [1, 0, 0]); fin([[0, 0.14, 0.14, 0], [0, 0.27, -0.02, 1], [0, 0.2, -0.16, 0.8], [0, 0.09, -0.16, 0]], [1, 0, 0]); for (const m of [-1, 1]) fin([[m * 0.075, -0.03, 0.16, 0], [m * 0.2, -0.1, 0.02, 1], [m * 0.1, -0.12, 0.02, 0.6]], [0, 1, 0]);
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setAttribute('bake', new THREE.Float32BufferAttribute(B, 4)); g.setIndex(I); return g;
}
defineFx('yuqun', () => {
  const g = fishGeo(), S = new Float32Array(MAX * 4), K = new Float32Array(MAX * 4); for (let i = 0; i < MAX; i++) { const team = Math.floor(hash(i * 0.77 + 3) * 9), a = team * 2.4 + (hash(i + 0.31) - 0.5) * (0.5 + 0.9 * hash(team)); S.set([a, hash(team + 11) * 0.8 + 0.2 * hash(i * 3.1), (hash(team + 5) * 2 - 1) * 0.75 + 0.3 * (hash(i * 1.9 + 2) * 2 - 1), hash(i * 7.3)], i * 4); K.set([team % 4, hash(team + 21) < 0.3 ? -1 : 1, 0.75 + 0.5 * hash(i + 8), 0.8 + 0.5 * hash(team + 31)], i * 4); }
  g.setAttribute('iS', new THREE.InstancedBufferAttribute(S, 4)); g.setAttribute('iK', new THREE.InstancedBufferAttribute(K, 4));
  const u = { uC: { value: new THREE.Vector3() }, uR: { value: new THREE.Vector4(4, 9, 3, 1) }, uM: { value: new THREE.Vector4(0, 0.2, 0, 1) }, uGl: { value: 0 } };
  const m = mat({ color: 0xffffff, roughness: 0.28, side: THREE.DoubleSide, bake: true, sss: 0x2a5a60, rim: 1.3, uniforms: u, vdecl: 'attribute vec4 iS, iK; uniform vec3 uC; uniform vec4 uR, uM; varying vec4 vK;',
    vert: `float t=uTime*uM.w, dir=iK.y, r=mix(uR.x,uR.y,iS.y)+.35*sin(t*.31+iS.w*20.), a=iS.x+uM.z+dir*t*.5*iK.w/max(r,.5)*2., sz=uM.y*iK.z*mix(1.,.6,step(2.5,iK.x)); vec3 o=uC+vec3(cos(a)*r,iS.z*uR.z+.22*sin(t*.6+iS.w*30.),sin(a)*r);
      o+=uM.x*normalize(vec3(sin(iS.w*51.),cos(iS.w*77.)*.6+.3,cos(iS.w*33.))+1e-3)*(.5+iS.w)*uR.y;
      vec3 F=vec3(-sin(a),.1*cos(t*.6+iS.w*30.),cos(a))*vec3(dir,1.,dir); F=normalize(F); vec3 X=normalize(cross(vec3(0.,1.,0.),F)), Y=cross(F,X); vec3 q=p; float kind=iK.x; q.y*=kind<.5?1.:kind<1.5?1.45:kind<2.5?.72:.9; q.z*=kind<1.5?1.:1.15; float k=smoothstep(.25,-.55,q.z); q.x+=sin(t*7.*iK.w+iS.w*40.+q.z*5.)*.13*k; vK=vec4(kind,iS.w,q.z,q.y); p=o+(X*q.x+Y*q.y+F*q.z)*sz; n=normalize(X*n.x+Y*n.y+F*n.z+1e-5);`,
    decl: 'varying vec4 vK; uniform float uGl;', surf: `float k=vK.x; vec3 a=k<.5?vec3(.62,.74,.78):k<1.5?vec3(.78,.72,.52):k<2.5?vec3(.14,.42,.48):vec3(.75,.55,.6), b=k<.5?vec3(.05,.2,.32):k<1.5?vec3(.10,.22,.30):k<2.5?vec3(.75,.85,.7):vec3(.35,.2,.3);
      a=a*a*.62; b=b*b*.75; float up=smoothstep(-.02,.12,vK.w), st=k<.5?up:k<1.5?smoothstep(.1,-.1,abs(sin(vK.z*13.))-.45):k<2.5?smoothstep(.025,.0,abs(vK.w-.02)):up*.6; vec3 c=mix(a,b,st); float eye=length(vec2(vK.z-.31,vK.w-.035)); c=mix(vec3(.6),c,smoothstep(.026,.034,eye)); c=mix(vec3(.01),c,smoothstep(.014,.02,eye)); c=mix(c,mix(b,a,.5)*(.6+.5*abs(sin(vK.w*90.))),bk.z); s.col=c; s.metal=.25*(1.-bk.z); s.rim=mix(1.,.08,bk.z); s.sss*=1.-.6*bk.z; s.emit+=c*uGl;` });
  const x = new THREE.Mesh(g, m); x.frustumCulled = false; const root = new THREE.Group(); root.add(x); const DEF = { center: [0, 3, 0], r: [4, 9], h: 3, n: 200, size: 0.24, speed: 1, burst: 0, turn: 0, glow: 0.12 }; let o = { ...DEF };
  return { root, u, reset() { o = { ...DEF }; }, /** { center, r:[内,外半径], h 上下半高, n 条数(≤1200), size 鱼长(米), speed, burst 0..1 惊散, turn 整群转角(弧度), glow } */ set(p) { Object.assign(o, p); }, commit() { u.uC.value.set(...o.center); u.uR.value.set(o.r[0], o.r[1], o.h, 1); u.uM.value.set(o.burst, o.size, o.turn, o.speed); u.uGl.value = o.glow; g.instanceCount = Math.min(MAX, Math.max(1, Math.round(o.n * Q.crowd))); } };
});
