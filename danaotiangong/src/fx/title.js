// 片名立体字：行书轮廓挤出成厚重的泥金实体，可由裂缝里的光“烧”出来，也可以碎成光点散去。
import * as THREE from 'three';
import { defineFx } from '../engine/registry.js';
import { mat, mesh } from '../engine/mat.js';
import { clamp, smooth, rng } from '../lib/util.js';
import { makeStars } from '../cast/xingchen.js';
import { Q } from '../engine/globals.js';
import data from '../assets/title.json';

function glyph(ch, depth) {
  const sp = new THREE.ShapePath();
  for (const c of data[ch].c) for (const [op, ...a] of c) op === 'M' ? sp.moveTo(...a) : op === 'L' ? sp.lineTo(...a) : op === 'Q' ? sp.quadraticCurveTo(...a) : sp.bezierCurveTo(...a);
  const shapes = sp.toShapes(false), g = new THREE.ExtrudeGeometry(shapes, { depth, curveSegments: 5, bevelEnabled: true, bevelThickness: 0.026, bevelSize: 0.013, bevelOffset: -0.006, bevelSegments: 4 });
  g.computeBoundingBox(); const b = g.boundingBox; g.translate(-(b.min.x + b.max.x) / 2, -(b.min.y + b.max.y) / 2, -depth / 2); return g;
}

// 散成金尘：字面上每一点什么时候走，由同一个噪声说了算 —— 字蚀到哪里，尘就从哪里起来，两边逐点对得上
const GONE = (i) => `(fbm3(vec3(p.xy*4.6,${i}*5.3+1.7))*.62+vnoise(p*24.+${i}*3.)*.30-.10+(.5-p.x)*.10)`, GK = 1.02; // 四个字一起走，字内略略从右往左
function dust(g, i, u) {
  const P = g.attributes.position.array, n = P.length / 9, cum = new Float32Array(n), r = rng(70 + i), N = Math.round(2600 * Q.crowd), O = new Float32Array(N * 3), A = new Float32Array(N * 4); let s = 0;
  for (let t = 0; t < n; t++) { const a = [0, 1, 2].map((k) => P[t * 9 + 3 + k] - P[t * 9 + k]), b = [0, 1, 2].map((k) => P[t * 9 + 6 + k] - P[t * 9 + k]); s += Math.hypot(a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]); cum[t] = s; }
  for (let q = 0; q < N; q++) { const x = r() * s; let lo = 0, hi = n - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (cum[m] < x) lo = m + 1; else hi = m; } let v = r(), w = r(); if (v + w > 1) { v = 1 - v; w = 1 - w; } for (let k = 0; k < 3; k++) O[q * 3 + k] = P[lo * 9 + k] * (1 - v - w) + P[lo * 9 + 3 + k] * v + P[lo * 9 + 6 + k] * w; A.set([r(), r(), r(), r()], q * 4); }
  const d = new THREE.BufferGeometry(); d.setAttribute('position', new THREE.BufferAttribute(O, 3)); d.setAttribute('aR', new THREE.BufferAttribute(A, 4));
  return makeStars({ geo: d, uniforms: { uGone: u.uGone }, order: 21, decl: 'uniform float uGone;', body: `float x=uGone*${GK.toFixed(2)}-${GONE(i.toFixed(1))}; if(x<0.) k=0.; else { float big=pow(aR.w,9.), y=x*(1.1+1.5*aR.x); vec3 c=vec3(vnoise(p*2.2+vec3(0.,x*1.4,3.)),vnoise(p*2.2+vec3(7.,x*1.4,1.)),vnoise(p*2.2+vec3(x*1.4,5.,9.)))-.5; p+=vec3(.34,.30,.16)*y*y+vec3(.05,.10,(aR.z-.5)*.5)*y+c*y*1.15+(aR.xyz-.5)*y*.30; size=.0060+.0150*big; k=(1.1+3.2*big)*exp(-x*2.6)*smoothstep(0.,.02,x)*(.55+.45*sin(uTime*(5.+9.*aR.z)+aR.y*50.)); col=mix(vec3(1.,.66,.26),vec3(1.,.90,.66),clamp(aR.y+.4*exp(-x*7.),0.,1.)); }` });
}

/**
 * c.fx('title', { burn: 0..1 熔金烧出（逐字错开）, heat: 0..1 余温, gap: 字距, vertical: 竖排, spin: 每字微转, pale: 0..1 往偏白的泥金走（贴在亮天、暖天上时用；0 = 原来的赤金）, glow: 字自己的底光, gone: 0..1 四个字同时蚀成金尘（1 = 字没了；给到 1.6 尘也飘散干净；0 = 原来的样子） })
 * 一个字高 1 米；整体缩放、位置直接改返回值的 root。
 */
defineFx('title', () => {
  const root = new THREE.Group(), chars = [...'大闹天宫'];
  const letters = chars.map((ch, i) => {
    const m = mat({
      color: 0xdba346, metalness: 1, roughness: 0.3, rim: 1.4, uniforms: { uBurn: { value: 0 }, uHeat: { value: 0 }, uPa: { value: 0 }, uGl: { value: 0 }, uGone: { value: 0 }, uI: { value: i } },
      decl: 'uniform float uBurn,uHeat,uI,uPa,uGl,uGone;',
      surf: `float g=fbm3(p*vec3(16.,16.,5.)+uI*3.); float st=vnoise(vec3(p.xy*vec2(70.,9.),uI)); s.col=mix(vec3(.52,.27,.07),vec3(1.,.76,.36),smoothstep(.2,.75,g+.16*st)); s.col=mix(s.col,mix(vec3(.66,.52,.30),vec3(1.,.93,.76),smoothstep(.15,.7,g+.16*st)),uPa); s.rough=mix(.2,.52,g)+.12*uPa; s.h=(g*.006+st*.0016)*lod(30.);
        float f=fbm3(vec3(p.xy*3.2,uI*7.))*.62+vnoise(p*19.)*.1+(p.y+.5)*.34; float k=uBurn*1.32-f; if(k<0.) discard; float e=exp(-k*9.); s.emit+=mix(vec3(9.,2.7,.42),vec3(8.,3.9,1.15),uPa)*e+mix(vec3(2.6,.55,.06),vec3(1.7,1.02,.44),uPa)*uHeat*(.35+.9*g)*(1.-e)+s.col*uGl*(1.-e); s.rough=mix(s.rough,.7,e);
        if(uGone>0.){ float x=uGone*${GK.toFixed(2)}-${GONE('uI')}; if(x>0.) discard; float ge=exp(x*26.)*smoothstep(0.,.10,uGone); s.emit+=vec3(5.2,3.5,1.7)*ge+vec3(1.,.75,.4)*.5*exp(x*7.)*smoothstep(0.,.10,uGone); }`,
    });
    const geo = glyph(ch, 0.16), o = mesh(geo, m), u = m.userData.u, d = dust(geo.index ? geo.toNonIndexed() : geo, i, u); d.visible = false; o.add(d); root.add(o); return { o, u, d };
  });
  return {
    root,
    set({ burn = 1, heat = 0, gap = 1.02, vertical = false, spin = 0, pale = 0, glow = 0, gone = 0 } = {}) {
      letters.forEach(({ o, u, d }, i) => {
        const x = (i - 1.5) * gap; vertical ? o.position.set(0, -x, 0) : o.position.set(x, 0, 0); o.rotation.set(0, spin * (i - 1.5), 0);
        const k = clamp(burn * 1.6 - i * 0.2); u.uBurn.value = smooth(k); u.uHeat.value = heat; u.uPa.value = pale; u.uGl.value = glow * [1, 1, 1.06, 1.42][i]; /* “宫”背着光，底光多给一点，四个字才一样亮 */ u.uGone.value = gone; d.visible = gone > 0; o.visible = k > 0;
      });
    },
  };
});
