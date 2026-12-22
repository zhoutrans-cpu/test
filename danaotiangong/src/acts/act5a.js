// 第五幕（上）　让让，我回家　5-1 至 5-6
// 三场打三个方向：这里是“横”（多米诺）和“形”（星图上的变化）。胸口那点白金光永远是画面里最好找的东西。
import { THREE, V, at, clamp, lerp, smooth, win, wk, idle, giggle, blink, cv, taibai } from './common.js';
import { kf, hit, wob, wob2, hash, path, TAU, DEG } from '../lib/util.js';
import '../fx/index.js';
import '../cast/wukong.js';
import '../cast/nezha.js';
import '../cast/taibai.js';
import '../cast/erlang.js';
import { FLAME } from '../cast/huolun.js';
import '../cast/xiaotian.js';
import { defineFx } from '../engine/registry.js';
import { mesh, mat, fx } from '../engine/mat.js';
import { metalMat, clothMat } from '../cast/kit.js';
import { SEA, LAST, FINGER, PIER, DECK, REST } from '../sets/jianzhen.js';
import { BEAK, LAMP, shipGeo, shipMat, foreRig, HOOK } from '../sets/kit/ship.js';
import { gongdeng, HANG } from '../sets/kit/gongdeng.js';
import { Geo, grid, sweep } from '../sets/kit/arch/prim.js';
import { INDEX } from '../lib/skeleton.js';
import { sky2w, HIDE, SKY } from '../sets/xingzuo.js';

// ———————————————————————————————— 场面：谁在哪儿（5-1、5-2 共用，米）
// 方阵第一排在 z=0；前面单放三艘先锋，排成一条直线，都落在方阵的格子上（后来方阵补满时接得严丝合缝）。悟空在最前面三十多米外，踩着一小团云。
const S1 = [0, 54, 102], S2 = [0, 54, 68], S3 = [0, 54, 34], NZ = V(0, 65.62, 117.4), WK = V(3.7, 60.4, 150);

/** 先锋的后两艘（第一艘用布景里的精模）。每艘可单独倾倒，与布景里同一种倒法：绕龙骨往后翻，边倒边沉 */
defineFx('a5_xianfeng', () => {
  const root = new THREE.Group(), M = shipMat(), geo = shipGeo(1).build(), G = [S2, S3].map((p) => { const g = new THREE.Group(); g.add(mesh(geo, M)); g.position.set(...p); root.add(g); return g; }); M.userData.u.uLampK.value = 0.9;
  return { root, reset() { G.forEach((g) => { g.rotation.x = 0; }); }, set({ lean = [0, 0], lamp = 0.9 }) { M.userData.u.uLampK.value = lamp; G.forEach((g, i) => { g.rotation.x = -lean[i] * DEG; g.position.y = 54 - lean[i] * DEG * 1.2; }); } };
});
/** 5-4 收掉铜锥以后，整艘船往下、往前挪这么多，龙下颌最低的那块木头正好压在原来锥尖的位置：指尖、机位都不用动 */
const CHIN = [-0.01, -0.36, 0.27];
/** 5-4 滚到靴子边的那顶头盔：不知是哪位天兵的。原点在盔口圆心，+Y 朝盔顶。pos 盔口圆心，q 朝向 */
defineFx('a5_kui', () => {
  const root = new THREE.Group(), iron = metalMat({ color: 0x7c8aa0, trim: 0xd8b060, rough: 0.32, inlay: 0x55647c, bake: false }), gold = metalMat({ color: 0xc8a25a, rough: 0.34, bake: false }), red = clothMat({ color: 0xa8201a, silk: 0.3, bake: false });
  iron.side = red.side = THREE.DoubleSide; const L = (p, n = 40, a = 0, b = TAU) => new THREE.LatheGeometry(p.map((q) => new THREE.Vector2(...q)), n, a, b), add = (g, m, o) => root.add(mesh(g, m, o));
  add(L([[0.138, 0], [0.142, 0.03], [0.138, 0.075], [0.12, 0.125], [0.086, 0.168], [0.04, 0.194], [0.001, 0.2]]), iron); add(L([[0.134, -0.006], [0.156, -0.004], [0.158, 0.014], [0.144, 0.03], [0.134, 0.03]]), gold);
  add(L([[0.036, 0.19], [0.03, 0.206], [0.016, 0.214], [0.012, 0.25], [0.02, 0.262], [0.012, 0.278], [0.004, 0.33], [0.001, 0.335]], 16), gold); for (let i = 0; i < 6; i++) { const g = new THREE.TorusGeometry(0.14, 0.0045, 6, 14, Math.PI / 2); g.scale(1, 1.4, 1); g.rotateY((i / 6) * TAU); add(g, gold); }
  add(L([[0.139, 0.008], [0.156, -0.05], [0.182, -0.115], [0.186, -0.12]], 26, Math.PI * 0.62, Math.PI * 0.76), iron); add(L([[0.181, -0.112], [0.190, -0.124], [0.179, -0.122]], 26, Math.PI * 0.62, Math.PI * 0.76), gold);
  { const pts = [[0, 0.265, 0], [0, 0.32, -0.03], [0, 0.31, -0.11], [0, 0.23, -0.19], [0, 0.12, -0.22]].map((q) => V(...q)), g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, 1, 10), P = g.attributes.position, cv3 = new THREE.CatmullRomCurve3(pts); for (let i = 0; i < P.count; i++) { const u = Math.floor(i / 11) / 20, c = cv3.getPoint(u), r = 0.006 + 0.03 * Math.sin(Math.PI * Math.min(1, u * 0.86 + 0.06)); P.setXYZ(i, c.x + (P.getX(i) - c.x) * r, c.y + (P.getY(i) - c.y) * r, c.z + (P.getZ(i) - c.z) * r); } g.computeVertexNormals(); add(g, red); }
  return { root, set({ pos, q }) { root.position.copy(pos); root.quaternion.copy(q); } };
});
/** 5-2 砸在大帆上的哪儿（船自身坐标 x、y）：正在两道横桁之间，头顶六七十厘米有一道 */
const HP = [0.3, 14.72];
/** 大帆没挨砸时的鼓面，与 kit/ship.js 的 sail(G, .45, 6.4, 8.2, 12) 同一条式子：u v 0..1 → 船自身坐标 */
const fan = (u, v, off = 0, over = 1) => { const x = u * 2 - 1, q = 1 - x * x, hw = 4.1 * (1 - 0.20 * Math.pow(v, 1.3)) * (0.95 + 0.06 * Math.sin(v * Math.PI)); return V(x * hw * over, 6.4 + v * 12 + (1.35 * q - 0.25) * (1 - v) ** 2 + 0.3 * q * v ** 3, 0.45 + 2.132 * Math.pow(Math.max(0, q), 0.8) * (0.30 + 0.70 * Math.sin((0.12 + 0.80 * v) * Math.PI)) + off); };
/** 反过来：船自身坐标 x、y → 帆上的 u v */
const fanUV = (x, y) => { let u = 0.5, v = clamp((y - 6.4) / 12); for (let i = 0; i < 8; i++) { const p = fan(u, v); u = clamp(u + (x - p.x) / 7.4); v = clamp(v + (y - p.y) / 12.5); } return [u, v]; };
const sailZ = (x, y) => fan(...fanUV(x, y)).z;
const DIP = 0.26; // 坑底被他身子又压下去的那一窝
/**
 * 5-2 挨撞的那一艘：船身是布景里的精模，大帆另做一面细的（原来那面连横桁一起收掉）——砸得出坑（hit: [x, y, 半径, 深]），坑里从他背后往外绷出一圈放射的褶子，
 * 人贴在哪儿哪儿就有一圈影子（.ying(人)）；主桅能从 yb 处折断，往后、往 -x 一侧歪倒（brk 度）。lean 往后倒多少度，lamp 灯亮度，ling 1 时把混天绫挂到头顶那道横桁上；
 * .luo(人, 时刻) 横桁上搭着的那一截滑下来，盖到他脸上
 */
defineFx('a5_zhuang', () => {
  const root = new THREE.Group(), g = new THREE.Group(), u = { uHit: { value: new THREE.Vector4(0, 15, 2, 0) }, uBrk: { value: new THREE.Vector2(16, 0) }, uSeg: { value: Array.from({ length: 6 }, () => new THREE.Vector4(0, -99, 0, -99)) }, uSegR: { value: new Float32Array([0.13, 0.12, 0.045, 0.04, 0.045, 0.04]) } };
  const FOLD = 'float fold5(vec2 q){ float a=atan(q.y,q.x+1e-5), r=length(q); return abs(sin(a*5.+.9*sin(a*2.+1.)+.45*r)); }', AMP = 'smoothstep(.16,.62,r)*exp(-r*.72)';
  const src = { vdecl: `uniform vec4 uHit; uniform vec2 uBrk; uniform float uOwn; ${FOLD}
    float bed5(vec2 xy, float full){ vec2 q=xy-uHit.xy; float r=length(q)+1e-4, w=uHit.w; vec2 o=(q-vec2(0.,.12))/vec2(.46,.80); return w*exp(-r*r/(uHit.z*uHit.z))+full*min(w,1.)*${DIP}*exp(-dot(o,o))-full*w*.072*${AMP}*(1.-fold5(q)); }`,
  vert: `if(uOwn<.5&&p.y>6.&&p.y<19.&&abs(p.x)<4.6&&p.z<3.2&&(bk.y>16.5?p.z>.2:bk.y>8.5&&bk.y<9.5?p.z>.3&&p.y<16.2:bk.y>.5&&bk.y<2.5&&p.z>.2)){ p=vec3(0.,8.,0.); n=vec3(0.,1.,0.); } else if(p.z>-1.2&&p.z<4.2&&p.y>6.3){
    if(uOwn<.5&&bk.y>8.5&&bk.y<9.5&&p.z>.35){ float d=p.x-uHit.x, y=p.y-uHit.y; p.x+=(d<0.?-1.:1.)*max(0.,2.3-abs(d))*exp(-y*y/7.)*min(1.,uHit.w); } /* 斜拉的缆绳被挤到两边去，别横在脸前头 */
    if(uHit.w>.001&&p.z<3.){ float fu=uOwn>.5&&bk.y>1.5?1.:0.; vec2 q=p.xy; float e=.03, d0=bed5(q,fu); if(uOwn<1.5){ vec2 g=vec2(bed5(q+vec2(e,0.),fu)-d0,bed5(q+vec2(0.,e),fu)-d0)/e; n=normalize(n+vec3(g*(n.z<0.?-1.:1.),0.)); } p.z-=d0; }
    if(uBrk.y>.001&&p.y>uBrk.x){ float a=uBrk.y*smoothstep(0.,.45,p.y-uBrk.x),c=cos(a),k=sin(a); vec2 q=vec2(p.y-uBrk.x,p.z+.2); p.y=uBrk.x+q.x*c+q.y*k; p.z=-.2+q.y*c-q.x*k; n.yz=vec2(n.y*c+n.z*k,n.z*c-n.y*k); a*=1.05; c=cos(a);k=sin(a); q=vec2(p.x,p.y-uBrk.x); p.x=q.x*c-q.y*k; p.y=uBrk.x+q.y*c+q.x*k; n.xy=vec2(n.x*c-n.y*k,n.y*c+n.x*k); } }`,
  decl: `uniform vec4 uHit; uniform float uOwn; uniform vec4 uSeg[6]; uniform float uSegR[6]; ${FOLD}`,
  surf: `if(uOwn>1.5){ float e=abs(uv.y); float g=smoothstep(.72,.78,e)*(1.-smoothstep(.93,.97,e)); s.col=mix(vec3(.46,.022,.040)*(.75+.5*vnoise(vec3(uv.x*3.,uv.y*2.,1.))),vec3(.62,.44,.18),g*.85); s.metal=.6*g; s.rough=.42; s.sss=vec3(.30,.02,.03); s.rim=1.; s.emit=vec3(0.); s.g=vec3(0.); s.h=0.; s.ao=1.; }
    else if(uOwn>.5&&m>1.5&&m<2.5){ vec2 q=p.xy-uHit.xy; float r=length(q)+1e-4, w=min(1.,uHit.w*.6), A=${AMP}, f=fold5(q); float k=1.-w*(.55*A*smoothstep(.15,1.,f)*1.5+.42*exp(-r*r/1.5)); /* 褶子缝里、坑底都暗下去 */
      float sh=0.; for(int i=0;i<6;i++){ vec2 a=uSeg[i].xy+vec2(.05,-.06), b=uSeg[i].zw+vec2(.05,-.06), d=b-a; float h=clamp(dot(p.xy-a,d)/max(dot(d,d),1e-5),0.,1.); float l=length(p.xy-a-d*h); sh=max(sh,1.-smoothstep(uSegR[i]*.7,uSegR[i]+.15,l)); }
      k*=1.-.74*sh; s.col*=max(k,.05); s.sss*=max(k,.05); s.emit*=max(k,.05); }` };
  const M = shipMat({ uniforms: { ...u, uOwn: { value: 0 } }, ...src }), MS = shipMat({ uniforms: { ...u, uOwn: { value: 1 } }, ...src }), ML = shipMat({ uniforms: { ...u, uOwn: { value: 2 } }, ...src });
  g.add(mesh(shipGeo(2, { deng: false, fore: false }).build(), M), mesh(foreRig(false).build(), M));
  { // 细帆：网格往砸中的那一点聚
    const G = new Geo(), [u0, v0] = fanUV(...HP), warp = (k, c) => { const x = k * 2 - 1, y = 0.3 * x + 0.7 * x * x * x; return x < 0 ? c + c * y : c + (1 - c) * y; }, B = (r) => Array.from({ length: 10 }, (_, i) => [Math.cos((i / 10) * TAU) * r, Math.sin((i / 10) * TAU) * r]);
    G.add(grid(72, 84, (i, j) => { const a = warp(i, u0), v = warp(j, v0); return { p: fan(a, v), u: [(a - 0.5) * 8.2, (v - 0.5) * 12], ao: 0.75 + 0.25 * v }; }, { mode: 17, hs: [4.1, 6] }));
    for (const [v, r, over, mode] of [[0.26, 0.075, 1.02, 9], [0.5, 0.075, 1.02, 9], [0.74, 0.075, 1.02, 9], [1, 0.12, 1.08, 1], [0, 0.045, 1, 9]]) G.add(sweep(B(r), Array.from({ length: 41 }, (_, k) => fan(warp(k / 40, u0), v, r * 0.7, over)), { mode, caps: false }));
    g.add(mesh(G.build(), MS, { cull: false })); }
  // 混天绫：每帧照一串点重新铺，折弯处都走圆弧。布面的横向始终大致顺着横桁，只慢慢地拧——横向一乱转，拐弯的地方就折成硬尖角
  const ling = new THREE.Group(); g.add(ling); const uFree = { uHit: { value: new THREE.Vector4(0, -99, 1, 0) }, uBrk: { value: new THREE.Vector2(99, 0) } }, MF = shipMat({ uniforms: { ...u, ...uFree, uOwn: { value: 2 } }, ...src }), NL = 72;
  const strip = () => { const G = grid(NL, 6, (k, v) => ({ p: V(k, v, 0), u: [k * 1.6, v * 2 - 1], ao: 1 }), { mode: 20 }).build(); G.userData.dyn = true; const M = mesh(G, MF, { cull: false }); ling.add(M); return M; }, T = V(), X = V(), Nn = V(), Pp = V();
  const pu = (M, pts, wd, tw = 0, side = V(1, 0, 0)) => { const cv = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), P = M.geometry.attributes.position, W = (NL + 1); cv.arcLengthDivisions = 160; const per = P.count / W;
    for (let i = 0; i <= NL; i++) { const k = i / NL; cv.getPointAt(k, Pp); cv.getTangentAt(k, T); X.copy(typeof side === 'function' ? side(k) : side); X.addScaledVector(T, -X.dot(T)); if (X.lengthSq() < 1e-4) X.set(1, 0, 0); X.normalize(); Nn.crossVectors(T, X); const a = tw * Math.sin(k * 5 + tw * 9), w = wd * 0.5 * (1 - 0.65 * clamp((k - 0.95) / 0.05)); X.multiplyScalar(Math.cos(a)).addScaledVector(Nn, Math.sin(a)); Nn.crossVectors(T, X);
      for (let j = 0; j < per; j++) { const x = (j / (per - 1)) * 2 - 1, c = 0.010 * Math.cos(x * 4.5 + k * 9); P.setXYZ(j * W + i, Pp.x + X.x * x * w + Nn.x * c, Pp.y + X.y * x * w + Nn.y * c, Pp.z + X.z * x * w + Nn.z * c); } }
    P.needsUpdate = true; M.geometry.computeVertexNormals(); };
  const LA = strip(), LB = strip(), LC = strip();
  const dM = shipMat(), dg = new THREE.Group(), lt = mesh(gongdeng(0.27).build(), dM); lt.position.y = -HANG * 0.27; dg.add(lt); root.add(g, dg); const inv = new THREE.Matrix4();
  // 横桁此刻在哪儿、帆面此刻在哪儿（砸出来的坑也算上）
  const bed = (x, y) => { const h = u.uHit.value; return h.w * Math.exp(-((x - h.x) ** 2 + (y - h.y) ** 2) / (h.z * h.z)); }, bar = (x) => { const p = fan(clamp(x / 7.0 + 0.5), 0.74, 0.0525); p.x = x; p.z -= bed(p.x, p.y); return p; }, face = (x, y) => sailZ(x, y) - bed(x, y);
  const over = (x) => { const b = bar(x); return [[0, 0.00, -0.10], [0, 0.085, -0.06], [0, 0.115, 0.02], [0, 0.085, 0.095], [0, 0.00, 0.125]].map(([a, y, z]) => V(b.x + a, b.y + y, b.z + z)); }; // 从横桁背后翻上来、绕过去的那半圈
  return { root,
    /** 三条绫：甲从他肩后松松地兜上去；乙搭在横桁上长长地垂着；丙搭在他头顶正上方，luo 0..1 滑下来盖到脸上。w 他，t 秒 */
    luo(w, t, k) { inv.copy(g.matrix).invert(); const at3 = (x, y, z) => V(HP[0] + x, HP[1] + y, face(HP[0] + x, HP[1] + y) + z), sw = Math.sin(t * 2.3) * 0.02;
      pu(LA, [at3(-0.10, -0.75, 0.10), at3(-0.24, -0.62, 0.15), at3(-0.40, -0.34, 0.20), at3(-0.50 + sw, 0.0, 0.21), at3(-0.52 + sw, 0.32, 0.18), ...over(HP[0] - 0.50).reverse()], 0.115, 0.25, (q) => V(1, -0.7 * (1 - q), 0));
      pu(LB, [...over(HP[0] + 0.60), at3(0.61, 0.42, 0.15), at3(0.64 + sw, 0.12, 0.14), at3(0.62 + sw * 1.5, -0.20, 0.17), at3(0.55 + sw * 2, -0.50, 0.15), at3(0.57 + sw * 3, -0.78, 0.12)], 0.115, 0.45);
      const J = (o) => o.applyMatrix4(inv), C = w.point('crown').clone(), F = w.point('face').clone(), D = (x, y, z) => w.dir('head', [x, y, z]).clone(), rt = D(1, 0, 0), up = D(0, 1, 0), fw = D(0, 0, 1), hp = (o, x, y, z) => J(o.clone().addScaledVector(rt, x).addScaledVector(up, y).addScaledVector(fw, z));
      const hang = [...over(HP[0] + 0.02), at3(0.02, 0.56, 0.17), at3(0.03, 0.46, 0.19), at3(0.02, 0.36, 0.20), at3(0.0, 0.27, 0.19), at3(0.0, 0.20, 0.17)];
      const lie = [hp(C, -0.02, -0.20, -0.17), hp(C, -0.01, -0.08, -0.14), hp(C, 0.0, 0.012, -0.05), hp(C, 0.01, 0.005, 0.045), hp(F, 0.025, 0.115, 0.055), hp(F, 0.052, 0.05, 0.072), hp(F, 0.068, -0.03, 0.074), hp(F, 0.082, -0.11, 0.072), hp(F, 0.078, -0.20, 0.09), hp(F, 0.09, -0.30, 0.08)];
      const sd = rt.clone().transformDirection(inv); pu(LC, hang.map((p, i) => { const q = clamp((k * 1.35 - 0.035 * i)), e = q * q * (2 - q) ; return p.lerp(lie[i], clamp(e)).add(V(0, 0, 0.10 * Math.sin(Math.PI * clamp(e)))); }), 0.095, 0.12 * (1 - k) + 0.22 * k, (q) => V(1, 0, 0).lerp(sd, k)); },
    set({ at: o, lean = 0, hit: h = [0, 15, 2, 0], brk = [16, 0], lamp = 0.5, swing = 0, ling: L = false }) { u.uHit.value.set(...h); u.uBrk.value.set(brk[0], brk[1] * DEG); /* 绫自己照帆面算过位置，不再让着色器压一遍 */ for (const m of [M, MS, ML]) { m.userData.u.uLampK.value = lamp; m.userData.u.uNear.value.set(0, 0, 0.35, 0); } dM.userData.u.uLampK.value = lamp; ling.visible = L; for (const q of u.uSeg.value) q.set(0, -99, 0, -99); g.position.set(o[0], o[1] - lean * DEG * 1.2, o[2]); g.rotation.x = -lean * DEG; g.updateMatrix(); dg.position.set(...HOOK).applyMatrix4(g.matrix); dg.rotation.x = swing * DEG; },
    /** 贴身影子：把人的躯干、头、两条胳膊投到帆面上 */
    ying(w) { inv.copy(g.matrix).invert(); const q = (n) => w.point(n).clone().applyMatrix4(inv), S = u.uSeg.value, P = ['hips', 'neck', 'face', 'armL', 'foreL', 'handL', 'armR', 'foreR', 'handR'].map(q), put = (i, a, b) => S[i].set(P[a].x, P[a].y, P[b].x, P[b].y); put(0, 0, 1); put(1, 2, 2); put(2, 3, 4); put(3, 4, 5); put(4, 6, 7); put(5, 7, 8); } };
});
/** 5-3 船阵尽头的一面雾：船与船叠出来的缝里原先露着亮蓝的天，边缘一级一级像锯齿。把天挡掉，缝里就和最远的船一个颜色。y 地平线高度，col 颜色 */
defineFx('a5_wu', () => {
  const m = mat({ color: 0, roughness: 1, uniforms: { uC: { value: new THREE.Color() }, uY: { value: 0 } }, decl: 'uniform vec3 uC; uniform float uY;', surf: 's.col=vec3(0.); s.rim=0.; s.rough=1.; float h=(wp.y-uY)/160.; s.emit=uC*(1.-.45*smoothstep(.0,1.6,h)+.10*(vnoise(vec3(wp.xy*.006,1.))-.5));' }), M = mesh(new THREE.PlaneGeometry(6000, 2400), m, { cast: false, receive: false, cull: false });
  return { root: M, set({ pos, col, y }) { M.position.set(...pos); m.userData.u.uC.value.setRGB(...col); m.userData.u.uY.value = y; } };
});
/** 5-3 太白身后那一排船：天亮、船暗，一排剪影，每艘船头一盏冷白的灯。往右倒：灯先晃一下，船再歪，灯跟着划一道弧落下去，一艘接一艘。
 *  o 正中那艘的龙骨（世界），gap 船与船隔多远，t 秒，t0 最左边那艘几时倒，dt 隔多久轮到下一艘 */
defineFx('a5_pai', () => {
  const N = 9, TR = 10, root = new THREE.Group(), geo = shipGeo(1, { deng: false }).build(), m = mat({ color: 0xffffff, bake: true, roughness: 0.9, side: THREE.DoubleSide, surf: 'float w=step(16.5,bk.y)+step(1.5,bk.y)*step(bk.y,2.5); s.col=mix(vec3(.010,.015,.024),vec3(.020,.029,.045),w); s.rough=.95; s.metal=0.; s.rim=mix(.55,.22,w);' }), M = mesh(geo, m, { count: N, cast: false, receive: false, cull: false }); root.add(M);
  // 灯：现在的位置一团，后面拖着刚走过的弧，越旧越淡
  const n = N * TR, g = new THREE.BufferGeometry(), P = new Float32Array(n * 12), C = new Float32Array(n * 4), UV = new Float32Array(n * 8), I = []; for (let i = 0; i < n; i++) { UV.set([0, 0, 1, 0, 1, 1, 0, 1], i * 8); I.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); } g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.BufferAttribute(UV, 2)); g.setAttribute('aK', new THREE.BufferAttribute(C, 1)); g.setIndex(I); g.userData.dyn = true;
  const lm = fx({ fog: 0, vdecl: 'attribute float aK; varying float vK;', vs: 'vK=aK;', decl: 'varying float vK;', fs: 'float d=length(vUv*2.-1.); col=vec3(.80,.90,1.)*(exp(-d*d*26.)*2.6+exp(-d*4.2)*.42)*(1.-smoothstep(.75,1.,d))*vK; a=1.;' }), L = mesh(g, lm, { cast: false, receive: false, cull: false, order: 3 }); root.add(L);
  // 倒：先慢后快，压到下一艘身上磕一下，再一点点塌实
  const lean = (x) => (x <= 0 ? 0 : x < 0.62 ? 64 * (x / 0.62) ** 2.2 : 64 + 5 * at(x, 0.62, 1.5, 'out') - 7 * Math.exp(-(x - 0.62) * 5) * Math.abs(Math.sin((x - 0.62) * 8))), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), Zx = V(0, 0, 1), one = V(1, 1, 1);
  return { root, set({ o, gap, t, t0, dt }) {
    for (let i = 0; i < N; i++) { const ti = t0 + dt * i, x = t - ti, jy = 1.1 * (hash(i * 5 + 2) - 0.5), pos = (y) => V(o[0] + (i - (N - 1) / 2) * gap, o[1] + jy, o[2] - 5 * hash(i + 31)).add(V(0, -y * DEG * 1.0, 0)), A = lean(x); q.setFromAxisAngle(Zx, -A * DEG); m4.compose(pos(A), q, one); M.setMatrixAt(i, m4);
      for (let j = 0; j < TR; j++) { const y = x - j * 0.030, a = lean(y), sw = (y > -0.34 ? 0.55 * Math.sin((y + 0.34) * 17) * Math.exp(-Math.max(0, y) * 2) * clamp((y + 0.34) / 0.1) : 0), p = V(sw, LAMP[1] - 0.12 * sw * sw, LAMP[2]).applyAxisAngle(Zx, -a * DEG).add(pos(a)), k = (j ? 0.42 * (1 - j / TR) ** 1.6 * clamp((lean(y + 0.03) - a) / 2) : 1) * (1 - 0.6 * at(x, 0.9, 1.8)), R = j ? 1.15 : 2.0, c = (i * TR + j); for (const [e, sx, sy] of [[0, -1, -1], [1, 1, -1], [2, 1, 1], [3, -1, 1]]) { P[c * 12 + e * 3] = p.x + sx * R; P[c * 12 + e * 3 + 1] = p.y + sy * R; P[c * 12 + e * 3 + 2] = p.z; C[c * 4 + e] = k; } } }
    M.instanceMatrix.needsUpdate = true; g.attributes.position.needsUpdate = g.attributes.aK.needsUpdate = true; } };
});
/** 5-5 开头两人身后：5-4 那一片深蓝的夜空和云雾，远远两艘倒船，虚着，只有一侧一线冷光。k 1..0 仰起头来就散掉 */
defineFx('a5_ye', () => {
  const root = new THREE.Group(), m = fx({ add: false, fog: 0, fs: `vec2 q=vWPos.xy; float y=q.y/60.; float n=fbm2(q*vec2(.012,.026)+vec2(3.,uTime*.02)), n2=fbm2(q*vec2(.034,.060)+n*2.+7.); float mist=smoothstep(.30,.75,n*.62+n2*.42)*smoothstep(1.5,-.35,y); float glow=exp(-dot((q-vec2(8.,-22.))/vec2(82.,34.),(q-vec2(8.,-22.))/vec2(82.,34.)));
    col=mix(vec3(.0060,.0125,.031),vec3(.020,.042,.094),smoothstep(1.2,-.7,y))+vec3(.031,.062,.126)*mist*(.42+.68*glow)+vec3(.018,.036,.074)*glow; a=1.; col*=uK; a*=uK;` }), M = mesh(new THREE.PlaneGeometry(1, 1), m, { cast: false, receive: false, cull: false, order: -2 }); M.scale.set(5200, 3200, 1); M.position.set(0, 200, -960); root.add(M);
  const sM = shipMat({ surf: 's.emit+=vec3(.34,.50,.86)*pow(max(0.,dot(n,normalize(vec3(.86,.42,-.12)))),2.5)*.55;' }), geo = shipGeo(1).build(), boats = [[[9, -33, -600], 1.35, 13, 16], [[-86, -30, -640], 1.95, -20, -14]].map(([p, yaw, roll, pitch]) => { const b = mesh(geo, sM, { cast: false, receive: false, cull: false }); b.position.set(...p); b.rotation.set(pitch * DEG, yaw, roll * DEG, 'YXZ'); root.add(b); return b; }); sM.userData.u.uLampK.value = 0.25;
  return { root, set({ k = 1 }) { m.uniforms.uK.value = k; for (const b of boats) b.visible = k > 0.5; } };
});
/** 5-4 从龙头上震下来的几片刨花：卷着，打着旋落到他肩上，就停在那儿 */
defineFx('a5_bao', () => {
  const root = new THREE.Group(), m = mat({ color: 0xddd0b6, roughness: 0.75, side: THREE.DoubleSide, surf: 's.col*=.75+.5*vnoise(vec3(p.x*90.,p.y*420.,2.)); s.sss=vec3(.10,.07,.04);' }), P = Array.from({ length: 6 }, (_, i) => { const L = 0.044 + 0.026 * hash(i * 3 + 1), W = 0.015 + 0.006 * hash(i * 3 + 2), g = new THREE.PlaneGeometry(1, 1, 14, 1), q = g.attributes.position, R = 0.011 + 0.008 * hash(i + 40); for (let k = 0; k < q.count; k++) { const a = q.getX(k) * L / R; q.setXYZ(k, Math.sin(a) * R * (1 + 0.25 * q.getX(k)), R - Math.cos(a) * R, q.getY(k) * W + q.getX(k) * 0.012); } g.computeVertexNormals(); const M = mesh(g, m); root.add(M); return M; });
  // at 落的时刻，to 每片落在哪儿（世界），t 此刻
  return { root, set({ at: a, to, t }) { P.forEach((M, i) => { const T = 0.42 + 0.05 * i, x = (t - a - 0.045 * i) / T, z = 1 - clamp(x), d = to[i]; M.visible = x > 0; M.position.set(d.x + 0.05 * z * Math.sin(x * 9 + i), d.y + 0.62 * (1 - clamp(x) ** 1.7) + 0.012 * hit(x, 1, 7) * Math.abs(Math.sin((x - 1) * 16)), d.z + 0.04 * z * Math.cos(x * 8 + i * 2)); M.rotation.set(0.25 * Math.sin(i * 7) + z * 7 * Math.sin(i + 1), i * 2.1 + z * 5, 0.3 * Math.sin(i * 5) + z * 9); }); } };
});
/** 5-4 哮天犬张开的嘴：雕像的上下唇是连着的一张皮，下颌一落就拉成一块黑板。沿唇线垫一圈口腔：暗红的里子、浅一点的舌头、上下几颗尖牙，侧面才看得出是张着嘴 */
defineFx('a5_zui', () => {
  const _h = V(0, 0, 0), N = 28, u = 0.278, cp = Math.cos(Math.PI / 12), sp = Math.sin(Math.PI / 12), g = new THREE.PlaneGeometry(1, 1, N, 6), m = mat({ color: 0, roughness: 0.6, side: THREE.DoubleSide, surf: `float a=abs(uv.x*2.-1.), v=1.-uv.y, f=fract(a*11.), e=1.-abs(f*2.-1.), L=(a>.80?.30:.13)*step(.18,a); float up=step(v,L*e), dn=step(1.-v,L*.8*e); float tg=smoothstep(.40,.52,v)*(1.-smoothstep(.86,.92,v))*smoothstep(.10,.25,a)*(1.-smoothstep(.80,.88,a)); vec3 c=mix(vec3(.055,.010,.016),vec3(.42,.13,.15),tg); c=mix(c,vec3(.80,.80,.74),max(up,dn)*step(a,.80)); c*=1.-.8*smoothstep(.80,.84,a); s.col=c; s.rim=0.; s.emit=c*vec3(.10,.12,.16);` }), M = mesh(g, m, { cast: false, cull: false });
  const gap = (Z) => -0.09 - 0.034 * clamp((0.9 - Z) / 0.46) ** 1.5, a = V(0, 0, 0), b = V(0, 0, 0);
  return { root: M, set({ dog, k }) { const P = g.attributes.position, H = dog.matrix('head'), W = dog.matrix('jaw'), J = dog.J; M.visible = k > 0.04; if (!M.visible) return;
    for (let i = 0; i <= N; i++) { const q = i / N * 2 - 1, A = Math.abs(q), Z = A < 0.86 ? lerp(0.47, 0.95, smooth(A / 0.86)) : lerp(0.95, 0.70, (A - 0.86) / 0.14), X = (A < 0.86 ? lerp(0.112, 0.082, (Z - 0.47) / 0.53) : 0.082 * (1 - A) / 0.14) * Math.sign(q) * -1; const Y = gap(Z), pt = (o, y, R, T) => o.set(X * u, 0.932 + (y * cp - Z * sp) * u, 0.402 + (Z * cp + y * sp) * u).sub(_h.set(...R)).applyMatrix4(T); pt(a, Y + 0.004, J.head, H); pt(b, Y - 0.004, J.jaw, W);
      for (let j = 0; j <= 6; j++) P.setXYZ(j * (N + 1) + i, lerp(a.x, b.x, j / 6), lerp(a.y, b.y, j / 6), lerp(a.z, b.z, j / 6)); }
    P.needsUpdate = true; g.computeVertexNormals(); } };
});
/** 5-4 指尖顶裂的那一圈木头：翘起来的木刺朝四面张开，断口是新的，比漆面白。pos 指尖，k 0..1 迸开，c 受力那一圈的亮 */
defineFx('a5_lie', () => {
  const root = new THREE.Group(), uE = { value: 0 }, m = mat({ color: 0xc6d2e2, roughness: 0.8, rim: 1.2, side: THREE.DoubleSide, uniforms: { uE }, decl: 'uniform float uE;', surf: 's.col*=.45+.75*uv.y; s.emit+=vec3(.55,.72,1.)*uE*(1.-uv.y)*(1.-uv.y);' }), n = 22, pos = [], uv = [];
  const P = V(0, 0, 0), D = V(0, 0, 0), S = V(0, 0, 0); for (let i = 0; i < n; i++) { const a = (i / n) * TAU + 0.5 * (hash(i + 3) - 0.5), L = 0.035 + 0.060 * hash(i * 7 + 1) ** 1.3, w = 0.009 + 0.009 * hash(i + 50), r = 0.028 + 0.016 * hash(i + 90), dn = 0.16 + 0.42 * hash(i + 21); P.set(Math.cos(a) * r, 0.012, Math.sin(a) * r); D.set(Math.cos(a), -dn, Math.sin(a)).normalize(); S.set(-Math.sin(a), 0, Math.cos(a)); const T = P.clone().addScaledVector(D, L), A = P.clone().addScaledVector(S, w), B = P.clone().addScaledVector(S, -w), C = P.clone().add(V(0, 0.012, 0)); for (const [x, y, z] of [[A, T, B], [B, T, C], [C, T, A]]) { for (const q of [x, y, z]) { pos.push(q.x, q.y, q.z); uv.push(0, q === T ? 1 : 0); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); root.add(mesh(g, m, { cull: false }));
  return { root, set({ pos: p, k, c = 0 }) { root.position.copy(p); root.scale.setScalar(Math.max(0.001, k)); uE.value = c; } };
});
/** 船上一点（船自身坐标）倒了 a 度以后在哪儿 */
const onShip = (o, p, a) => { const c = Math.cos(a * DEG), s = Math.sin(a * DEG); return V(o[0] + p[0], o[1] - a * DEG * 1.2 + p[1] * c + p[2] * s, o[2] + p[2] * c - p[1] * s); };

/** 怀里那点光：景再大也凭它找到人。k 亮度，r 光晕半径（米） */
const heart = (c, w, k = 1, r = 0.4) => { const p = w.point('chestF'); c.fx('emitter', { key: 'heart', pos: p, sprite: 'glow', n: 3, exact: true, area: 0.01, speed: [0, 0], size: [r, r * 1.5], grow: [1, 1, 1], life: [2, 3], fade: [0.3, 0.3], colors: [0xfff6e0, 0xfff0cc, 0xf6e2a8], int: 1.2 * k }); c.light(3, p, 0xfff0cc, 2.4 * k, 5); return p; };
/** 脚下的筋斗云：一小团，正好站一只猴 */
const cloud = (c, p, s = 1, k = 1) => c.vol('puff', { e0: [p.x, p.y - 0.34 * s, p.z, 0.74 * s], e1: [p.x + 0.72 * s, p.y - 0.42 * s, p.z + 0.12, 0.46 * s], e2: [p.x - 0.7 * s, p.y - 0.4 * s, p.z + 0.1, 0.5 * s], e3: [p.x - 0.1 * s, p.y - 0.46 * s, p.z - 0.6 * s, 0.42 * s], flat: 0.5, curl: 0.7, lit: 0xd6e4ff, ambT: 0x4a689c, ambB: 0x141c30, amb: 0.5, silver: 1.8, alpha: k });
/** 平滑穿过一串点（位置、数字都行）：中途不停顿，用在一口气的运镜和飞行上 */
const thru = (t, ks) => { let i = 0; while (i < ks.length - 2 && t > ks[i + 1][0]) i++; const [a, p] = ks[i], [b, q] = ks[i + 1], P = ks[Math.max(0, i - 1)], N = ks[Math.min(ks.length - 1, i + 2)], u = clamp((t - a) / (b - a)), h = b - a, u2 = u * u, u3 = u2 * u, f = (x0, x1, xp, xn) => { const m0 = i ? ((x1 - xp) / (b - P[0])) * h : 0, m1 = i < ks.length - 2 ? ((xn - x0) / (N[0] - a)) * h : 0; return x0 * (2 * u3 - 3 * u2 + 1) + m0 * (u3 - 2 * u2 + u) + x1 * (3 * u2 - 2 * u3) + m1 * (u3 - u2); }; return Array.isArray(p) ? p.map((x, n) => f(x, q[n], P[1][n], N[1][n])) : f(p, q, P[1], N[1]); };
const v3 = (a) => V(...a);
/** 朝 d 看、头顶朝 up 的四元数（相机：-Z 朝前） */
const basis = (d, up) => { const z = d.clone().negate().normalize(), x = V().crossVectors(up, z).normalize(); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, V().crossVectors(z, x), z)); };
/** 两道眉各动各的：公用的五官是左右对称的，解算完再各挪一点。L R 抬多高（-1..1）。一帧一写，下一帧自动归零 */
const mei = (w, { L = 0, R = 0 }) => {
  if (!w._mei) { const m = w._mei = { L: 0, R: 0 }, F = w.faceUp.bind(w), R0 = w.reset.bind(w), q = new THREE.Quaternion(), v = V(0, 0, 0); w.faceUp = (...a) => { F(...a); for (const s of 'LR') if (m[s]) { const P = w.pos[INDEX['brow' + s]], Q = w.rot[INDEX.head]; v.set(0, 0.045 * m[s] * w.hd, 0).applyQuaternion(q.set(Q[0], Q[1], Q[2], Q[3])); P[0] += v.x; P[1] += v.y; P[2] += v.z; } }; w.reset = () => { R0(); m.L = m.R = 0; return w; }; }
  w._mei.L = L; w._mei.R = R; w.dirty = true; return w;
};
/** 担着棍子：棍横在后颈上，两头伸出肩外，背影是个“丁”字。左手一直搭着；right 0..1 右手也搭着 */
const dan = (w, k = 1, right = 1) => {
  w.pose('relaxed', k).pose({ hips: [0.12, -0.05, 0.01], lean: [-3, 0, 6], spine: [2, 0, -8], legL: { p: [0.04, 0, 0], foot: [0, 12] }, legR: { p: [0.26, 0, 0.1], foot: [0, 26] } }, k);
  w.arm('L', { p: [0.62, 0.17, -0.02], pole: [0.4, -1, -0.1], fingers: [0.2, 0.5, 0.6], palm: [-0.4, 0.2, -0.8], hand: 'grip' }, k); if (right > 0) w.arm('R', { p: [0.62, 0.17, -0.02], pole: [0.4, -1, -0.1], fingers: [0.35, 0.3, 0.8], palm: [0, -0.6, 0.6], hand: 'relax' }, k * right); return w;
};
const DAN = { len: 1.9, aim: [-1, 0.05, -0.05], grip: 0.25 };
/** 月亮太亮会抢戏：按镜头压暗。每个用舰阵的镜头都写一次 */
let moon0; const moon = (s, k = 1) => { const u = s.sky.u.uSunCol.value; moon0 ??= u.clone(); u.copy(moon0).multiplyScalar(k); return s; };

// ———————————————————————————————— 5-5 的一场舞：金在逃，银在追。返回两只星兽此刻的样子
/** 形体节拍（秒）：[化星, 雀鹰→鱼鹭, 鱼鹭→蛇鹤, 碎开]。琴声一次变化一记，踩在这里 */
const BEATS = [0.72, 3.0, 5.0, 7.0];
function dance(t) {
  const [t0, t1, t2, t3] = BEATS, ph = t < t2 - 0.3 ? 0 : 1, T = ph ? t2 : t1;
  // 先松开漂一下（T-0.34 起），再被拉进新形（T+0.42 收拢，收得比松得快）
  const loose = (b) => at(t, b - 0.34, b + 0.02, 'out') * (1 - at(t, b + 0.02, b + 0.46, 'io')), lo = Math.max(loose(t1), loose(t2)), m = at(t, T - 0.1, T + 0.46, 'lin'), beat = (f, p = 0) => Math.sin(t * TAU * f + p);
  //                 x    y   转   俯  滚   身长
  const g = thru(t, [[0.75, [60, -10, -166, 6, 0, 115]], [1.7, [10, 0, -164, 8, 6, 128]], [2.0, [-58, 26, -160, 10, -8, 130]], [2.28, [-128, -8, -158, 10, 18, 130]], [2.52, [-186, 44, -150, 6, -26, 130]], [2.75, [-200, 22, -140, 0, -4, 134]], [3.0, [-196, 0, -110, 0, 0, 140]],
    [3.45, [-190, -52, -14, 4, -4, 150]], [4.0, [-92, -76, -8, 4, 4, 158]], [4.26, [-10, -54, -10, 0, 24, 158]], [4.6, [78, -58, -6, 0, -16, 156]], [5.0, [160, -44, -60, 0, 0, 145]], [5.45, [190, -40, -170, 4, 2, 140]], [6.0, [184, -38, -172, 4, 0, 142]], [6.3, [206, -30, -172, 4, -10, 142]], [6.62, [180, -38, -172, 4, 6, 143]], [7.0, [176, -40, -172, 4, 2, 145]], [9, [176, -40, -172, 4, 2, 145]]]);
  const s = thru(t, [[0.75, [250, 50, -160, -8, 4, 140]], [1.75, [212, 62, -160, -8, 8, 165]], [2.0, [118, 58, -160, -10, 22, 172]], [2.3, [4, 26, -162, -6, 26, 174]], [2.55, [-30, 38, -165, 0, -6, 168]], [3.0, [-10, 44, -168, 0, 0, 155]],
    [3.5, [44, 36, -168, 0, 4, 150]], [4.0, [52, 30, -168, 0, 8, 150]], [4.18, [36, 20, -168, 0, 20, 150]], [4.5, [30, 52, -150, 0, -22, 150]], [5.0, [-90, 26, -40, 0, 0, 140]], [5.5, [-172, -2, -10, 0, 0, 134]], [6.0, [-134, -8, -8, 0, -8, 136]], [6.35, [-168, -2, -8, 0, -2, 136]], [6.66, [-128, -8, -8, 0, -4, 136]], [6.84, [-160, 0, -8, 0, 2, 136]], [7.02, [-108, -10, -8, 0, -8, 138]], [7.5, [-146, -4, -8, 0, 0, 136]], [9, [-146, -2, -8, 0, 0, 136]]]);
  g[1] -= kf(t, [[2.6, 44], [3.2, -10], [5.0, -8], [5.5, 2]]); s[1] -= kf(t, [[2.6, 50], [3.2, 34], [5.0, 34], [5.5, 10]]); s[0] *= t < 3 ? 0.92 : 1; s[5] *= kf(t, [[2.6, 0.9], [3.2, 0.96]]); // 整组压低一点，翅膀举到顶也不出画
  // 雀：扑棱得快，逃的空当里一收翅往上一蹿，还张嘴喳一声
  const hop = win(t, 2.26, 2.62, 0.1, 0.2), que = { flap: lerp(0.42 + 0.95 * beat(3.6), 1.1, hop), flap2: lerp(0.42 + 1.15 * beat(3.6, -0.9), 1.2, hop), fold: 0.12 + 0.3 * Math.max(0, -Math.cos(t * TAU * 3.6)), spread: 0.4 + 0.5 * hop, gape: 0.1 + 0.8 * hop, tailA: 0.18 * beat(3.6, 1), legs: 0.1 };
  // 鹰：敛翅俯冲，到跟前张翅伸爪，抓空
  const dv = win(t, 1.75, 2.2, 0.22, 0.14), cl = at(t, 2.06, 2.28, 'out') * (1 - 0.5 * at(t, 2.45, 2.75)), ying = { flap: lerp(lerp(0.4 + 0.42 * beat(1.1), 0.15, dv), 1.05, cl), flap2: lerp(lerp(0.4 + 0.55 * beat(1.1, -0.8), -0.2, dv), 1.3, cl), legs: cl, spread: lerp(0.35, 1, cl), gape: cl, fold: 0.4 * dv };
  // 鱼：游到鹭的嘴底下，一拧身，尾巴扇了它一脸
  const flip = win(t, 4.1, 4.62, 0.12, 0.3), yu = { swim: t * 11, amp: 0.09 + 0.06 * flip, bend: -0.25 * beat(0.6) + 1.1 * flip, fin: 0.6 + 0.3 * beat(1.2), gape: 0.3 + 0.4 * flip };
  const pk = at(t, 3.96, 4.16, 'in') * (1 - at(t, 4.24, 4.6)), lu = { flap: 0.62 + 0.34 * beat(1.05) + 0.3 * at(t, 4.25, 4.5), flap2: 0.62 + 0.45 * beat(1.05, -0.8), reach: pk, gape: 0.25 * pk + 0.8 * win(t, 4.26, 4.7, 0.05, 0.2), crest: 0.4 * beat(0.7) + 0.8 * win(t, 4.26, 4.7, 0.05, 0.2), neck: [lerp(0.95, 0.2, pk), lerp(1.35, 0.3, pk)], legs: 0 };
  // 蛇：摇头晃脑，左躲一下，右躲一下，吐舌头。鹤：啄，空；啄，又空；第三下扑上去
  const p1 = at(t, 5.86, 6.0, 'in') * (1 - at(t, 6.06, 6.35)), p2 = at(t, 6.52, 6.66, 'in') * (1 - at(t, 6.7, 6.84)), p3 = at(t, 6.86, 7.02, 'in') * (1 - at(t, 7.12, 7.36)), P = Math.max(p1, p2, p3), who = at(t, 7.26, 7.44) - 2 * at(t, 7.58, 7.78);
  const she = { slide: t * 5, coil: 0.16 + 0.1 * beat(0.5), rise: 0.8 + 0.14 * beat(1.4) - 0.34 * win(t, 5.94, 6.3, 0.08, 0.2) + 0.14 * win(t, 6.58, 6.9, 0.08, 0.2), strike: 0, gape: 0.3 + 0.4 * at(t, 6.2, 6.5), tongue: 0.5 + 0.5 * beat(3.2), nod: 0.2 * beat(1.4, 1) };
  const he = { flap: 0.66 + 0.32 * beat(0.9), flap2: 0.7 + 0.42 * beat(0.9, -0.9), stand: 0.72, neck: [lerp(lerp(1.05, 1.45, at(t, 6.3, 6.5) * (1 - at(t, 6.5, 6.6))), 0.1, P) + 0.22 * who, lerp(0.75, 0.1, P)], reach: P, headA: lerp(-0.4, -0.55, P) - 0.5 * who * (1 - P), gape: 0.3 * P, lift: 0.1 * beat(0.5), spread: 0.6 };
  const mk = (A, a) => (ph ? { a: A[1], b: A[2], k: m, act: a[1], actB: a[2] } : { a: A[0], b: A[1], k: m, act: a[0], actB: a[1] }), pose = (q) => ({ pos: [q[0], q[1]], rot: [q[2], q[3], q[4]], s: q[5] });
  return {
    gold: { ...mk(['que', 'yu', 'she'], [que, yu, she]), ...pose(g), birth: (t - t0) / 1.15, from: [-1.0, 2.45, -18], loose: lo, scatter: (t - t3) / 1.5, light: 1.05 },
    silver: { ...mk(['ying', 'lu', 'he'], [ying, lu, he]), ...pose(s), birth: (t - t0 - 0.16) / 1.15, from: [1.35, 2.8, -18], loose: lo * 0.8, light: 0.9, alpha: 1 - at(t, 7.7, 8.0) },
    field: lerp(0.1, 1, at(t, t3 - 0.05, t3 + 1.05)), roll: DEG * (2.6 * at(t, t1 - 0.4, t1 + 0.7) - 4.6 * at(t, t2 - 0.4, t2 + 0.7) + 2 * at(t, t3, t3 + 1.4)),
  };
}

const ACT = {
  // 5-1　让让（7.2 秒）　看哪里：船 → 哪吒的脸 → 他手指的那一头 → 右下角那个担着棍子的背影
  // 0.0–1.4   在舰阵深处倒着飞，船头一排排从身边掠过；哪吒背后的六条光影手臂“唰”地张开
  // 1.6       哪吒「站齐了！」扭头冲着身后吼，手臂一抡；吼完全阵船灯齐齐一亮（令旗声）
  // 句中      「别让他跑」猛转回来，右手一指，指头和眼睛都冲着画面右下方，镜头身后的那个人
  // 3.4–4.55  镜头顺着他的手指往后退，一直退到一只猴子背后，停死。船暗下去，雾上来。鼓在 4.85 停
  // 4.55      棍子横担在肩上，胸口的光从身子两边漏出来。他把肩一耸，掂了掂棍子
  // 5.1       「让让，我回家。」头侧过来露出半张脸，右手从棍上拿下来，往旁边拨拉两下，像赶门口的鸡
  // 说完      没人让。静。手搭回棍上，尾巴慢慢一摆，把脑袋又往另一边一歪，等着
  '5-1': (t, u, c) => {
    const A = c.line(0), B = c.line(1), mid = A.at + A.dur * 0.42, snap = win(t, mid - 0.12, mid + 0.9, 0.1, 0.7), g2 = at(t, A.end - 0.12, Math.min(A.end + 1.05, B.at - 0.5), 'io'), dim = at(t, A.end + 0.3, B.at - 0.1, 'io');
    moon(c.set('jianzhen', { hero: S1, heroLamp: 0.34 + 0.4 * snap - 0.12 * dim, layers: [0, 7], front: 0, lamp: 1 + 0.9 * snap - 0.45 * dim, dull: 0.3 + 0.45 * dim }), lerp(0.8, 0.12, g2)); c.fx('a5_xianfeng', { lamp: 0.9 + 0.8 * snap - 0.4 * dim }); c.vol('sea', SEA);
    // —— 机位：倒着飞出舰阵，先慢慢起步、再快到两百三十米一秒、再匀匀地刹住（快了方阵还没看清就过去了），到哪吒面前停下，陪他把话说完，再顺着他的手指往后退
    const ramp = (x, a, b) => { const q = clamp((x - a) / (b - a)); return (b - a) * (q ** 3 - q ** 4 / 2) + Math.max(0, x - b); }, fast = (x) => ramp(x, -0.25, 0.42) - ramp(x, 0.62, 1.52), z0 = 118.97 - 232 * (fast(1.52) - fast(Math.min(t, 1.52))) + 0.25 * (t - 1.5);
    const near = V(kf(t, [[0.92, -10], [1.46, -1.05], [2.2, -0.8], [3.4, -0.95]]), kf(t, [[0.6, 67], [1.4, 66.5], [2.2, 66.4], [3.4, 66.3]]), z0), P = near.clone().lerp(V(0.75, 61.95, 157.4), g2);
    const lk = V(kf(t, [[0.9, -10], [1.45, -0.3]]), kf(t, [[0.8, 67.5], [1.45, 66.86]]), Math.min(z0 - 60, 117.4)).lerp(V(NZ.x + kf(t, [[1.5, 0.3], [mid + 0.2, 0.34]]), kf(t, [[1.5, 66.86], [2.2, 66.84], [3.3, 66.78]]), NZ.z), at(t, 0.95, 1.4)).lerp(V(0.1, 64.2, 100), g2);
    c.cam(P, lk, lerp(kf(t, [[1.0, 42], [1.5, 33], [mid + 0.3, 32], [3.4, 33]]), 38, g2), wob2(t, 3) * 0.004).clip(0.2, 6000).hand(lerp(0.03, 0.01, g2)); c.post({ mblur: 0.7, exposure: lerp(1.08, 1.0, g2), con: lerp(1.2, 1.3, g2) });
    c.fog({ col: 0x070d18, sun: [lerp(0.22, 0.09, g2), lerp(0.31, 0.15, g2), lerp(0.46, 0.27, g2)], dens: lerp(0.0021, 0.0034, g2) }); // 退到最后，远处的船沉进雾里，只剩灯：一直排到看不见
    // —— 哪吒：先冲身后，再冲前方
    const n = c.actor('nezha'), back = at(t, 0.9, 1.35) * (1 - at(t, mid - 0.1, mid + 0.2, 'back')), pt = at(t, mid + 0.02, mid + 0.26, 'back'), pump = hit(t, A.at + 0.02, 5);
    n.at(NZ).face(lerp(9, -52, back)).pose('proud').ride(1, undefined, 1.1 + 0.5 * snap).arms6(kf(t, [[1.05, 0], [1.4, 1.14, 'out'], [1.6, 1]]), 0, { sway: 1.3, int: 1.15 + 0.5 * snap });
    n.pose('command', at(t, A.at - 0.3, A.at + 0.05, 'back') * (1 - pt)).pose({ lean: [12, 14, 0], spine: [8, 14, 0], armR: { p: [-0.34, -0.3, 0.9], space: 'root', pole: [1, -0.5, 0], fingers: [-0.34, -0.3, 0.9], palm: [0, -1, -0.2], hand: 'point' }, armL: { p: [0.42, -0.6, -0.1], pole: [1, 0.1, -0.6], hand: 'fist' } }, pt);
    n.hips([0, -0.05 * pump, 0.05 * pt]).mood('喊', at(t, A.at - 0.12, A.at)).mood('凶', at(t, A.end - 0.1, A.end + 0.2)).head({ yaw: -14 * back, pitch: 15 * back - 5 * pump + 3 * pt, roll: 4 * pt }).gaze(V(1.5, 64.7, 124), 1 - back).alive(0.8); c.say(n, '哪吒', 1.1);
    // —— 悟空的背影：掂棍、赶人、摆尾。脸只给半边
    const w = wk(c).at(WK).face(180).floor(WK.y), up = win(t, B.at - 0.6, B.at - 0.12, 0.16, 0.22), shoo = (a) => win(t, a, a + 0.34, 0.13, 0.2), sh = shoo(B.at + 0.02) + 0.9 * shoo(B.at + 0.36), off = at(t, B.at - 0.2, B.at + 0.06) * (1 - at(t, B.end + 0.02, B.end + 0.42)), tilt = at(t, B.at - 0.12, B.at + 0.2) - 1.7 * at(t, B.end + 0.28, B.end + 0.5), sd = at(t, B.at - 0.22, B.at + 0.12) * (1 - 0.72 * at(t, B.end + 0.05, B.end + 0.4));
    dan(w).hips([0.03 * up, 0.035 * up, 0]).hold('staff', 'L', DAN);
    w.arm('R', { p: [0.66 + 0.3 * sh, -0.36 + 0.36 * sh, 0.12], pole: [1, -0.5, -0.3], fingers: [0.4 + 0.6 * sh, -0.8 + 1.1 * sh, 0.2], palm: [0.5, -0.5, 0.4], hand: 'relax' }, off);
    w.spine([0, 16 * sd, 0]).head({ roll: 9 * tilt, yaw: 70 * sd, pitch: 3 * up }).tail({ lift: -8, curl: 62, side: lerp(-58, 62, at(t, B.at - 0.6, B.at + 1.0)) - 105 * at(t, B.end + 0.1, c.dur + 0.4) }, 0.95).mood('得意', 0.5 * sd); idle(w, t, 0.8, 4); c.say(w, '悟空', 0.9);
    const hp = heart(c, w, 1.2, 0.5).clone(); c.fx('emitter', { key: 'lou', pos: hp.clone().add(V(0, -0.02, -0.1)), sprite: 'glow', n: 2, exact: true, area: 0.01, speed: [0, 0], size: [1.35, 1.5], grow: [1, 1, 1], life: [2, 3], fade: [0.3, 0.3], colors: [0xfff6e0, 0xfff0cc, 0xf6e2a8], int: 0.55 }); cloud(c, WK); // 光在身前，身子一挡，就沿着两边漏成一圈
    c.shadow(g2 > 0.55 ? V(WK.x, WK.y + 0.8, WK.z) : V(NZ.x, NZ.y + 0.7, NZ.z), 5); c.light(0, g2 < 0.5 ? V(NZ.x - 0.7, NZ.y + 1.2, NZ.z + 1.7) : V(WK.x - 2.4, WK.y + 1.9, WK.z + 3.0), g2 < 0.5 ? 0xfff0d8 : 0xb8ccf4, g2 < 0.5 ? 3.0 * (1 - 2 * g2) : 9 * (2 * g2 - 1), g2 < 0.5 ? 6 : 8); c.light(1, V(WK.x + 1.0, WK.y + 1.9, WK.z - 1.3), 0xdfeaff, 24, 6); c.light(2, V(WK.x - 1.1, WK.y + 1.5, WK.z - 0.9), 0xffeecb, 14, 5);
  },

  // 5-2　四两拨千斤（8.6 秒，一镜到底，没有台词）
  // 0.00–0.30 第一格就是 5-1 的最后一格，切点看不出来；0.3–0.8 镜头随他冲过来甩开。哪吒在船头收身，“轰”地旋成火环，直滚过来
  // 0.35–1.12 火环越滚越大，风把悟空的飘带全吹平；他把担着的棍子抡到身后，马步扎下去，憋足了劲
  // 1.12–1.25 劲没了：直起身，单手把棍子慢慢递出去，伸长，烧成金的
  // 1.25      “叮”，棍尖点在火环正中，定住。火环越转越歪，他已经把脸扭开了，挠耳朵
  // 1.50      手腕一拨。火环倒飞，镜头跟着它
  // 2.20      “嘭”，拍在第一艘船的大帆上：火环顶在帆面上停住，压扁、摊开（占帆宽一半多），0.27 秒里碎成一圈火星往外飞；帆面砸出一个两米多深的坑，褶子朝四周炸开。2.50 主桅“咔嚓”折了
  // 2.65–3.20 凑近：身子陷在坑心里，头和四肢被甩向镜头，停一下：眼睛瞪圆，嘴张成 O，眉毛一高一低。2.78 帆面弹回来，他贴着帆往下滑半个身位，手腕耷拉，两眼转圈；3.05 头顶那条红绫才松脱，3.2 搭到脸上
  // 3.20–3.60 船考虑完了。镜头一抖，甩开；第一艘整个砸在第二艘上
  // 3.60–4.02 第二艘晃了晃，没站住；4.02 磕上第三艘，4.32 倒进方阵
  // 4.32–6.05 不可收拾：镜头贴着浪尖朝一个方向横飞。浪头到哪儿，哪儿的灯先亮一下，再斜过去，跟着就暗了
  // 5.75–6.95 沿着一根金线直升上去：视线从浪头滑到螺旋正中，一路压在船阵上，不看天
  // 6.95–8.60 顶视。满天船灯倒成一个大螺旋，正中的棍子尖上蹲着一只猴，托着腮，看
  '5-2': (t, u, c) => {
    if (t < 0) return c.peek(ACT['5-1'], '5-1', 7.2 + t); // 切进来以前预滚的那一秒，照着 5-1 的收尾滚：飘带、翎子接得上，切点才看不出来
    const tk = 1.25, tf = 1.5, th = 2.2, tb = 2.5, tr = 2.78, h2 = 3.6, h3 = 4.02, wv = 4.32, K = V(3.1, 61.62, 145.0), top = at(t, 6.08, 6.95, 'io5'), pt = at(t, 6.0, 6.5), hi = t > 4.62;
    const e0 = at(t, 0.3, 0.8, 'io'), k0 = 1 - at(t, 0.12, 0.5, 'io'), t1 = 7.2 + t, B0 = c.film.shots.find((x) => x.id === '5-1')?.lines?.[1] || { at: 5.1, dur: 1.4 }, bEnd = B0.at + (B0.dur ?? 1.4); // 第一格就是 5-1 的最后一格：同一个机位、站姿、光；e0 光和镜头走开，k0 他的身子放开，t1 接着 5-1 往下数的秒数
    const W = t < wv ? -1e4 : thru(t, [[wv, 102], [4.75, 250], [6.0, 1120], [7.0, 2500], [9, 3500]]);
    const l1 = kf(t, [[th, 0], [th + 0.1, 5, 'out'], [th + 0.24, 7], [tb, 11], [tb + 0.22, 19, 'out'], [3.2, 22, 'lin'], [h2, 55, 'in3'], [h2 + 0.08, 52.5, 'out'], [h3, 57]]), l2 = kf(t, [[h2, 0], [h2 + 0.1, 8, 'out'], [h2 + 0.2, 6], [h3, 52, 'in3'], [h3 + 0.07, 50, 'out'], [wv, 60]]), l3 = kf(t, [[h3, 0], [h3 + 0.06, 6, 'out'], [wv, 52, 'in'], [wv + 0.06, 50, 'out'], [4.7, 60]]);
    const dent = t < th ? 0 : 2.5 * at(t, th, th + 0.07, 'out') + 0.7 * Math.exp(-(t - th) * 7) * Math.sin(Math.min(1, (t - th) / 0.05) * Math.PI / 2 + (t - th) * 15) - 0.95 * at(t, tr, tr + 0.2, 'back'), DR = 2.05, brk = kf(t, [[tb, 0], [tb + 0.26, 52, 'in'], [tb + 0.36, 43, 'out'], [tb + 0.55, 49]]);
    const s = c.set('jianzhen', { hero: null, layers: [0, 7], front: hi ? 400 : 0, kind: 'spiral', center: [0, 102], W, width: lerp(56, 110, top), swirl: 0, arms: 3, lambda: 640, ripple: 0.35 * pt, pattern: pt, expo: pt, hole: 34 * pt, trail: lerp(34, 26, top) * at(t, wv, wv + 0.5), lamp: lerp(0.55, 1, e0) + 1.0 * pt, bright: [0.05, 2.4], rphase: -t * 0.6, flash: 3.2 * (1 - pt), after: 0.62 * (1 - pt), mess: 11 * pt, dull: lerp(0.75, 0.2, e0) });
    const sea = 1 - at(t, 5.72, 6.1); if (sea > 0.01) c.vol('sea', { ...SEA, alpha: sea }); // 云海要先叫：后叫的盖在先叫的上面，脚下的小云才不会被远处的云海啃掉。直升以前先散干净，不然顶视时压着灯阵一块块硬边
    moon(s, lerp(0.12, 0.35, e0)); let zhuang; if (!hi) { c.fx('a5_xianfeng', { lean: [l2, l3], lamp: lerp(0.5, 1, e0) }); zhuang = c.fx('a5_zhuang', { at: S1, lean: l1, hit: [HP[0], HP[1], DR, dent], brk: [16.2, brk], lamp: lerp(0.22, 0.5, e0), ling: t >= th, swing: 24 * hit(t, th, 1.6) * Math.sin((t - th) * 7) }); }
    // —— 哪吒
    const n = c.actor('nezha'), spin = t < tk ? t * (1.6 + 1.7 * t) : t < tf ? tk * (1.6 + 1.7 * tk) + (t - tk) * 4.4 : tk * (1.6 + 1.7 * tk) + (tf - tk) * 4.4 + (t - tf) * 3.4, ball = at(t, 0.02, 0.3), nk = at(t, 0.08, tk, (x) => clamp(x) ** 1.8), ho = clamp((t - tk) / (tf - tk)) * (t < tf ? 1 : 0);
    const SZ = sailZ(...HP), wall = onShip(S1, [HP[0], HP[1], SZ + 0.62], l1), mdl = V(1.0, 72.6, 128), fly = (k) => { const f = clamp((k - tf) / (th - tf)) ** 0.9, a = K.clone().lerp(mdl, f), b = mdl.clone().lerp(wall, f); return a.lerp(b, f); };
    let np = NZ.clone().add(V(0, 0.7, 0)).lerp(K, nk).add(V(-0.6 * Math.sin(nk * Math.PI), 1.7 * Math.sin(nk * Math.PI), 0)); if (t > tf) np = fly(t);
    if (t < tf) { // 起头还踩着轮、张着六臂、指着人，跟 5-1 收尾时一模一样，再一缩身旋起来
      n.at(np.x, np.y - lerp(0.7, 0.72, ball), np.z); if (ball < 1) { const b = 1 - ball; n.pose('proud').pose({ lean: [12, 14, 0], spine: [8, 14, 0], armR: { p: [-0.34, -0.3, 0.9], space: 'root', pole: [1, -0.5, 0], fingers: [-0.34, -0.3, 0.9], palm: [0, -1, -0.2], hand: 'point' }, armL: { p: [0.42, -0.6, -0.1], pole: [1, 0.1, -0.6], hand: 'fist' } }).hips([0, 0, 0.05 * b]).ride(b, undefined, 1.1).arms6(b, 0, { sway: 1.3, int: 1.15 }).mood('凶', b).head({ pitch: 3 * b, roll: 4 * b }).gaze(V(1.5, 64.7, 124), b).alive(0.8 * b); }
      n.face(lerp(9, 26, nk) - 6 * ball * (1 - nk) + 30 * ho * ho * Math.sin((t - tk) * 34)).spinball(spin, ball, { r: lerp(1.0, 2.15, nk) }); } // 被点住：还在转，可是越转越歪
    else if (t < th) n.at(np.x, np.y - 0.72, np.z).face(lerp(26, 90, at(t, tf, th - 0.06)) + 16 * Math.sin((t - tf) * 21) * (1 - at(t, tf, th - 0.06))).spinball(spin, 1, { r: 2.15 });
    else { // 撞懵了：身子陷进帆里，四肢和头还照着原来的势头往前甩，定住；帆一弹回来，他贴着帆面往下滑半个身位，两条胳膊拖在后头；最后红绫才落到脸上
      const z = t - th, sq = hit(t, th, 9), sl = at(t, tr, tr + 0.30, (x) => { x = clamp(x); return x * x * (3 - 2 * x); }), hang2 = at(t, tr + 0.08, tr + 0.42, 'io'), fl = 1 - at(t, tr - 0.02, tr + 0.18, 'io'), qv = 0.03 * Math.exp(-z * 6) * Math.sin(z * 60), y0 = HP[1] - 0.80 - 0.50 * sl, q = onShip(S1, [HP[0], y0, sailZ(HP[0], y0 + 0.80) + 0.33 - DIP * (1 - 0.4 * sl) - dent * Math.exp(-(((0.50 * sl) / DR) ** 2))], l1), sg = 0.04 * Math.sin(t * 2.6);
      n.at(q).face(0).tilt([-l1, 0, 7 + 5 * sl]).pose({ lift: 0, hips: [0, 0, -0.06], lean: [-5, 0, 5], spine: [-2, 3, 9], head: [0, 0, 0], armL: { p: [0.62, lerp(0.92, 0.42, hang2) + sg, 0.34], pole: [1, -0.5, 0.2], fingers: [0.35, lerp(0.4, -0.95, hang2), 0.5], palm: [-0.2, -0.3, -0.9], hand: 'relax' }, armR: { p: [lerp(0.62, 0.52, hang2), lerp(0.86, -0.52, hang2) - sg, 0.36], pole: [0.6, -0.4, -0.5], fingers: [0.4, lerp(0.5, -0.95, hang2), 0.25], palm: [-0.5, 0, -0.8], hand: 'relax' }, legL: { p: [0.42, 0.16, 0.18], pole: [0.8, 0, 1], foot: [34, 24], air: 1 }, legR: { p: [0.40, 0.05, 0.10], pole: [0.8, 0, 1], foot: [40, 30], air: 1 } });
      n.pose({ hips: [0, 0, -0.16], lean: [8, 0, 3], spine: [3, 0, 4], head: [-3, 0, 0], armL: { p: [0.34, 0.40 + qv, 0.80], pole: [1, -0.4, -0.2], fingers: [0.30, 0.50, 0.8], palm: [0, -0.5, 0.85], hand: 'palm' }, armR: { p: [0.44, 0.02 - qv, 0.84], pole: [1, -0.4, -0.2], fingers: [0.45, 0.15, 0.85], palm: [0, -0.5, 0.85], hand: 'palm' }, legL: { p: [0.40, 0.52 + qv, 0.72], pole: [0.8, 0.3, 1], foot: [-20, 20], air: 1 }, legR: { p: [0.42, 0.36 - qv, 0.80], pole: [0.8, 0.3, 1], foot: [-26, 26], air: 1 } }, fl);
      n.squash(-0.3 * sq).mood('愣').mood('晕', at(t, tr + 0.12, tr + 0.3)).head({ roll: lerp(0, -13 + 5 * Math.sin((t - 2.9) * 4), 1 - fl) - 8 * hit(t, tr + 0.30, 7), pitch: lerp(-2, 7, sl) - 7 * hit(t, tr + 0.30, 8), yaw: lerp(0, -7, 1 - fl) }).expr({ wide: 1, lid: 0, squint: 0, open: 0.74, pucker: 2.1, smile: -0.95, mouthY: 0.1, brow: 1.0, browIn: 0.5 }).hide('lingL', 'lingR').alive({ breathe: 0, drift: 0.2, blink: 0 }); n.eyes({ yaw: -9, pitch: -7 }); mei(n, { L: 1.4, R: -0.9 }); if (zhuang) { zhuang.ying(n); zhuang.luo(n, t, at(t, tr + 0.27, tr + 0.44, 'lin')); }
      // 火环不进帆：贴着帆面压扁、摊开，一边摊一边碎
      if (z < 0.34) { const nr = V(0, 0, 1).applyAxisAngle(V(1, 0, 0), -l1 * DEG), rp = onShip(S1, [HP[0], HP[1], SZ + lerp(0.62, 0.42, at(z, 0, 0.1))], l1), R = lerp(2.15, 3.0, at(z, 0, 0.2, 'out')), fk = 1 - at(z, 0.10, 0.27, 'lin'); // z 小于 0.1 时还是一整圈，顶住了，往外摊
        for (const [i, q, spn, it, cv, dn, li, sd] of [[0, 1, 16, 1.0, 0.3, 11, 0.5, 3], [1, 0.62, 21, 0.62, 0.1, 6, 0.35, 5]]) c.fx('fire', { key: 'tan' + i, shape: 'wheel', pos: rp, dir: nr, size: [R * q, R * q, lerp(R * q, 0.7, at(z, 0, 0.08))], spin: spn, col: FLAME, int: it * (1 + 0.5 * hit(t, th, 14)), cov: cv, dens: dn * lerp(1, 0.6, at(z, 0.08, 0.26)), lift: li, k: fk * (i ? 0.8 : 1), embers: 0, seed: sd }); }
    }
    { const nr = V(0, 0.05, 1), rp = onShip(S1, [HP[0], HP[1], SZ + 0.5], 3); // 碎成一圈火星，贴着帆面往四周飞
      if (t > th && t < 3.7) { c.fx('emitter', { key: 'sui', burst: true, at: th + 0.09, over: 0.12, pos: rp, dir: nr, shape: 'ring', area: 2.35, tube: 0.35, n: 520, cone: 14, radial: 0.94, speed: [2.5, 9.5], drag: 2.4, grav: 3.2, life: [0.35, 1.15], sprite: 'spark', stretch: 0.035, size: [0.010, 0.032], colors: [0xffffff, 0xffe9b4, 0xc8a864], int: 7, fade: [0.02, 0.55], twinkle: 0.4 });
        c.fx('emitter', { key: 'mo', burst: true, at: th + 0.02, over: 0.1, pos: rp, dir: nr, shape: 'ring', area: 1.6, tube: 0.8, n: 60, cone: 20, radial: 0.8, speed: [1, 3.6], drag: 2.2, life: [0.4, 1.0], sprite: 'smoke', add: 0, lit: 0.9, colors: [0xc8d0e0, 0x9aa6bc], size: [0.25, 0.7], grow: [0.4, 1, 2], fade: [0.03, 0.7], k: 0.35 }); } }
    if (t > 3.95) n.root.visible = false;
    // —— 悟空：蓄势很大，下手很轻，结果不看
    const w = wk(c);
    if (t < 3) {
      const wind = at(t, 0.3, 0.88, 'io') * (1 - at(t, 1.0, 1.2, 'io')), poke = at(t, 1.0, tk - 0.02, 'io') * (1 - at(t, tf + 0.14, tf + 0.46)), away = at(t, tk + 0.03, tk + 0.2), fl = win(t, tf - 0.07, tf + 0.14, 0.07, 0.12), quake = wind * at(t, 0.8, 1.0) * 0.012 * Math.sin(t * 95);
      w.at(WK).face(180).floor(WK.y); dan(w, 1, 1 - at(t, 0.2, 0.4)); w.pose('thrustBack~', wind).pose({ hips: [0.06, -0.03, 0.02], lean: [0, 18, -4], spine: [-4, 10, 4], head: [0, 0, 0], armL: { p: [0.16, -0.06 + 0.16 * fl, 0.94], pole: [1, -0.7, 0], hand: 'grip' }, armR: { p: [0.3, -0.62, 0.02], pole: [1, 0, -0.6], hand: 'fist' }, legL: { p: [0.1, 0, 0.12], foot: [0, 14] }, legR: { p: [0.14, 0, -0.06], foot: [0, 24] }, tail: { lift: 30, curl: 150, side: 30 } }, poke);
      if (k0 > 0) { w.spine([0, 4.5 * k0, 0]).head({ roll: -6.3 * k0, yaw: 19.6 * k0 }); idle(w, t1, 0.8 * k0, 4); }
      w.hips([quake, 0, 0]).mood('得意', 0.14 * k0).mood('用力', 0.8 * wind).mood('得意', 0.45 * poke).mood('困', 0.55 * away); w.gaze(np, (1 - away) * (1 - k0)).head({ yaw: 74 * away, pitch: 4 * away, roll: 7 * away });
      const hL = w.point('handL'), D = hL.distanceTo(K), grow = at(t, 1.02, tk - 0.02, 'io') * (1 - at(t, tf + 0.06, tf + 0.36)), tip = K.clone().add(V(-0.25 * fl, 0.75 * fl, -0.3 * fl)), len = lerp(1.9, D / 0.86, grow);
      if (poke > 0.5) w.hold('staff', 'L', { len, thick: 1 + 0.35 * grow, grip: lerp(0.28, 0.14, grow), to: tip }); else if (wind > 0.4 || t > 1) w.hold('staff', 'L', { len }); else w.hold('staff', 'L', DAN);
      w.def.props.staff.userData.set({ gold: 0.95 * grow, flow: 0.8 * grow });
      if (grow > 0.02) c.fx('emitter', { key: 'jian', pos: t < tf ? K : tip, sprite: 'glow', n: 2, exact: true, area: 0.01, speed: [0, 0], size: [0.55, 0.7], grow: [1, 1, 1], life: [2, 3], fade: [0.3, 0.3], colors: [0xffffff, 0xfff0c8, 0xf2d890], int: 2.6 * grow * (t < tk ? at(t, tk - 0.1, tk) : 1) });
      w.tail({ lift: 30, curl: 120, side: 40 }, 0.4).tail({ lift: -8, curl: 62, side: 62 - 105 * at(t1, bEnd + 0.1, 7.6) }, 0.95 * k0); cloud(c, WK, lerp(1, 0.85, e0)); { const hp = heart(c, w, lerp(1.2, 1, e0), lerp(0.5, 0.4, e0)).clone(); if (e0 < 1) c.fx('emitter', { key: 'lou', pos: hp.add(V(0, -0.02, -0.1)), sprite: 'glow', n: 2, exact: true, area: 0.01, speed: [0, 0], size: [1.35, 1.5], grow: [1, 1, 1], life: [2, 3], fade: [0.3, 0.3], colors: [0xfff6e0, 0xfff0cc, 0xf6e2a8], int: 0.55 * (1 - e0) }); }
      const near = nk ** 3 * (t < tf ? 1 - 0.6 * ho : 0); c.wind(lerp(1, 0.5, e0), 0.4 * e0, lerp(0.3, 0, e0) + 9 * near, 1 + 3 * near); /* 起头还是 5-1 那阵风 */ if (e0 < 0.5) c.light(0, V(WK.x - 2.4, WK.y + 1.9, WK.z + 3.0), 0xb8ccf4, 9 * (1 - 2 * e0), 8); else c.light(0, np.clone().add(V(-0.6, 0.2, 1.4)), 0xfff0d0, 34 * near * (2 * e0 - 1), 14);
      c.light(1, V(WK.x + lerp(1.0, -1.5, e0), WK.y + lerp(1.9, 2.2, e0), WK.z + lerp(-1.3, 1.0, e0)), 0xdfeaff, lerp(24, 7, e0), 6); c.light(2, V(lerp(WK.x + lerp(-1.1, 1.4, e0), 3.3, grow), WK.y + lerp(1.5, 1.9, e0), lerp(WK.z + lerp(-0.9, 0.6, e0), 148, grow)), 0xf6edd4, lerp(14, 6, e0), lerp(5, 6, e0));
    }
    // —— 碰上的那几下
    c.fx('impact', { key: 'ding', pos: K, dir: [-0.4, 0.4, 0.6], at: tk, size: 0.34, smoke: 0, col: 'silver' });
    c.fx('impact', { key: 'dong', pos: wall, dir: [0, 0.3, 1], at: th, size: 0.9, smoke: 0.2, col: 'silver', colors: [0xffffff, 0xffeec0, 0xa89868], punch: 0.6 });
    if (t > tb - 0.05 && t < 4) { const bp = onShip(S1, [0, 16.2, 0.2], l1); c.fx('debris', { key: 'wood', kind: 'wood', pos: bp, dir: [0.6, 0.7, -0.4], at: tb, n: 44, speed: [2, 8], size: [0.05, 0.28], floor: -99 }); c.fx('emitter', { key: 'xie', burst: true, at: tb, pos: bp, dir: [-0.3, 0.5, 0.8], shape: 'ball', area: 0.2, n: 160, cone: 90, speed: [1, 7], drag: 1.6, grav: 4, life: [0.5, 1.2], sprite: 'dot', add: 0, lit: 1, colors: [0xe6dcc4, 0x9c8f78], size: [0.02, 0.06], fade: [0.02, 0.6] }); }
    c.shake(0.4 * hit(t, th, 7) + 0.10 * hit(t, tb, 9) + 0.3 * hit(t, h2, 8) + 0.25 * hit(t, h3, 8) + 0.3 * hit(t, wv, 5));
    // —— 机位：从悟空身后，跟着火环一路倒飞到船帆前；凑近看一眼；甩开；起飞以后一直朝画面左边走，到直升为止不换方向
    const D0 = V(-0.16, 0, -0.987), g = V(0, 0, 102).addScaledVector(D0, W + lerp(20, 40, at(t, 4.6, 5.6))), rideP = V(g.x - 50, lerp(238, 243, at(t, 4.8, 6)), g.z), rideL = V(g.x + 42, 186, g.z + 34), T = V(0, 2448, 102);
    const n1 = fly(1.86), PK = [[0, [-0.4, 61.15, 153.9]], [0.6, [-0.8, 61.2, 153.5]], [1.08, [-1.2, 61.3, 152.9]], [1.52, [-1.3, 61.35, 152.7]], [1.86, [n1.x - 5, n1.y - 0.6, n1.z + 8.5]], [th, [-6.4, 68.7, 111.9]], [tb + 0.1, [-7.0, 69.0, 111.2]], [3.2, [-7.0, 69.1, 111.0]], [h2, [-45, 73, 93]], [h3, [-57, 92, 78]], [wv, [-61, 142, 62]], [4.62, [-57, 236, 18]], [4.95, [-54, 238, -150]]];
    const LK = [[0, [2.6, 62.1, 149.6]], [0.6, [2.3, 62.0, 149.3]], [1.08, [2.1, 61.9, 149.4]], [1.52, [2.1, 61.85, 149.2]], [1.86, [n1.x, n1.y, n1.z - 1.5]], [th, [0.2, 68.4, 102.8]], [tb + 0.1, [0.1, 69.3, 101.4]], [3.2, [0.1, 68.6, 99]], [h2, [0, 66, 78]], [h3, [0, 66, 54]], [wv, [4, 86, 34]], [4.62, [36, 182, 10]], [4.95, [40, 186, -120]]];
    const P = v3(thru(t, PK)), L = v3(thru(t, LK)), r = at(t, 4.66, 5.05), cl = at(t, 2.42, 2.74, 'io') * (1 - at(t, 3.16, 3.60, 'io')), fv = kf(t, [[0.3, 38], [0.8, 42], [1.5, 42], [1.86, 44], [th, 40], [3.2, 41], [4.4, 48], [5, 52]]);
    if (e0 < 1) { const A = V(0.75, 61.95, 157.4), d = V(0.1, 64.2, 100).sub(A).setLength(P.distanceTo(L)); d.add(A); P.lerpVectors(A, P, e0); L.lerpVectors(d, L, e0); } // 从 5-1 的末格出发，随哪吒冲过来甩开
    if (cl > 0) { const f = n.point('face').clone().add(V(0, 0.16 * at(t, tr, tr + 0.26, 'io') * (1 - 0.8 * at(t, tr + 0.2, 3.2)) - 0.05, 0)), /* 他往下滑，镜头慢半拍才跟 */ nr = V(0, 0, 1).applyAxisAngle(V(1, 0, 0), -l1 * DEG); P.lerp(f.clone().addScaledVector(nr, 1.68 - 0.14 * at(t, 2.8, 3.2)).add(V(-0.62, -0.10, 0)), cl); L.lerp(f.clone().add(V(0.05, -0.03, 0)), cl); }
    if (r > 0) { P.lerp(rideP, r); L.lerp(rideL, r); }
    // 直升：视线始终压在船阵上。看的那一点从浪头滑到螺旋正中，镜头沿视线往后退（距离按指数放大，画面收得匀），朝向走四元数，一路只低头、不翻天
    const U = V(0, 1, 0), ro = at(t, 5.72, 6.98, 'io'), zo = at(t, 5.76, 6.96, (x) => { x = clamp(x); return x * x * x * (x * (x * 6 - 15) + 10); });
    if (t > 5.7) { const zc = 102 - 5 * (1 - at(t, 6.75, 7.05)), d0 = L.clone().sub(P), D0 = d0.length(), D = D0 * (T.y / D0) ** zo, G = L.clone().lerp(V(0, 0, zc), (D - D0) / (T.y - D0)), qa = basis(d0, V(0, 1, 0)), qb = basis(V(0, -1, 0), V(0, 0, -1)); qa.slerp(qb, ro); const f = V(0, 0, -1).applyQuaternion(qa); U.set(0, 1, 0).applyQuaternion(qa); P.copy(G).addScaledVector(f, -D); L.copy(P).addScaledVector(f, 100); }
    c.cam(P, L, lerp(lerp(fv, 28, cl), 40, zo), 0.1 * at(t, 4.4, 5.0) * (1 - ro) + wob2(t1, 3) * 0.004 * (1 - e0)).up(U).clip(0.3, 7000).hand(lerp(0.01, 0.015, e0) * (1 - top)); if (t > tf && t < 3.4) c.focus(cl > 0.3 ? n.point('face').clone() : np, 0.02);
    c.fog({ col: 0x070e1a, sun: [lerp(0.09, 0.2, e0), lerp(0.15, 0.28, e0), lerp(0.27, 0.42, e0)], dens: lerp(lerp(lerp(0.0034, 0.0024, e0), 0.0013, r), 0.0001, top) }); c.shadow(t < 1.9 ? V(WK.x, WK.y + 0.8 * (1 - e0), WK.z) : V(0, 66, 90), t < 1.9 ? lerp(5, 6, e0) : 40);
    if (t >= th && t < 3.6) { c.light(2, onShip(S1, [HP[0] - 3.9, HP[1] + 2.2, SZ + 1.15], l1), 0xe6eeff, 40 * (1 - at(t, 3.2, 3.45)), 12); // 贴着帆面打过去的侧光：坑边亮、坑里黑
      const f = n.point('face'); c.light(0, f.clone().add(V(-1.0, 0.75, 0.75)), 0xeef3ff, 3.4 * cl, 5); c.light(1, onShip(S1, [HP[0] + 1.15, HP[1] + 0.75, SZ + 0.30 - dent], l1), 0xcfe0ff, 2.6 * cl, 4); } // 右上这盏贴着坑壁扫过去，褶子一道亮一道黑
    // —— 顶视：棍子尖上那只猴
    if (t > 5.9) {
      const Hy = 2437, F = V(0.12, Hy, 102.5), up = V(0.22, 0.42, -0.88).normalize(); c.fx('ruyi', { from: F.clone().addScaledVector(up, -60), to: F, thick: 5 });
      w.at(F).face(-90).tilt([0, 0, -58]).pose('squat'); for (const q of ['L', 'R']) w.arm(q, { space: 'head', p: [0.62, -0.72, 0.62], pole: [0.8, -1, 0.2], fingers: [-0.2, 0.9, 0.1], palm: [-0.9, 0.1, 0], hand: 'fist' });
      w.head({ yaw: 16 * Math.sin(t * 1.3), roll: 8 }).tail({ lift: 20, curl: 60, side: 50 * Math.sin(t * 2.2) }); heart(c, w, 1.3, 0.5); c.light(0, [2.5, Hy + 4, 99], 0xe6efff, 9, 14); c.light(1, [-3, Hy + 2, 104], 0xfff0d0, 5, 10);
    }
    c.post({ mblur: lerp(0.65, 0.06, cl), /* 凑近看脸时镜头跟着帆一起晃，运动模糊按机位算会把跟得稳稳的脸也抹花 */ exposure: lerp(lerp(1.0, 1.05, e0), 1.0, pt), con: lerp(1.3, 1.22, e0), ca: lerp(0.12, 0, pt) });
  },

  // 5-3　天兵大胜（5.9 秒，机位钉死）　看哪里：仙官的笔和脸 → 他身后 → 脚边倒下的轮子 → 仙官的脸
  // 0.0–A.end 仙官坐在军鼓上，一笔一笔写得极稳，嘴里念着「此战，天兵大胜」。前景干干净净
  // 1.15 起   他身后那排黑船从左到右一艘接一艘地倒，隔 0.25 秒：船头的灯先晃一下，再划一道弧落下去。他头也不抬
  // 念完“胜”  收笔，低头，对着墨迹吹一口气（把“大胜”两个字吹干）。就在这时候：
  // 3.1       一只风火轮从左边滚进来，绕着他的脚打圈，越滚越歪；4.5 躺平，冒烟
  // 4.6       他抬眼往旁边瞟了一下，又低回去，假装没看见，接着写
  // 5.0       靠轮子的那只脚往里挪了一寸。眼睛没离开簿子
  '5-3': (t, u, c) => {
    const A = c.line(0), D = V(...DECK), fin = A.end - 0.05, blow = win(t, fin + 0.3, fin + 1.25, 0.22, 0.3), puff = win(t, fin + 0.5, fin + 1.1, 0.1, 0.2), re = 4.92, done = at(t, fin, fin + 0.35, 'io') * (1 - at(t, re - 0.3, re, 'io')), hu = kf(t, [[2.98, 0], [3.42, 0.34, 'lin'], [4.18, 0.74, 'lin'], [4.52, 0.94, 'lin'], [4.9, 1, 'lin']]), mv = at(t, 5.0, 5.2, 'out'), pk = win(t, 4.56, 4.92, 0.12, 0.14);
    moon(c.set('jianzhen', { deck: true, layers: [0, 3], front: -5, kind: 'plane', dir: [1, 0], center: [0, -170], W: kf(t, [[-1, -190], [1.15, -105, 'lin'], [5.9, 150, 'lin']]), width: 34, rowDelay: 0.35, trail: 5, ang: 62, lamp: 0.05, flash: 0.8, after: 0.35 }), 0.6);
    c.cam([D.x + 0.3, D.y + 1.05, D.z + 5.6], [D.x + 0.2, D.y + 0.72, D.z], 19).clip(0.3, 6000).focus(5.6, 0.07); c.vol('sea', SEA); c.fog({ col: 0x080f1c, sun: [0.52, 0.66, 0.86], dens: 0.0026 }); c.post({ con: 1.2 });
    c.fx('a5_wu', { pos: [D.x, D.y, D.z - 460], col: [0.150, 0.205, 0.290], y: D.y }); c.fx('a5_pai', { o: [D.x + 0.8, D.y - 6.2, D.z - 112], gap: 10.6, t, t0: 1.15, dt: 0.25 }); // 天提亮，前头单放一排黑船：缩成手机大小也看得出“正在倒”
    const w = taibai(c).at(D.x, D.y, D.z - 0.3).face(6).write(t < fin ? t : fin + Math.max(0, t - re)).pose({ hips: [0, -0.415, -0.05], legL: { p: [lerp(0.16, 0.03, mv), 0.07 * Math.sin(Math.PI * mv), lerp(0.52, 0.42, mv)], pole: [0.3, 0.3, 1], foot: [0, lerp(26, 4, mv)] }, legR: { p: [0.06, 0, 0.44], pole: [0.3, 0.3, 1], foot: [0, 14] } });
    // 收笔：笔尖离纸往旁边一让；吹的时候簿子抬起来凑近嘴
    if (done > 0) w.arm('R', { p: [0.3, 0.05, 0.4], space: 'mid', pole: [1, -0.4, 0], fingers: [-0.5, 0.35, 0.6], palm: [-0.35, -0.72, 0.4], hand: 'pinch' }, done).arm('L', { p: [0.03, -0.13, 0.5], space: 'mid', pole: [1, -0.8, 0], fingers: [-0.35, 0.72, 0.55], palm: [-0.05, 0.6, -0.8], hand: 'palm' }, blow);
    w.mood('体面', 0.8); c.say(w, '太白金星', 0.75, 0.35); w.head({ pitch: 12 * blow - 5 * done * (1 - blow), yaw: 3 * Math.sin(t * 1.1) * (1 - done) + 5 * blow + 9 * pk }); if (blow > 0) w.expr({ pucker: 0.95, open: 0.1, brow: 0.5, smile: 0, squint: 0.2 }, Math.max(0.5 * blow, puff));
    const bk = w.point('handL'); w.gaze(pk > 0.5 ? V(D.x + 0.6, D.y + 0.1, D.z + 0.7) : bk, pk > 0.5 ? 0.12 : 0.3); if (pk > 0) w.mood('装没看见', pk);
    if (puff > 0) { const m = w.point('jaw'); c.fx('emitter', { key: 'chui', at: fin + 0.5, burst: true, pos: [m.x + 0.02, m.y - 0.03, m.z + 0.14], dir: [0.05, -0.7, 0.7], n: 26, cone: 12, speed: [0.5, 0.9], drag: 2.5, life: [0.35, 0.7], sprite: 'smoke', add: 0, lit: 0.8, colors: [0xdfe6f2, 0xb8c4d8], size: [0.012, 0.03], grow: [0.5, 1, 1.8], fade: [0.2, 0.6], k: 0.22 }); }
    const hl = c.fx('huolun', { path: { from: [D.x - 3.1, D.y, D.z + 1.25], feet: [D.x + 0.5, D.y, D.z + 0.62], R: 0.42, turns: 1.8, u: hu }, r: 0.27, flame: 0.5 * (1 - smooth((hu - 0.6) / 0.32)) }), sm = smooth((hu - 0.88) / 0.1); hl.root.visible = t > 2.9; c.light(1, hl.center, 0xffe6b0, t > 2.9 ? 1.6 * (1 - at(hu, 0.6, 0.92)) : 0, 3);
    if (sm > 0) c.fx('emitter', { key: 'yan', pos: [hl.center.x, hl.center.y + 0.05, hl.center.z], dir: [0.1, 1, 0], shape: 'disc', area: 0.03, n: 46, life: [1.6, 2.6], speed: [0.28, 0.42], cone: 4, grav: -0.1, drag: 0.2, curl: 0.1, curlF: 2.2, curlS: 0.5, sprite: 'smoke', add: 0, lit: 0.9, colors: [0xd8dce6, 0xb8bec8], size: [0.05, 0.1], grow: [0.35, 1, 2.4], fade: [0.15, 0.7], k: 0.6 * sm, order: 12 });
    c.light(0, [D.x + 1.5, D.y + 2, D.z + 1.6], 0xe8f0ff, 17, 8); c.shadow([D.x, D.y + 0.8, D.z], 5.5); c.shake(0.012 * (hit(t, 1.5, 5) + hit(t, 2.6, 5) + hit(t, 3.9, 5)));
  },
  // 5-4　一根手指（7.1 秒）　看哪里：倒过来的船头 → 指尖 → 靴子边的头盔 → 他的脸
  // 0.0–1.8   镜头被倒塌的船阵追着往后退，浪头的灯一排排亮起来又斜过去，最后一艘劈头盖脸压下来
  // 1.05–1.8  镜头一路往龙头底下扎，龙头始终在画面里
  // 1.8       嗒。一根食指顶住龙下颌的木头。木屑迸了一圈。全停了，远处的灯一下子暗下去，只剩他身后一团亮雾
  // 2.0–3.3   机位钉住不动。一顶头盔从右前方滚过画面，碰到靴尖，转两圈，躺下。细犬坐得比谁都直，只斜了它一眼
  // 3.3–4.2   推到跟前：他的脸、指尖、龙下颌、一排獠牙还在头顶上；狗在画面左下角。此后一直极慢地往他脸上推
  // 4.0       「谁让你们，站这么齐的。」他不转头。他看的不是船，是镜头身后很远的那一点金光
  // 4.77–5.77 逗号里：龙头猛地往下沉了十来厘米，几片刨花打着旋落在他肩上，就停在那儿；他照样说话，手指把它又托了回去，眼睛往肩上溜了一下
  // 5.3–6.3   狗仰起头，打了个大哈欠
  // “这么齐的” 一边眉毛抬一下
  // 说完      嘴角起了一点点，只有左边
  '5-4': (t, u, c) => {
    const A = c.line(0), ts = 1.8, x = t - ts, sk = A.at + 0.77, dn = at(t, sk, sk + 0.17, 'in') * (1 - at(t, sk + 0.42, sk + 1.0, 'back')), sink = (x > 0 ? 0.8 * Math.exp(-x * 5) * Math.sin(Math.min(x * 9, Math.PI)) : 0) + 2.5 * dn + 0.06 * wob(t * 3.1, 7) * at(x, 0.5, 1.2);
    const lean = kf(t, [[0.7, 0], [ts, REST, 'in3']]) + 0.15 * sink, th = lean * DEG, F = x < 0 ? V(...FINGER) : V(FINGER[0], LAST[1] + BEAK[1] * Math.cos(th) - BEAK[2] * Math.sin(th), LAST[2] + BEAK[2] * Math.cos(th) + BEAK[1] * Math.sin(th)), Q = V(...PIER), hush = at(t, ts - 0.05, ts + 0.7); // sink：下颌比顶住的那一刻低了几寸（1 = 五厘米），手跟着它走
    moon(c.set('jianzhen', { hero: [LAST[0] + CHIN[0], LAST[1] + CHIN[1], LAST[2] + CHIN[2]], bare: true, pierMatte: 0.75 * at(t, 3.25, Math.max(4.1, A.at + 0.1), 'io'), heroLean: lean, heroLamp: lerp(0.24, 0.08, at(t, 2.4, 3.8)), heroDir: [0, 1], pier: true, hook: [-1.6, 6.6, 5.6], layers: [0, 6], front: 0, kind: 'plane', dir: [0, 1], center: [0, 0], W: kf(t, [[-0.5, -330], [1.45, 10, 'lin'], [6, 700, 'lin']]), width: 80, trail: 16, ang: 62, lamp: lerp(1, 0.3, hush), dull: lerp(0.3, 0.8, hush), flash: 2.4 * (1 - hush), after: 0.35, swing: x < 0 ? [-lean * 0.35, 0] : [26 * Math.exp(-x * 0.75) * Math.cos(x * 4.2) - REST * 0.35 * Math.exp(-x * 4), 7 * Math.exp(-x * 0.6) * Math.sin(x * 3.3)] }), lerp(0.8, 0.5, hush));
    // 机位：越过船阵往后退 → 停在指尖前 → 沉到地面 → 慢慢摇上来
    const a = lean * DEG, KO = [0, 11.34, 14.93], head = V(LAST[0], LAST[1] + KO[1] * Math.cos(a) - KO[2] * Math.sin(a), LAST[2] + KO[2] * Math.cos(a) + KO[1] * Math.sin(a)); // head：龙头正中此刻在哪儿（精模船放大一倍半以后）
    const q = (x, y, z) => V(Q.x + x, Q.y + y, Q.z + z), hold = q(2.6, 0.2, 5.6), holdL = q(0.9, 2.5, -0.6), nearA = q(1.60, 0.98, 2.72), nearB = q(1.02, 1.40, 1.55), cr2 = kf(t, [[4.1, 0], [5.4, 0.12, 'lin'], [c.dur + 0.1, 1, 'io']]), nearL = q(0.12, 1.62, -0.05).lerp(q(0.31, 2.06, -0.05), cr2), k0 = at(t, 1.0, ts, 'io'), up = at(t, 3.25, Math.max(4.1, A.at + 0.1), 'io'), cr = at(t, ts, 3.6);
    const p = path([[12, 84, -170], [9, 88, -50], [5, 82, 36], [2.4, 64, 74]])(at(t, -0.3, 1.05, 'out')).lerp(hold, k0).lerp(q(2.45, 0.19, 5.2), cr).lerp(nearA.clone().lerp(nearB, cr2), up), l = path([[12, 84, -170], [9, 88, -50], [5, 82, 36], [2.4, 64, 74]])(at(t, -0.3, 1.05, 'out')).add(V(-3, -4, -40)).lerp(head, at(t, 0.35, 0.95)).lerp(holdL, at(t, 1.35, ts, 'io')).lerp(nearL, up);
    c.cam(p, l, lerp(kf(t, [[1.0, 46], [ts, 50, 'io']]) - 2.5 * (x > 0 ? hit(t, ts, 5) : 0), lerp(44, 38, cr2), up)).clip(0.08, 6000).shake(0.11 * hit(t, ts, 7) + 0.012 * hit(t, sk + 0.16, 9)); c.vol('sea', SEA);
    // 人：手腕在指尖正下方，指头朝上；顶上的一瞬胳膊沉一点再撑回去。除此以外一动不动
    const e = c.actor('erlang').at(...PIER).face(20).pose('stand').alive({ breathe: 0.5, drift: 0.5, blink: 0 }), give = 0.05 * hit(t, ts, 5) + 0.012 * Math.max(0, sink), look = win(t, sk + 0.5, sk + 1.1, 0.12, 0.2), dry = at(t, A.end + 0.05, A.end + 0.4);
    e.handBehind('R').arm('L', { p: [F.x - 0.045, F.y - 0.185, F.z + 0.03], space: 'world', pole: [1, -0.2, 0.3], fingers: [-0.06, 1, -0.2], palm: [0.15, -0.2, -1], hand: [50, 26, 42, -4, 3, 74, 78, 0] }).hips([0.02, -give, 0]).mood('审视', 0.7).eye3(0).gaze(V(Q.x + 9, Q.y + 3, Q.z + 60), 0.5).eyes({ yaw: -26 * look, pitch: 14 * look }).expr({ smile: 0.10 + 0.45 * dry, lid: 0.20 - 0.08 * dry, wide: 0.10, squint: 0.15 * dn, blink: Math.max(blink(t, 3.55), blink(t, sk + 0.2, 0.2), blink(t, A.end + 0.12, 0.2)) }); mei(e, { R: 0.95 * at(t, A.at + 0.60 * A.dur, A.at + 0.60 * A.dur + 0.14, 'out') * (1 - at(t, A.end + 0.35, A.end + 0.8)) }); /* “这么齐的”：一边眉毛抬一下 */ c.say(e, '二郎神', 0.8, 0); e.head({ roll: -3 - 2.5 * dry - 2 * dn, pitch: 1 + 4 * dn, yaw: -2 * dry - 5 * look });
    const g = c.actor('xiaotian').at(Q.x - 0.70, Q.y, Q.z + 0.42).face(16).pose('sit').mood('冷').coldEye(1), sd = win(t, 2.95, 4.1, 0.3, 0.4), ya = sk + 0.52, yw = win(t, ya, ya + 1.0, 0.4, 0.28); g.lookSide(0.3 * sd).head({ pitch: -46 * yw, yaw: -14 * at(t, ya - 0.15, ya + 0.3) * (1 - at(t, ya + 0.85, ya + 1.2)), roll: 6 * yw }).expr({ open: 1.5 * yw, lid: 0.36 + 0.64 * yw }).ears({ fwd: 0.5 - 0.7 * yw }); c.fx('a5_zui', { dog: g, k: yw }); // 船往下沉的时候它连眼皮都没抬；等他托回去了，它打了个哈欠
    // 头盔：右边画外砸在石台上弹一下，侧着滚过来，碰到靴尖，打着转躺平
    if (t > ts + 0.05) {
      const B = V(Q.x + 0.42, Q.y, Q.z + 0.42), u1 = clamp((t - 2.0) / 0.98), s1 = 1 - (1 - u1) ** 1.5, X = lerp(3.5, 0, s1), Z = lerp(2.9, 0, s1), r = 0.157, /* 从镜头右前方滚进来，斜着穿过前景 */ sp = clamp((t - 2.98) / 1.25), up1 = 1 - at(t, 3.0, 3.35, 'in'), wb = up1 > 0 ? 0 : 0.26 * (1 - sp) ** 1.4, ph = 26 * (sp - 0.36 * sp * sp), bounce = 0.35 * Math.abs(Math.cos(Math.min(1, u1 / 0.42) * Math.PI * 1.5)) * (1 - clamp(u1 / 0.42)) ** 1.3;
      // 滚：盔口立着（轴水平），倒：轴转到竖直，盔口朝下，边打转边晃
      const til = up1 * (Math.PI / 2 - 0.12) + wb, q = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), -0.69 + (1 - up1) * ph * 0.35).multiply(new THREE.Quaternion().setFromAxisAngle(V(Math.cos(ph * (up1 > 0 ? 0 : 1)), 0, Math.sin(ph * (up1 > 0 ? 0 : 1))), til)).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), -Math.hypot(X, Z) / r + 0.4));
      c.fx('a5_kui', { pos: V(B.x + X + 0.16 * hit(t, 2.98, 6) * 0.2, B.y + bounce + r * Math.sin(Math.min(Math.PI / 2, til)) + 0.006, B.z + Z), q });
    }
    if (x > 0 && x < 2.6) { // 灰尘被震开一圈：薄灰贴着喙尖的切面往外荡，外加一圈冷白的气环
      c.fx('emitter', { key: 'quan', burst: true, at: ts, pos: FINGER, dir: [0, 0.82, 0.57], shape: 'ring', area: 0.05, n: 260, cone: 4, radial: 1, speed: [0.7, 2.5], drag: 2.4, life: [0.6, 1.9], sprite: 'smoke', add: 0, lit: 0.9, colors: [0xa8b6d0, 0x74839e], size: [0.018, 0.07], grow: [0.4, 1, 2.0], fade: [0.03, 0.75], curl: 0.12, curlF: 3, noise: [2.4, 0.7, 0.6], k: 0.2 });
      c.fx('emitter', { key: 'sha', burst: true, at: ts, pos: FINGER, dir: [0, -1, 0.2], shape: 'ball', area: 0.06, n: 220, cone: 80, speed: [0.3, 2.2], drag: 0.8, grav: 2.2, life: [0.8, 2.2], sprite: 'dot', add: 0, lit: 1, colors: [0xd8e0ec, 0x8c98ac], size: [0.004, 0.012], fade: [0.02, 0.7] });
      c.fx('shock', { key: 'huan', at: ts, pos: FINGER, dir: [0, 0.82, 0.57], r: 0.9, dur: 0.8, hot: 0xffffff, mid: 0xbcd4ff, edge: 0x6a90d0, int: 0.3, flash: 0.04, punch: 0 });
    }
    if (x > 0) { // 迸开的木屑；身后那团亮雾，把指尖和龙下颌剪出来；沉那一寸时掉下来的碎木渣，几片停在他肩上
      if (x < 2.6) c.fx('emitter', { key: 'mu', burst: true, at: ts, pos: F, dir: [0, 0.5, 0.8], shape: 'ring', area: 0.05, n: 90, cone: 40, radial: 0.8, speed: [1.2, 4.6], drag: 1.1, grav: 6, life: [0.7, 1.6], sprite: 'flake', add: 0, lit: 1, colors: [0xeaf1fb, 0xa9b8cc], size: [0.014, 0.046], stretch: 0.02, spin: 4, fade: [0.02, 0.4], floor: Q.y, bounce: 0.2 });
      { const st = at(x, 0, 0.07, 'out'), pr = 0.55 * Math.exp(-x * 1.6) + 0.35 + 0.5 * dn; c.fx('a5_lie', { pos: F, k: st, c: 1.1 * pr }); c.fx('emitter', { key: 'li', pos: F, sprite: 'glow', n: 2, exact: true, area: 0.004, speed: [0, 0], life: [2, 3], fade: [0.3, 0.3], grow: [1, 1, 1], size: [lerp(0.42, 0.18, up), lerp(0.48, 0.22, up)], colors: [0xe6f0ff, 0xc4d8ff, 0x9cbcf0], int: 0.85 * pr * st }); } // 受力的那一小圈：新木刺翘着，边上一点冷亮
      c.fx('emitter', { key: 'wu', pos: [Q.x - 1.6, Q.y + 2.6, Q.z - 9], sprite: 'glow', n: 2, exact: true, area: 0.01, speed: [0, 0], life: [2, 3], fade: [0.3, 0.3], grow: [1, 1, 1], size: [9, 10], colors: [0xb4ccf4, 0x9cb8e8, 0x86a4dc], int: 0.42 * at(x, 0, 0.12) });
      if (t > sk) c.fx('emitter', { key: 'zha', burst: true, at: sk + 0.02, over: 0.5, pos: [F.x - 0.2, F.y + 0.7, F.z + 0.05], shape: 'box', area: [0.7, 0.2, 0.3], n: 34, speed: [0, 0.2], grav: 5, life: [1.0, 1.8], sprite: 'flake', add: 0, lit: 1, colors: [0xe8dcc0, 0xb8a888], size: [0.008, 0.02], spin: 3, fade: [0.05, 0.3] });
      if (t > sk) { const a = e.point('armR'); c.fx('a5_bao', { at: sk + 0.13, t, to: [[-0.015, 0.082, 0.045], [0.045, 0.092, 0.015], [-0.055, 0.060, 0.03], [0.02, 0.088, 0.075], [-0.03, 0.078, -0.01], [0.075, 0.095, 0.05]].map(([X, Y, Z]) => V(a.x + X, a.y + Y, a.z + Z)) }); }
    }
    c.fill({ int: 0.12 }); c.hemi({ int: 0.2 }); c.shadow([Q.x + 0.4, Q.y + 1.6, Q.z + 0.4], 6); if (t > 1.9) c.focus(F.clone().lerp(V(Q.x, Q.y + 1.7, Q.z + 0.15), up).distanceTo(p), 0.14 * at(t, 1.9, 2.4)); c.fog({ col: 0x070d18, sun: [lerp(0.4, 0.22, hush), lerp(0.5, 0.31, hush), lerp(0.66, 0.46, hush)], dens: lerp(0.0019, 0.0032, k0) }); c.post({ con: 1.28 }); c.light(1, [Q.x - 1.3, Q.y + 3.7, Q.z - 2.4], 0xdce8ff, lerp(6, 3.2, up), 9); c.env('zhen', lerp(0.6, 0.28, up)); c.light(0, q(-1.5, 2.75, 1.35).lerp(e.point('face').clone().add(V(-0.24, 0.17, 0.37)), up), 0xe4eeff, lerp(13, 7.0, up), lerp(6, 0.62, up)); // 冷白的光从左上方来。推近以后只跟着脸走，够不着肩甲和胸甲：第一眼是脸，不是肩膀
    c.light(2, q(2.2, 1.7, 2.4).lerp(q(-1.30, 1.35, 1.05), up), up < 0.5 ? 0xffe2ac : 0xd4e4ff, up < 0.5 ? 2.6 * (1 - 2 * up) : 13 * (2 * up - 1), up < 0.5 ? 6 : 1.25); // 定场时是远处那点金光；推近以后挪到狗的侧后，给它勾一道冷边
  },
  // 5-5　一场舞（8.5 秒，没有台词）　看哪里：悟空的坏笑 → 满天两只大星兽 → 碎开以后，找不到了
  // 0.00–0.70 船底上面对面站着，身后还是 5-4 那片夜空。二郎神天眼睁开一线，颜色被抽走；悟空歪头看看，咧嘴，挤一下眼
  // 0.70–1.75 一蹬腿，人散成一把金星蹿上天；二郎神原地化银，追上去。镜头仰起来，张开
  // 1.70–3.00 雀与鹰：鹰敛翅俯冲，2.28 伸爪抓空，雀往上一蹿，喳
  // 3.00      松开，漂一下，收拢：鱼与鹭。4.16 鹭一嘴下去，鱼拧身，尾巴扇了它一脸
  // 5.00      蛇与鹤：6.00 啄空，6.66 又啄空，蛇晃着脑袋吐舌头
  // 7.00      鹤第三下扑上去，咬到的一瞬蛇碎了。7.3 鹤往左看看，往右看看，自己也散了。8.0 起只剩一天繁星，空着：谁也找不出来
  '5-5': (t, u, c) => {
    const d = dance(t), s = c.set('xingzuo', { gold: d.gold, silver: d.silver, field: d.field, ships: 1 - 0.7 * at(t, 0.6, 1.4), boats: t > 1.0 }), ye = 1 - at(t, 0.86, 1.34, 'io'), open = at(t, 0.74, 1.8, 'io3'), sk = sky2w(0, kf(t, [[2.4, 46], [3.4, 34], [5.0, 34], [5.6, 24]]));
    const L = V(0.22, 2.86, -18).lerp(V(0, 9, -26), at(t, 0.74, 1.05)).lerp(sk, open); c.cam(SKY.EYE, L, lerp(8, 54, open), d.roll).hand(0.012, 0.4).clip(1, 3000);
    const w = wk(c), e = c.actor('erlang'), go = at(t, 0.6, 0.72, 'in'), cr = win(t, 0.5, 0.74, 0.12, 0.1);
    w.at(-1.0, 1.72, -18).face(38).floor(1.72).pose('relaxed').pose({ hips: [0.06, -0.06, 0], lean: [-2, 8, -5], armL: { p: [0.36, -0.5, 0.06], pole: [1, 0, -0.5], hand: 'fist' }, armR: { p: [0.3, -0.62, 0.16], pole: [1, 0, -0.4], hand: 'relax' } }).pose({ hips: [0, -0.4, -0.05], lean: [16, 0, 0] }, cr).hop(t, 0.68, 1.42, 1.6).mood('得意', 1).mood('坏笑', at(t, 0.14, 0.3)).wink('R', win(t, 0.36, 0.64, 0.07)).head({ roll: 12 * at(t, 0.02, 0.26), yaw: -16 * at(t, 0.2, 0.36) }).gaze(e.at(1.35, 1.72, -18).face(-66).point('eye'), 0.7);
    w.hold('staff', 'R', { mode: 'back' }); heart(c, w, 0.12 * (1 - go), 0.13);
    e.floor(1.72).pose('neutral').handBehind('L').mood('冷').eye3(at(t, 0.05, 0.35), 1).gaze(w.point('eye')).alive(0.4);
    w.dissolve(at(t, 0.66, 1.24)); e.dissolve(at(t, 0.78, 1.42), [0.8, 1.6, 3]); if (t > 1.27) w.root.visible = false; if (t > 1.44) e.root.visible = false;
    c.light(0, V(0.1, 3.35, -16.9), 0xd8e8ff, 3.2 * (1 - open), 6); c.light(1, V(-1.6, 3.2, -19), 0xffe9c0, 3 * (1 - open), 5); c.light(2, V(2.1, 3.9, -19), 0xbfd8ff, 5 * (1 - open), 6);
    if (ye > 0.002) { c.fx('a5_ye', { k: ye }); c.fog({ col: 0x1a2a44, dens: 0.0009 }); c.key({ dir: [0.9, 0.5, -0.35], int: 3.4 }); if (t < 0.9) c.focus(18.1, 0.13 * (1 - at(t, 0.7, 0.88))); } // 头一秒多：天空还是 5-4 那一片，远处两艘船虚着；仰起头来它就散了，1.4 秒以后全是原来的样子
    c.post({ sat: kf(t, [[0, 1.05], [0.12, 1.05], [0.42, 0.78], [0.8, 0.8], [1.6, 1.05]]) }); c.shadow([0, 2.6, -18], 4);
  },
  // 5-6　那颗在笑（7.8 秒）　看哪里：灯塔一样的光 → 右上角抖了一下的星 → 二郎神一动不动的后脑勺 → 那颗星
  // 0.0–2.15  天眼的光从左往右扫。1.62 扫过右上角，那颗星被晃了一下，一哆嗦，亮了一倍，赶紧绷住
  // 2.15–2.5  光停住。静。满天星都装作没事
  // 2.5–3.25  光慢慢移回来，镜头推到二郎神身后，停在它身上。它一动不敢动，可是憋得比旁边的都大一圈，还有点发金
  // 3.58      又抖一下，急停
  // 4.0       「那颗，在笑。」他从头到尾没动过
  // “在笑”     它开始抖：抖，停；抖，停；越抖越急，最后一下最大
  // 6.52–6.98 屏住。一点都不动了
  // 6.98      “噗”。漏出一口金气，0.12 秒后炸开，金光涌满画面，早早切走，接 5-7
  '5-6': (t, u, c) => {
    const A = c.line(0), tq = 1.62, ts = 2.15, tr = A.at - 0.42, g0 = A.end - 0.42, gE = g0 + giggle.dur, pf = Math.min(gE + 0.46, c.dur - 0.8), push = at(t, 2.45, A.at - 0.3, 'io'), late = at(t, A.end - 0.2, pf, 'io');
    const back = at(t, 2.5, 3.25, 'io'), to = [lerp(t < ts ? lerp(-330, 306, at(t, -0.5, ts, 'io')) : 306 + 6 * at(t, ts, ts + 0.15, 'out'), HIDE[0], back), lerp(HIDE[1] + 6 - 46 * (1 - at(t, -0.5, 1.6)), HIDE[1], back)];
    const one = (a) => (t > a && t < a + 0.32 ? giggle(t, a) : 0), e1 = t > tq && t < tq + 0.32 ? giggle.env(t, tq) / 0.45 : 0, e2 = t > tr && t < tr + 0.32 ? giggle.env(t, tr) / 0.45 : 0, q2 = giggle(t, g0), en = giggle.env(t, g0), full = at(t, gE - 0.3, pf, 'in');
    const amp = 14 * one(tq) + 7 * one(tr) + 5.2 * q2, warm = 0.3 * at(t, 2.9, 3.5) + 0.35 * at(t, g0, gE), s = c.set('xingzuo', { field: 1, ships: 0.35, hide: t < pf + 0.12 ? 1 : 0, shiver: { x: amp, y: 0.45 * amp + 1.4 * en, k: clamp(0.55 * e1 + 0.5 * e2 + warm + 0.5 * en + 0.3 * full, 0, 1.4), s: 1.25 + 2.0 * e1 + 0.95 * push + 0.5 * late + 0.5 * full }, beam: { from: [0, 3.6, -18.2], to, k: lerp(0.95, 0.5, push) * (1 - at(t, pf, pf + 0.12)) } });
    // 机位：先是他和满天星；再落到他脑后、压低，仰着看——后脑勺在左下，那颗星在右上，一个框里装下两个人
    const E = V(0, 1.72, -18), star = sky2w(HIDE[0], HIDE[1], -30), H = V(0, 3.55, -18), D = star.clone().sub(H).normalize(), yS = Math.atan2(D.x, -D.z), pS = Math.asin(D.y), ray = (y, p) => V(Math.sin(y) * Math.cos(p), Math.sin(p), -Math.cos(y) * Math.cos(p));
    const P = V(0, 3, 0).lerp(H.clone().addScaledVector(ray(yS - 0.33, pS - 0.15), -3.5), push), Y = lerp(0, yS - lerp(0.15, 0.11, late), push), X = lerp(SKY.PITCH, pS - lerp(0.075, 0.055, late), push);
    c.cam(P, P.clone().addScaledVector(ray(Y, X), 100), lerp(lerp(45, 24, push), 20, late)).hand(0.006, 0.4).clip(0.3, 3000);
    const e = c.actor('erlang').at(E).face(158).floor(1.72).pose('neutral').handBehind('L').alive(0).head({ pitch: -20, yaw: -26 }).eye3(1, 0.7); c.say(e, '二郎神', 0.8, 0);
    c.actor('xiaotian').at(-0.92, 1.72, -17.75).face(168).pose('sit').mood('冷').head({ pitch: -26, yaw: -22 * at(t, 1.9, 2.5) - 6 }).ears({ fwd: 0.3 + 0.5 * at(t, tq, tq + 0.25) }).alive(0); // 坐在他脚边，跟着一起抬头
    // 噗：先漏一口气，再兜不住
    if (t > pf - 0.05) {
      const B = at(t, pf + 0.1, c.dur - 0.05, 'in'); c.fx('emitter', { key: 'pu', pos: star, at: pf, burst: true, n: 26, shape: 'point', dir: [-0.5, -0.5, 0.7], cone: 24, speed: [60, 130], drag: 2, life: [0.25, 0.5], size: [2, 6], sprite: 'glow', colors: [0xfff3d0, 0xffdc90, 0xc89a4a], int: 3 });
      c.fx('emitter', { key: 'bang', pos: star, at: pf + 0.12, burst: true, n: 420, shape: 'point', cone: 180, speed: [60, 620], drag: 1.2, life: [0.5, 1.1], size: [1.2, 5], sprite: 'glow', colors: [0xffffff, 0xffe6a8, 0xd9a441], int: 6 });
      c.fx('rays2d', { pos: star, r: 40 + 420 * B, freq: 11, int: 2.2 * at(t, pf + 0.1, pf + 0.25), col: 'gold' }); c.fx('emitter', { key: 'glow', pos: star, sprite: 'glow', n: 2, exact: true, area: 0.01, speed: [0, 0], life: [2, 3], fade: [0.3, 0.3], grow: [1, 1, 1], size: [60 + 700 * B, 60 + 700 * B], colors: [0xfff4d4, 0xffe9a8, 0xffe08c], int: 4.2 * at(t, pf + 0.08, pf + 0.2) }); c.flash(0.9 * at(t, c.dur - 0.2, c.dur, 'in'), [1, 0.76, 0.32]); c.light(0, V(1.6, 4.6, -19.5), 0xffe0a0, 14 * at(t, pf + 0.1, pf + 0.4), 9);
    }
    c.shadow([0, 2.6, -18], 3); c.post({ sat: 1 + 0.3 * at(t, pf, pf + 0.4) });
  },
};
export default ACT;
