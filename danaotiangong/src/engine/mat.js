// 材质工厂。所有受光材质都走 mat()，所有自发光/特效材质都走 fx()，这样雾、轮廓光、遮蔽全片一致。
import * as THREE from 'three';
import { U, MIR, YAN } from './globals.js';
import { NOISE, PATTERN, FOG_PARS, VS_WORLD } from '../lib/glsl.js';

// —— 阴影滤波换成 3×3 网格的硬件 PCF（每点自带 2×2 双线性）：默认实现逐像素旋转采样，半影里会有颗粒。
//    顺手把主光（唯一投影的灯）在这一点的受光程度记进 gKeySh，留给皮肤透光用，免得影子里的下巴自己发红。
//    打包用的 three 去掉了着色代码里的注释，所以只能认代码，不能认注释。
{
  const k = 'shadowmap_pars_fragment', src = THREE.ShaderChunk[k], m = /float phi = interleavedGradientNoise\( gl_FragCoord\.xy \) \* PI2;\s*shadow = \([\s\S]*?\) \* 0\.2;/.exec(src);
  if (!m) { if (!src.includes('gKeySh = shadow')) console.warn('阴影补丁没对上：three 的 shadowmap_pars_fragment 变了'); } // 截图工具会在同一份 three 上反复装本片，补过的不再补
  else THREE.ShaderChunk[k] = '#ifndef KEY_SH\n#define KEY_SH\nfloat gKeySh = 1.;\n#endif\n' + src.slice(0, m.index) + /* glsl */`
				shadow = 0.;
				for ( int j = 0; j < 3; j ++ ) for ( int i = 0; i < 3; i ++ ) shadow += texture( shadowMap, vec3( shadowCoord.xy + ( vec2( i, j ) - 1. ) * radius * .75, shadowCoord.z ) ) * ( ( i == 1 ? 2. : 1. ) * ( j == 1 ? 2. : 1. ) );
				shadow *= .0625;
				vec2 edge = min( shadowCoord.xy, 1. - shadowCoord.xy );
				shadow = mix( 1., shadow, smoothstep( 0., .04, min( edge.x, edge.y ) ) ); gKeySh = shadow;` + src.slice(m.index + m[0].length);
}

const SURF_PARS = /* glsl */`
#ifndef KEY_SH
#define KEY_SH
float gKeySh = 1.;
#endif
varying vec3 vPos; varying vec3 vWPos; varying vec3 vNW; varying vec4 vBake; varying vec2 vUv0; varying float vId;
uniform float uTime; uniform vec3 uRimCol; uniform vec3 uRimDir; uniform float uRimP; uniform vec3 uKeyDir; uniform vec3 uKeyCol;
uniform vec4 uYanP, uYanD, uYanK; uniform float uYe; uniform float uRim; uniform vec3 uSss; uniform float uAo; uniform float uDissolve; uniform vec3 uDissolveCol; uniform vec4 uTint;
struct Surf { vec3 g; vec3 col; float rough; float metal; vec3 emit; float h; float a; float ao; vec3 sss; float rim; };
/* 频率 f（每米的周期数）的纹样在当前像素下是否还分辨得出：1 清晰 → 0 糊掉。避免远处闪烁。 */
float lod(float f){ return 1.-smoothstep(.22,.6,f*length(fwidth(vPos))); }
float lodw(float f){ return 1.-smoothstep(.22,.6,f*length(fwidth(vWPos))); }
`;

/* 平面镜反射：在 surf 里 s.emit += mirror(wp, n, 模糊) * 强度; 需要镜头里 c.mirror(y, k) 打开，否则返回 0 */
const MIRROR = /* glsl */`
uniform sampler2D uMir; uniform mat4 uMirVP; uniform float uMirK;
vec3 mirror(vec3 wp, vec3 n, float blur){ if(uMirK<=0.) return vec3(0.); vec4 q=uMirVP*vec4(wp+vec3(n.x,0.,n.z)*1.2,1.); vec2 u=q.xy/q.w*.5+.5; vec2 e=smoothstep(vec2(0.),vec2(.04),u)*smoothstep(vec2(0.),vec2(.04),1.-u); vec3 c=vec3(0.); float w=0.; float b=blur*.03; for(int i=0;i<7;i++){ float a=float(i)*2.4; float r=sqrt(float(i)/7.)*b; vec3 z=texture2D(uMir,clamp(u+vec2(cos(a)*.5,sin(a))*r,.002,.998)).rgb; c+=min(max(z,vec3(0.)),vec3(20.)); w+=1.; } float f=.08+.92*pow(1.-clamp(dot(normalize(cameraPosition-wp),vec3(0.,1.,0.)),0.,1.),4.); return c/w*f*uMirK*mix(.4,1.,e.x*e.y); }
`;

function patch(s, o) {
  const defs = []; const useMir = /mirror\(/.test(o.surf);
  if (o.hasBake) defs.push('#define HAS_BAKE');
  if (o.bump) defs.push('#define SURF_BUMP');
  if (o.instId) defs.push('#define HAS_ID');
  if (o.rest) defs.push('#define HAS_REST');
  const D = defs.join('\n') + '\n';
  s.vertexShader = D + s.vertexShader
    .replace('#include <common>', `#include <common>
${VS_WORLD}
varying vec3 vPos; varying vec3 vWPos; varying vec3 vNW; varying vec4 vBake; varying vec2 vUv0; varying float vId;
#ifdef HAS_BAKE
attribute vec4 bake;
#endif
#ifdef HAS_REST
attribute vec3 rest;
#endif
#ifdef HAS_ID
attribute float iid;
#endif
#if !defined(USE_UV) && !defined(USE_MAP)
#endif
uniform float uTime; uniform vec4 uWind;
${o.vert ? NOISE : ''}
${o.vdecl || ''}
${o.vert ? `void vert(inout vec3 p, inout vec3 n, vec2 uv, vec3 wp0, float id, vec4 bk){\n${o.vert}\n}` : ''}`)
    .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
	vPos = position; vBake = vec4(1.,0.,0.,0.); vId = 0.; vUv0 = uv;
#ifdef HAS_REST
	vPos = rest;
#endif
#ifdef HAS_BAKE
	vBake = bake;
#endif
#ifdef HAS_ID
	vId = iid;
#endif
	vec3 pV = position;
${o.vert ? '	vert(pV, objectNormal, uv, toWorld(position).xyz, vId, vBake);' : ''}`)
    .replace('#include <begin_vertex>', 'vec3 transformed = pV;')
    .replace('#include <worldpos_vertex>', `#include <worldpos_vertex>
	vWPos = toWorld(transformed).xyz;
	vNW = inverseTransformDirection(transformedNormal, viewMatrix);`);
  s.fragmentShader = D + s.fragmentShader
    .replace('#include <common>', `#include <common>
${NOISE}${PATTERN}${FOG_PARS}${SURF_PARS}${useMir ? MIRROR : ''}
${o.decl || ''}
void surf(inout Surf s, vec3 p, vec3 wp, vec3 n, vec2 uv, float id, vec4 bk){
${o.surf || ''}
}`)
    .replace('#include <color_fragment>', `#include <color_fragment>
	Surf S; S.col = diffuseColor.rgb; S.rough = roughness; S.metal = metalness; S.emit = vec3(0.); S.h = 0.; S.a = diffuseColor.a; S.ao = 1.; S.sss = uSss; S.rim = 1.; S.g = vec3(0.);
	surf(S, vPos, vWPos, normalize(vNW), vUv0, vId, vBake);
	S.col = mix(S.col, uTint.rgb, uTint.a); S.sss *= 1. - uTint.a; // 染成剪影时连透肉光一起收掉
	diffuseColor = vec4(max(S.col, vec3(0.)), S.a);
	if (uDissolve > 0.) { float dn = fbm3(vPos * 5. + 3.) * .75 + vnoise(vPos * 31.) * .25; float dk = dn - uDissolve * 1.12 + .06; if (dk < 0.) discard; S.emit += uDissolveCol * exp(-dk * 38.); }`)
    .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n	roughnessFactor = clamp(S.rough, .03, 1.);')
    .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n	metalnessFactor = clamp(S.metal, 0., 1.);')
    .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
#ifdef SURF_BUMP
	{ vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition); vec3 r1 = cross(py, normal), r2 = cross(normal, px); float det = dot(px, r1) * faceDirection;
	  vec3 gr = sign(det) * (dFdx(S.h) * r1 + dFdy(S.h) * r2); vec3 nb = abs(det) * normal - gr; float nl = dot(nb, nb); if (nl > 1e-28) normal = nb / sqrt(nl); }
#endif
${/\bs\.g\s*[+=]/.test(o.surf || '') ? '	{ vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition), r1 = cross(py, normal), r2 = cross(normal, px); float det = dot(px, r1) * faceDirection; vec3 dpx = dFdx(vPos), dpy = dFdy(vPos); float ks = (length(px) + length(py)) / (length(dpx) + length(dpy) + 1e-20); vec3 nb = abs(det) * normal - sign(det) * ks * (dot(S.g, dpx) * r1 + dot(S.g, dpy) * r2); float nl = dot(nb, nb); if (nl > 1e-28) normal = nb / sqrt(nl); }' : ''}`)
    .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n	totalEmissiveRadiance += S.emit;')
    .replace('#include <aomap_fragment>', `#include <aomap_fragment>
	float bAo = clamp(mix(1., vBake.x, uAo) * S.ao, 0., 1.);
	{ vec3 al = diffuseColor.rgb; vec3 a1 = 2.0404 * al - .3324, b1 = -4.7951 * al + .6417, c1 = 2.7552 * al + .6903; vec3 mb = max(vec3(bAo), ((bAo * a1 + b1) * bAo + c1) * bAo);
	  reflectedLight.indirectDiffuse *= mb; float sNV = saturate(dot(normal, normalize(vViewPosition)));
	  reflectedLight.indirectSpecular *= clamp(pow(sNV + bAo, exp2(-16. * material.roughness - 1.)) - 1. + bAo, 0., 1.);
	  reflectedLight.directDiffuse *= mix(1., bAo, .4); reflectedLight.directSpecular *= mix(1., bAo, .55); }`)
    .replace('#include <opaque_fragment>', `
	{ vec3 vv = normalize(vViewPosition); float nv = saturate(dot(normal, vv)); vec3 Nw = inverseTransformDirection(normal, viewMatrix);
	  // 轮廓光：一个像素盖住的地方越大（远、或擦着看过去），越只认大形、不认凹凸，免得暗处的亮边碎成断续的亮点
	  vec3 rn = normalize(mix(normal, nonPerturbedNormal, .8 * smoothstep(.003, .015, length(fwidth(vWPos))))); float fr = pow(1. - saturate(dot(rn, vv)), uRimP) * smoothstep(-.35, .85, dot(inverseTransformDirection(rn, viewMatrix), uRimDir));
	  outgoingLight += uRimCol * (fr * uRim * S.rim * (.3 + .7 * bAo)) * mix(vec3(1.), diffuseColor.rgb * 1.6, .45);
	  float nl = dot(Nw, uKeyDir); float wrap = smoothstep(-.7, .15, nl) * (1. - smoothstep(-.05, .75, nl));
	  float back = pow(saturate(dot(-inverseTransformDirection(vv, viewMatrix), uKeyDir) * .5 + .5), 5.) * (1. - bAo * .6);
	  float ksh = mix(1., mix(.3, 1., gKeySh), smoothstep(.06, .34, abs(nl + .06))); // 明暗交界那一带照常透，别处在影子里就收住
	  outgoingLight += S.sss * uKeyCol * (wrap * .32 + back * .28) * (.35 + .65 * bAo) * ksh;
	  if (uYanP.w > 0.) { // 悟空的眼光落在身上：一片没有边的橘光，越往外越淡越金
	    vec3 yv = vWPos - uYanP.xyz; float yd = dot(yv, uYanD.xyz), yr = length(yv - uYanD.xyz * yd) / (uYanK.x + max(yd, 0.) * uYanD.w), yl = dot(Nw, -yv) / max(length(yv), 1e-4);
	    float yi = (exp(-yr * yr * 1.5) + .16 * exp(-yr * yr * .38)) * smoothstep(uYanK.y, uYanK.y * 3., yd) * (1. - smoothstep(uYanK.z * .45, uYanK.z * 1.2, yd)) / (1. + yd * yd * uYanK.w) * (.8 * max(yl, 0.) + .2 * smoothstep(-.35, .4, yl));
	    outgoingLight += (diffuseColor.rgb * (1. - .6 * metalnessFactor) + .012) * mix(vec3(1., .54, .25), vec3(1., .32, .105), smoothstep(.02, .5, yi)) * (yi * uYanP.w * (.4 + .6 * bAo)); } }${o.fin ? '\n	{ ' + o.fin + ' }' : ''}
	#include <opaque_fragment>`)
    .replace('#include <fog_fragment>', o.fog === false ? '' : 'gl_FragColor.rgb = applyFog(gl_FragColor.rgb, vWPos);');
  Object.assign(s.uniforms, U, YAN, useMir ? MIR : {}, o.u);
}

/** patch() 的写法一改就把它加一：截图工具的常驻浏览器跨版本共用着色程序，键不变就会拿到旧程序，看见的是别人的画面 */
const PATCH_V = 7;
/**
 * 受光材质。
 *   mat({ color, roughness, metalness, side, ... three 的 MeshPhysical/Standard 参数,
 *         surf: 'GLSL 语句：改 s.col / s.rough / s.metal / s.emit / s.h(凹凸,米；屏幕导数算的，大全景里会碎成方格) / s.g(凹凸的解析梯度 dh/dp，局部坐标，远山大面积凹凸用它) / s.a / s.ao / s.sss / s.rim；可用 p(静止姿态局部坐标) wp(世界) n(世界法线) uv id bk(烘焙 ao,曲率,遮罩1,遮罩2)',
 *         decl: 'GLSL 函数或 uniform 声明', uniforms: {uX:{value}}, vert: 'GLSL：改 p, n；可用 uv wp0 id bk uTime uWind', vdecl,
 *         fin: 'GLSL 语句：受光全部算完之后再改 outgoingLight（可用 S、totalEmissiveRadiance）。主角守住自己的颜色用，见 kit.js 的 KEEP',
 *         rim: 1, sss: 0xRRGGBB 或 0, ao: 1, bump: true, bake: 几何有 bake 属性时 true, iid: 几何有实例随机数 iid 时 true, rest: 有 rest 属性时 true, fog: true })
 */
export function mat(o = {}) {
  const { surf = '', decl = '', vert = '', vdecl = '', uniforms = {}, rim = 1, sss = 0, ao = 1, bump, bake = false, iid = false, rest = false, fog = true, fin = '', ...p } = o;
  const phys = ['clearcoat', 'sheen', 'transmission', 'iridescence', 'anisotropy', 'ior', 'specularIntensity', 'specularColor'].some((k) => k in p);
  const m = new (phys ? THREE.MeshPhysicalMaterial : THREE.MeshStandardMaterial)({ roughness: 0.6, metalness: 0, ...p });
  const u = {
    uRim: { value: rim }, uSss: { value: new THREE.Color(sss) }, uAo: { value: ao }, uDissolve: { value: 0 }, uDissolveCol: { value: new THREE.Color(6, 3, 0.8) },
    uTint: { value: new THREE.Vector4(0, 0, 0, 0) }, ...uniforms,
  };
  const useBump = bump ?? /s\.h\b/.test(surf);
  m.onBeforeCompile = (s) => patch(s, { surf, decl, vert, vdecl, bump: useBump, hasBake: bake, instId: iid, rest, fog, fin, u });
  const key = [PATCH_V, surf, decl, vert, vdecl, useBump, bake, iid, rest, fog, ...(fin ? [fin] : [])].join('|');
  m.customProgramCacheKey = () => key;
  m.userData.u = u;
  if (vert) m.userData.depth = depthMat({ vert, vdecl, bake, iid, uniforms: u, alpha: null });
  return m;
}
function depthMat({ vert, vdecl, bake, iid, uniforms }) {
  const m = new THREE.MeshDepthMaterial();
  m.onBeforeCompile = (s) => {
    s.vertexShader = (bake ? '#define HAS_BAKE\n' : '') + (iid ? '#define HAS_ID\n' : '') + s.vertexShader
      .replace('#include <common>', `#include <common>\n${VS_WORLD}\n#ifdef HAS_BAKE\nattribute vec4 bake;\n#endif\n#ifdef HAS_ID\nattribute float iid;\n#endif\nuniform float uTime; uniform vec4 uWind;\n${NOISE}\n${vdecl}\nvoid vert(inout vec3 p, inout vec3 n, vec2 uv, vec3 wp0, float id, vec4 bk){\n${vert}\n}`)
      .replace('#include <begin_vertex>', `vec3 transformed = position; { vec3 nn = normal; float idd = 0.; vec4 bb = vec4(1.,0.,0.,0.);
#ifdef HAS_ID
	idd = iid;
#endif
#ifdef HAS_BAKE
	bb = bake;
#endif
	vert(transformed, nn, uv, toWorld(position).xyz, idd, bb); }`);
    Object.assign(s.uniforms, { uTime: U.uTime, uWind: U.uWind }, uniforms);
  };
  m.customProgramCacheKey = () => 'depth|' + PATCH_V + vert + vdecl + bake + iid; m.userData.bind = Object.keys(uniforms).filter((k) => vert.includes(k) || vdecl.includes(k)).map((k) => uniforms[k]); // 引擎把写法与 uniform 都相同的部件的影子合成一次画，见 passes.js
  return m;
}

/** 组网格的小帮手：带阴影开关，并自动挂上顶点动画对应的阴影材质。 */
export function mesh(geo, material, { cast = true, receive = true, cull = true, count, pos, rot, scale, name, order } = {}) {
  const m = count ? new THREE.InstancedMesh(geo, material, count) : new THREE.Mesh(geo, material);
  m.castShadow = cast; m.receiveShadow = receive; m.frustumCulled = cull && !count;
  if (material.userData?.depth) m.customDepthMaterial = material.userData.depth;
  if (pos) m.position.set(...(pos.isVector3 ? [pos.x, pos.y, pos.z] : pos));
  if (rot) m.rotation.set(...rot);
  if (scale !== undefined) typeof scale === 'number' ? m.scale.setScalar(scale) : m.scale.set(...scale);
  if (name) m.name = name;
  if (order !== undefined) m.renderOrder = order;
  return m;
}

/**
 * 自发光/特效材质（不受光）。
 *   fx({ vs?: '改 p 的 GLSL 语句', fs: '写 col(vec3) 与 a(float) 的 GLSL 语句', decl, vdecl, uniforms, add: true 加色混合 | false 普通混合, side, depthWrite, fog: 0..1 受雾影响程度, soft })
 * fs 里可用：vPos vWPos vNW vUv vId vView(片元→相机单位向量) uTime，以及全部噪声与纹样函数。
 */
export function fx(o = {}) {
  const { vs = '', fs = 'col=vec3(1.); a=1.;', decl = '', vdecl = '', uniforms = {}, add = true, side = THREE.FrontSide, depthWrite = false, depthTest = true, fog = 1, iid = false, bake = false, transparent = true, defines = {} } = o;
  const m = new THREE.ShaderMaterial({
    uniforms: { ...U, uFogAmt: { value: fog }, uK: { value: 1 }, ...uniforms }, defines: { ...defines, ...(iid ? { HAS_ID: 1 } : {}), ...(bake ? { HAS_BAKE: 1 } : {}) },
    transparent, depthWrite, depthTest, side,
    blending: transparent ? THREE.CustomBlending : THREE.NoBlending, blendEquation: THREE.AddEquation,
    blendSrc: THREE.OneFactor, blendDst: add ? THREE.OneFactor : THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
    vertexShader: /* glsl */`
#include <common>
#include <skinning_pars_vertex>
${VS_WORLD}
uniform float uTime; uniform vec4 uWind; uniform vec2 uRes;
#ifdef HAS_ID
attribute float iid;
#endif
#ifdef HAS_BAKE
attribute vec4 bake;
#endif
varying vec3 vPos, vWPos, vNW, vView; varying vec2 vUv; varying float vId; varying vec4 vBake;
${NOISE}
${vdecl}
void main(){
  vec3 p = position, n = normal; vUv = uv; vPos = position; vId = 0.; vBake = vec4(1.,0.,0.,0.);
#ifdef HAS_ID
  vId = iid;
#endif
#ifdef HAS_BAKE
  vBake = bake;
#endif
  float id = vId;
  ${vs}
  vec3 objectNormal = n; vec3 transformed = p;
#ifdef USE_SKINNING
  #include <skinbase_vertex>
  #include <skinnormal_vertex>
  #include <skinning_vertex>
#endif
  vec4 w = toWorld(transformed); vWPos = w.xyz; vNW = toWorldN(objectNormal); vView = normalize(cameraPosition - w.xyz);
  gl_Position = projectionMatrix * viewMatrix * w;
}`,
    fragmentShader: /* glsl */`
#include <common>
varying vec3 vPos, vWPos, vNW, vView; varying vec2 vUv; varying float vId; varying vec4 vBake;
uniform float uTime; uniform float uFogAmt; uniform float uK; uniform vec2 uRes;
${NOISE}${PATTERN}${FOG_PARS}
${decl}
void main(){
  vec3 col = vec3(0.); float a = 1.;
  ${fs}
  a = clamp(a, 0., 1.) ;
#ifdef FX_ADD
  { vec3 z = applyFog(vec3(0.), vWPos); vec3 o1 = applyFog(vec3(1.), vWPos); col *= mix(1., clamp(o1.g - z.g, 0., 1.), uFogAmt); }
  gl_FragColor = vec4(max(col, 0.) * a * uK, 0.);
#else
  col = mix(col, applyFog(col, vWPos), uFogAmt);
  gl_FragColor = vec4(max(col, 0.) * a * uK, a * uK);
#endif
}`,
  });
  if (add) m.defines.FX_ADD = 1;
  m.userData.u = m.uniforms;
  return m;
}
