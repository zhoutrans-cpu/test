// 草与竹篾：草毯、斗笠共用一个着色程序。两组斜向草茎一压一挑，边上散着草梢。
import * as THREE from 'three';
import { defineFx } from '../engine/registry.js';
import { clamp, lerp, smooth } from '../lib/util.js';
import { mat } from '../engine/mat.js';
/** size:[宽,长] 一块面料的米数（配合 uv 0..1）；cell 每米几股；radial 1 = 斗笠式放射编法（uv.x 绕圈, uv.y 自顶到檐）；fringe 边缘散草的宽度(占比) */
export const strawMat = (o = {}) => mat({
  color: o.color ?? 0xb8935c, roughness: 0.82, side: THREE.DoubleSide, rest: o.rest, bake: o.bake ?? false, sss: 0x5a4a1c, rim: 0.9,
  uniforms: { uSz: { value: new THREE.Vector4(...(o.size || [1, 1]), o.cell ?? 40, o.radial ? 1 : 0) }, uDk: { value: new THREE.Color(o.dark ?? 0x5a4322) }, uFr: { value: o.fringe ?? 0 }, uFrost: { value: 0 } }, decl: 'uniform vec4 uSz; uniform vec3 uDk; uniform float uFr, uFrost;',
  surf: `vec2 q=uSz.w>.5?vec2(uv.x*uSz.x*uSz.z,uv.y*uSz.y*uSz.z*.62):uv*uSz.xy*uSz.z; vec2 c=floor(q), f=fract(q); float ov=mod(c.x+c.y,2.); vec2 g=ov>.5?f:f.yx; vec2 cc=ov>.5?c:c.yx;
    float lk=lod(uSz.z*1.2); float r=h21(cc.xx*vec2(1.,3.1)+ov*17.); float prof=sqrt(max(0.,1.-pow(abs(g.x-.5)*2.,2.))); float bend=sin(clamp(g.y,0.,1.)*3.14159);
    float fib=vnoise(vec3(g.x*9.+cc.x*7.,g.y*1.2+cc.y,ov*5.)); float hh=(prof*.6+bend*.4)*lk;
    vec3 col=mix(s.col,s.col*vec3(1.22,1.16,.9),r)*(.72+.45*fib); col=mix(uDk,col,mix(.72,smoothstep(.12,.62,prof*.75+bend*.35),lk)); col*=.8+.35*vnoise(p*14.);
    float ed=min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y)); if(uFr>0.){ float along=(uv.x<uFr||uv.x>1.-uFr)?uv.y*uSz.y:uv.x*uSz.x; float n=vnoise(vec3(along*260.,0.,3.))*.7+vnoise(vec3(along*70.,2.,1.))*.3; if(ed<uFr*n*.95) discard; col*=mix(.8,1.,smoothstep(uFr,uFr*1.5,ed)); }
    s.col=col; s.h=hh*.0016; s.rough=.82; s.sss=col*.22; if(uFrost>0.){ float d=smoothstep(.9-uFrost*.8,1.2-uFrost*.75,max(n.y,0.)*.75+vnoise(p*40.)*.45); s.col=mix(s.col,vec3(.72,.8,.9),d*.85); }`,
});

/**
 * 一张能铺出去的草毯（6-4：小猴把毯子盖到小胖马身上）。c.fx('tanzi', { hands:[左手点, 右手点], over:{ c:[x,地面y,z], r:[半宽,高,半长], yaw 度 }, size:[宽,长], k, frost })
 * shift:[x,z] 毯子中心相对鼓包中心往哪边偏（over 局部系，米）；lift 离鼓包表面多高（盖长毛的身体给 .03–.05）。
 * k 0 两手提着、整张垂在身前 → 1 平展地搭在 over 那个鼓包上，四边垂到地；r 高写 0.01 就是铺在平地上。逐帧无状态，中间过程像抖开一样一排排落下去。
 */
defineFx('tanzi', () => {
  const nu = 30, nv = 24, geo = new THREE.PlaneGeometry(1, 1, nu, nv), P = geo.attributes.position, rest = new Float32Array(P.count * 3), m = strawMat({ rest: true, size: [1, 1], fringe: 0.045 }); geo.setAttribute('rest', new THREE.BufferAttribute(rest, 3)); const x = new THREE.Mesh(geo, m); x.castShadow = x.receiveShadow = true; x.frustumCulled = false;
  const root = new THREE.Group(); root.add(x); const v3 = (p) => (p.isVector3 ? p : new THREE.Vector3(...p)), A = new THREE.Vector3(), B = new THREE.Vector3();
  return { root, reset() { root.visible = true; m.userData.u.uFrost.value = 0; }, set({ hands, over = { c: [0, 0, 0], r: [0.4, 0.4, 0.6] }, size = [1, 0.95], k = 1, frost = 0, shift = [0, 0], lift = 0.02 }) {
    const U0 = m.userData.u; U0.uFrost.value = frost; U0.uSz.value.x = size[0]; U0.uSz.value.y = size[1]; const [rx, ry, rz] = over.r, c = v3(over.c), yw = (over.yaw || 0) * Math.PI / 180, cs = Math.cos(yw), sn = Math.sin(yw), H = hands && hands.map(v3), up = H ? H[0].clone().add(H[1]).multiplyScalar(0.5) : null, toC = H ? Math.atan2(c.x - up.x, c.z - up.z) : 0;
    for (let j = 0, n = 0; j <= nv; j++) for (let i = 0; i <= nu; i++, n++) {
      const u = i / nu, v = j / nv, a = (u - 0.5) * size[0], b = (v - 0.5) * size[1]; rest[n * 3] = a; rest[n * 3 + 1] = b;
      // 铺好的样子：从鼓包顶沿弧长往外走，走完鼓包就贴地
      const a2 = a + shift[0], b2 = b + shift[1], s = Math.hypot(a2, b2) || 1e-6, dx = a2 / s, dz = b2 / s, R = 1 / Math.max(1e-3, Math.hypot(dx / rx, dz / rz)), L = 1.5708 * Math.sqrt((R * R + ry * ry) / 2), f = Math.min(1, s / L), ang = Math.atan2(dz, dx), fold = Math.sin(ang * 11 + 1) * 0.6 + Math.sin(ang * 6) * 0.4, ho = (s < L ? R * Math.sin(f * 1.5708) : R + (s - L)) + lift * Math.min(1, f * 1.4) + 0.022 * fold * f * f, y = 0.012 + Math.max(0, ry * Math.cos(f * 1.5708)) + lift * (1 - f * f) + 0.006 * Math.sin(a * 23 + b * 9); const lx = dx * ho, lz = dz * ho;
      B.set(c.x + lx * cs + lz * sn, c.y + y, c.z - lx * sn + lz * cs);
      if (H && k < 1) { // 提着的样子：上缘在两手之间微微下坠，往下垂，下半截朝前飘
        const q = smooth(clamp(k * 1.7 - (1 - v) * 0.7)), w = 1 - v; A.copy(H[0]).lerp(H[1], lerp(-0.12, 1.12, u)); A.y -= 0.05 * Math.sin(u * Math.PI) + w * size[1] * 0.92; const fw = 0.05 * Math.sin(u * 14) * w + 0.28 * w * w * Math.sin(Math.min(1, k * 2) * Math.PI); A.x += Math.sin(toC) * fw; A.z += Math.cos(toC) * fw; if (A.y < c.y + 0.012) { const e = c.y + 0.012 - A.y; A.y = c.y + 0.012; A.x += Math.sin(toC) * e; A.z += Math.cos(toC) * e; }
        A.lerp(B, q); A.y += 0.22 * Math.sin(q * Math.PI) * (0.4 + 0.6 * w); B.copy(A);
        if (q > 0.02 && ry > 0.05) { const X = B.x - c.x, Z = B.z - c.z, qx = (X * cs - Z * sn) / rx, qy = (B.y - c.y) / ry, qz = (X * sn + Z * cs) / rz, e = Math.sqrt(qx * qx + qy * qy + qz * qz); if (e < 1.06 && e > 1e-3) { const g = lerp(1, 1.06 / e, smooth(q * 4)); B.set(c.x + X * g, c.y + (B.y - c.y) * g, c.z + Z * g); } } // 铺的半路上不许从鼓包里穿过去
      }
      P.setXYZ(n, B.x, B.y, B.z);
    }
    P.needsUpdate = true; geo.attributes.rest.needsUpdate = true; geo.computeVertexNormals(); return this;
  } };
});
