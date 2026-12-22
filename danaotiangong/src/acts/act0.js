// 序幕　点不亮的石头　0-1 至 0-4
import * as THREE from 'three';
import '../fx/index.js';
import '../sets/butian.js';
import '../sets/huaguo.js';
import '../cast/nvwa.js';
import '../cast/foshou.js';
import '../cast/wukong.js';
import '../cast/xiaohou.js';
import { defineFx } from '../engine/registry.js';
import { fx as fxMat, mesh } from '../engine/mat.js';
import { at, kf, clamp, lerp, V, hit, win, wob, hash, smooth } from '../lib/util.js';
import { cragH, weave } from '../sets/kit/crag.js';
import { giggle, mixCam, cv, wk, sneeze, SNEEZE, blink } from './common.js';

// ———————————————————————————————— 小零件
const BILL = 'vec3 rt=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]), u1=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);';
/** 石缝深处那盏灯：没有轮廓的一团光，中间烫、边上软，像有人用手拢着。c.fx('a0_deng', { pos, r 光团半径(米), k 亮度, core 芯的大小 }) */
defineFx('a0_deng', () => {
  const u = { uR: { value: 1 }, uB: { value: 1 }, uCo: { value: 1 } }, m = fxMat({ fog: 0, uniforms: u, vdecl: 'uniform float uR;', vs: `vec3 c0=(modelMatrix*vec4(0.,0.,0.,1.)).xyz; ${BILL} p=(rt*position.x+u1*position.y)*uR;`, decl: 'uniform float uB,uCo;',
    fs: `vec2 q=(vUv-.5)*2.; float r=length(q), an=atan(q.y,q.x+1e-5); vec2 d=q/max(r,1e-3); float n=vnoise(vec3(d*1.6,r*2.2-uTime*.22)), n2=vnoise(vec3(d*3.4+7.,r*3.-uTime*.35));
      float core=exp(-r*r*900./(uCo*uCo)), body=exp(-r*r*70./(uCo*uCo))*(.75+.5*n), halo=exp(-r*5.2)*(.7+.6*n2);
      col=(vec3(1.,.56,.24)*core*5.+vec3(1.,.27,.065)*body*1.5+vec3(1.,.195,.045)*halo*.42)*uB*(1.-smoothstep(.6,1.,r)); a=1.;` });
  const o = mesh(new THREE.PlaneGeometry(2, 2), m, { cast: false, receive: false, cull: false, order: 5 }), root = new THREE.Group(); root.add(o);
  return { root, set({ pos = [0, 0, 0], r = 1, k = 1, core = 1 } = {}) { root.position.copy(pos.isVector3 ? pos : V(...pos)); u.uR.value = r; u.uB.value = k; u.uCo.value = core; root.visible = k > 0.0005; } };
});

/**
 * 石缝的两壁（0-1）：和五行山同一套岩板劈理（kit/crag.js 的 cragH），同一种青黛石。每一壁是一张网：外立面 → 缝口 → 往里两米多，越往里越开，像一间小屋，灯就在屋里。
 * 灯光自己算（点光没有影子，凸棱背面会漏光）；凹凸走解析梯度，近看不碎成方格。c.fx('a0_feng', { L 灯的位置, k 灯亮度, amb 外面那点夜色 })
 */
const SLIT = (y, s) => 0.20 + 0.055 * Math.sin(y * 2.3 + s * 1.9 + 0.6) + 0.03 * Math.sin(y * 5.1 + s * 3.1), MID = (y) => 0.055 * Math.sin(y * 1.7 + 0.4) + 0.10 * y; // 缝的半宽、中线：略略斜着走，不是一根直棍
defineFx('a0_feng', () => {
  const u = { uL: { value: V() }, uB: { value: 1 }, uAm: { value: 1 } }, m = fxMat({ add: false, transparent: false, depthWrite: true, bake: true, fog: 0, uniforms: u, decl: 'uniform vec3 uL; uniform float uB,uAm; float hg(vec3 q){ return vnoise(q*vec3(7.,15.,7.))*.55+vnoise(q*31.)*.30+vnoise(q*67.)*.15; }',
    fs: `vec3 q=vPos; float h0=hg(q); vec3 e=vec3(.012,0.,0.), g=vec3(hg(q+e.xyy),hg(q+e.yxy),hg(q+e.yyx))-h0; vec3 N=normalize(vNW); g-=N*dot(g,N); N=normalize(N-g*1.15);
      float m=fbm3(q*3.1), cv=smoothstep(.25,.75,vBake.y), st=vnoise(vec3(q.x*2.,q.y*19.+m*5.,q.z*2.)); vec3 c=mix(vec3(.060,.070,.088),vec3(.27,.29,.30),clamp(m*.55+st*.25+h0*.35-.1,0.,1.))*mix(.30,1.45,cv)*vBake.x; c=mix(c,vec3(.34,.22,.14),smoothstep(.55,.8,vnoise(q*2.1+7.))*.35);
      vec3 l=uL-vWPos; float d=length(l); l/=d; float nl=max(dot(N,l),0.), wr=max(dot(N,l)*.6+.4,0.); float o=smoothstep(-.12,.22,dot(normalize(vNW),l)); // 大面背着灯的，一律不亮
      vec3 lamp=vec3(1.,.27,.075)*uB*(nl*o*1.0+wr*o*.10)*3.4/(d*d*.8+.35); col=c*lamp; float hv=pow(max(dot(N,normalize(l+vView)),0.),26.); col+=vec3(1.,.42,.15)*uB*hv*o*.10*(.3+st)/(d*d*.7+.3);
      col+=vec3(1.,.5,.2)*uB*o*pow(vnoise(q*vec3(120.,130.,125.)),22.)*3.2/(d*d+.4); /* 石英屑，一粒一粒的亮 */
      col+=c*vec3(.055,.070,.120)*uAm*(.25+.75*max(dot(N,normalize(vec3(.75,.55,.5))),0.))*smoothstep(-.9,.1,vPos.z); a=1.;` });
  const wall = (sd) => weave(210, 200, (a, v) => {
    const y = lerp(-1.9, 1.9, v), w = SLIT(y, sd), S = (a - 0.42) * 6.2, th = smooth((S + 0.16) / 0.32) * Math.PI / 2, cs = Math.cos(th), sn = Math.sin(th); // S 沿剖面的弧长：负＝外立面，正＝往缝里
    const out = Math.max(0, -S), inn = Math.max(0, S), x0 = w + out, z0 = -inn - 0.10 * smooth((S + 0.2) / 0.4), open = 0.50 * smooth((inn - 0.5) / 1.4) + 0.10 * Math.sin(inn * 4.2 + sd * 2.6 + y * 1.4) * smooth(inn / 0.4);
    const h = (cragH(S / 0.55 + sd * 7, y / 0.55, 3 + sd * 5) - 0.55) * 0.20 + (cragH(S / 0.19 + sd * 3, y / 0.21, 9 + sd) - 0.55) * 0.055;
    return [sd * (x0 + open - sn * h) + MID(y), y, z0 + cs * h * 1.5 - 0.35 * out * 0.2];
  }, { su: (k) => { const x = (k - 0.42) / 0.58; return k < 0.42 ? 0.42 - 0.42 * ((0.42 - k) / 0.42) ** 1.8 : 0.42 + 0.58 * x ** 1.25; }, curv: 1.5, flip: sd > 0 });
  const root = new THREE.Group(); for (const sd of [-1, 1]) root.add(mesh(wall(sd), m, { cast: false, receive: false, cull: false }));
  return { root, set({ L = [0, 0, -2], k = 1, amb = 1 } = {}) { u.uL.value.copy(L.isVector3 ? L : V(...L)); u.uB.value = k; u.uAm.value = amb; } };
});

/**
 * 0-1　黑里一条缝（7 秒）　—— 就是 8-2 那道石缝，全片头尾是同一座山
 *  0.0–0.9　缝极窄，只漏出一线暖光，光在呼吸。看：那条亮线
 *  0.9–3.7　「我家山顶上，有一盏灯」：机位从缝的侧面慢慢移到正面，光越来越宽，照出两壁一层层的粗石
 *  4.2–5.06「它会笑」：光稳稳的，一动不动（装没事）
 *  5.0–6.5　笑抖（giggle），三四下，越憋越快
 *  6.5–6.75 停。死静
 *  6.75–7.0 光一暗，收成正中一点 —— 下一镜石子就在这里
 */
function s01(t, u, c) {
  c.set('butian', { mode: 'sky' }); const T0 = c.line(1).end - 0.06, g = giggle(t, T0), env = giggle.env(t, T0), dim = at(t, 6.70, 7.0, 'in');
  // 呼吸：三秒半一口气；笑之前屏住
  const br = 0.5 + 0.5 * Math.sin(t * 1.75 - 0.6), hold = at(t, 4.0, 4.4) * (1 - at(t, 6.6, 6.8)), k = (lerp(0.78 + 0.34 * br, 0.95, hold) + 0.32 * g + 0.10 * env) * (1 - 0.86 * dim);
  const L = V(0.02 + 0.020 * g, 0.018 * Math.abs(g), -2.05), q = at(t, -1.4, 6.0, 'io'), ang = lerp(0.24, 0.0, q), D = lerp(8.6, 6.6, q);
  c.fx('a0_feng', { L: L.clone().add(V(0, 0, 0.25)), k }); c.fx('a0_deng', { pos: L, r: lerp(1.5, 0.5, dim), k, core: lerp(0.95 + 0.12 * br, 0.5, dim) });
  c.cam([L.x + Math.sin(ang) * D, -0.10, L.z + Math.cos(ang) * D], [lerp(0.02, L.x, 1), 0, L.z], 15).hand(0.004, 0.35); c.clip(0.5, 60); c.focus(D - 1.9, 0.12);
  c.fx('motes', { pos: [0, 0, -0.6], area: [0.6, 1.6, 2.2], n: 240, colors: [0xffc090, 0xff8a50, 0x803010], int: 0.9 * k, size: [0.0025, 0.008] });
  c.rays(L, 0.20 * k, [1, 0.42, 0.16], 0.9, 1.2); c.post({ exposure: 1.1, bloom: 0.55 }); c.fadeIn(0.3);
}

export default {
  '0-1': (t, u, c) => {
    s01(t, u, c);
  },
};
