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
import { at, kf, clamp, lerp, V, hit, win, wob, hash, smooth, fbm3, ridge3 } from '../lib/util.js';
import { cells } from '../sets/kit/wushi.js';
import { cragH, weave } from '../sets/kit/crag.js';
import { littleSun } from '../sets/kit/hg_parts.js';
import { giggle, mixCam, cv, wk, sneeze, SNEEZE, blink } from './common.js';

// ———————————————————————————————— 小零件
const BILL = 'vec3 rt=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]), u1=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);';
/** 石缝深处那盏灯：没有轮廓的一团光，中间烫、边上软，像有人用手拢着。c.fx('a0_deng', { pos, r 光团半径(米), k 亮度, core 芯的大小 }) */
defineFx('a0_deng', () => {
  const u = { uR: { value: 1 }, uB: { value: 1 }, uCo: { value: 1 } }, m = fxMat({ fog: 0, uniforms: u, vdecl: 'uniform float uR;', vs: `vec3 c0=(modelMatrix*vec4(0.,0.,0.,1.)).xyz; ${BILL} p=(rt*position.x+u1*position.y)*uR;`, decl: 'uniform float uB,uCo;',
    fs: `vec2 q=(vUv-.5)*2.; float r=length(q), an=atan(q.y,q.x+1e-5); vec2 d=q/max(r,1e-3); float n=vnoise(vec3(d*1.6,r*2.2-uTime*.22)), n2=vnoise(vec3(d*3.4+7.,r*3.-uTime*.35));
      float core=exp(-r*r*900./(uCo*uCo)), body=exp(-r*r*70./(uCo*uCo))*(.75+.5*n), halo=exp(-r*5.2)*(.7+.6*n2);
      col=(vec3(1.,.56,.24)*core*5.+vec3(1.,.27,.065)*body*1.15+vec3(1.,.195,.045)*halo*.16)*uB*(1.-smoothstep(.6,1.,r)); a=1.;` });
  const o = mesh(new THREE.PlaneGeometry(2, 2), m, { cast: false, receive: false, cull: false, order: 5 }), root = new THREE.Group(); root.add(o);
  return { root, set({ pos = [0, 0, 0], r = 1, k = 1, core = 1 } = {}) { root.position.copy(pos.isVector3 ? pos : V(...pos)); u.uR.value = r; u.uB.value = k; u.uCo.value = core; root.visible = k > 0.0005; } };
});

/**
 * 石缝的两壁（0-1）：和五行山同一套岩板劈理（kit/crag.js 的 cragH），同一种青黛石。每一壁是一张网：外立面 → 缝口 → 往里两米多慢慢合上。灯卡在半深处，前面的缝口被它勾边，后面的石壁被它照透。
 * 灯光自己算（点光没有影子，凸棱背面会漏光）；凹凸走解析梯度，近看不碎成方格。c.fx('a0_feng', { L 灯的位置, k 灯亮度, amb 外面那点夜色 })
 */
const SLIT = (y, s) => 0.20 + 0.055 * Math.sin(y * 2.3 + s * 1.9 + 0.6) + 0.03 * Math.sin(y * 5.1 + s * 3.1), MID = (y) => 0.055 * Math.sin(y * 1.7 + 0.4) + 0.10 * y; // 缝的半宽、中线：略略斜着走，不是一根直棍
defineFx('a0_feng', () => {
  const u = { uL: { value: V() }, uB: { value: 1 }, uAm: { value: 1 } }, m = fxMat({ add: false, transparent: false, depthWrite: true, bake: true, fog: 0, uniforms: u, decl: 'uniform vec3 uL; uniform float uB,uAm; float hg(vec3 q){ return vnoise(q*vec3(7.,15.,7.))*.55+vnoise(q*31.)*.30+vnoise(q*67.)*.15; }',
    fs: `vec3 q=vPos; float h0=hg(q); vec3 e=vec3(.012,0.,0.), g=vec3(hg(q+e.xyy),hg(q+e.yxy),hg(q+e.yyx))-h0; vec3 N=normalize(vNW); g-=N*dot(g,N); N=normalize(N-g*1.15);
      float m=fbm3(q*3.1), cv=smoothstep(.25,.75,vBake.y), st=vnoise(vec3(q.x*2.,q.y*19.+m*5.,q.z*2.)); vec3 c=mix(vec3(.060,.070,.088),vec3(.27,.29,.30),clamp(m*.55+st*.25+h0*.35-.1,0.,1.))*mix(.16,1.5,cv)*vBake.x; c=mix(c,vec3(.34,.22,.14),smoothstep(.55,.8,vnoise(q*2.1+7.))*.35);
      vec3 l=uL-vWPos; float d=length(l); l/=d; float nl=max(dot(N,l),0.), wr=max(dot(N,l)*.6+.4,0.); float o=smoothstep(-.12,.22,dot(normalize(vNW),l))*smoothstep(-.42,-.06,(vUv.x-.42)*6.2); // 大面背着灯的、缝外头的，一律不亮
      vec3 lamp=mix(vec3(1.,.36,.11),vec3(1.,.17,.030),smoothstep(.15,1.1,d))*uB*(nl*o+wr*o*.07)*2.3*exp(-d*1.15)/(d*d*1.1+.12); col=c*lamp; float hv=pow(max(dot(N,normalize(l+vView)),0.),26.); col+=vec3(1.,.42,.15)*uB*hv*o*.12*(.3+st)*exp(-d)/(d*d*.7+.2);
      col+=vec3(1.,.5,.2)*uB*o*pow(vnoise(q*vec3(120.,130.,125.)),34.)*4.*exp(-d)/(d*d+.4); /* 石英屑，一粒一粒的亮 */
      col+=c*vec3(.055,.070,.120)*uAm*(.25+.75*max(dot(N,normalize(vec3(.75,.55,.5))),0.))*smoothstep(-.9,.1,vPos.z); a=1.;` });
  const wall = (sd) => weave(210, 200, (a, v) => {
    const y = lerp(-1.9, 1.9, v), w = SLIT(y, sd), S = (a - 0.42) * 6.2, th = smooth((S + 0.16) / 0.32) * Math.PI / 2, cs = Math.cos(th), sn = Math.sin(th); // S 沿剖面的弧长：负＝外立面，正＝往缝里
    const out = Math.max(0, -S), inn = Math.max(0, S), x0 = w + out, z0 = -inn - 0.10 * smooth((S + 0.2) / 0.4), open = 0.12 * smooth(inn / 0.7) - (w + 0.16) * smooth((inn - 0.75) / 1.5) ** 1.2 + 0.07 * Math.sin(inn * 5.2 + sd * 2.6 + y * 1.9) * smooth(inn / 0.4);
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
 *  5.00–6.50 笑抖（giggle），三四下，越憋越快
 *  6.50–6.70 停。死静
 *  6.70–7.00 光一暗，收成正中一点 —— 下一镜石子就在这里
 */
function s01(t, u, c) {
  c.set('butian', { mode: 'sky' }); const T0 = c.line(1).end - 0.06, g = giggle(t, T0), env = giggle.env(t, T0), dim = at(t, 6.70, 7.0, 'in');
  // 呼吸：三秒半一口气；笑之前屏住
  const br = 0.5 + 0.5 * Math.sin(t * 1.75 - 0.6), hold = at(t, 4.0, 4.4) * (1 - at(t, 6.6, 6.8)), k = (lerp(0.62 + 0.60 * br, 0.95, hold) + 0.62 * g + 0.12 * env) * (1 - 0.985 * dim);
  const L = V(0.02 + 0.045 * g, 0.040 * Math.abs(g), -0.95), q = at(t, -1.0, 5.6, 'io'), ang = lerp(0.62, 0.02, q), D = lerp(7.6, 5.6, q);
  c.fx('a0_feng', { L: L.clone().add(V(0, 0, 0.10)), k, amb: lerp(0.8, 0.25, dim) }); const left = 1 - at(Math.max(t, 0.9), 0.30, 1.25, 'out'); /* 灯自己的那点余亮从旁白起时才开始落；之前不许更亮，否则左边岩壁外头会透出一块暗红 */ c.fx('a0_deng', { pos: L, r: lerp(1.3, 0.6, dim) * (1 + 1.5 * left), k: k * lerp(0.85, 5, dim) * (1 + 2.6 * left), core: lerp(0.80 + 0.14 * br + 0.30 * g, 0.34, dim) });
  c.cam([0.02 + Math.sin(ang) * D, -0.10, L.z + Math.cos(ang) * D], [0.02, 0, L.z], 15).hand(0.004, 0.35); c.clip(0.5, 60); c.focus(D - 0.8, 0.12);
  c.fx('motes', { pos: [0, 0, -0.6], area: [0.6, 1.6, 2.2], n: 240, colors: [0xffc090, 0xff8a50, 0x803010], int: 0.9 * k, size: [0.0025, 0.008] });
  c.rays(L, 0.12 * k, [1, 0.42, 0.16], 0.9, 1.2); const shou = at(t, 0.20, 0.46, 'io'); c.post({ exposure: 1.1, bloom: 0.55 * shou, vig: 0.35 * shou });
  c.fade(1 - at(t, 0, 0.04, 'lin'), [1.0, 0.40, 0.12]); if (t < 0.46) c.fx('a0_shou', { R: 2.3 * (1 - at(t, 0.02, 0.32, 'out')) + 0.03, k: 1 - at(t, 0.17, 0.40, 'io') }); // 接着片头那一屏暖橙：第一格还是满屏同色，然后从四边往石缝里收，最后只剩缝口那一线
}

/**
 * 片头那一屏暖橙往石缝里收（0-1 的头半秒）。不在后期里平涂（平涂叠在岩壁上，中间必经一段棕灰，像没加载出来），而是当成一片光：橙从四边往缝口退，退过的地方先落黑，岩壁再从黑里显出来。
 * 橙色先写成“过完整条后期正好是 #ffa864”的线性值（换过曝光、色调曲线要重算），暗下去时绿比红先走，只会变深红，不会变棕。c.fx('a0_shou', { R 橙还剩多宽（半个画高为 1）, k })
 */
defineFx('a0_shou', () => {
  const u = { uR: { value: 1 } }, m = fxMat({ add: false, depthTest: false, fog: 0, uniforms: u, vdecl: 'varying vec2 vN;', vs: `vN=position.xy*vec2(2.2,1.); ${BILL} vec3 fw=-vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]); p=(inverse(modelMatrix)*vec4(cameraPosition+(fw+rt*position.x*1.02/projectionMatrix[0][0]+u1*position.y*1.02/projectionMatrix[1][1])*2.,1.)).xyz;`, decl: 'varying vec2 vN; uniform float uR;',
    fs: `float cx=-.355+.075*vN.y, n=vnoise(vec3(vN*2.3,3.))*.6+vnoise(vec3(vN*vec2(9.,5.),7.))*.4; float d=length(vec2(vN.x-cx,vN.y*.09))*(1.+.30*(n-.5)), w=.045+.55*uR;
      float f=1.-smoothstep(uR-w*.8,uR+w,d); a=1.-smoothstep(uR+w*.7,uR+w*2.2,d); col=vec3(2.868,.4495,.0041)*pow(vec3(f),vec3(1.5,2.0,1.5)); a*=uK; col*=a;` });
  const o = mesh(new THREE.PlaneGeometry(2, 2), m, { cast: false, receive: false, cull: false, order: 90 }), root = new THREE.Group(); root.add(o);
  return { root, set({ R = 1, k = 1 } = {}) { u.uR.value = R; m.uniforms.uK.value = k; root.visible = k > 0.002; } };
});

/** 石子周围的一圈薄云和几只鹤：它们一出现，石子就成了山（0-2 第一秒）。c.fx('a0_shanyun', { pos 石心, r 石半径, t, k }) */
defineFx('a0_shanyun', () => {
  const root = new THREE.Group(), N = 44, g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(1, 1); g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('normal', q.attributes.normal); g.setAttribute('uv', q.attributes.uv);
  const A = new Float32Array(N * 4); for (let i = 0; i < N; i++) A.set([i / N * 6.283 * 3 + hash(i) * 0.5, 1.02 + 0.55 * hash(i + 9) ** 1.5, [-0.52, -0.30, -0.40, 0.12][i % 4] + 0.16 * (hash(i + 31) - 0.5), 0.45 + 0.7 * hash(i + 77)], i * 4); g.setAttribute('aC', new THREE.InstancedBufferAttribute(A, 4)); g.instanceCount = N;
  const u = { uKc: { value: 1 }, uTt: { value: 0 } }, m = fxMat({ add: false, fog: 0, uniforms: u, vdecl: 'attribute vec4 aC; uniform float uTt; varying vec3 vC;', vs: `${BILL} float an=aC.x+uTt*.10; vec3 ct=vec3(cos(an)*aC.y,aC.z,sin(an)*aC.y); vC=vec3(dot(normalize(ct),normalize(vec3(-.6,.7,.45))),fract(aC.x*3.7),ct.z); p=ct+rt*position.x*aC.w*1.7+u1*position.y*aC.w*.42;`, decl: 'varying vec3 vC; uniform float uKc,uTt;',
    fs: `vec2 q=(vUv-.5)*2.; float n=fbm3(vec3(q.x*2.2+vC.y*30.,q.y*1.3+uTt*.05,uTt*.10+vC.y*9.)), n2=vnoise(vec3(q.x*7.+vC.y*50.,q.y*4.,uTt*.2)); float d=max(1.-dot(q,q),0.); float e=smoothstep(.18,1.05,d*.85+(n-.5)*1.2+(n2-.5)*.25)*smoothstep(0.,.5,d); float up=smoothstep(-.7,.7,q.y+(n-.5)); col=mix(vec3(.060,.080,.140),vec3(.62,.72,.95),clamp(vC.x*.5+.32+up*.35-.2,0.,1.)); a=e*.42*uKc;` });
  const cl = new THREE.Mesh(g, m); cl.frustumCulled = false; cl.renderOrder = 12; root.add(cl);
  // 鹤：一片三角翅一扇，一队七只
  const B = 7, bp = [], ba = [], bi = []; for (let i = 0; i < B; i++) { const o = bp.length / 3; for (const [x, z, w] of [[0, 0.55, 0], [0, -0.55, 0], [-1, -0.22, 1], [1, -0.22, 1], [0, 0.95, 0], [0.07, 0.3, 0], [-0.07, 0.3, 0]]) { bp.push(x, 0, z); ba.push(i, w, 0, 0); } bi.push(o, o + 1, o + 2, o, o + 3, o + 1, o + 4, o + 6, o + 5); }
  const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(bp, 3)); bg.setAttribute('normal', new THREE.Float32BufferAttribute(new Float32Array(bp.length).fill(0.57), 3)); bg.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(bp.length / 3 * 2), 2)); bg.setAttribute('aB', new THREE.Float32BufferAttribute(ba, 4)); bg.setIndex(bi);
  const bm = fxMat({ add: false, fog: 0, side: THREE.DoubleSide, uniforms: u, vdecl: 'attribute vec4 aB; uniform float uTt;', vs: `float i=aB.x, row=ceil(i*.5), sd=mod(i,2.)*2.-1.; float x=uTt*1.15-2.35-row*.21, an=x*.62; vec3 ct=vec3(sin(an)*1.62,.30+.10*x+.05*sin(uTt*1.7+i),cos(an)*1.62)+vec3(0.,sd*row*.055,sd*row*.05); vec3 fw=normalize(vec3(cos(an),.12,-sin(an))), sdv=normalize(cross(fw,vec3(0.,1.,0.))), upv=cross(sdv,fw); float fl=sin(uTt*9.-i*.9)*.55+.18; p=ct+(sdv*position.x*cos(fl*aB.y)+fw*position.z+upv*abs(position.x)*sin(fl*aB.y)*aB.y)*.075;`, fs: 'col=vec3(.74,.80,.95)*.85; a=uK;' });
  const bo = new THREE.Mesh(bg, bm); bo.frustumCulled = false; bo.renderOrder = 13; root.add(bo);
  return { root, set({ pos = [0, 0, 0], r = 1, t = 0, k = 1 } = {}) { root.position.copy(pos.isVector3 ? pos : V(...pos)); root.scale.setScalar(r); u.uTt.value = t; u.uKc.value = k; bm.uniforms.uK.value = k; root.visible = k > 0.002; } };
});

/** 补天前的夜：不是一片死黑，远处有极淡的青黛云气，石子、云、她的侧影才有东西衬着。一只跟着镜头走的大球。c.fx('a0_ye', { k, dir 云气最浓的方向, w 收窄 }) */
defineFx('a0_ye', () => {
  const u = { uDr: { value: V(0, 0, -1) }, uWd: { value: 1.6 } }, m = fxMat({ add: true, side: THREE.BackSide, fog: 0, uniforms: u, vs: 'p=(inverse(modelMatrix)*vec4(cameraPosition+position*40.,1.)).xyz;', decl: 'uniform vec3 uDr; uniform float uWd;',
    fs: `vec3 d=normalize(vPos); vec3 q=d*vec3(1.5,2.6,1.5)+vec3(0.,d.x*.5,0.); vec3 w=vec3(fbm3(q+uTime*.010),fbm3(q+7.),fbm3(q+13.))-.5; float n=fbm3(q*1.1+w*1.7), n2=fbm3(q*2.6-w*1.6+4.); float f=exp(-(1.-dot(d,uDr))*uWd*3.2); float c=smoothstep(.30,.85,n*.78+n2*.26); col=(mix(vec3(.014,.046,.066),vec3(.026,.030,.062),smoothstep(.30,.75,n2))*(.30+1.25*c)+vec3(.05,.10,.13)*c*c*c*.16)*f*uK; a=1.;` });
  const o = mesh(new THREE.SphereGeometry(1, 32, 20), m, { cast: false, receive: false, cull: false, order: -5 }), root = new THREE.Group(); m.depthTest = false; root.add(o);
  return { root, set({ k = 1, dir = [0, 0, -1], w = 1.6 } = {}) { u.uDr.value.copy(dir.isVector3 ? dir : V(...dir)).normalize(); u.uWd.value = w; m.uniforms.uK.value = k; root.visible = k > 0.002; } };
});

// ———————————————————————————————— 女娲的手（1 个单位 = 1 厘米，所以 scale 100；她朝画面右边，家在右下）
const O3 = { thumb: [36, 12, 8], index: [47, 36, 14], mid: [18, 24, 12], ring: [8, 28, 14], pinky: [-4, 24, 14], spread: 0.4 }; // 拈花指：拇食二指拈石，余三指舒开
/** 一只手拈着石头送到 p：两指尖的正中就是石头 */
const hold = (n, side, p, o = {}) => { n.reach(side, p, side === 'R' ? { tips: true, fingers: [0.55, 0.8, 0.2], palm: [0.8, -0.3, 0.5], pole: [-0.2, -1, 0.25], ...o } : { tips: true, fingers: [0.6, 0.75, -0.3], palm: [0.7, -0.5, 0.6], pole: [-0.2, -1, -0.2], ...o }); n.hand(side).pose('pinch').pose5(O3); return n.hand(side); };

/**
 * 0-2　四次“原来”（8 秒），一口气指数后拉，中途不停；只在她低头的那两秒（2.8–4.6）退得慢，让她的脸大大地留在画面里
 *  0.0–0.7　正中一粒灰石子（上一镜的光点就灭在这里）。看：石子
 *  0.4–1.3　薄云缠在它腰上，一队鹤从山前飞过 —— 原来它有一座山大
 *  0.9–1.75 五根星云的手指从左下拢上来，两指一拈 —— 原来是她指尖的一粒。「女娲补天」
 *  2.3–3.2　「一块石头」手带着石头往右上送，左上方的暗里，一张大脸低下来，低到石头跟前；黑幕上等着它的那道缝亮起来
 *  3.2–3.5　手停住，往回收一点：吸一口气
 *  3.72　　 拇指按进去。磬。光先到她的指尖，隔半拍（4.24）才照到她低着的脸。「点成一颗星」
 *  4.42 4.86 5.18 5.42 5.62　石头一块块从黑里浮上来，她一只手点过去，越点越快；头跟着手，慢半拍
 *  5.7–7.2　石子自己从暗处飞起来，一圈圈往外嵌：石青、石绿、朱砂、泥金、蛤白，缝是烧化的金 —— 原来满天都是
 *  6.75　　 天全打开
 *  7.0–8.0　嵌稳的石头一块块隐进夜里，只剩星；她的身子化进星云里，只剩一张低着的侧脸，长发是银河
 */
const S1 = V(17, 21, 2), UN = 4.4, S0 = V(9, 13.5, 12); // S1 第一块石头嵌进去的地方；UN 一格的世界尺度；S0 石子浮着的地方
const PRESS = [3.72, 4.42, 4.86, 5.18, 5.42, 5.62].map((T) => [T]), PZ = 5.62, FACE2 = PRESS[0][0] + 0.52; // FACE2：光走到她脸上的时刻，比照到手晚半拍
const fill02 = (t) => { const C = cells(); if (t < PRESS[0][0]) return -1; for (let i = 1; i < PRESS.length; i++) if (t < PRESS[i][0]) return C[i - 1].ord + 1e-3 + (C[i].ord - C[i - 1].ord - 2e-3) * ((t - PRESS[i - 1][0]) / (PRESS[i][0] - PRESS[i - 1][0])); return C[5].ord + (t - PZ) * 1.6 + 46 * ((t - PZ) / 2.2) ** 2.4; };
function s02(t, u, c) {
  c.set('butian', { mode: 'sky' }); const C = cells(), T0 = PRESS[0][0], far = at(t, 4.4, 8, 'lin'), sp = (x, w) => w * Math.log(1 + Math.exp(x / w)), D = 13 * Math.exp(0.5 * t - 0.36 * (sp(t - 2.75, 0.25) - sp(t - 4.7, 0.3))), unit = UN * lerp(1, 2.5, at(t, 4.7, 7.9));
  const cell = (i) => V(S1.x + C[i].q[0] * unit, S1.y + C[i].q[1] * unit, S1.z), n = c.actor('nvwa').scale(100).at(-38, -52, 0), bow = at(t, 5.6, 7.8);
  // 头跟着手里那块走，慢半拍；最后整个人弓成一道弯
  const down = at(t, 1.5, 3.45), nod = PRESS.reduce((v, [T], i) => v + (i ? 2.2 : 4) * hit(t, T, 4) * at(t, T, T + 0.14), 0), gh = at(t, 5.55, 6.45); n.face(80, 4 + 5 * bow, 0).torso(lerp(-7, 8, down) + 5 * bow, 6, 0).head(lerp(-9, 13, down) + nod - 4 * bow, 6, 4).ghost(gh, { root: at(t, 4.5, 5.3) });
  n.wind([-1, 0.12 + 0.10 * far, -0.25], { len: lerp(1.9, 11, at(t, 4.4, 7.8)), spread: lerp(1, 6.5, at(t, 4.6, 7.8)), gain: lerp(0.10, 1, at(t, 2.6, 4.2)) * lerp(1, 0.7, at(t, 5, 7)), river: 3.6 * at(t, 5, 7.6), sway: lerp(1, 3, at(t, 5, 8)) }).tail([lerp(-0.5, 0.62, bow), -1, -0.3], { len: lerp(3.4, 2.7, bow), curl: lerp(1.3, 0.75, bow) });
  // 只有一只手（另一只在暗里）：第一块是她送上去的；后面的石头自己从黑里浮上来，她一块接一块地点过去，越点越快
  const K = [[0.30, V(-14, -11, 18)], [1.72, S0, 'out3'], [2.15, S0], [3.15, V(13.2, 19.4, 8.5)], [3.50, V(11.9, 18.9, 9.8)]]; // 第一下：拢上来拈住，送上去，停一口气，往回收，再按
  PRESS.forEach(([T], i) => { if (i) { const g = T - PRESS[i - 1][0], q = clamp(g / 0.7); K.push([PRESS[i - 1][0] + g * 0.22, cell(i - 1)], [PRESS[i - 1][0] + g * 0.60, cell(i - 1).lerp(cell(i), 0.55).add(V(-3.4, -3.0, 9).multiplyScalar(q))]); } K.push([T, cell(i), i ? 'io' : 'in']); }); K.push([PZ + 0.10, cell(5)], [6.75, V(4, -20, 20), 'io']); // 末一块点完，手垂下去，化进星云里
  const p = kf(t, K), h = hold(n, 'R', p); h.breathe(t, 0.5); n.sleeve(at(t, 1.9, 2.7) * (1 - at(t, 6.0, 6.7)), { lag: kf(t - 0.22, K).sub(p).clampLength(0, 16), gain: 0.10 }); /* 手腕后头接一条星尘，慢半拍跟着，一直流回她肩头：手才是她伸出去的 */ let star = S1.clone(), kh = 0; // kh 照在手上的光；kf 照在脸上的光
  if (t < 1.75) h.pose('release', 0.9 * (1 - at(t, 1.25, 1.75))); if (t > PZ) h.pose('release', at(t, PZ, PZ + 0.5) * 0.8);
  PRESS.forEach(([T], i) => {
    if (t > T + 0.03) return; const on = at(t, T - 0.05, T + 0.02), up2 = i ? at(t, T - 0.62, T - 0.12, 'out') : 1, sp = i ? cell(i).add(V(-9, -26, 20)).lerp(p, up2) : t < 1.72 ? S0.clone().add(V(0, 0.10 * Math.sin(t * 1.3), 0)) : p; if (i && t < T - 0.62) return;
    c.fx('shitou', { key: '石' + i, pos: sp, r: 2.0 * (i ? smooth(up2 * 2) : 1) + 1e-3, rot: [0.5 + i * 1.3, 0.6 + t * 0.12 + (1 - up2) * 2, 0.2], gem: i ? at(on, 0.6, 1) * 0.8 : 0, lit: on, col: [2.6, 2.35, 1.95], star: 0.35 * on, glow: 7, halo: 0.34 * on });
  });
  // 按进去的那一下：第一下最重。光是走过来的 —— 先到指尖，隔半拍，才照到她低着的脸
  let ding = 0; PRESS.forEach(([T], i) => { const k = hit(t, T, i ? 5 : 2.2) * (i ? 0.6 : 1); if (k > ding) { ding = k; star = cell(i).add(V(0, 0, 5)); } });
  const first = at(t, T0 - 0.03, T0 + 0.07), seen = at(t, FACE2, FACE2 + 0.42), amb = 0.55 * seen, kf2 = Math.max(ding * 2.0, amb) * seen * (1 - 0.5 * far) + 1.6 * at(t, 5.6, 6.6) * (1 - 0.55 * at(t, 6.9, 7.9)); // 天一打开，满天的彩石映亮她低着的脸 kh = Math.max(first * (0.55 + 1.3 * ding), 0) * (1 - 0.5 * far);
  n.star(star, kf2, 0xffe9c4).k(1, { dark: Math.max(0.70 * (1 - seen), 0.22 * at(t, 5.4, 7.1)), edge: lerp(0.45, 1, at(t, 0.8, 2.4)), solid: 0.97, stars: lerp(0.4, 1, at(t, 4.4, 7)), skin: 0.10 }).veil(1, { g: 1.15 + 0.35 * gh }); n.st = [star, kh, 0xffe9c4]; // 手上的光单独给
  // 机位：目标从石子慢慢让向她，偏移量按画幅算，后拉才像一条直线
  const l = V(S0.x - (10 + 0.125 * D) * at(t, 1.0, 3.2), S0.y + 8.5 * at(t, 1.1, 3.2) - 0.03 * D * at(t, 5.2, 8, 'in'), lerp(S0.z, 0, at(t, 1, 4))), cp = V(l.x + 0.03 * D, l.y - 0.02 * D, D + l.z);
  c.cam(cp, l, 36).hand(0.0025 * D, 0.3); c.clip(D * 0.05, 9000);
  const dir = S1.clone().sub(cp), Ds = dir.length();
  c.fx('tianque', { dir, size: unit / Ds, fill: fill02(t), crack: 0.55 * at(t, 2.3, 3.2) * (1 - at(t, 5.1, 6)), star: 1, seam: kf(t, [[3.7, 1], [7.0, 0.95], [8, 0.24]]), reach: kf(t, [[5, 7], [8, 26]]), settle: 0.075, gem: kf(t, [[3.7, 0.7], [7.1, 0.85], [8, 0.26]]), glow: 0.35, k: at(t, 2.2, 3.0) });
  c.fx('wushi', { t, fill: fill02, at: S1.toArray(), unit, from: 6, fly: 0.9, src: [-10, -90 - 160 * far, 60 + 80 * far], spread: lerp(40, 200, far), r: lerp(1.0, 2.4, far) });
  c.fx('a0_ye', { k: 1.0 - 0.72 * at(t, 2.2, 3.6), dir: V(-0.25, 0.12, -1), w: 1.5 });
  c.fx('a0_shanyun', { pos: S0, r: 2.05, t, k: at(t, 0.05, 0.4) * (1 - at(t, 1.25, 1.75)) });
  c.key({ dir: [-0.75, 0.75, 0.25], col: 0xbcd0ff, int: lerp(6.5, 0.7, at(t, 1.3, 3.2)) }).fill({ dir: [0.8, 0.1, 0.3], col: 0x5a62a8, int: lerp(1.5, 0.4, at(t, 1.3, 3.0)) }); c.shadow(S0, 30);
  c.fx('motes', { pos: [0, 10, 10], area: [60, 40, 40], n: 140, colors: [0xbfd4ff, 0x9aaaf0, 0x303a70], int: 0.4 * at(t, 1.2, 2.4), size: [0.08, 0.25] });
  c.post({ bloom: 0.7, bloomThr: 0.8 }); c.fade(1 - at(t, -0.10, 0.12), [0, 0, 0]);
}

/**
 * 0-3　一松手，就灭（10 秒）
 *  0.45　　 郑重地按下去：亮了。她等着，端详。「最后剩下——」
 *  1.50　　 松手，手往后让半寸：灭。第一次，愣一下
 *  1.68–2.0 「……一块」：以为是灰，低头轻轻一吹，灰飞了
 *  2.25　　 再按：又亮。这回按得短
 *  2.85　　 「一松手」：手指一根根张开 —— 就灭。两个人（她和石头）都不动，静 0.35 秒
 *  3.2–3.7　她歪过头看它。「就灭」。嘴角慢慢起来：全片第一个轻轻的笑
 *  3.85–4.4 翻过掌，从底下把它托住，拢起指头
 *  4.45–4.98 托着它往镜头前一送，手掌盖满画面 …… 掌影里换景
 *  4.98–5.2 先空一口气：只有山和太阳
 *  5.2–6.6 同一只手从画面上沿探进来，越过云海，落向最偏的那座山顶（镜头跟着飞）。「她就把它，放在了……」
 *  7.05　　 「最偏的」：离地一尺停一停，轻轻一搁 —— 石磕。像放一只睡着的小鸟
 *  7.5–9.0　手指一根一根松开，再等一等，才往上收走
 *  9.3–10　 风吹草。石头在前，小太阳在后，隔空相望。静
 */
const TRY = [[0.45, 1.50], [2.25, 2.85]], SWAP = 4.98; // 两次按下/松开的时刻；换景的时刻
const SUN0 = [40, 14, -60]; // 序幕清晨的小太阳：低低挂在山的右后方，石头望得见它（0-3 落幅到 0-4 片名都是这一处）
const HAZE = { col: 0x44606c, dens: 0.0062, max: 0.6 }; // 山顶看后山：空气里一层水色，远峰才退得开
function s03a(t, u, c) {
  c.set('butian', { mode: 'sky' }); const G = V(17, 9.5, 0), unit = 5.6, cup = at(t, 3.70, 4.38), send = at(t, 4.32, SWAP, 'in');
  let on = 0, pr = 0, sag = 0; TRY.forEach(([a, b], i) => { pr = Math.max(pr, at(t, a - 0.26, a - 0.02) * (1 - at(t, b, b + (i ? 0.40 : 0.22)))); on = Math.max(on, at(t, a, a + (i ? 0.08 : 0.24)) * (t < b ? 1 : 0), t >= b ? Math.max(0, 0.7 * Math.exp(-(t - b) * 16), 0.30 * win(t, b + 0.12, b + 0.22, 0.04)) : 0); sag = Math.max(sag, at(t, b + 0.1, b + 0.4) * (1 - at(t, (TRY[i + 1]?.[0] ?? 99) - 0.2, TRY[i + 1]?.[0] ?? 99))); });
  const warm = Math.max(on, cup * (0.40 + 0.08 * Math.sin(t * 5)) * at(t, 4.0, 4.35)), S = G.clone().add(V(0, -0.9 * sag * (1 - cup), 0.4 * pr)), blow = at(t, 1.52, 1.82) * (1 - at(t, 1.90, 2.30)), lean = at(t, 1.46, 1.84) * (1 - at(t, 1.92, 2.45));
  const close = at(t, 2.95, 3.75) * (1 - at(t, 4.05, 4.75)), cp = V(3, 14, 64 - 3 * at(t, -0.5, 4.4, 'io')).lerp(V(0.5, 13.0, 50), close), look = V(-3.6, 14.6, 0).lerp(V(-5.0, 14.0, 0), close); // 她笑的那一下，镜头往她脸上靠过去
  S.lerp(V(10.5, 12.6, 12), at(t, 3.95, 4.5)).lerp(cp.clone().add(V(2.4, 4.6, -3)), send); // 末了掌根正好堵住镜头
  const n = c.actor('nvwa').scale(100).at(-38, -52, 0).face(80, 5 + 2.0 * lean, 0).torso(6 + 3 * lean + 0.8 * Math.sin(t * 1.5), 6, 0).wind([-1, 0.14, -0.25], { gain: 0.8 }), tl = at(t, 3.15, 3.65), wait = at(t, 0.5, 0.9) * (1 - at(t, 1.45, 1.6)), stun = win(t, 2.86, 3.12, 0.14, 0.3);
  n.head(13 + 3 * wait + 6 * blow - 3 * stun - 5 * tl - 3 * cup, 8 - 30 * tl, 4 - 4 * wait + 17 * tl - 6 * cup).smile(at(t, 3.35, 3.95)); // 歪头时脸也转过来小半，嘴角才看得见
  // 手：拇食二指按住它；一松开就退半寸，指头张着等它自己亮；最后翻过掌来从底下托住
  const away = 1 - pr, mix = (a, b) => a.map((v, i) => lerp(v, b[i], cup)), back = V(-3.4, 0.4, 3.2).multiplyScalar(away * (1 - cup)).add(V(-1.2, 1.0, 1.5).multiplyScalar(blow)), h = n.hand('R'), FN = V(...mix([0.55, 0.8, 0.2], [0.85, 0.12, 0.35])), PN = V(...mix([0.8, -0.3, 0.5], [-0.25, 0.95, 0.1])).add(V(0.1, 0, 0.9).multiplyScalar(Math.sin(Math.PI * cup))); // 掌心朝着镜头翻过来
  h.pose('pinch').pose5(O3).pose('release', 0.6 * away * (1 - cup)).pose('cup', cup * 0.42).breathe(t, 0.6);
  // 从“指尖捏着”到“掌心托着”：两种量法各算一个掌心位置再混，手才不会在半路跳一下
  h.scale(0.187 * 100).aim(FN, PN).palmAt(S); const tipOff = h.point('tip0').add(h.point('tip1')).multiplyScalar(0.5).sub(S);
  n.reach('R', S.clone().add(back).addScaledVector(tipOff, -(1 - cup)).add(V(-1.0, -4.4, 0.4).multiplyScalar(cup)), { fingers: FN, palm: PN, pole: [-0.2, -1, 0.25] });
  const mc = (a, b, k) => [0, 1, 2].map((i) => lerp(a[i], b[i], k)), cl = mc([0.62, 0.74, 1], [1, 0.36, 0.14], at(warm, 0, 0.3)); n.star(S.clone().add(V(0, 0, 1)), (0.30 * (1 - at(warm, 0, 0.3)) + 0.95 * warm) * (1 - 0.8 * send), new THREE.Color(...cl)).k(1, { solid: 0.97, stars: 0.6, skin: 0.10, dark: 0.8 * at(t, 4.7, SWAP - 0.05) }).veil(1, { g: 1.25 });
  c.fx('shitou', { pos: S, r: 2.5, rot: [0.5, 0.9 + 0.3 * cup, 0.2 + 0.25 * sag], lit: warm, star: 0, glow: 6, halo: 0.75 * warm * (1 - send), dust: 1 - 0.7 * at(t, 1.72, 1.9) });
  const dir = G.clone().sub(V(3, 14, 64)); c.cam(cp, look, 29).hand(0.10, 0.3); c.clip(1, 9000);
  c.fx('tianque', { dir, size: unit / dir.length(), seam: kf(t, [[-0.5, 0.62], [3.6, 0.16]]), reach: 9, star: 0.8, gem: 0.045, glow: 0.3, k: 1 - 0.7 * send });
  // 她吹的那口气：从嘴边走到石头上，灰一团飞开
  const m = n.point('mouth'), bd = G.clone().sub(m).normalize();
  c.fx('a0_hui', { pos: V(S.x + 1.2, S.y + 0.6, S.z + 1.2), dir: V(bd.x, bd.y * 0.4 + 0.10, 0), x: t - 1.74, k: 1 });
  c.fx('emitter', { key: '灰粒', pos: [S.x + 0.6, S.y + 0.8, S.z + 1.4], at: 1.74, over: 0.2, burst: false, until: 1.94, n: 1100, dir: [bd.x, bd.y * 0.4 + 0.14, 0.12], cone: 24, speed: [12, 74], drag: 2.6, life: [0.5, 1.7], size: [0.04, 0.13], colors: [0xfffaf0, 0xffe2ae, 0xf0d8a8], k: 2.2, curl: 6, grav: 2 });
  c.key({ dir: [-0.5, 0.8, 0.7], col: 0xbcd0ff, int: 1.0 * (1 - 0.6 * send) }).fill({ dir: [0.8, 0.1, 0.3], col: 0x5a4a9a, int: 0.4 }); c.shadow(S, 14); c.focus(S.clone().lerp(V(-10, 15, 6), 0.4), 0.10); c.post({ bloom: 0.7, bloomThr: 0.8 }); c.fadeIn(0.12);
}
/** 一口气吹起来的灰：一整片朝前卷开的薄尘，逆着光发亮，没有一颗颗的圆饼。c.fx('a0_hui', { pos 起点, dir 往哪吹, x 吹起后的秒数, k, L 吹多远, W 多宽 }) */
defineFx('a0_hui', () => {
  const u = { uX: { value: 0 }, uDd: { value: V(1, 0, 0) }, uLw: { value: new THREE.Vector2(26, 13) } }, m = fxMat({ add: false, side: THREE.DoubleSide, fog: 0, uniforms: u, vdecl: 'uniform vec3 uDd; uniform vec2 uLw;', vs: 'vec3 fw=normalize(cameraPosition-(modelMatrix*vec4(0.,0.,0.,1.)).xyz), a1=normalize(uDd-fw*dot(uDd,fw)), b1=cross(fw,a1); p=a1*(position.x+.5-.04)*uLw.x+b1*position.y*uLw.y;', decl: 'uniform float uX;',
    fs: `vec2 q=vec2(vUv.x*2.,(vUv.y-.5)*2.); float x=uX, pr=1.-exp(-x*2.5); float s=q.x*.5; /* 0..1 沿着气流 */
      vec2 o=vec2(q.x*3.2-pr*4.2,q.y*2.1/(.45+s*.9)); vec3 w=vec3(fbm3(vec3(o*1.2,x*.55)),fbm3(vec3(o*1.2+9.,x*.55)),0.)-.5; float n=fbm3(vec3(o*1.5+w.xy*2.6,x*.6+3.)), n2=fbm3(vec3(o*4.2+w.xy*3.4,x*1.1)); float wid=.16+.86*pow(s,.70)*(.45+.55*pr); float bd=exp(-pow(abs(q.y+(n-.5)*.35)/wid,2.)*2.2);
      float fr=smoothstep(pr*1.02+.02,pr*.62-.05,s+(n-.5)*.30), tl=smoothstep(pr*.62-.34,pr*.95-.06,s+(n2-.5)*.22); float d=bd*fr*mix(1.,tl,smoothstep(.12,.5,x)); d*=smoothstep(.16,.86,n*.80+n2*.34)*1.7; d*=smoothstep(0.,.05,x)*(1.-smoothstep(.45,1.25,x))*smoothstep(0.,.03,s)*smoothstep(1.,.86,s)*smoothstep(1.,.75,abs(q.y));
      float lt=smoothstep(.25,.85,n2+(q.y)*.30); col=mix(vec3(.52,.44,.42),vec3(1.55,1.22,.82),lt)*d+vec3(1.,.80,.50)*pow(d,2.5)*.7; a=clamp(d*.50,0.,.8); col*=uK; a*=uK;` });
  const o = mesh(new THREE.PlaneGeometry(1, 1), m, { cast: false, receive: false, cull: false, order: 16 }), root = new THREE.Group(); root.add(o);
  return { root, set({ pos = V(), dir = V(1, 0, 0), x = 0, k = 1, L = 23, W = 17 } = {}) { root.position.copy(pos); u.uDd.value.copy(dir).normalize(); u.uX.value = Math.max(0, x); u.uLw.value.set(L, W); m.uniforms.uK.value = k; root.visible = x > 0 && x < 1.3; } };
});
const PINCH3 = { thumb: [40, 16, 14], index: [50, 34, 20], mid: [26, 26, 14], ring: [14, 28, 16], pinky: [2, 24, 16], spread: 0.3 }; // 巨手捏石头：两指间的空当正好是石头的腰
const FALL3 = 6.95; // 石头着地
function s03b(t, u, c) {
  const T = Math.max(t, SWAP), kt = clamp((T - SWAP) / 2.35), k = 1 - (1 - smooth(kt)) ** 1.6, CA = { p: [-104, 16, 58], l: [-10, 6, -14], fov: 40 }, CB = { p: [-3.5, 0.95, 5.3], l: [-1.15, 1.72, 0.6], fov: 43 }, s = c.set('huaguo', { burst: -1, petals: 0.6 * k, sunAt: SUN0, orb: false }), O = s.anchors.stone; dawn(c, s, SUN0, { t: T });
  const cam = mixCam(CA, CB, k), cp = V(...cam.p), f = V(...cam.l).sub(cp).normalize(), touch = at(T, 6.55, FALL3, 'io'), away = at(T, 7.75, 9.35, 'in'), fly = at(T, SWAP, 6.45, 'io');
  // 手：两指从左右捏着石头腰，腕子在上 —— 捏的地方是最低点，掌不碰地。fade：腕子往后褪进天里 —— 这一镜能看见整只手，不褪就露出一个光滑的圆头，像断下来的
  const h = c.actor('foshou').scale(9).pose('pinch').pose5(PINCH3).pose('release', at(T, 7.22, 7.75) * 0.45).aim([-0.85, -0.5, 0.25], [0.45, -0.9, 0]).at(0, 0, 0).mode('nebula').fade(0.85), g = h.point('tip0').add(h.point('tip1')).multiplyScalar(0.5), pm = h.point('palm').sub(g); h.nu.uSolid.value = 0; h.nu.uSoft.value = 1; h.nu.uVe.value = 0.72; h.nu.uVg.value = 1.0; h.nu.uVL.value.set(...SUN0).normalize();
  // 石头的路：从镜头上方擦过去，越过云海飞到山顶上空一尺，停一停，落下
  const S = cp.clone().addScaledVector(f, 3.45).sub(pm).add(V(-0.15, -1.0 + 0.05, -0.15)).lerp(V(O.x, O.y + 0.62 * (1 - touch), O.z), fly); S.y += 10 * Math.sin(fly * Math.PI) * (1 - fly); S.y += 15 * (1 - at(T, SWAP, 5.38, 'io')); // 换景的头几格手在画面上沿外头，先让人看见山和太阳，再从上面探进来。原先掌心贴着镜头起步，星云手是半透的，就成了一面蒙住全屏的灰罩子
  s.egg.root.position.copy(S); s.egg.root.rotation.set(0.10 * (1 - fly), 0, 0.08 * (1 - touch) * Math.sin(T * 2.2));
  h.at(S.clone().add(V(0, 1.0, 0)).sub(g).add(V(away * 5, away * 22 + 0.10 * at(T, 7.22, 7.75), -away * 12)));
  cv(c, cam); c.hand(0.008 + 0.25 * (1 - k)); c.clip(lerp(0.3, 0.08, k), 1500); c.fog(HAZE);
  c.key({ dir: V(...s.FAR_KEY).lerp(V(...SUN0).normalize(), k).toArray(), int: 5.4 }); c.shadow([O.x + 0.8, lerp(-10, 1, k), O.z], lerp(60, 6, at(T, 5.8, 6.8))); c.focus([O.x, O.y + 0.9, O.z], 0.12 * k);
  if (t > FALL3 - 0.1) c.fx('dust', { pos: [O.x, O.y + 0.05, O.z], at: FALL3, n: 26, size: [0.2, 0.5], colors: [0xb09a7a, 0x9a8a72, 0x8a8074], k: 0.28 });
}

/** 序幕的小太阳：实心的橘红芯，外面才是火舌和晕（和片头页那颗一样），中心不许过曝成白。画面里只此一处橘红。c.fx('a0_ri', { p, r, k }) */
defineFx('a0_ri', () => {
  const root = new THREE.Group(), sun = littleSun(), core = mesh(new THREE.SphereGeometry(1, 28, 20), fxMat({ add: false, transparent: false, depthWrite: true, fog: 0, fs: 'float nv=clamp(dot(normalize(vNW),vView),0.,1.); float n=fbm3(vPos*1.7+vec3(0.,-uTime*.12,0.)); col=mix(vec3(.90,.070,.010),vec3(1.,.19,.036),nv*.8+n*.5)*mix(.55,1.05,nv*nv);' }), { cast: false, receive: false, cull: false }); root.add(sun.root, core);
  return { root, set({ p = SUN0, r = 1.6, k = 1, t = 0 } = {}) { const q = p.isVector3 ? p : V(...p); core.position.copy(q); core.scale.setScalar(r * 0.92); sun.set({ p: q, r, k: 0.5 * k, t }); } };
});
/** 序幕清晨的天：石青打底，太阳周围一圈杏粉（和 1-1、1-3、8-x 是同一片天）。写在 c.set('huaguo') 之后，每帧都写（布景自己每帧会还原） */
const dawn = (c, s, sunAt, { k = 1, r = 1.6, t = c.t } = {}) => { const a = s.sky.u; a.uAirW.value = 1.15; a.uAirS.value = 1.1; a.uAirT.value.setRGB(0.042, 0.175, 0.290); a.uAir.value = 2.1 * k; c.fx('a0_ri', { p: sunAt, r, t }); };

/** 眼珠上映着的小太阳：一枚橘红的圆，底下一道地平线，外面一圈晕。贴在眼睛前面、随镜头转；dt 1 = 会被指头挡住。c.fx('a0_ying', { key, pos, r, k, dt }) */
defineFx('a0_ying', () => {
  const m = fxMat({ fog: 0, vs: `vec3 c0=(modelMatrix*vec4(0.,0.,0.,1.)).xyz; float sc=length(modelMatrix[0].xyz); ${BILL} p=(rt*position.x+u1*position.y); `, fs: `vec2 q=(vUv-.5)*2.; float r=length(q); float hz=smoothstep(-.17,-.11,q.y+.05*q.x*q.x+.02*sin(q.x*21.)); float d=1.-smoothstep(.215,.245,r); col=mix(vec3(1.,.13,.018),vec3(1.,.215,.040),smoothstep(.22,.0,r))*d*.72*hz+vec3(1.,.17,.025)*(exp(-r*6.5)*.45+exp(-r*2.6)*.10)*(.35+.65*hz)*(1.-smoothstep(.7,1.,r))+vec3(.20,.24,.28)*exp(-pow((q.y+.15)/.018,2.))*(1.-smoothstep(.2,.55,abs(q.x)))*.8; a=uK;` });
  const o = mesh(new THREE.PlaneGeometry(2, 2), m, { cast: false, receive: false, cull: false, order: 14 }), root = new THREE.Group(); root.add(o);
  return { root, set({ pos = [0, 0, 0], r = 0.02, k = 1, dt = 0 } = {}) { m.depthTest = !!dt; root.position.copy(pos.isVector3 ? pos : V(...pos)); root.scale.setScalar(r); m.uniforms.uK.value = k; root.visible = k > 0.002; } };
});

/**
 * 石壳贴脸的那一小片（0-4 开头专用，1.2 米见方）：真有厚度的一层石头。七道主裂把它分成七块，块与块之间是看得见断面的几何裂口；正中一个参差的洞，洞壁八厘米深，边上长着几簇苔藓。
 * 凹凸全走解析梯度，光也自己算（晨光从右上斜着擦过来，洞里、裂口里照不进去的地方就是黑的）。局部坐标：x 画面右，y 上，z 朝镜头。
 * c.fx('a0_shi', { pos, look 朝哪(世界点), pop 正中那片崩出后的秒数(<0 没崩), open 裂口张开 0..1, burst 整片炸开后的秒数(<0 没炸), k 光 })
 */
const SA = [0.42, 1.30, 2.12, 2.93, 3.86, 4.60, 5.62], SL = V(0.66, 0.56, 0.36).normalize(); // 七道主裂的方位；晨光的方向（局部）
const n1 = (x, s) => { const i = Math.floor(x), f = smooth(x - i); return lerp(hash(i * 1.7 + s * 13.1), hash((i + 1) * 1.7 + s * 13.1), f) * 2 - 1; };
const RIM = (a) => { let d = 9; for (const q of SA) d = Math.min(d, Math.abs(((a - q + 9.4248) % 6.2832) - 3.1416)); return (1 + 0.20 * Math.exp(-d * 7) + 0.10 * n1(a * 3.6, 1) + 0.05 * n1(a * 9, 2) + 0.012 * n1(a * 27, 3)) / Math.hypot(Math.cos(a) / 0.0335, Math.sin(a) / 0.0205); };
const FACE4 = (x, y) => { const r = Math.hypot(x, y); return ((fbm3(x / 0.20 + 3, y / 0.13 + 1, 5, 3) - 0.5) * 0.085 + (ridge3(x / 0.17 + 9, y / 0.10, 11, 2) - 0.5) * 0.020) * smooth((r - 0.022) / 0.12) + (fbm3(x / 0.030, y / 0.022 + 5, 17, 2) - 0.5) * 0.0045 - r * r * 0.42; };
const JAG = (i, r) => (0.022 * n1(r * 17 + i * 5.3, i + 20) + 0.007 * n1(r * 61, i + 40) + 0.0022 * n1(r * 190, i + 60)) * smooth((r - 0.036) / 0.07);
defineFx('a0_shi', () => {
  const u = { uB: { value: 1 }, uCm: { value: V(0, 0, 0.6) } }, NL = 'varying vec3 vNl;';
  const stone = fxMat({ add: false, transparent: false, depthWrite: true, bake: true, fog: 0, uniforms: u, vdecl: NL, vs: 'vNl=normal;', decl: `${NL} uniform float uB; uniform vec3 uCm;
      float hs(vec3 q, float l){ vec3 a=M3*q, b=M3*a.zxy; return vnoise(a*55.)*.46+vnoise(b*150.)*.30+(vnoise(a.yzx*430.)*.19+vnoise(b.zxy*1500.)*.05)*l; }`,
    fs: `vec3 q=vPos; float fw=length(fwidth(q)), l=1.-smoothstep(.0005,.0014,fw), ef=mix(.0012,.00016,l); vec3 e=vec3(ef,0.,0.); float h0=hs(q,l); vec3 g=(vec3(hs(q+e.xyy,l),hs(q+e.yxy,l),hs(q+e.yyx,l))-h0)/ef; vec3 N0=normalize(vNl), N=N0; g-=N*dot(g,N); N=normalize(N-g*.0075);
      float dep=min(1.,min(min(vUv.x,1.-vUv.x)/.05,1.)), rimv=smoothstep(.02,.205,vUv.y), sec=1.-min(dep,smoothstep(.10,.215,vUv.y)); /* sec 1 = 断面 */
      float m=fbm3(q*9.+4.), st=vnoise(vec3(q.x*30.,q.y*30.+m*8.,q.z*260.)), cv=smoothstep(.25,.75,vBake.y);
      vec3 c=mix(vec3(.095,.088,.080),vec3(.34,.31,.27),clamp(m*.6+h0*.55-.22,0.,1.)); c=mix(c,vec3(.30,.20,.135),smoothstep(.52,.78,vnoise(q*13.+7.))*.45); c*=mix(.42,1.25,cv);
      float lic=smoothstep(.60,.70,vnoise(q*31.+60.)*.7+vnoise(q*140.)*.3)*(1.-sec); c=mix(c,vec3(.42,.43,.36)*(.7+.6*h0),lic*.45);
      c=mix(c,mix(vec3(.20,.155,.115),vec3(.46,.37,.28),st),sec*.85); /* 新茬：颜色浅一点、暖一点，一层一层的 */
      float msn=vnoise(q*22.+90.)*.55+vnoise(q*75.)*.3+vnoise(q*300.)*.15*l, ms=smoothstep(.585,.70,msn+.16*N0.y+.05*(1.-cv))*(1.-sec); c=mix(c,mix(vec3(.022,.034,.012),vec3(.082,.098,.032),h0),ms*.80);
      /* 从这一点往光走，出得了洞口才照得到 */ float z0=q.z; vec2 ex=q.xy+vec3(${SL.x.toFixed(4)},${SL.y.toFixed(4)},0.).xy*max(-.006-z0,0.)/${SL.z.toFixed(4)}; float ell=length(ex/vec2(.0335,.0205)), in_=1.-smoothstep(.16,.215,vUv.y), sh=mix(1.,1.-smoothstep(1.02,1.30,ell),in_)*mix(smoothstep(.0,.9,dep),1.,.12);
      float ao=mix(.05,1.,smoothstep(-.05,.0,(rimv-1.)*.06))*mix(.10,1.,dep*dep)*vBake.x; vec3 L=vec3(${SL.toArray().map((x) => x.toFixed(4)).join()}), V0=normalize(uCm-q); float d=max(dot(N,L),0.)*smoothstep(-.05,.25,dot(N0,L)), tr=ms*pow(1.-max(dot(N0,V0),0.),2.);
      col=c*(vec3(1.,.70,.43)*3.3*d*sh+vec3(.105,.150,.205)*(.45+.55*max(N.y,0.))*ao*.95+vec3(.10,.055,.03)*max(-N.x,0.)*ao*.35);
      col+=vec3(1.,.80,.55)*pow(max(dot(N,normalize(L+V0)),0.),30.)*.10*sh*(1.-ms)+vec3(.55,.56,.16)*tr*.35*sh; col+=vec3(1.,.85,.62)*pow(vnoise(M3*q*900.),30.)*1.6*l*d*sh*(1.-ms); col*=uB; a=1.;` });
  const moss = fxMat({ add: false, transparent: false, depthWrite: true, side: THREE.DoubleSide, fog: 0, uniforms: u, decl: 'uniform float uB;', fs: 'float v=vUv.y; vec3 c=mix(vec3(.014,.024,.008),vec3(.13,.155,.040),v)*(.6+.8*vUv.x); col=c*(vec3(.16,.21,.24)+vec3(1.,.74,.42)*.9)+vec3(1.,.80,.36)*pow(v,2.6)*(.04+.62*vUv.x*vUv.x); col*=uB; a=1.;' });
  const root = new THREE.Group(), secs = [], caps = [], Z = [-0.088, -0.052, -0.030, -0.012], K = [1.55, 1.04, 0.99, 1.10], KO = 1.33, VR = 0.2;
  const surf = (a, r) => FACE4(Math.cos(a) * r, Math.sin(a) * r), E1 = (a) => RIM(a) * KO;
  for (let i = 0; i < 7; i++) {
    const A = SA[i], B = SA[(i + 1) % 7] + (i === 6 ? 6.2832 : 0), md = (A + B) / 2, dir = V(Math.cos(md), Math.sin(md), 0);
    const g = weave(66, 128, (x, y) => {
      const s = clamp((x - 0.05) / 0.9), wall = 1 - Math.min(1, Math.min(x, 1 - x) / 0.05); let a, r, z;
      if (y < VR) { const f = y / VR * 4, j = Math.min(3, Math.floor(f)), w = f - j; a = lerp(A, B, s); const e = RIM(a), out = surf(a, e * KO), kj = (q) => (q > 3 ? KO : K[q] + 0.085 * n1(a * 5 + q * 3.3, q + 5) + 0.018 * n1(a * 17 + q, q + 9)), zj = (q) => (q > 3 ? out : Z[q] + 0.006 * n1(a * 5.5 + q * 7, q + 14)); r = e * lerp(kj(j), kj(j + 1), w); z = lerp(zj(j), zj(j + 1), w); } else {
        const f = (y - VR) / (1 - VR), r0 = lerp(0.034 * KO, 0.70, f ** 2.1), q0 = lerp(A, B, s); r = lerp(E1(q0), 0.70, clamp((r0 - 0.034 * KO) / (0.70 - 0.034 * KO))); a = lerp(A + JAG(i, r) / r, B + JAG((i + 1) % 7, r) / r, s); z = surf(a, r); const de = r * Math.min(a - A - JAG(i, r) / r, B + JAG((i + 1) % 7, r) / r - a); z -= (0.0035 + 0.004 * n1(r * 80 + s * 9, i + 70)) * Math.exp(-de / 0.0035); }
      return [Math.cos(a) * r, Math.sin(a) * r, z - wall * 0.05];
    }, { su: (k) => (k < 0.09 ? k / 0.09 * 0.05 : k > 0.91 ? 1 - (1 - k) / 0.09 * 0.05 : 0.05 + 0.9 * smooth((k - 0.09) / 0.82) * 0.5 + 0.45 * (k - 0.09) / 0.82), curv: 1.6, flip: true });
    const o = mesh(g, stone, { cast: true, receive: false, cull: false }), h = new THREE.Group(); h.add(o); root.add(h); secs.push({ h, dir, i });
  }
  // 苔藓：一簇簇细茎，长在洞沿的上缘、右侧和两道裂口边上，尖儿朝外，逆着光
  const P = [], T = [], Nn = [], I = [], tuft = (a, r, n, R, len, sd) => { for (let k = 0; k < n; k++) { const h = (q) => hash(sd * 91.7 + k * 7.13 + q * 3.31), b = h(1) * 6.283, d = Math.sqrt(h(2)) * R, x = Math.cos(a) * r + Math.cos(b) * d, y = Math.sin(a) * r + Math.sin(b) * d * 0.7, z = FACE4(x, y) - 0.0012, L = len * (0.35 + 1.0 * h(3) ** 1.6) * (1 - 0.55 * d / R), tx = (h(4) - 0.5) * 1.5 - Math.cos(a) * 0.35, ty = (h(5) - 0.5) * 1.3 + 0.25 - Math.sin(a) * 0.35, tz = 0.75 + 0.5 * h(6), q = V(tx, ty, tz).normalize().multiplyScalar(L), w = 0.00022 + 0.00030 * h(7), sx = -q.y, sy = q.x, sl = Math.hypot(sx, sy) + 1e-5, o = P.length / 3, lit = clamp(0.5 + 0.6 * (tx * 0.6 + ty * 0.5) + 0.3 * (h(8) - 0.5));
    for (const [f, ww] of [[0, 1], [0.55, 1.1], [1, 0.1]]) for (const m of [-1, 1]) { P.push(x + q.x * f + sx / sl * w * ww * m, y + q.y * f + sy / sl * w * ww * m - 0.12 * L * f * f, z + q.z * f); T.push(lit, f); Nn.push(0, 0, 1); } I.push(o, o + 1, o + 2, o + 2, o + 1, o + 3, o + 2, o + 3, o + 4, o + 4, o + 3, o + 5); } };
  for (const [a, dr, n, R, L, s] of [[0.62, 0.006, 260, 0.0075, 0.0085, 1], [1.02, 0.007, 220, 0.0065, 0.0075, 2], [1.42, 0.005, 90, 0.005, 0.006, 3], [2.32, 0.008, 110, 0.0065, 0.007, 4], [5.75, 0.010, 90, 0.006, 0.0065, 5], [4.45, 0.008, 80, 0.006, 0.006, 6], [0.45, 0.075, 160, 0.013, 0.011, 7], [2.1, 0.09, 180, 0.015, 0.012, 8], [2.95, 0.12, 160, 0.016, 0.012, 9], [5.5, 0.15, 160, 0.018, 0.013, 10]]) tuft(a, E1(a) + dr, n, R, L, s);
  const mg = new THREE.BufferGeometry(); mg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); mg.setAttribute('normal', new THREE.Float32BufferAttribute(Nn, 3)); mg.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); mg.setIndex(I); const mo = mesh(mg, moss, { cast: false, receive: false, cull: false }); root.add(mo);
  // 正中那片石皮：裂成三块崩出来
  for (let i = 0; i < 3; i++) { const A = [0.42, 2.12, 4.60][i], B = [2.12, 4.60, 0.42 + 6.2832][i], md = (A + B) / 2; const g = weave(34, 12, (x, y) => { const a = lerp(A, B, x), r = E1(a) * 1.02 * y + 1e-4; return [Math.cos(a) * r, Math.sin(a) * r, FACE4(Math.cos(a) * r, Math.sin(a) * r) + 0.0004]; }, { curv: 1.6, flip: true }), T = g.attributes.uv.array; for (let k = 0; k < T.length; k += 2) { T[k] = 0.5; T[k + 1] = 1; } const o = mesh(g, stone, { cast: true, receive: false, cull: false }), h = new THREE.Group(); h.add(o); root.add(h); caps.push({ h, dir: V(Math.cos(md), Math.sin(md), 0), i }); }
  return { root, set({ pos = V(), look = V(0, 0, 1), pop = -1, open = 0, burst = -1, k = 1, cam = null } = {}) {
    root.position.copy(pos); root.lookAt(look); root.updateMatrixWorld(true); u.uB.value = k; if (cam) u.uCm.value.copy(root.worldToLocal(cam.clone()));
    for (const { h, dir, i } of secs) { const b = Math.max(0, burst), v = 3.0 + 1.6 * hash(i + 3); h.position.copy(dir).multiplyScalar(open * (0.0012 + 0.0022 * hash(i + 11)) + b * v).add(V(0, -2.2 * b * b, b * (0.9 + 1.3 * hash(i + 21)) + open * 0.002 * (hash(i + 31) - 0.5))); h.rotation.set(-dir.y * b * 2.4, dir.x * b * 2.4, (hash(i + 41) - 0.5) * (b * 3 + open * 0.012)); h.visible = b < 0.5; }
    for (const { h, dir, i } of caps) { const b = Math.max(0, pop); h.position.copy(dir).multiplyScalar(b * (0.10 + 0.08 * i)).add(V(0, -2.6 * b * b, b * (0.55 + 0.3 * i))); h.rotation.set(-dir.y * b * 9, dir.x * b * 9 + b * 3, b * 4 * (i - 1)); h.visible = pop < 0.45; }
    mo.visible = burst < 0; root.visible = burst < 0.5; } };
});

/**
 * 石粉悟空闭着的那只眼（0-4 开头，洞里露出来的那一小片专用）。全身那套石皮是给半身景用的，贴到四厘米看只剩一片平灰，裂缝里漏出的朱砂皮又像伤口；这里照着同一套灰白石粉重画一层：粉粒、细裂、三道眼褶，加一排沾了粉的短睫毛。
 * 直接借他眼皮和眼周那几张网（同一副骨架，顶点每帧现成），往外抬一根头发丝，所以睁、挤都跟得上。c.fx('a0_pi', { w 悟空, Q 洞口中心, rt 画面右, h 朝镜头, cl 合眼 0..1, k 光, up 亮斑往上挪几米 })
 */
defineFx('a0_pi', () => {
  const u = { uB: { value: 1 }, uC: { value: V() }, uEr: { value: 1 }, uQ: { value: V() }, uRT: { value: V(1, 0, 0) }, uH: { value: V(0, 0, 1) }, uSc: { value: 1 }, uUl: { value: 0 } };
  const LIT = `uniform float uB,uEr,uSc,uUl; uniform vec3 uC,uQ,uRT,uH;
      vec3 lamp(vec3 N, vec3 N0){ vec3 L=normalize(uRT*${SL.x.toFixed(4)}+vec3(0.,${SL.y.toFixed(4)},0.)+uH*${SL.z.toFixed(4)}), d=vWPos-uQ; vec2 q=vec2(dot(d,uRT),d.y); /* 光从右上来：洞沿的影子压在上半边和右边，亮的一块偏左下 */ float e=length((q+vec2(.0050,.0085-uUl))/vec2(.0330,.0175))+(vnoise(d*160.)-.5)*.16, sh=1.-smoothstep(.80,1.12,e);
        return (vec3(1.,.70,.43)*2.7*max(dot(N,L)*.66+.34,.05)*mix(.05,1.,sh)+vec3(.105,.150,.205)*(.55+.45*N.y)*mix(.42,1.,smoothstep(1.7,.6,e)))*uB; }`;
  const mk = (part) => { const m = fxMat({ add: false, transparent: false, depthWrite: true, fog: 0, uniforms: { ...u, uPt: { value: part } }, vs: 'p+=n*.0007;', decl: `uniform float uPt; ${LIT} float gr(vec3 q){ return vnoise(q*19.)*.5+vnoise(M3*q*43.)*.33+vnoise(M3*q*97.)*.17; }`,
    fs: `vec3 q=(vPos-uC)/uEr; if(uPt<.5&&length(q.xy)>2.6) discard; vec3 N0=normalize(vNW), N=N0; vec2 s=uPt>.5?vec2(vUv.x/36.*1.75-.85,vUv.y/16.*1.25*(uPt>1.5?-1.:1.)):q.xy; vec3 z=vec3(s,uPt*3.);
      float e=.012, h0=gr(q); vec3 g=(vec3(gr(q+vec3(e,0.,0.)),gr(q+vec3(0.,e,0.)),gr(q+vec3(0.,0.,e)))-h0)/e; g=(g.x*uRT+vec3(0.,g.y,0.)+g.z*uH); g-=N*dot(g,N); N=normalize(N-g*.016);
      float n1=vnoise(z*2.3+5.), n2=vnoise(z*6.7), fd=0., fg=0.; if(uPt>.5&&uPt<1.5){ /* 眼褶：一道比一道浅，顺着睑缘弯，中间深两头散 */ float u0=vUv.x/36., r=vUv.y+(vnoise(vec3(u0*5.,2.,1.))-.5)*1.1, b=smoothstep(.02,.20,u0)*smoothstep(1.,.80,u0); for(int i=0;i<3;i++){ float c=i==0?8.2:i==1?10.4:12.3, w=i==0?.75:.55, x=(r-c-(u0-.5)*(u0-.5)*float(i)*3.)/w, a1=(i==0?1.:i==1?.75:.5)*b; float x2=exp(-x*x); fd+=x2*a1; fg+=x*x2*a1; } }
      N=normalize(N+vec3(0.,1.,0.)*fg*1.5);
      vec3 w1=worley(z*3.1+(vec3(vnoise(z*7.),vnoise(z*7.+9.),0.)-.5)*.7), w2=worley(z*8.3+(vec3(vnoise(z*15.),vnoise(z*15.+9.),0.)-.5)*.6); float ck=(1.-smoothstep(.010,.045,w1.y-w1.x))*smoothstep(.30,.55,n1)*.9+(1.-smoothstep(.02,.09,w2.y-w2.x))*smoothstep(.50,.72,n2)*.45;
      vec3 c=mix(vec3(.200,.194,.180),vec3(.50,.485,.445),clamp(n1*.55+h0*.42+(w1.z-.5)*.22+.02,0.,1.)); c*=1.-.62*min(1.,ck); c*=1.-.80*min(1.,fd); if(uPt>.5) c*=uPt>1.5?mix(.30,1.,smoothstep(.2,2.6,vUv.y)):mix(.10,1.,smoothstep(.2,3.6,vUv.y)); /* 睑缘最沉，闭着时就是一道缝 */
      col=c*lamp(N,N0); a=1.;` }); m.polygonOffset = true; m.polygonOffsetFactor = -3; m.polygonOffsetUnits = -6; return m; };
  const lashM = fxMat({ add: false, transparent: false, depthWrite: true, side: THREE.DoubleSide, fog: 0, uniforms: u, decl: LIT, fs: 'vec3 N=normalize(uH+vec3(0.,.4,0.)); col=mix(vec3(.050,.043,.035),vec3(.26,.245,.21),smoothstep(.30,1.,vUv.y)*vUv.x)*lamp(N,N); a=1.;' });
  const root = new THREE.Group(), NL = 22, SG = 5, P = new Float32Array(NL * (SG + 1) * 6); let parts = null, src = null, lash = null, idx = null, er = 0;
  const skin = (g, m, like) => { const o = new THREE.SkinnedMesh(g, m); o.skeleton = like.skeleton; o.bindMode = like.bindMode; o.bindMatrix.copy(like.bindMatrix); o.bindMatrixInverse.copy(like.bindMatrixInverse); o.boundingSphere = like.boundingSphere; o.frustumCulled = false; o.castShadow = o.receiveShadow = false; o.userData.lod = false; o.renderOrder = 1; root.add(o); return o; };
  const build = (w) => {
    src = w.parts.lidUL; parts = [['head', 0], ['lidUL', 1], ['lidDL', 2]].map(([k, p]) => skin(w.parts[k].geometry, mk(p), w.parts[k])); const uv = src.geometry.attributes.uv; idx = new Int32Array(37 * 17); for (let i = 0; i < uv.count; i++) idx[Math.round(uv.getY(i)) * 37 + Math.round(uv.getX(i))] = i;
    const g = new THREE.BufferGeometry(), SI = [], SW = [], T = [], I = [], si = src.geometry.attributes.skinIndex, sw = src.geometry.attributes.skinWeight; for (let l = 0; l < NL; l++) for (let j = 0; j <= SG; j++) for (let q = 0; q < 2; q++) { const v = idx[2 * 37 + 18], o = l * (SG + 1) * 2 + j * 2; for (let d = 0; d < 4; d++) { SI.push(si.getComponent(v, d)); SW.push(sw.getComponent(v, d)); } T.push(0.5 + 0.5 * hash(l + 3), j / SG); if (j < SG && !q) I.push(o, o + 1, o + 2, o + 2, o + 1, o + 3); }
    g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(P.length).fill(0.57), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(SI, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(SW, 4)); g.setIndex(I); g.userData.dyn = true; lash = skin(g, lashM, src);
    u.uC.value.set(...w.def.joints.eyeL); er = u.uEr.value = 0; };
  let cl = 1, act = null;
  return { root, set({ w, Q = V(), rt = V(1, 0, 0), h = V(0, 0, 1), cl: q = 1, k = 1, up = 0 } = {}) { u.uUl.value = up; if (!parts) build(w); act = w; cl = q; u.uB.value = k; u.uQ.value.copy(Q); u.uRT.value.copy(rt); u.uH.value.copy(h); },
    commit() { // 他自己的 commit 先走过了，眼皮的顶点已经是这一帧的
      root.matrixAutoUpdate = false; root.matrix.copy(act.root.matrix); root.updateMatrixWorld(true);
      const A = src.geometry.attributes.position, at3 = (i, j) => V().fromBufferAttribute(A, idx[j * 37 + i]), C = u.uC.value; if (!er) er = u.uEr.value = at3(18, 2).distanceTo(C) / 1.045;
      for (let l = 0; l < NL; l++) {
        const f = 3 + 31 * ((l + 0.5 + 0.5 * (hash(l + 40) - 0.5)) / NL), i = Math.floor(f), r = at3(i, 2).lerp(at3(i + 1, 2), f - i), T = at3(Math.min(36, i + 2), 2).sub(at3(i - 1, 2)).normalize(), R0 = r.clone().sub(C).normalize(), D = r.clone().sub(at3(i, 6)); D.addScaledVector(R0, -D.dot(R0)).normalize();
        const x = f / 36, L = er * (0.13 + 0.15 * Math.sin(Math.PI * Math.min(1, x * 0.95)) + 0.05 * x) * (0.6 + 0.75 * hash(l + 7)) * 1.75 * smooth((cl - 0.50) / 0.4) /* 一睁就收进褶子里：横在瞳仁前像几条小虫，贴在石皮上看着像一排缝线 */, fan = (x - 0.45) * 0.9 + 0.8 * (hash(l + 90) - 0.5), wd = er * (0.015 + 0.008 * hash(l + 21)) ;
        for (let j = 0; j <= SG; j++) { const s = j / SG, p = r.clone().addScaledVector(R0, L * (s * lerp(1.0, 0.55, cl))).addScaledVector(D, L * (lerp(-0.1, 0.95, cl) * s - lerp(0.55, 0.42, cl) * s * s)).addScaledVector(T, L * fan * s), ww = wd * (1 - s * 0.9) * (1 - 0.35 * s); for (let q = 0; q < 2; q++) { const o = (l * (SG + 1) * 2 + j * 2 + q) * 3, m = q ? ww : -ww; P[o] = p.x + T.x * m; P[o + 1] = p.y + T.y * m; P[o + 2] = p.z + T.z * m; } }
      } lash.geometry.attributes.position.needsUpdate = true; } };
});

/** 炸毛：身上的绒和长毛束一起变长、往外立。1 = 平常 */
const puff = (w, k) => { w.u('uPuff', k); for (const m of w.mats) { const f = m.userData.fur; if (!f) continue; if (!w.uOld.has(f)) w.uOld.set(f, f.value.clone()); f.value.x = w.uOld.get(f).x * (1 + (k - 1) * 0.9); } };

/**
 * 0-4　喷嚏（9.4 秒，没有台词）　眼睛先找到光，再看见世界
 *  0.00–0.40　石头贴脸，近得只剩石皮。里头「咔」一声，裂口一道道张开
 *  0.40　　　 正中一片石皮崩掉，露出一个黑洞。静
 *  0.62–0.88　黑里睁开一只眼。看：眼睛
 *  0.88–1.10　小太阳映进瞳孔 —— 瞳孔一缩，眼皮一挤
 *  1.55　　　 石壳哗地落下，光涌进来；镜头急退到他脸前
 *  1.75–2.75　他坐在碎石里，一身厚厚的石皮，抬手张着指头挡在眼前，眯着眼从指缝里看那颗太阳（两只瞳仁里各有一颗）
 *  2.20 2.95　两下小吸（手慢慢放下来，鼻子一皱）
 *  3.64–4.36　长吸，越仰越高；镜头跟着退到全身
 *  4.36–4.50　憋住。风也停，花瓣也停
 *  4.50　　　 炸。石皮从头顶一路震落到脚背，石粉喷成一圈；底下是蓬得圆滚滚的金毛。云海让开一圈，镜头被吹得往后一仰
 *  5.25–6.70　片名在金粉里一个字一个字烧出来；第五拍（7.155）余温落尽，再不动
 *  5.0–7.4　　他愣愣地坐在字底下，看自己喷出来的场面。头跟着金粉慢慢抬，炸开的毛慢慢伏下来
 *  7.6–8.7　　手背揉揉鼻子（嗯？是我干的？）
 *  8.64–9.4　 笑主题的尾音（8.58）落稳了，四个字一起从里头蚀开，化成金尘飘走
 */
const CRACK = 0.40, FALL4 = 1.55, BOOM = 4.50, TITLE = 5.25, GONE = 8.64;
const SUN1 = [41.5, 17, -59]; // 片名那一刻的小太阳：再往右让开一点，离“宫”字远些
const HX = -0.10, HY = -0.81; // 手掌斜挡在脸前：指头张开压着一只眼，另一只从旁边露出来，瞳仁里都有一颗小太阳
function s04(t, u, c) {
  const peek0 = t < FALL4 ? 0 : at(t, 1.8, 2.1) * (1 - at(t, 2.75, 3.1));
  const S = sneeze(t, BOOM), sunAt = V(...SUN0).lerp(V(...SUN1), t < BOOM ? 0 : 1), s = c.set('huaguo', { crack: at(t, 0.05, 1.5), pop: t - CRACK, burst: t < FALL4 ? -1 : 0.62 + (t - FALL4) * 1.7, heart: 0.03 * (1 - at(t, 1.2, 2.2)), petals: t < FALL4 ? 0 : 0.5 * (1 - S.hold), petalNear: 2.1, sunAt: sunAt.toArray(), orb: false, dust: t < FALL4 ? 0 : 1 }), O = s.anchors.stone, F = V(0.80, 0, 0.60).normalize(), H = V(s.egg.hole.x, 0, s.egg.hole.z).normalize(), SIT = V(O.x + 0.80, 0, O.z + 0.42); SIT.y = s.height(SIT.x, SIT.z) + 0.05; // 壳一裂他就滚了出来，坐在碎石前头
  const RT = V(0, 1, 0).cross(H).normalize(), late = at(t, BOOM + 0.2, TITLE + 0.6); dawn(c, s, sunAt, { t, k: lerp(0.95, 0.78, late), r: lerp(1.6, 2.0, late) }); if (t < FALL4) s.egg.root.position.y -= 60; // 贴脸时用专门的那片石头，大石卵先让开
  const w = wk(c).scale(0.62), hole = V(O.x, O.y + 0.8, O.z).addScaledVector(s.egg.hole, 0.93);
  // 石皮：2 = 一身石头；喷嚏一炸，从头顶往脚背一路震落，只剩肩头一点灰
  const shed = at(t, BOOM + 0.02, BOOM + 0.80, 'out'); w.u('uDust', t < BOOM + 0.80 ? 2 - 0.05 * at(t, FALL4, 2.4) - 0.95 * shed + 1e-3 : lerp(0.40, 0.34, at(t, 5.6, 8)));
  puff(w, kf(t, [[FALL4 + 0.5, 1.5], [3.4, 1.8], [BOOM, 1.8], [BOOM + 0.22, 2.55, 'out'], [BOOM + 1.1, 2.2], [8.4, 1.6]])); // 毛先被石粉撑得鼓鼓的：灰扑扑、胖乎乎一团；炸完更圆
  if (t < FALL4) {
    // 壳里：把一只眼凑到洞口后头九厘米（位置跟着眼睛量，脸型换了也对得上）
    const p0 = V(O.x, O.y + 0.5, O.z).addScaledVector(H, 0.5), open = at(t, 0.60, 0.86, 'out'), wince = win(t, 0.98, 1.22, 0.06, 0.25); w.at(p0).face(p0.clone().add(H)).pose('houStand').alive(0).mood('愣', 0.6).expr({ blink: 1 - open + 0.62 * wince, wide: 0.5 * win(t, 0.85, 0.98, 0.1, 0.08), squint: 0.35 * at(t, 1.0, 1.15), ...(open < 1 ? { lid: 1 - open, crescent: 0.50 * (1 - open) } : {}) }); /* 合着的时候睑缝往上提一点：不然那道缝正好落在洞沿底下，露出来的只有一个圆鼓鼓的石头包 */
    for (let i = 0; i < 3; i++) { p0.add(hole.clone().addScaledVector(H, -0.24).sub(w.point('eyeL'))); w.at(p0); }
    const Qh = w.point('eyeL').addScaledVector(H, 0.09); const up = 1 - at(t, 0.58, 0.86, 'io'); p0.y += 0.009 * up; w.at(p0); /* 合着时把脸往上托九毫米，那道缝和睫毛才落进洞里最亮的一块；睁开的工夫落回原处 */
    c.post({ mblur: lerp(0.2, 0.6, at(t, 0.8, 1.0)) }); /* 镜头正往里冲，拖影会把眼褶和睫毛全抹掉 */ c.fx('a0_pi', { w, Q: Qh, up: 0.006 * up, rt: RT, h: H, cl: clamp(1 - open + 0.62 * wince), k: lerp(0.95, 1, at(t, 0.42, 0.85)) }); w.u('uPu', lerp(0.48, 0.33, at(t, 0.97, 1.10, 'out3'))).u('uSpark', 0.30).gaze(p0.clone().addScaledVector(H, 3).add(V(0, w.point('eyeL').y - p0.y, 0)), 1);
  } else {
    const q = t - BOOM, sit = SIT.clone(), shade = at(t, 1.66, 1.98, 'back') * (1 - at(t, 2.72, 3.15)), rub = win(t, 7.6, 8.55, 0.32, 0.4), look = at(t, 4.95, 5.6), rise = at(t, 5.2, 7.2), back = at(t, 8.6, 9.2), peek = at(t, 1.8, 2.1) * (1 - at(t, 2.75, 3.1));
    sit.lerp(V(O.x, O.y + 0.30, O.z).addScaledVector(H, 0.12), 1 - at(t, FALL4, FALL4 + 0.42, 'out')); sit.y += 0.08 * Math.sin(Math.PI * at(t, FALL4, FALL4 + 0.42, 'lin')); // 连滚带跌坐到地上
    w.at(sit).face(sit.clone().add(F)).pose('houSit').alive(0.35 * (1 - S.hold));
    w.mood('愣', (1 - at(t, 3.5, 3.9)) * (1 - 0.40 * peek) + at(t, BOOM + 0.45, BOOM + 0.8));
    if (S.inhale > 0 || S.burst > 0) w.mood('喷嚏', Math.max(S.inhale, 1 - at(q, 0.35, 0.75)) * (q < 0.8 ? 1 : 0));
    const bl = Math.max(blink(t, [2.68, 5.9, 6.05, 7.5, 9.2]), rub * 0.8, 0.96 * S.hold, 0.10 * peek * (1 - S.sniff), q > 0 ? 1 - at(q, 0.35, 0.55) : 0, 0.55 * S.inhale);
    w.u('uSpark', 1 - 0.65 * peek).expr({ squint: Math.min(0.92, 0.36 * peek + 0.5 * S.sniff * (1 - 0.8 * peek)), pucker: 0.5 * S.sniff, ...(bl > 0.01 ? { blink: bl } : {}) }); if (S.inhale > 0 && q < 0) w.expr({ open: 0.34, pucker: 0.05, teeth: 0, smile: -0.1 }, S.inhale); // 吸气时嘴是微张的圆，不撅成鸭嘴
    w.lean([-12 * S.inhale - 3 * S.sniff + 34 * S.burst + 3 * rub, 0, 0]).head({ pitch: -13 * S.inhale + 26 * S.burst - 6 * S.sniff - 5 * peek - 9 * rise * (1 - rub) + 10 * rub, yaw: 10 * peek, roll: 7 * peek - 7 * rub + 4 * back });
    if (shade > 0) w.arm('R', { space: 'head', p: [HX, HY, 1.5], pole: [0.9, -1, 0.1], fingers: [0.05, 1, 0.02], palm: [0, -0.1, 1], hand: [-10, -4, -6, 2, 4, 0, 6, 48] }, shade);
    if (peek > 0) c.light(1, w.point('palmR').add(V(0.16, 0.10, 0.12)), 0xffc890, 0.45 * peek, 0.9); // 太阳那一侧的一小盏：给指头和脸颊勾一道暖边，手才从脸上分得开
    if (rub > 0) w.arm('R', { space: 'head', p: [0.02 + 0.10 * Math.sin((t - 7.6) * 17), -0.30, 0.98], pole: [1, -0.8, 0.1], fingers: [-0.9, 0.35, 0.1], palm: [0, 0.3, 1], hand: 'relax' }, rub);
    if (S.inhale > 0) w.arm('LR', { p: [0.32, 0.10, 0.42], pole: [1, -0.4, -0.3], fingers: [0.3, 0.7, 0.6], palm: [0, -0.6, 0.8], hand: 'wave' }, S.inhale * 0.8);
    w.gaze(t < BOOM ? V(SIT.x + 4.2, SIT.y + 1.3, SIT.z + 1.2) : V(O.x + 7, O.y + 1.4 + 2.6 * rise, O.z + 3.2), t < BOOM ? at(t, FALL4, FALL4 + 0.3) * (1 - S.inhale) : look * (1 - 0.7 * rub));
  }
  if (peek0 > 0) w.expr({ brow: 0.9, browIn: 0, innerUp: 12 }, 0.8 * peek0);
  const e = w.point('eye'), eL = w.point('eyeL'), eR = w.point('eyeR');
  // —— 机位：贴着石皮 → 洞里那只眼 → 急退到脸前看指缝 → 退成全身 → 被喷嚏吹得后仰，落成片名构图
  const cu = at(t, 0.30, 0.80, 'io') * 0.88 + 0.12 * at(t, 0.8, 1.5, 'lin'), Q = eL.clone().addScaledVector(H, 0.09), a = { p: eL.clone().addScaledVector(H, lerp(0.92, 0.66, cu)).addScaledVector(RT, lerp(0.10, -0.035, cu)).add(V(0, lerp(0.06, -0.022, cu), 0)).toArray(), l: eL.toArray(), fov: lerp(20, 6.4, cu) };
  const rel = (p) => [SIT.x + p[0], SIT.y + p[1], SIT.z + p[2]], b0 = { p: rel([1.10, 0.56, 0.72]), l: rel([0.05, 0.560, 0.0]), fov: 19 }, b = { p: rel([1.62, 0.52, 1.25]), l: rel([0.03, 0.51, -0.05]), fov: 23 }, d = { p: rel([0.40, 0.36, 1.82]), l: rel([0.40, 0.68, 0]), fov: 38 };
  let m = mixCam(a, b0, at(t, FALL4, FALL4 + 0.42, 'expo')); { const kE = t < FALL4 ? 0 : 1 - at(t, 2.05, 2.7); if (kE > 0) { const pp = V(...m.p), dd = pp.distanceTo(e), ly = e.y - 0.30 * dd * Math.tan(m.fov * Math.PI / 360) * at(t, FALL4, FALL4 + 0.16, 'out'); m.l = V(...m.l).lerp(V(e.x, ly, e.z), kE).toArray(); } } /* 壳一落，两眼的正中始终压在画面上三分之一 */ m = mixCam(m, b, at(t, 2.70, 3.70)); m = mixCam(m, d, at(t, BOOM, BOOM + 1.3, 'out3')); const kick = hit(t, BOOM, 5) * at(t, BOOM, BOOM + 0.08); m.l[1] += 0.20 * kick; m.p[1] -= 0.05 * kick; cv(c, { ...m, roll: -0.05 * kick }); c.hand(t < FALL4 ? 0.0012 : 0.008).shake(0.05 * hit(t, FALL4, 6) + 0.09 * hit(t, BOOM, 4)); c.clip(0.04, 1500); const cp = V(...m.p);
  if (t < FALL4 + 0.5) c.fx('a0_shi', { pos: t < FALL4 ? Q : hole.clone().addScaledVector(H, -0.15), look: (t < FALL4 ? Q : hole.clone().addScaledVector(H, -0.15)).clone().add(H), pop: t - CRACK, open: 0.35 * at(t, 0.05, CRACK) + 0.65 * at(t, CRACK - 0.02, CRACK + 0.14, 'out3'), burst: t - FALL4, cam: cp });
  c.post({ exposure: t < FALL4 ? 1.12 : lerp(1.6, 1.08, at(t, FALL4, FALL4 + 0.5)) + 0.22 * hit(t, BOOM, 9) }); // 壳落的一刻晃眼
  c.fog(HAZE); const inn = 1 - at(t, FALL4 - 0.02, FALL4 + 0.2), near = t < FALL4; if (near) c.key({ dir: RT.clone().multiplyScalar(SL.x).add(V(0, SL.y, 0)).addScaledVector(H, SL.z).toArray(), col: 0xffc890, int: 5.2 * at(t, 0.60, 0.95) }); // 洞里：同一道晨光，从右上斜着漏进去，上缘的影子落在眼皮上
  c.fill({ int: lerp(1.1, 0.10, inn) }); c.hemi({ int: lerp(1, 0.16, inn) }); c.shadow(near ? eL : [O.x + 0.4, O.y + 0.6, O.z], near ? 0.22 : 2.8); c.focus(near ? eL : e, near ? 0.12 : lerp(0.18, 0.08, at(t, BOOM, TITLE)));
  const see = (P, r, k, dt) => c.fx('a0_ying', { key: '瞳' + (P === eL ? 'L' : 'R'), pos: P.clone().addScaledVector(cp.clone().sub(P).normalize(), dt ? 0.046 : 0.05), r, k, dt });
  if (near) see(eL, 0.0170, at(t, 0.88, 0.98) * (1 - 0.85 * win(t, 0.99, 1.20, 0.06, 0.2)), 0); else if (t < 3.2) { const k = at(t, 1.86, 2.02) * (1 - at(t, 2.60, 2.70)) * clamp(1 - 2.6 * S.sniff); see(eL, 0.026, k * 1.5, 1); see(eR, 0.026, k * 1.5, 1); }
  if (near) { c.light(0, eL.clone().addScaledVector(H, 0.35).add(V(0.02, -0.10, 0)), 0x9ab0c8, 0.10, 2); } else c.light(0, SIT.clone().add(V(1.5, 1.0, 1.7)), 0xffd9b4, 6.0, 6).light(2, SIT.clone().add(V(0.9, 1.5, -1.6)), 0xffb878, 7, 5); // 前面一点反光照脸，后上方一盏替太阳勾边
  c.fx('emitter', { key: '石皮', pos: Q, at: CRACK, burst: true, over: 0.05, n: 70, dir: [H.x, -0.2, H.z], cone: 50, speed: [0.1, 0.7], life: [0.2, 0.42], size: [0.0008, 0.0030], colors: [0xb0a894, 0x8a8478], add: 0, lit: 1, k: 0.9, grav: 3, spread: 0.03 });
  // 云海：喷嚏把它推开一圈
  c.vol('sea', { y: -6, h: 10, size: 16, lit: 0xd8c4b4, ambT: 0x7f90ac, ambB: 0x3c4258, holes: [[O.x, -5, O.z, 15 + 42 * at(t, BOOM + 0.1, BOOM + 2.8, 'out')]] });
  if (t > BOOM) {
    const x = t - BOOM, mo = e.clone().add(V(0, -0.06, 0)), D = F.clone().add(V(0, 0.16, -0.25)).normalize(), ch = SIT.clone().add(V(0, 0.28, 0));
    // 金环朝着镜头扩开，扫过画框就没了 —— 不留在画面里挡片名
    const N = V(0.42, 0.10, 0.90).normalize();
    for (const [i, dl, rr, kk] of [[0, 0, 2.1, 1.9], [1, 0.10, 1.35, 1.3], [2, 0.24, 0.8, 0.8]]) { const y = x - dl; if (y < 0) continue; const Z = at(y, 0, 1.4, 'out3'), g = c.fx('huaguo_huan', { key: '环' + i, t: y * 0.8, r: 0.08 + rr * Z, k: kk * (1 - at(y, 0.35, 1.05)) }); g.root.position.copy(mo).addScaledVector(D, 0.08 + 0.45 * Z); g.root.lookAt(g.root.position.clone().add(N)); }
    c.fx('emitter', { key: '金粉', pos: mo.clone().addScaledVector(D, 0.06), at: BOOM, burst: true, over: 0.45, n: 2000, dir: D.toArray(), cone: 38, speed: [1.0, 9], drag: 2.4, life: [1.4, 5.2], size: [0.006, 0.022], colors: [0xffe0a0, 0xffb050, 0xc87828], k: 1.1, curl: 0.7, grav: -0.05, spread: 0.02 });
    // 一身石粉炸开成一圈：灰白的烟环贴着他往四面推，碎石皮噼里啪啦往下掉
    c.fx('emitter', { key: '石粉环', shape: 'ring', area: 0.16, tube: 0.05, pos: ch, at: BOOM, over: 0.08, burst: true, n: 200, dir: N.toArray(), radial: 0.95, cone: 8, speed: [2.6, 5.4], drag: 2.6, life: [0.38, 0.72], size: [0.12, 0.30], grow: [0.35, 1.1, 1.9], colors: [0xd8d2c6, 0xb4ac9e, 0x8e887e], sprite: 'smoke', add: 0, lit: 1, k: 0.30, curl: 0.4, grav: 0.1, noise: [1.4, 0.45, 0.5] });
    c.fx('emitter', { key: '石片', shape: 'ball', area: [0.20, 0.30, 0.18], pos: ch, at: BOOM + 0.02, over: 0.5, burst: true, n: 420, radial: 0.8, dir: [0, 0.6, 0], cone: 80, speed: [0.5, 2.6], drag: 0.6, life: [0.5, 1.2], size: [0.004, 0.014], colors: [0xb8b0a0, 0x8a8478, 0x5c5850], add: 0, lit: 1, k: 1, grav: 7, floor: SIT.y, bounce: 0.25, sprite: 'flake' });
    c.bang(BOOM, 0.018, 12, [1, 0.8, 0.55]);
  }
  // —— 片名：挂在他头顶上方的天里。偏白的泥金，背后的天压暗一档
  if (t > TITLE) {
    const T = c.fx('title', { burn: at(t, TITLE, 6.70, 'lin'), gone: 1.15 * Math.max(0, t - GONE), heat: 0.75 * (1 - at(t, 6.5, 7.155)) + 0.10, gap: 0.90, pale: 0.55, glow: 0.46 }), P = V(...d.p), dir = V(...d.l).sub(P).normalize(), rt = V().crossVectors(dir, V(0, 1, 0)).normalize(), up = V().crossVectors(rt, dir), TP = P.clone().addScaledVector(dir, 6).addScaledVector(up, 0.82).addScaledVector(rt, -0.34);
    T.root.position.copy(TP); T.root.lookAt(P); T.root.scale.setScalar(1.42);
    c.light(1, TP.clone().addScaledVector(dir, -2.9).addScaledVector(up, 1.5).addScaledVector(rt, 0.25), 0xfff0d8, 26 * at(t, TITLE + 0.6, TITLE + 2) * (1 - at(t, GONE, 9.3)), 5.2); // 只照字，照不到他身上
  }
}

export default {
  '0-1': (t, u, c) => {
    s01(t, u, c);
  },
  '0-2': (t, u, c) => {
    s02(t, u, c);
  },
  '0-3': (t, u, c) => {
    if (t < SWAP) s03a(t, u, c); else s03b(t, u, c);
  },
  '0-4': (t, u, c) => {
    s04(t, u, c);
  },
};
