// 片名立体字：行书轮廓挤出成厚重的泥金实体，可由裂缝里的光“烧”出来，也可以碎成光点散去。
import * as THREE from 'three';
import { defineFx } from '../engine/registry.js';
import { mat, mesh } from '../engine/mat.js';
import { clamp, smooth } from '../lib/util.js';
import data from '../assets/title.json';

function glyph(ch, depth) {
  const sp = new THREE.ShapePath();
  for (const c of data[ch].c) for (const [op, ...a] of c) op === 'M' ? sp.moveTo(...a) : op === 'L' ? sp.lineTo(...a) : op === 'Q' ? sp.quadraticCurveTo(...a) : sp.bezierCurveTo(...a);
  const shapes = sp.toShapes(false), g = new THREE.ExtrudeGeometry(shapes, { depth, curveSegments: 5, bevelEnabled: true, bevelThickness: 0.026, bevelSize: 0.013, bevelOffset: -0.006, bevelSegments: 4 });
  g.computeBoundingBox(); const b = g.boundingBox; g.translate(-(b.min.x + b.max.x) / 2, -(b.min.y + b.max.y) / 2, -depth / 2); return g;
}

/**
 * c.fx('title', { burn: 0..1 熔金烧出（逐字错开）, heat: 0..1 余温, gap: 字距, vertical: 竖排, spin: 每字微转, pale: 0..1 往偏白的泥金走（贴在亮天、暖天上时用；0 = 原来的赤金）, glow: 字自己的底光 })
 * 一个字高 1 米；整体缩放、位置直接改返回值的 root。
 */
defineFx('title', () => {
  const root = new THREE.Group(), chars = [...'大闹天宫'];
  const letters = chars.map((ch, i) => {
    const m = mat({
      color: 0xdba346, metalness: 1, roughness: 0.3, rim: 1.4, uniforms: { uBurn: { value: 0 }, uHeat: { value: 0 }, uPa: { value: 0 }, uGl: { value: 0 }, uI: { value: i } },
      decl: 'uniform float uBurn,uHeat,uI,uPa,uGl;',
      surf: `float g=fbm3(p*vec3(16.,16.,5.)+uI*3.); float st=vnoise(vec3(p.xy*vec2(70.,9.),uI)); s.col=mix(vec3(.52,.27,.07),vec3(1.,.76,.36),smoothstep(.2,.75,g+.16*st)); s.col=mix(s.col,mix(vec3(.66,.52,.30),vec3(1.,.93,.76),smoothstep(.15,.7,g+.16*st)),uPa); s.rough=mix(.2,.52,g)+.12*uPa; s.h=(g*.006+st*.0016)*lod(30.);
        float f=fbm3(vec3(p.xy*3.2,uI*7.))*.62+vnoise(p*19.)*.1+(p.y+.5)*.34; float k=uBurn*1.32-f; if(k<0.) discard; float e=exp(-k*9.); s.emit+=mix(vec3(9.,2.7,.42),vec3(8.,3.9,1.15),uPa)*e+mix(vec3(2.6,.55,.06),vec3(1.7,1.02,.44),uPa)*uHeat*(.35+.9*g)*(1.-e)+s.col*uGl*(1.-e); s.rough=mix(s.rough,.7,e);`,
    });
    const o = mesh(glyph(ch, 0.16), m); root.add(o); return { o, u: m.userData.u };
  });
  return {
    root,
    set({ burn = 1, heat = 0, gap = 1.02, vertical = false, spin = 0, pale = 0, glow = 0 } = {}) {
      letters.forEach(({ o, u }, i) => {
        const x = (i - 1.5) * gap; vertical ? o.position.set(0, -x, 0) : o.position.set(x, 0, 0); o.rotation.set(0, spin * (i - 1.5), 0);
        const k = clamp(burn * 1.6 - i * 0.2); u.uBurn.value = smooth(k); u.uHeat.value = heat; u.uPa.value = pale; u.uGl.value = glow; o.visible = k > 0;
      });
    },
  };
});
