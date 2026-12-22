// 眼光：悟空从八卦炉里出来以后，他的眼睛就是一盏灯。全片只有这一种画法，观感以 8-8 睁眼那一下为准：
// 两眼各出一束，走不出半米就合成一锥；张角约二十五度，边上柔得找不到边；走三四个身位自己散尽。
// 照到的东西上有一片柔和的光斑：这一份写在 mat.js 里，所有受光材质（人、石头、地面）都会亮，不多一种着色程序。
//   c.fx('yanguang', { from: w, to, k })                         w 是悟空；不写 to 就照着脸的朝向
//   c.fx('yanguang', { from: w, to, k: 0.8 + 0.5 * giggle.env(t, t0), jit: giggle(t, t0) })   笑抖
// 参数：
//   from   演员（自动取两只眼）| [左眼点, 右眼点] | 两眼中间的点（配 gap 瞳距，米）
//   to     照着哪儿（点/演员）；k 总亮度 0..1.5，睁眼闭眼都推它
//   len    走多远散尽，米（默认 5.2，乘演员缩放）；spread 整个张角，度（默认 25）
//   beam   空气里那锥光的浓淡（默认 1，0 不画）；spot 照在东西上的那片光斑（默认 1）；glow 眼珠上那两小团（默认 1）
//   floor  地面高度：锥光碰到地面前先化开，不留一道切口（默认取演员的 floor）
//   light  0..3 借一盏点光放在光斑前头，把周围也带暖一点；lightK 它的强弱（默认 1）
//   jit    -1..1 笑抖的位移，光跟着轻轻晃
import * as THREE from 'three';
import { defineFx } from '../engine/registry.js';
import { YAN } from '../engine/globals.js';
import { fx, mesh } from '../engine/mat.js';
import { V, smooth } from '../lib/util.js';

/** 眼光的颜色。芯子是独占的橘红；越淡越往金里走，而且要走得比算出来的多：后期的暗部会吃掉绿和蓝，同一个橘红一暗下来就成了褐红，像恐怖片。toe 把最暗的那一截尾巴收掉：宁可散得早一点，也不留一团暗红的雾 */
export const YAN_COL = /* glsl */`vec3 yanCol(float i){ return mix(mix(vec3(1.,.55,.27), vec3(1.,.35,.12), smoothstep(.015,.16,i)), vec3(1.,.27,.075), smoothstep(.16,.9,i)); }
float yanToe(float s){ return s*s/(s+.045)*1.045; }\n`;
const LIT = 0xff9458, O = new THREE.Vector3();

/** 一束锥光（朝着镜头的一片面，厚薄写在着色器里）。掌心布景也用它。aim(o, 起点, 方向, { len, slope 半宽每米, w0 起头半宽, k, floor, stop 走到几米为止（照着一张脸时到脸为止，不穿到身后去；不写就一直走到散尽） }) */
export function yanStrip(order = 6) {
  const m = fx({ fog: 0, side: THREE.DoubleSide, uniforms: { uO: { value: V() }, uD: { value: V(0, 0, -1) }, uL: { value: 5 }, uS: { value: 0.5 }, uW: { value: 0.02 }, uFl: { value: -1e6 }, uSt: { value: 1e6 } }, vdecl: 'uniform vec3 uO,uD; uniform float uL,uS,uW; varying vec3 vSn;',
    vs: 'float d0=uv.y*uv.y*uL; vec3 m0=uO+uD*d0; vec3 sd=cross(uD,normalize(cameraPosition-m0)); float sl=length(sd), hw=uW+d0*uS; sd/=max(sl,1e-3); vSn=vec3(sl,(uv.x-.5)*2.*hw,hw); p=m0+sd*vSn.y;', decl: `uniform float uL,uFl,uSt; varying vec3 vSn;\n${YAN_COL}`,
    fs: `float x=abs(vSn.y)/max(vSn.z,1e-5), v=vUv.y*vUv.y; /* 横坐标按“离轴多远 ÷ 半宽”在像素里现算：直接用 uv 插值，扇形上会出一道道褶 */ float g=exp(-x*x*5.)*(1.-smoothstep(.5,1.,x)); float n=.72+.36*vnoise(vWPos*1.2+vec3(0.,-uTime*.10,uTime*.07))+.05*vnoise(vWPos*6.+vec3(uTime*.12,0.,0.));
      float i=yanToe(g*exp(-v*4.8))*(1.-smoothstep(.25,.92,v))*smoothstep(0.,.010,v)*n*smoothstep(.08,.5,vSn.x)*smoothstep(0.,.6,vWPos.y-uFl)*(1.-smoothstep(uSt*.72,uSt,v*uL)); col=yanCol(i*uK)*i; a=1.;` });
  const o = mesh(new THREE.PlaneGeometry(1, 1, 1, 28), m, { cast: false, receive: false, cull: false, order }), u = m.uniforms;
  o.userData.lod = false; o.aim = (p, d, { len = 5, slope = 0.5, w0 = 0.02, k = 1, floor = -1e6, stop = 1e6 } = {}) => { u.uSt.value = stop; u.uO.value.copy(p); u.uD.value.copy(d); u.uL.value = len; u.uS.value = slope; u.uW.value = w0; u.uFl.value = floor; u.uK.value = k; o.visible = k > 0.002; };
  return o;
}
/** 眼珠上的光晕：count 团，全朝着镜头。put(i, 点, 半径, 亮度) 之后 flush() */
export function yanGlow(count, order = 8) {
  const g = new THREE.PlaneGeometry(2, 2), kk = new THREE.InstancedBufferAttribute(new Float32Array(count), 1); g.setAttribute('iid', kk);
  const m = fx({ fog: 0, iid: true, vs: 'vec3 c0=(instanceMatrix*vec4(0.,0.,0.,1.)).xyz; float R=length(instanceMatrix[0].xyz); vec3 v0=normalize(cameraPosition-c0), rt=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]), u1=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]); p=(v0*.3*R+(rt*position.x*1.2+u1*position.y)*R)/R;', // 往镜头挪一点点：眼珠自己不会把它切掉半边；手挡在前头照样挡得住
    decl: YAN_COL, fs: 'float r=length(vUv-.5)*2.; float i=(exp(-r*r*26.)*.85+exp(-r*6.)*.42+exp(-r*2.6)*.08)*(1.-smoothstep(.5,1.,r)); col=yanCol(i*1.3)*i*vId; a=1.;' });
  const o = mesh(g, m, { count, cast: false, receive: false, cull: false, order }), M = new THREE.Matrix4(); o.userData.cull = false;
  o.put = (i, p, r, k) => { o.setMatrixAt(i, M.makeScale(r, r, r).setPosition(p.x, p.y, p.z)); kk.array[i] = Math.max(0, k); }; o.flush = () => { o.instanceMatrix.needsUpdate = kk.needsUpdate = true; }; return o;
}

defineFx('yanguang', () => {
  const root = new THREE.Group(), S = [yanStrip(), yanStrip()], G = yanGlow(3); for (const o of [...S, G]) root.add(o); let q = {};
  const pt = (p, o) => (p?.isVector3 ? o.copy(p) : Array.isArray(p) ? o.set(...p) : p.point ? o.copy(p.point('eye')) : p.getWorldPosition(o)), A = V(), B = V(), E = V(), D = V(), N = V(), X = V();
  return {
    root, reset() { q = {}; },
    set(o, c) {
      q = o; const w = o.from?.point ? o.from : null, sc = w ? w.w.sc : 1; let k = Math.max(0, o.k ?? 1);
      if (w) { A.copy(w.point('eyeL')); B.copy(w.point('eyeR')); } else if (Array.isArray(o.from) && typeof o.from[0] !== 'number') { pt(o.from[0], A); pt(o.from[1], B); } else { pt(o.from, E); A.copy(E); B.copy(E); }
      E.addVectors(A, B).multiplyScalar(0.5); if (o.to) D.copy(pt(o.to, X)).sub(E); else D.copy(w ? w.dir('head') : X.set(0, 0, 1)); if (D.lengthSq() < 1e-8) D.set(0, 0, 1); const far = D.length(); D.normalize(); N.crossVectors(D, X.set(0, 1, 0)); if (N.lengthSq() < 1e-6) N.set(1, 0, 0); N.normalize();
      if (o.jit) { D.addScaledVector(N, 0.030 * o.jit).addScaledVector(X.crossVectors(N, D), 0.045 * o.jit).normalize(); }
      if (!w && A.distanceToSquared(B) < 1e-8) { const g = (o.gap ?? 0.12) / 2; A.addScaledVector(N, -g); B.addScaledVector(N, g); }
      const len = (o.len ?? 5.2) * (o.len ? 1 : sc), half = Math.tan((o.spread ?? 25) * Math.PI / 360), fl = o.floor ?? (w && w.floorY > -1e8 ? w.floorY : -1e6), cam = c.stage.camPos, toCam = N.copy(cam).sub(E).normalize().dot(D);
      // 半宽取到高斯落到五六成的地方正好是张角的边；画出来的片子要宽一倍多，边才化得开
      const bk = 0.36 * k * (o.beam ?? 1); S[0].aim(X.copy(A).addScaledVector(D, 0.03 * sc), D, { len, slope: half * 2.5, w0: 0.022 * sc, k: bk, floor: fl, stop: o.stop }); S[1].aim(X.copy(B).addScaledVector(D, 0.03 * sc), D, { len, slope: half * 2.5, w0: 0.022 * sc, k: bk, floor: fl, stop: o.stop });
      // 眼珠：两小团；正对着镜头看过来时，外头再晕开一大团（锥光这时是迎面来的，看不出形）
      const gk = k * (o.glow ?? 1); G.put(0, A, 0.10 * sc, gk * 0.75); G.put(1, B, 0.10 * sc, gk * 0.75); G.put(2, E, 0.42 * sc, gk * 0.55 * smooth((toCam - 0.55) / 0.45)); G.flush(); G.visible = gk > 0.003;
      // 光斑：记进全片共用的那盏“眼灯”。同一帧里写了几份，留最亮的那一份
      const sk = 1.5 * k * (o.spot ?? 1); if (sk > YAN.uYanP.value.w) { YAN.uYanP.value.set(E.x, E.y, E.z, sk); YAN.uYanD.value.set(D.x, D.y, D.z, half * 1.15); YAN.uYanK.value.set(0.05 * sc, 0.10 * sc, len, 0.30 / (sc * sc)); }
      if (o.light !== undefined && o.light !== null) { const d = Math.min(len * 0.42, Math.max(0.3 * sc, far * 0.72)); c.light(o.light, O.copy(E).addScaledVector(D, d).add(X.set(0, 0.12 * sc, 0)), LIT, 0.55 * k * (o.lightK ?? 1) * sc * sc, len * 0.7); }
    },
  };
});
