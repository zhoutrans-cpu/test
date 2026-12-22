// 花果山的“天时”：霜、化冻、花叶雪。全山的石头、草木、枝干都从这里取同一组 uniform，一处改全山变。
// 做法是在共用材质的 surf 之后再罩一层，所以山石、树皮、叶子仍是零件库里的那几个着色程序。
import * as THREE from 'three';

export const HG = {
  uHgF: { value: new THREE.Vector4(0, 0, 0, 0) },              // 霜 0..1, 化冻前沿半径(米), 雪 0..1, 枯 0..1
  uHgC: { value: new THREE.Vector3(6, 6, -10) },               // 化冻从哪儿开始（受光的一侧）
  uHgL: { value: new THREE.Vector4(0.95, 0.2, 0, 0.45) },      // 花量, 叶量, 秋黄, 树龄 years
};
/** 顶点与片元都要用：离光最近的地方先化，前沿参差 */
export const HG_PARS = /* glsl */`
uniform vec4 uHgF, uHgL; uniform vec3 uHgC;
float hgMelt(vec3 wp, float n){ return smoothstep(0., 9., uHgF.y - distance(wp, uHgC) + n * 13.); }
`;
const HG_SURF = /* glsl */`
uniform float uHgT;
void hgState(inout Surf s, vec3 wp, vec3 n){
  if (uHgT > 0.) { /* 山顶的草皮：石绿到嫩绿，踩秃的地方露土，树下落着一层花瓣 */
    float fl = smoothstep(.72, .93, n.y) * uHgT; float a = vnoise(wp * .55 + 3.), b = vnoise(wp * 2.3), d = vnoise(wp * 17.), e = lodw(17.);
    vec3 g = mix(vec3(.012, .085, .070), vec3(.045, .175, .085), smoothstep(.2, .8, a * .7 + b * .3)); g = mix(g, vec3(.15, .26, .075), smoothstep(.62, .85, b * .6 + d * .4 * e + .2 * (1. - e)) * .6);
    vec3 soil = mix(vec3(.085, .055, .042), vec3(.17, .115, .075), b); g = mix(g, soil, smoothstep(.72, .84, vnoise(wp * .8 + 11.) + (b - .5) * .25) * .55); g *= .72 + .5 * mix(.5, d, e);
    float pl = smoothstep(.42, .7, vnoise(wp * .33 + 21.) + .12) * uHgL.x; vec2 pc = worley2(wp.xz * 13.).xy; float pt = (1. - smoothstep(.10, .24, pc.x)) * step(.45, vnoise(wp * 3.1 + 5.)); g = mix(g, vec3(.80, .33, .40) * (.7 + .5 * d), pt * pl * lodw(13.) + .13 * pl * (1. - lodw(13.)));
    s.col = mix(s.col, g, fl); s.metal *= 1. - fl; s.rough = mix(s.rough, .95, fl); s.h = mix(s.h, (d * .02 * e + b * .05), fl); s.rim *= 1. - .7 * fl; s.sss += vec3(.02, .05, .01) * fl; }
  float cold = uHgF.x, snow = uHgF.z; if (cold + snow <= .001) return;
  float g1 = vnoise(wp * 1.7), g2 = vnoise(wp * 11.) , l2 = lodw(11.);
  float melt = hgMelt(wp, g1 - .5 + max(n.y, 0.) * .3); float f = cold * (1. - melt);
  float up = n.y * .5 + .5; float g = mix(.5, g2, l2);
  float lum = dot(s.col, vec3(.3, .55, .15)); vec3 dead = mix(vec3(lum), s.col, .35) * vec3(.62, .7, .85);
  s.col = mix(s.col, dead, f * .85); s.sss *= 1. - f; s.metal *= 1. - f * .8; s.emit *= 1. - f;
  float hoar = clamp(smoothstep(.45, .98, up + (g1 - .5) * .5 + (g - .5) * .45) + .22 * g, 0., 1.) * f;
  float sn = smoothstep(.62, .82, up + (g1 - .5) * .4 + (g - .5) * .2) * snow;
  float w = max(hoar * .9, sn); s.col = mix(s.col, vec3(.60, .70, .86), w); s.rough = mix(s.rough, .55 + .3 * g, w);
  /* 化冻的那一道前沿湿亮 */
  float band = cold * melt; s.rough = mix(s.rough, .34, band * .6 * smoothstep(.3, .7, g1)); s.col *= 1. - band * .15;
}`;
/** 给材质罩上天时。注意：零件库的材质按参数缓存，传进来的要是花果山独有的参数组合 */
export function weather(m, turf = 0) {
  if (!m || m.userData.hg || !m.userData.u) return m; m.userData.hg = true;
  const f = m.onBeforeCompile, k = m.customProgramCacheKey;
  m.onBeforeCompile = (s, r) => { f(s, r); s.fragmentShader = s.fragmentShader.replace('void surf(inout Surf s', `${/uHgF/.test(s.fragmentShader) ? '' : HG_PARS}${HG_SURF}\nvoid surf(inout Surf s`).replace('surf(S, vPos, vWPos, normalize(vNW), vUv0, vId, vBake);', 'surf(S, vPos, vWPos, normalize(vNW), vUv0, vId, vBake); hgState(S, vWPos, normalize(vNW));'); Object.assign(s.uniforms, HG); s.uniforms.uHgT = { value: turf }; };
  m.customProgramCacheKey = () => k() + '|hg'; return m;
}
export const weatherAll = (o) => { o.traverse((x) => { if (x.isMesh && x.material?.userData?.u) weather(x.material); }); return o; };
