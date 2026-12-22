// 壳层毛发：同一张蒙皮网格实例化 N 层，逐层沿法线外推；毛丝图案来自一张带 mipmap 的小贴图，所以远看自动糊成绒面，不闪。
import * as THREE from 'three';
import { mat } from './mat.js';
import { rng } from '../lib/util.js';
import { Q } from './globals.js';

let TEX = null;
/** 毛丝贴图：R 该处毛丝高度（锥形）G 毛丝编号 B 成簇。一格 40×40 根 */
export function strandTex() {
  if (TEX) return TEX; const N = 256, C = 40, R = rng(77), d = new Uint8Array(N * N * 4), cell = N / C, H = new Float32Array(N * N), ID = new Float32Array(N * N);
  for (let j = 0; j < C; j++) for (let i = 0; i < C; i++) { const cx = (i + 0.5 + (R() - 0.5) * 0.9) * cell, cy = (j + 0.5 + (R() - 0.5) * 0.9) * cell, L = 0.55 + 0.45 * R(), id = R(), r = cell * (0.62 + 0.25 * R()), q = Math.ceil(r); for (let y = -q; y <= q; y++) for (let x = -q; x <= q; x++) { const px = Math.floor(cx) + x, py = Math.floor(cy) + y, dd = Math.hypot(px + 0.5 - cx, py + 0.5 - cy) / r; if (dd >= 1) continue; const h = L * (1 - dd * dd * 0.9 - dd * 0.1), k = ((py + N) % N) * N + ((px + N) % N); if (h > H[k]) { H[k] = h; ID[k] = id; } } }
  for (let k = 0; k < N * N; k++) { const x = (k % N) / N * Math.PI * 2, y = Math.floor(k / N) / N * Math.PI * 2, b = 0.5 + 0.2 * Math.sin(x * 3 + Math.sin(y * 2) * 1.6) + 0.2 * Math.sin(y * 4 + Math.sin(x * 3) * 1.4) + 0.1 * Math.sin(x * 7 + y * 5); d[k * 4] = H[k] * 255; d[k * 4 + 1] = ID[k] * 255; d[k * 4 + 2] = b * 255; d[k * 4 + 3] = 255; }
  TEX = new THREE.DataTexture(d, N, N, THREE.RGBAFormat); TEX.wrapS = TEX.wrapT = THREE.RepeatWrapping; TEX.magFilter = THREE.LinearFilter; TEX.minFilter = THREE.LinearMipmapLinearFilter; TEX.generateMipmaps = true; TEX.anisotropy = 4; TEX.needsUpdate = true; return TEX;
}
/**
 * fur(geo, o) → 可直接放进 Actor 的 geos（或 addPart）的 SkinnedMesh（一次绘制）。没有蒙皮属性的几何返回普通 Mesh。
 * o: { layers 随画质档 7–16, length .02 毛长(米), density 380 每米毛丝数, color, tip 梢色, colorGLSL:'改 c(vec3)；可用 p uv bk id(毛丝随机数) h(0根1梢)',
 *      mask:'bk.z' 哪里长毛 0..1（GLSL，可用 p n uv bk；也控制毛长）, comb:'vec3(0.,-1.,-.3)' 毛流方向（GLSL，静止姿态空间，可用 p n）, lean .7 倒伏程度,
 *      decl 顶点片元共用的声明, frag 只给片元的声明, stateGLSL 最后改 s 的语句（s bk p wp vFn h 可用）,
 *      strandGLSL 刚取完毛丝图案 t(vec4 高度/编号/成簇) 之后的语句，可用 q(图案坐标) w(三向权重) vFl(此处毛长 0..1)：例如毛短的地方换更细的丝,
 *      wind 1, clump .5 成簇, rim 1.6 逆光绒边, dark .3 根部明暗, roughness .8, rest:true 几何是 Cloth/Strand 时（花纹跟着静止坐标走） }
 */
export function fur(geo, o = {}) {
  const { layers = Q.fur, length = 0.02, density = 380, color = 0xb06a2c, tip = 0xf0c078, colorGLSL = '', mask = 'bk.z', comb = 'vec3(0.,-1.,-.3)', lean = 0.7, wind = 1, clump = 0.5, rim = 1.6, dark = 0.3, roughness = 0.8, sss = 0x3a1c08, spec = 1, decl = '', frag = '', stateGLSL = '', strandGLSL = '', uniforms = {}, order = 1, rest = false, fin = '' } = o;
  const g = new THREE.InstancedBufferGeometry(); g.setIndex(geo.index); for (const k in geo.attributes) g.setAttribute(k, geo.attributes[k]); if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
  g.instanceCount = layers; g.setAttribute('iid', new THREE.InstancedBufferAttribute(new Float32Array(Array.from({ length: layers }, (_, i) => i / (layers - 1))), 1)); g.boundingSphere = geo.boundingSphere;
  const skinned = !!geo.attributes.skinIndex, u = { uFurT: { value: strandTex() }, uFur: { value: new THREE.Vector4(length, density / 40, lean, wind) }, uTip: { value: new THREE.Color(tip) }, uFk: { value: new THREE.Vector4(clump, dark, rim, spec) }, ...uniforms };
  const m = mat({
    color, roughness, sss, rim: 1, iid: true, rest, bake: !!geo.attributes.bake, transparent: true, uniforms: u, fin,
    vdecl: `uniform vec4 uFur; varying vec3 vFn; varying vec3 vFt; varying float vFl;
#ifdef USE_SKINNING
mat4 getBoneMatrix( const in float i );
#endif
${decl}`,
    vert: `vFn=n; float fm=clamp(${mask},0.,1.); vFl=fm; vec3 cb=${comb}; cb-=n*dot(cb,n); float cl=length(cb); cb=cl>1e-4?cb/cl*min(1.,cl*1.5):vec3(0.);
      float L=uFur.x*fm; float wv=(vnoise(wp0*9.+vec3(uTime*1.7,0.,uTime))-.5)*uFur.w*uWind.w*.55; p+=n*id*L*(1.-.35*uFur.z*id)+(cb*uFur.z+cross(n,cb)*wv+cb*wv*.5)*id*id*L; n=normalize(n+cb*(.35*id));
      vec3 tv=normalize(n*(1.-.6*uFur.z)+cb*uFur.z*1.4+vec3(1e-4));
#ifdef USE_SKINNING
      mat4 fb=getBoneMatrix(skinIndex.x)*skinWeight.x+getBoneMatrix(skinIndex.y)*skinWeight.y+getBoneMatrix(skinIndex.z)*skinWeight.z+getBoneMatrix(skinIndex.w)*skinWeight.w; tv=mat3(fb)*tv;
#endif
      vFt=toWorldN(tv);`,
    decl: `uniform sampler2D uFurT; uniform vec4 uFur; uniform vec3 uTip; uniform vec4 uFk; varying vec3 vFn; varying vec3 vFt; varying float vFl;\n${decl}\n${frag}`,
    surf: `float h=id; vec3 w=abs(normalize(vFn+1e-5)); w=pow(w,vec3(6.)); w/=w.x+w.y+w.z; vec3 q=p*uFur.y;
      vec4 t=texture2D(uFurT,q.zy)*w.x+texture2D(uFurT,q.xz+.37)*w.y+texture2D(uFurT,q.xy+.71)*w.z;${strandGLSL ? '\n      ' + strandGLSL : ''}
      float big=texture2D(uFurT,(abs(vFn.y)>.7?p.xz:vec2(p.x+p.z,p.y))*uFur.y*.21).b; float H=t.r*mix(1.,.45+1.1*big,uFk.x); float fw=.05+fwidth(H)*.6;
      s.a=(h<.001?1.:smoothstep(h*.9-fw,h*.9+fw,H))*smoothstep(.02,.12,vFl); if(s.a<.07) discard;
      vec3 c=mix(s.col,uTip,smoothstep(.35,1.,h)*.65); c*=.78+.44*t.g; { float id=t.g; ${colorGLSL} }
      c*=mix(uFk.y,1.12,smoothstep(0.,.85,h));
      vec3 T=normalize(vFt), V=normalize(cameraPosition-wp), Hv=normalize(V+uKeyDir+1e-4); float tl=dot(T,uKeyDir), th=dot(T,Hv);
      c*=.72+.5*sqrt(max(0.,1.-tl*tl)); c*=1.+uFk.w*1.6*pow(max(0.,1.-th*th),24.)*h;
      s.col=c; s.ao=mix(.4,1.,smoothstep(0.,.7,h)); s.rim=uFk.z*(.25+h*1.4); s.sss*=h*1.6; ${stateGLSL}`,
  });
  const x = skinned ? new THREE.SkinnedMesh(g, m) : new THREE.Mesh(g, m); x.castShadow = false; x.receiveShadow = true; x.renderOrder = order; x.frustumCulled = !skinned; x.customDepthMaterial = undefined; m.userData.fur = u.uFur; return x; // fur 标记：远处自动减层、倒影里不画，见 passes.js
}
