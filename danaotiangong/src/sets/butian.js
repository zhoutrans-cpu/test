// 补天。mode:
//   'gap'   0-1 五座石影拢着一盏灯，只看得见一道缝
//   'sky'   0-2 黑天里的一粒石子、星云的巨手与女娲、五色石嵌满天穹
//   'last'  0-3 前半 最后一块石头，按亮又松灭
import * as THREE from 'three';
import { defineSet, defineFx } from '../engine/registry.js';
import { makeSky } from '../engine/sky.js';
import { mat, fx, mesh } from '../engine/mat.js';
import { V, clamp, lerp, smooth, rng, noise3, fbm3, TAU } from '../lib/util.js';
import { pillarGeo, lampSide } from './kit/crag.js';
import { geoOf, bakeCurv } from './kit/nature/core.js';
import '../fx/tianque.js';
import './kit/shitou.js';
import { Nuwa } from './kit/nuwa.js';

const HOMEC = 'vec3(1.,.195,.045)';

/** 拢着的灯：一团边缘柔软的橘红光。画成朝镜头的圆片，会被石头挡住 */
function lampGlow() {
  const m = fx({ fog: 0, uniforms: { uR: { value: 1 }, uB: { value: 1 }, uJ: { value: 0 } }, vdecl: 'uniform float uR;', vs: 'vec3 c0=(modelMatrix*vec4(0.,0.,0.,1.)).xyz; vec3 rt=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]), u1=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]); p=(rt*position.x+u1*position.y)*uR;',
    decl: 'uniform float uB,uJ;', fs: `vec2 q=(vUv-.5)*2.; float r=length(q); float an=atan(q.y,q.x); float n=fbm2(vec2(an*1.2+4.,r*3.-uTime*.13)*1.3); float core=exp(-r*r*380.), body=exp(-r*r*96.)*(.8+.4*n), halo=exp(-r*9.2)*(.75+.5*n);
    col=(vec3(1.,.42,.14)*core*2.6+${HOMEC}*(body*1.7+halo*.5+.045*exp(-r*1.7)))*uB*(1.-smoothstep(.55,1.,r)); a=1.;` });
  return { m, o: mesh(new THREE.PlaneGeometry(2, 2), m, { cast: false, receive: false, cull: false }) };
}

/** 石影：几乎全黑，只有朝灯那一侧被擦亮。灯光自己算（引擎点光没有影子，背灯的凸棱会漏光） */
const shadeRock = () => fx({
  add: false, transparent: false, depthWrite: true, bake: true, fog: 0, uniforms: { uL: { value: V() }, uB: { value: 1 } }, decl: 'uniform vec3 uL; uniform float uB;',
  fs: `vec3 q=vPos*.62; float m=fbm3(q*2.4), g=vnoise(q*vec3(9.,4.,9.)), g2=vnoise(q*27.), st=vnoise(vec3(q.x,q.y*6.+m*2.,q.z)); float h=m*.16+st*.05+g*.05+g2*.018;
    vec3 N=normalize(vNW), px=dFdx(vWPos), py=dFdy(vWPos), r1=cross(py,N), r2=cross(N,px); float det=dot(px,r1); vec3 nb=normalize(abs(det)*N-sign(det)*(dFdx(h)*r1+dFdy(h)*r2)*1.5);
    vec3 l=uL-vWPos; float d=length(l); l/=d; float nl=max(dot(nb,l),0.)*.8+.2*max(dot(nb,l)*.5+.5,0.)*vBake.w; float cv=smoothstep(.25,.7,vBake.y); vec3 c=mix(vec3(.10,.075,.065),vec3(.30,.23,.20),m*.6+g*.4)*mix(.35,1.3,cv);
    col=c*vec3(1.,.24,.07)*nl*vBake.w*uB*58./(d*d+6.)*exp(-d*.045); col+=c*vec3(.030,.034,.055)*(.35+.65*max(nb.y*.5+.5,0.))*(.4+.6*cv); a=1.;`,
});

defineSet('butian', (stage) => {
  const T0 = performance.now(), root = new THREE.Group();
  const sky = makeSky(stage, { top: 0x010104, mid: 0x020207, bot: 0x010103, midH: 0.3, gain: 1, stars: 0, seed: 5 }); root.add(sky.root);
  // —— 0-1 五座黑影：左二右三，前后错开
  const gap = new THREE.Group(); root.add(gap); const rock = shadeRock(), pg = pillarGeo(3, 30, { seed: 2 }), LIT = [0.1, 0.4, 0.5];
  const PL = [[-3.2, 1.0, 1, 0.4], [-7.6, 5.5, 1.12, 2.1], [3.45, 0.2, 0.95, 3.4], [7.1, 4.6, 1.06, 5.0], [11.2, 9.0, 1.25, 0.9]], pil = PL.map(([x, z, s, r]) => { const o = mesh(pg, rock, { pos: [x, 0, z], rot: [0, r, 0], scale: [s, 1, s], cast: false }); o.updateMatrix(); o.geometry = lampSide(pg, o.matrix, LIT); gap.add(o); return o; });
  const gl = lampGlow(); gl.o.position.set(0.1, 0.4, -9); gap.add(gl.o);
  const nuwa = new Nuwa(); root.add(nuwa.root);
  console.log(`# 构建 补天 ${(performance.now() - T0).toFixed(0)} ms`);
  let o = {};
  return {
    root, anchors: { lamp: V(0.1, 0.4, -9) },
    cams: { '0-1': { a: { p: [-0.5, 0.2, 48], l: [0.05, 0.3, 0], fov: 17 }, b: { p: [0.25, 0.3, 30], l: [0.1, 0.3, 0], fov: 17 } } },
    look: { key: { dir: [0, 0.2, 1], col: 0x8fa6d8, int: 0.12 }, fill: { dir: [0, 0.3, 1], col: 0x6078b8, int: 0.05 }, hemi: { sky: 0x334468, gnd: 0x0a0a10, int: 0.6 }, env: { id: 'studio', k: 0.0 }, fog: { col: 0x000000, sun: [0, 0, 0], dens: 0, hk: 0, hy: 0, max: 0 }, rim: { col: 0x7088c0, int: 0, dir: [0, 1, 0], p: 3 }, bg: 0x000000, post: { exposure: 1, bloom: 0.75, bloomThr: 0.7, bloomWide: 0.7, vig: 0.35, grain: 0.034, ca: 0.25, sat: 1.05 } },
    reset() { o = {}; },
    set(q) { Object.assign(o, q); },
    commit(t, c) {
      nuwa.set(o.nuwa || { gain: 0 }); const { mode = 'gap', lamp = 1, shake = 0, open = 1 } = o; gap.visible = mode === 'gap';
      if (gap.visible) { pil[0].position.x = -3.2 - open * 0.75; pil[2].position.x = 3.45 + open * 0.85; pil[1].position.x = -7.6 - open * 0.3; pil[3].position.x = 7.1 + open * 0.4; const j = shake * (Math.sin(t * 46) * 0.6 + Math.sin(t * 71 + 1) * 0.4), b = lamp * (1 + 0.03 * Math.sin(t * 2.1)) * (1 + 0.16 * j); gl.o.position.set(0.1 + j * 0.05, 0.4 + Math.sin(t * 58) * shake * 0.035, -9); gl.m.uniforms.uB.value = b; gl.m.uniforms.uR.value = 15 * (1 + j * 0.02); rock.uniforms.uL.value.set(gl.o.position.x, 0.5, LIT[2]); rock.uniforms.uB.value = b; }
    },
  };
});
