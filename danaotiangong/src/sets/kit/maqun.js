// 栏里的天马群：真天马的雕刻网格，站姿与奔跑烘成骨骼贴图，一次绘制一整排。
// 近排用细网格（带眼、蹄、真辫子、真蝴蝶结），远排用粗网格。每匹只有一个实例矩阵和一对 (跑动相位, 跑动程度)。
import * as THREE from 'three';
import { mat, mesh, fx } from '../../engine/mat.js';
import { U } from '../../engine/globals.js';
import { INDEX } from '../../lib/skeleton.js';
import { decodeMesh } from '../../lib/meshbin.js';
import { hash } from '../../lib/util.js';
import { Quad } from '../../cast/quad.js';
import { ICE_BODY } from '../../cast/_ice.js';
import hi from '../../assets/mesh/tianma.bin';
import lo from '../../assets/mesh/tianma_lo.bin';

const FR = 20, ST = 4; // 奔跑 20 帧 + 4 种站姿
const SKIN = `uniform highp sampler2D uBones; attribute vec4 bi, bw; attribute vec2 iRun;
mat4 bM(int b, int r){ int x=b*3; return transpose(mat4(texelFetch(uBones,ivec2(x,r),0),texelFetch(uBones,ivec2(x+1,r),0),texelFetch(uBones,ivec2(x+2,r),0),vec4(0.,0.,0.,1.))); }
mat4 sM(vec4 i, vec4 w, int r){ return bM(int(i.x),r)*w.x+bM(int(i.y),r)*w.y+bM(int(i.z),r)*w.z+bM(int(i.w),r)*w.w; }
mat4 maM(vec4 i, vec4 w, float id){ mat4 m=mat4(0.); if(iRun.y<.999) m+=sM(i,w,${FR}+int(min(floor(fract(id*7.31)*${ST}.),${ST - 1}.)))*(1.-iRun.y); if(iRun.y>.001) m+=sM(i,w,int(min(floor(fract(iRun.x)*${FR}.),${FR - 1}.)))*iRun.y; return m; }
`;
/** 把若干部件并成一张网格；uv.x 记部件号：0 身 1 蹄 2 眼 3 睑 4 辫 5 结 */
function join(list) {
  let nv = 0, ni = 0; for (const [g] of list) { nv += g.attributes.position.count; ni += g.index.count; }
  const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), T = new Float32Array(nv * 2), B = new Float32Array(nv * 4), I = new Float32Array(nv * 4), W = new Float32Array(nv * 4), X = new Uint32Array(ni); let v = 0, q = 0;
  for (const [g, id] of list) { const a = g.attributes, n = a.position.count; P.set(a.position.array, v * 3); N.set(a.normal.array, v * 3); I.set(a.skinIndex.array, v * 4); for (let i = 0; i < n; i++) { T[(v + i) * 2] = id; T[(v + i) * 2 + 1] = a.uv.getY(i); for (let c = 0; c < 4; c++) { B[(v + i) * 4 + c] = a.bake.getComponent(i, c); W[(v + i) * 4 + c] = a.skinWeight.getComponent(i, c); } } for (let i = 0; i < g.index.count; i++) X[q++] = g.index.getX(i) + v; v += n; }
  const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.BufferAttribute(P, 3)); o.setAttribute('normal', new THREE.BufferAttribute(N, 3)); o.setAttribute('uv', new THREE.BufferAttribute(T, 2)); o.setAttribute('bake', new THREE.BufferAttribute(B, 4)); o.setAttribute('bi', new THREE.BufferAttribute(I, 4)); o.setAttribute('bw', new THREE.BufferAttribute(W, 4)); o.setIndex(new THREE.BufferAttribute(X, 1)); return o;
}
/** 远排的辫子与结：一根一鼓一鼓的六棱辫，两瓣菱形结，全绑在尾骨上 */
function braidLo(J) {
  const P = [], N = [], T = [], B = [], I = [], W = [], X = [], v = (x, y, z, nx, ny, nz, id, bone) => { P.push(x, y, z); N.push(nx, ny, nz); T.push(id, 0); B.push(1, 0.5, 1, 0); I.push(bone, 0, 0, 0); W.push(1, 0, 0, 0); return P.length / 3 - 1; };
  const pts = [1, 2, 3, 4, 5, 6, 7, 8].map((i) => J['tail' + i]), n = 15, m = 5; for (let i = 0; i <= n; i++) { const f = (i / n) * 7, a = Math.min(6, Math.floor(f)), k = f - a, c = pts[a].map((x, q) => x + (pts[a + 1][q] - x) * k), r = (i === n ? 0.004 : i % 2 ? 0.062 : 0.042) * (1 - 0.35 * (i / n)); for (let j = 0; j < m; j++) { const e = (j / m) * 6.283; v(c[0] + Math.cos(e) * r, c[1], c[2] + Math.sin(e) * r, Math.cos(e), 0, Math.sin(e), 4, INDEX['tail' + (a + 1)]); } if (i) for (let j = 0; j < m; j++) { const o = (i - 1) * m, j2 = (j + 1) % m; X.push(o + j, o + j2, o + m + j, o + j2, o + m + j2, o + m + j); } }
  const b = J.tail6, bn = INDEX.tail6; for (const s of [1, -1]) { const o = P.length / 3; for (const [x, y] of [[0, 0], [0.09, 0.075], [0.18, 0.02], [0.1, -0.07], [0.02, -0.02], [0.11, -0.24]]) v(b[0] + s * x, b[1] + y, b[2] - 0.07, 0, 0, -1, 5, bn); for (const [a, c, d] of [[0, 1, 3], [1, 2, 3], [4, 3, 5]]) X.push(o + a, o + c, o + d, o + a, o + d, o + c); }
  const g = new THREE.BufferGeometry(); for (const [k, a, s] of [['position', P, 3], ['normal', N, 3], ['uv', T, 2], ['bake', B, 4], ['bi', I, 4], ['bw', W, 4]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, s)); g.setIndex(X); return g;
}
/** 光鬃：n 束面朝镜头的带子，根在鬃脊上 */
function maneGeo(cr, fore, n, seg) {
  const P = [], N = [], T = [], B = [], I = [], X = []; for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, f = Math.min(0.999, t) * (cr.length - 1), a = Math.floor(f), c = cr[a].map((x, q) => x + (cr[a + 1][q] - x) * (f - a)), s = hash(i + 7) - 0.5, bone = INDEX[t < 0.36 ? 'neck' : t < 0.8 ? 'fingL1' : 'head']; for (let j = 0; j <= seg; j++) for (const e of [-1, 1]) { P.push(c[0] + s * 0.05, c[1], c[2]); N.push(s * 1.1, 0.75, -0.62); T.push(e, j / seg); B.push(0.62 + 0.5 * hash(i + 3), (0.05 + 0.035 * hash(i + 5)) * Math.sqrt(54 / n), 0.95, hash(i * 3.17)); I.push(bone, 0, 0, 0); const v = P.length / 3 - 1; if (e < 0 && j < seg) X.push(v, v + 1, v + 2, v + 1, v + 3, v + 2); } }
  const g = new THREE.BufferGeometry(); for (const [k, a, s] of [['position', P, 3], ['normal', N, 3], ['uv', T, 2], ['bake', B, 4], ['bi', I, 4], ['bw', I.map((_, i) => (i % 4 ? 0 : 1)), 4]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, s)); g.setIndex(X); return g;
}

/** nF 近排匹数，nB 远排匹数。返回 { group, put(i, 矩阵, 相位(圈), 跑动程度, 辫子在不在), done() } */
export function herd(stage, nF, nB) {
  const d = decodeMesh(hi), l = decodeMesh(lo), J = d.joints, q = new Quad(stage, { joints: J, height: 2.35, geos: {}, breath: 0, tail: { lift: -52, curl: -38 } }), nb = q.n, data = new Float32Array((FR + ST) * nb * 12), e = new THREE.Matrix4(), t0 = U.uTime.value; U.uTime.value = 0;
  for (let f = 0; f < FR + ST; f++) { q.reset(); q.alive(0); if (f < FR) q.gallop(0, { phase: f / FR }); else { const s = f - FR; q.pose('stand').head({ pitch: [0, 14, -6, 5][s], yaw: [0, 6, -10, 16][s] }); } q.commit(); for (let i = 0; i < nb; i++) { e.fromArray(q.bm, i * 16).premultiply(q.root.matrix); for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) data[(f * nb + i) * 12 + r * 4 + c] = e.elements[c * 4 + r]; } } U.uTime.value = t0; q.tex.dispose();
  const tex = new THREE.DataTexture(data, nb * 3, FR + ST, THREE.RGBAFormat, THREE.FloatType); tex.needsUpdate = true; const uB = { value: tex }, G = d.geos;
  const ink = { value: 0 }, ma = mat({ color: 0x24548e, roughness: 0.2, bake: true, iid: true, sss: 0x14407a, rim: 1.5, transparent: true, depthWrite: true, decl: ICE_BODY + ' uniform float uInk;', uniforms: { uBones: uB, uInk: ink }, vdecl: SKIN, vert: '{ mat4 B=maM(bi,bw,id); p=(B*vec4(p,1.)).xyz; n=normalize(mat3(B)*n+1e-5); }', surf: MA });
  const bow = mat({ color: 0x1f5f8b, roughness: 0.55, bake: true, iid: true, side: THREE.DoubleSide, sss: 0x123a5a, uniforms: { uBones: uB }, vdecl: SKIN, vert: '{ mat4 B=maM(bi,bw,id); p=(B*vec4(p,1.)).xyz; n=normalize(mat3(B)*n+1e-5); }', surf: BRAID });
  const light = fx({ add: false, iid: true, bake: true, side: THREE.DoubleSide, uniforms: { uBones: uB }, vdecl: SKIN + `vec3 lk(vec3 r, vec3 d, vec3 f, float L, float s, float id, float k, float fl){ vec3 e=normalize(mix(d,f,k*clamp(.25+fl,0.,1.))+1e-4); vec3 c=r+d*L*.36, z=r+e*L, p=mix(mix(r,c,s),mix(c,z,s),s); vec3 sd=normalize(cross(e,vec3(.31,.9,.17))+1e-4), up=cross(sd,e); float t=uTime*(1.6+2.6*fl), ww=L*s*(.05+.075*s), ph=id*41.; return p+sd*ww*sin(s*(5.+3.*id)-t*1.7+ph)+up*ww*sin(s*(4.+4.*id)-t*1.3+ph*1.7); }`,
    vs: `{ mat4 B=maM(bi,bw,vId); vec3 r0=(B*vec4(position,1.)).xyz, d0=normalize(mat3(B)*normal+1e-5); float fl=.16+.84*iRun.y; vec3 f0=normalize(vec3(0.,.24-.18*iRun.y,-.16-iRun.y)); float hs=vBake.w, L=vBake.x*(.75+.5*hs)*(1.+.7*iRun.y), s0=uv.y; p=lk(r0,d0,f0,L,s0,hs+vId*3.,vBake.z,fl); vec3 T=normalize(lk(r0,d0,f0,L,min(s0+.05,1.),hs+vId*3.,vBake.z,fl)-lk(r0,d0,f0,L,max(s0-.05,0.),hs+vId*3.,vBake.z,fl)+1e-5);
      mat3 R=mat3(1.); vec3 o0=vec3(0.);
#ifdef USE_INSTANCING
      R=mat3(instanceMatrix); o0=instanceMatrix[3].xyz;
#endif
      vec3 vv=normalize(transpose(R)*(cameraPosition-o0)-p+1e-4); vec3 S0=cross(T,vv); S0/=max(length(S0),.25); p+=S0*uv.x*vBake.y*pow(max(1.-s0,0.),.55)*(.35+.65*smoothstep(0.,.22,s0)); n=vv; }`,
    fs: 'float x=abs(vUv.x), s=vUv.y; float st=vnoise2(vec2(vUv.x*3.2+vBake.w*30.,s*2.4-uTime*.9+vBake.w*9.)); a=(1.-smoothstep(.25+.5*st,1.,x))*smoothstep(0.,.08,s)*pow(max(1.-s,0.),.7)*(.4+.75*st); float hot=pow(max(1.-x,0.),2.)*(1.-s*.7)*(.5+.8*st); col=mix(vec3(.24,.56,1.),vec3(.88,.97,1.),clamp(.2+hot*1.2,0.,1.))*(.85+hot*2.4);' });
  const group = new THREE.Group(), all = [], add = (geo, m, n, off, kind, o = {}) => { if (!n) return; const g = geo.clone(); g.setAttribute('iid', new THREE.InstancedBufferAttribute(new Float32Array(Array.from({ length: n }, (_, i) => hash((i + off) * 3.3 + 1))), 1)); const run = new THREE.InstancedBufferAttribute(new Float32Array(n * 2), 2); run.usage = THREE.DynamicDrawUsage; g.setAttribute('iRun', run); const x = mesh(g, m, { count: n, ...o }); x.frustumCulled = false; if (geo.index && !o.order) x.userData.cull = true; x.instanceMatrix.setUsage(THREE.DynamicDrawUsage); all.push({ x, run, off, n, kind }); group.add(x); };
  add(join([[G.body, 0], [G.hooves, 1], [G.eyeL, 2], [G.eyeR, 2], [G.lidUL, 3], [G.lidUR, 3]]), ma, nF, 0, 0); add(join([[l.geos.body, 0]]), ma, nB, nF, 0, { cast: false });
  add(join([[G.braid, 4], [G.bow, 5]]), bow, nF, 0, 1, { cast: false }); add(braidLo(J), bow, nB, nF, 1, { cast: false });
  add(maneGeo(d.meta.crest, d.meta.fore, 40, 8), light, nF, 0, 0, { cast: false, receive: false, order: 3 }); add(maneGeo(d.meta.crest, d.meta.fore, 12, 4), light, nB, nF, 0, { cast: false, receive: false, order: 3 });
  const HID = new THREE.Matrix4().makeScale(0, 0, 0);
  return { group, ink, put(i, m, ph, k, braid) { for (const a of all) if (i >= a.off && i < a.off + a.n) { a.x.setMatrixAt(i - a.off, !m || (a.kind && !braid) ? HID : m); a.run.setXY(i - a.off, ph, k); } }, done() { for (const a of all) { a.x.instanceMatrix.needsUpdate = true; a.run.needsUpdate = true; } } };
}
// 皮：冰身（见 cast/_ice.js 的 ICE_BODY），外面罩一层会反光的薄壳。马一律朝世界 +x 站 / 跑，视线换到马身坐标只差一个转角
const MA = `
  float part=uv.x; vec3 vv=normalize(cameraPosition-wp); float nv=clamp(dot(n,vv),0.,1.); vec4 ib=iceBody(p,vec3(-vv.z,vv.y,vv.x),nv,id,bk.x,smoothstep(38.,10.,distance(cameraPosition,wp)));
  s.col=vec3(.030,.095,.20)*mix(.5,1.,bk.x); s.emit+=ib.rgb; s.a=ib.a; s.rough=.16+.12*vnoise(p*9.); s.sss=vec3(.03,.10,.22);
  if(part>.5){ s.a=1.; if(part<1.5){ s.col=vec3(.42,.66,.90); s.emit=vec3(.20,.46,.80)*.8; s.rough=.12; } else if(part<2.5){ s.col=vec3(.01,.02,.05); s.emit*=.05; s.rough=.06; } else { s.col=vec3(.10,.2,.4); s.emit*=.25; } }
  // uInk：亮背景前把马压成明确的冰蓝——身子深下去、不透，轮廓内侧留一道亮边（3-3 横移用；默认 0 = 原样）
  if(uInk>.001&&part<.5){ float ed=smoothstep(.46,.92,1.-nv); s.col=mix(s.col,vec3(.075,.25,.54)*mix(.45,1.,bk.x),uInk); s.emit=mix(s.emit,ib.rgb*.34+vec3(.010,.055,.15)+vec3(.60,.88,1.)*ed*ed*.85,uInk); s.a=mix(s.a,clamp(.92+.08*ed,0.,1.),uInk); s.rough=mix(s.rough,.42,uInk); }`;
const BRAID = `
  if(uv.x<4.5){ float nv=clamp(dot(n,normalize(cameraPosition-wp)),0.,1.); s.col=vec3(.62,.80,.95)*mix(.4,1.,bk.x); s.emit+=vec3(.34,.60,1.)*(.35+.9*pow(1.-nv,2.)); s.rough=.35; } else s.col*=mix(.45,1.,bk.x);`;
