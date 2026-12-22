// 悟空的披挂：头冠、甲胄、衣服、围巾、翎子、官帽、桃核、金箍棒。归“悟空·装”。
// wukong.js 调用 gear(stage, { J, body, H, HD })，把返回值并进真身的 def：
//   { geos, mats, parts, strands, cloths, props, sockets, looks:{ shihou, dasheng, bagua, lu }, body, setup(w) }
// 别的布景要用定海神针，直接 import { makeRuyi } 或 c.fx('ruyi', {…})。
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { mat, mesh } from '../engine/mat.js';
import { fur } from '../engine/fur.js';
import { defineFx } from '../engine/registry.js';
import { decodeMesh } from '../lib/meshbin.js';
import { clamp, lerp, smooth } from '../lib/util.js';
import { INDEX } from '../lib/skeleton.js';
import * as K from './kit.js';
import bin from '../assets/mesh/wukong_gear.bin';
import { ZHU_GLSL, YUNLEI, zhuTex } from '../sets/kit/dinghai.js';
import { pitWhole, pitMat } from '../sets/kit/peachsprout.js';
import { Zhiduo, Dun } from './zhiduo.js';
import { lite } from '../engine/passes.js';

const D = Math.PI / 180, F = (x) => ({ value: x }), V2 = (a) => new THREE.Vector2(a[0], a[1]);
const ss = (a, b, x) => smooth(clamp((x - a) / (b - a)));

// ═══════════════════════════════════════════════════════════ 如意金箍棒
// 三个网格同一个材质：棍身是单位圆柱，两头金箍以半径为单位建模，所以怎么拉长加粗，箍都不变形。
// 云纹按“绕一圈几朵”铺，粗到十米时再叠上更细的几层，每层离远了自己淡掉。
const RUYI = {
  decl: ZHU_GLSL + YUNLEI + `uniform sampler2D uZhu; uniform vec4 uSz; uniform vec4 uRk; /* uSz: 半径, 长, 流光, 金 0..1   uRk: 热, 花纹沿轴平移（米）, 0, 0 */
float cloudy(vec2 q, float px, float f){ return yunwen(q)*(1.-smoothstep(.1,.32,px*f)); }`,
  surf: `float R=uSz.x, cap=bk.z; vec3 pm=cap>.5?p*R:vec3(p.x*R,p.y*uSz.y,p.z*R); float px=length(fwidth(pm)); float a=atan(p.x,p.z+1e-6)/6.2831853; float C=6.2831853*R;
    float n1=5., f1=n1/C; vec2 q=vec2(a*n1,pm.y*f1*1.05); float big=smoothstep(.06,.14,R); /* 粗到成了柱子，就换成定海神针那一套铸纹（与 2-2 同一张浮雕） */
    vec3 cy=vec3(cos(a*6.2831853),pm.y/R,sin(a*6.2831853));
    /* 棍身按高铺，箍身按箍上的位置铺；坐标先选好，只取一次图 */ float v0=(pm.y+uRk.y)/R, zw, zk; vec2 zd; capUv(uv.y,zw,zd,zk); if(cap<.5||cap>1.5){ zk=1.; zw=v0*${(12/6.283185307).toFixed(6)}; } vec2 vd=vec2(dFdx(v0),dFdy(v0))*${(12/6.283185307).toFixed(6)}; vec4 z=zhuK(uZhu,vec3(p.x,0.,p.z),zw,(cap<.5||cap>1.5)?vd:zd,zk); float kz=(length(dFdx(pm))+length(dFdy(pm)))/(length(dFdx(p))+length(dFdy(p))+1e-12);
    float c1=cloudy(q,px,f1)*(1.-big), c2=cloudy(q*4.+vec2(0.,.37),px,f1*4.)*(1.-big);
    float g=vnoise(vec3(cos(a*6.2831853)*3.,sin(a*6.2831853)*3.,pm.y*f1*1.7)), g2=vnoise(vec3(p.xz*17.,pm.y/R*5.)), gr=vnoise(vec3(p.xz*60.,pm.y/R*1.5));
    float hot=uRk.x; vec3 gold=vec3(.62,.4,.105);
    if(cap<.5||cap>1.5){
      /* 细棍：乌铁一身，只在正中一段嵌细云雷纹，两头各一道细金线收住。纹是嵌平的，不起凹凸；离远了自己淡掉，剩一根黑、两头金 */
      float ym=abs(pm.y), mz=min(uSz.y*.17,13.*R), en=smoothstep(mz+.05*R,mz-.05*R,ym), f3=2.36/C, w3=px/R; vec2 hq=vec2(a*2.,pm.y*f3); /* 一圈只排两个，迎面正好一个整的；从前一圈六个，中景里碎成一粒粒的，像印了字 */
      float lw=.09/max(px*f3,1e-5), lk=smoothstep(1.5,3.2,lw); /* 线宽几个像素：不足一个半就不画线，收成一截匀净的暗金 */ float lei=(yunlei(hq,.045,clamp(px*f3*.6,.008,.05))*lk+.20*(1.-lk))*en; float bd=max(1.-smoothstep(.10,.10+max(.05,w3),abs(ym-mz-.12*R)/R),(1.-smoothstep(.04,.04+max(.04,w3),abs(ym-mz-.42*R)/R))*.8)*(1.-smoothstep(.25,.7,w3));
      float ln=max(lei*.85,bd)*(1.-big);
      vec3 iron=vec3(.040,.042,.052)*(.75+.5*g); float wear=smoothstep(.55,.85,g2)*.5; iron+=wear*vec3(.034,.033,.032);
      vec3 inl=gold*(.75+.5*g2); s.col=mix(iron,inl,ln*.9); s.col=mix(s.col,gold*(.75+.5*g)*(1.-.45*max(ln,lei)),uSz.w); s.metal=1.; s.rough=mix(.30+.12*gr,.27,ln);
      { float q=1.-clamp(dot(n,normalize(cameraPosition-wp)),0.,1.); s.emit+=vec3(.30,.36,.46)*pow(q,4.)*.16*(1.-big)*(1.-uSz.w); } /* 暗处也有一道冷冷的亮边 */
      if(cap>1.5) z=vec4(0.,0.,1.,.12+.5*smoothstep(0.,.03,length(p.xz)-1.)); /* 立体箍环 */
      float far=smoothstep(.012,.05,px/R); z=mix(z,vec4(0.,0.,.75,.05),far); /* 小到看不清刻纹时收成一根干净的金柱，不发灰不闪 */ vec3 mc; float mr; zhuCol(z,uSz.w,mc,mr); mc*=(.78+.4*g)*(.88+.24*g2); s.col=mix(s.col,mc,big); s.rough=mix(s.rough,mr+.10*(gr-.5),big); s.ao=mix(1.,mix(.4,1.,smoothstep(-.35,.1,z.w)),big); if(cap<.5) s.g=zhuG(z,p,R,uSz.y,kz)*big;
      float hi=smoothstep(.22,.95,z.z)*big, fl=uSz.z; { float t=uTime*.16; float w=vnoise(vec3(cy.x*1.6,cy.y*.42-t*2.2,cy.z*1.6)); float band=smoothstep(.42,.75,w); s.emit+=vec3(1.,.71,.27)*max(fl,0.)*((c2*(.12+1.5*band))*(.35+.9*g)+hi*s.ao*(.015+.22*band*band)); }
      /* 热：细棍凉下来从中段先退，往两头的箍上收，退尽是一身乌铁 */ float ht=clamp((hot-.14)/.86,0.,1.), hz=smoothstep(0.,.45,ht*1.45-1.+ym/max(uSz.y*.5,1e-3))*smoothstep(0.,.1,ht); s.emit+=vec3(1.,.76,.36)*mix(hz*(.25+1.1*ht+ln*2.6*ht+.5*g*g),hot*(.12+1.1*hi),big);
    } else {
      float y=uv.y, lot=0.; float zone=smoothstep(1.95,2.1,y)*(1.-smoothstep(4.35,4.5,y)); /* 箍身：上下两圈莲瓣夹一带云 */
      float k=a*12., pa=abs(fract(k)-.5)*2.; float e1=abs((y-2.1)-(.78*sqrt(max(0.,1.-pa*pa*.96)))), e2=abs((4.4-y)-(.78*sqrt(max(0.,1.-pa*pa*.96)))); float pw=px/R; float lk=1.-smoothstep(.05,.2,pw);
      lot=max(1.-smoothstep(.02,.13,e1),1.-smoothstep(.02,.13,e2)); lot=max(lot,.55*max(1.-smoothstep(.02,.1,abs(e1-.24)),1.-smoothstep(.02,.1,abs(e2-.24)))*step(pa,.62)); float mid=smoothstep(2.85,2.95,y)*(1.-smoothstep(3.55,3.65,y)); float cl=yunwen(vec2(a*8.,(y-2.9)*1.35+.1))*mid; float ln=max(lot,cl)*zone*lk*(1.-big);
      float dirt=1.-smoothstep(.2,.52,bk.y); float wear=smoothstep(.55,.75,bk.y);
      s.col=vec3(.66,.43,.115)*(.8+.35*g)*(1.-.62*ln); s.col*=mix(1.,.4,dirt); s.col+=wear*vec3(.2,.15,.06); s.metal=1.; s.rough=.24+.16*ln+.12*gr+.16*dirt; s.h=-ln*.022*R;
      s.emit+=(vec3(1.,.76,.36)*hot*(1.3+ln*3.)+vec3(1.,.71,.27)*uSz.z*ln*.35)*(1.-big);
      /* 粗到成了柱子：箍身换成与柱身同一张铸纹——正中一圈大行龙，上下各一圈小的，按半径等比铺。圈口的凸棱还是磨亮的光面，留白才显得出纹 */
      if(big>0.){ float far=smoothstep(.02,.07,px/R); vec4 zc=mix(z,vec4(0.,0.,.75,.05),far); float in1=smoothstep(2.155,2.19,y)*(1.-smoothstep(4.31,4.345,y)); zc=mix(vec4(0.,0.,1.,.10+.7*(bk.y-.5)),zc,in1); vec3 mc; float mr; zhuCol(zc,uSz.w,mc,mr); mc*=(.80+.4*g)*(.90+.2*g2)*mix(1.,.45,dirt); float hi=smoothstep(.22,.95,zc.z);
        s.col=mix(s.col,mc,big); s.rough=mix(s.rough,mr+.10*(gr-.5)+.14*dirt,big); s.ao=mix(1.,mix(.4,1.,smoothstep(-.35,.1,zc.w)),big*in1); s.h*=1.-big; s.g=zhuG(zc,p,R,R,kz)*big*in1;
        s.emit+=vec3(1.,.76,.36)*hot*(.12+1.1*hi)*big; } }`,
};
let CAPG = null, BODYG = null;
const CAP = [[0, 0], [0.62, 0], [0.9, 0.03], [1.04, 0.1], [1.12, 0.2], [1.15, 0.34], [1.15, 0.66], [1.12, 0.8], [1.05, 0.88], [1.01, 0.94], [1.01, 1.04], [1.06, 1.1], [1.18, 1.14], [1.26, 1.22], [1.29, 1.35], [1.26, 1.48], [1.18, 1.56], [1.08, 1.6], [1.03, 1.68], [1.03, 1.76], [1.08, 1.84], [1.09, 1.96], [1.075, 2.06], [1.075, 4.44], [1.09, 4.54], [1.09, 4.66], [1.04, 4.74], [1.04, 4.8], [1.12, 4.86], [1.26, 4.94], [1.31, 5.07], [1.26, 5.2], [1.12, 5.28], [1.05, 5.34], [1.05, 5.42], [1.12, 5.47], [1.15, 5.55], [1.12, 5.63], [1.03, 5.68], [0.99, 5.74]], CAPL = 5.7;
function ruyiGeo() {
  if (CAPG) return; const n = CAP.length, seg = 128, g = new THREE.LatheGeometry(CAP.map(V2), seg), N = g.attributes.position.count, bk = new Float32Array(N * 4), uv = g.attributes.uv;
  // 曲率按剖面转折估算：箍棱磨亮、槽底积垢
  const cv = CAP.map((p, i) => { const a = CAP[Math.max(0, i - 1)], b = CAP[Math.min(n - 1, i + 1)]; const k = (p[0] - (a[0] + b[0]) / 2) * 7; return clamp(0.5 + k * 0.5); });
  for (let i = 0; i < N; i++) { const j = i % n; bk.set([lerp(0.55, 1, clamp((cv[j] - 0.2) / 0.3)), cv[j], 1, 0], i * 4); uv.setXY(i, i / N, CAP[j][1]); } g.setAttribute('bake', new THREE.BufferAttribute(bk, 4)); CAPG = g;
  const b = new THREE.CylinderGeometry(1, 1, 1, 160, 1, true), m = b.attributes.position.count, bb = new Float32Array(m * 4); for (let i = 0; i < m; i++) bb.set([1, 0.5, 0, 0], i * 4); b.setAttribute('bake', new THREE.BufferAttribute(bb, 4)); BODYG = b;
}
/**
 * 如意金箍棒。返回 THREE.Group（长轴 +Y，原点在正中），可直接交给 w.hold，也可放进布景。
 * userData.setSize(len 米, thick 粗细倍率=直径/4.5厘米)；userData.set({ hot 0..1 发热发光, flow 0..1 流动的暗金云纹(默认随粗细自动), gold 0..1 通体变金（平时别给：全片认的是乌铁棍身、两头金箍、中段一截云雷纹，长到成柱子才是金的）, slide 粗柱的铸纹沿轴平移几米 })；userData.mat 可拿去画套在柱上的箍环（hoopGeo）；userData.reset()
 */
export function makeRuyi(stage, { len = 1.9, r = 0.0225 } = {}) {
  ruyiGeo(); const g = new THREE.Group(), u = { uZhu: F(zhuTex(stage.r)), uSz: F(new THREE.Vector4(r, len, 0, 0)), uRk: F(new THREE.Vector4()) }, m = mat({ color: 0xffffff, metalness: 1, roughness: 0.35, bake: true, rim: 0.8, uniforms: u, ...RUYI });
  const b = mesh(BODYG, m), c = [mesh(CAPG, m), mesh(CAPG, m)]; g.add(b, ...c); c[1].rotation.x = Math.PI; g.name = 'ruyi'; let flow = null;
  const ud = g.userData; ud.mat = m; ud.len = len; ud.r = r;
  ud.setSize = (L, k = 1) => { const R = r * k, e = Math.min(R, L / (CAPL * 2.6)); b.scale.set(R, Math.max(L - e * CAPL * 1.9, 1e-4), R); c[0].position.y = -L / 2; c[1].position.y = L / 2; for (const x of c) x.scale.set(R, e, R); u.uSz.value.x = R; u.uSz.value.y = b.scale.y; u.uSz.value.z = flow ?? ss(0.15, 1.5, R); ud.size = [L, k]; };
  ud.set = (o = {}) => { if (o.hot !== undefined) u.uRk.value.x = o.hot; if (o.gold !== undefined) u.uSz.value.w = o.gold; if (o.slide !== undefined) u.uRk.value.y = o.slide; if (o.flow !== undefined) { flow = o.flow; u.uSz.value.z = flow; } return g; };
  ud.reset = () => { flow = null; u.uRk.value.x = u.uRk.value.y = 0; u.uSz.value.w = 0; ud.setSize(len, 1); }; ud.reset(); return g;
}
/** 单独一根棍子（不在人手里时用）：c.fx('ruyi', { from:[x,y,z] 棍底, to:[…] 棍梢 } 或 { pos 中心, dir, len }, thick, spin 绕自身圈数, hot, flow, gold }) */
defineFx('ruyi', (stage) => {
  const root = new THREE.Group(), g = makeRuyi(stage), up = new THREE.Vector3(0, 1, 0), a = new THREE.Vector3(), b = new THREE.Vector3(), q = new THREE.Quaternion(), V = (p, o) => (p.isVector3 ? o.copy(p) : o.set(...p)); root.add(g); g.traverse((x) => { x.frustumCulled = false; });
  return { root, reset() { g.userData.reset(); g.position.set(0, 0.95, 0); g.quaternion.identity(); }, set(o) { let L = o.len ?? 1.9; if (o.from && o.to) { V(o.from, a); V(o.to, b); g.position.copy(a).add(b).multiplyScalar(0.5); b.sub(a); L = Math.max(b.length(), 1e-3); g.quaternion.setFromUnitVectors(up, b.normalize()); } else { if (o.pos) V(o.pos, g.position); if (o.dir) g.quaternion.setFromUnitVectors(up, V(o.dir, b).normalize()); } if (o.spin) g.quaternion.multiply(q.setFromAxisAngle(up, o.spin * Math.PI * 2)); g.userData.setSize(L, o.thick ?? 1); g.userData.set(o); return this; } };
});

// ═══════════════════════════════════════════════════════════ 官帽：大得能扣到肩膀的乌纱
const HATY = 1.205; // 帽檐落在肩上的高度
const sup = (a, e) => { const c = Math.cos(a), s = Math.sin(a), k = Math.pow(Math.pow(Math.abs(c), e) + Math.pow(Math.abs(s), e), -1 / e); return [s * k, c * k]; };
function gridGeo(nu, nv, fn, { closeU = false, bake, flip = false } = {}) { // 参数曲面：fn(u,v)→[x,y,z]，uv 以米计
  const P = [], UV = [], B = [], ix = [], W = nu + 1; const R = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const p = fn(i / nu, j / nv); R.push(p); }
  for (let j = 0; j <= nv; j++) { for (let i = 0; i <= nu; i++) { const p = R[j * W + i], q = i ? R[j * W + i - 1] : p; P.push(...p); const l = i ? UV[(j * W + i - 1) * 2] + Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) : 0, up = j ? R[(j - 1) * W + i] : p; UV.push(l, j ? UV[((j - 1) * W + i) * 2 + 1] + Math.hypot(p[0] - up[0], p[1] - up[1], p[2] - up[2]) : 0); B.push(...(bake ? bake(i / nu, j / nv, p) : [1, 0.6, 0, 0])); if (i < nu && j < nv) { const a = j * W + i, b = a + 1, c = a + W, d = c + 1; flip ? ix.push(a, c, b, b, c, d) : ix.push(a, b, c, b, d, c); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); g.setAttribute('bake', new THREE.Float32BufferAttribute(B, 4)); g.setIndex(ix); g.computeVertexNormals();
  if (closeU) { const N = g.attributes.normal; for (let j = 0; j <= nv; j++) { const a = j * W, b = a + nu, v = [N.getX(a) + N.getX(b), N.getY(a) + N.getY(b), N.getZ(a) + N.getZ(b)], l = Math.hypot(...v) || 1; N.setXYZ(a, v[0] / l, v[1] / l, v[2] / l); N.setXYZ(b, v[0] / l, v[1] / l, v[2] / l); } } return g;
}
const HATF = (u, v, inset = 0) => { // 前檐一圈（v 0 檐口 → 1 顶）
  const a = u * Math.PI * 2, [x, z] = sup(a, 2.5), t = v * 1.0, R = 0.212 - inset, sh = t < 0.62 ? 0 : (t - 0.62) / 0.38, th = sh * Math.PI / 2, k = t < 0.62 ? 1 + 0.02 * Math.sin((t / 0.62) * Math.PI) - 0.03 * (t / 0.62) : 0.97 * Math.pow(Math.max(0, Math.cos(th)), 0.62), y = t < 0.62 ? (t / 0.62) * 0.235 : 0.235 + 0.108 * Math.pow(Math.sin(th), 0.9);
  return [x * R * k, HATY + y + 0.012 * Math.max(0, z) * (1 - t) * 0, z * R * 0.97 * k + 0.004];
};
const HATB = (u, v) => { // 后山：方方正正立起来一截，往上略张
  const a = u * Math.PI * 2, [x, z] = sup(a, 3.4), t = v < 0.72 ? 0 : (v - 0.72) / 0.28, th = t * Math.PI / 2, h = 0.4, k = (v < 0.72 ? 0.93 + 0.1 * (v / 0.72) : 1.03 * Math.pow(Math.max(0, Math.cos(th)), 0.42));
  return [x * 0.152 * k, HATY + 0.12 + (v < 0.72 ? (v / 0.72) * (h - 0.05) : h - 0.05 + 0.062 * Math.pow(Math.sin(th), 0.8)), -0.088 + z * 0.093 * k - 0.05 * v];
};
/** 帽檐被扒开：离指尖越近的一段檐口往上卷、往外翻。返回位移 */
const LIFT = { a: 0.24, w: 0.46, h: 0.2 };
function hatLift(p, out) { // 以檐口方位角 a 为中心，掀起一个拱
  const an = Math.atan2(p[0], p[2]) - LIFT.a * -1, k = Math.max(0, 1 - (an / LIFT.w) ** 2), y = p[1] - HATY, top = LIFT.h * Math.pow(k, 1.7); if (k <= 0 || p[2] < 0 || y > LIFT.h + 0.06) return vset3(out, 0, 0, 0);
  const span = top + 0.035, f = clamp(1 - y / span), ny = top + (y / span) * (span - top) * 1, r = Math.hypot(p[0], p[2]) || 1, bul = f * k * 0.034 + Math.sin(f * Math.PI) * k * 0.016; return y < span ? vset3(out, (p[0] / r) * bul, ny - y, (p[2] / r) * bul) : vset3(out, 0, 0, 0);
}
/** peek：像掀布帘一样，把檐口捏住往上翻起一道窄缝，刚够露一只眼。缝口上沿的布往外卷一道边，两侧起一条褶 */
const PEEK = { a: 0.37, w: 0.25, h: 0.24 };
function hatPeek(p, out) {
  const an = Math.atan2(p[0], p[2]) + PEEK.a, q = an / PEEK.w, y = p[1] - HATY; if (Math.abs(q) > 1.5 || p[2] < 0 || y > PEEK.h + 0.085) return vset3(out, 0, 0, 0);
  const k = Math.max(0, 1 - q * q), top = PEEK.h * Math.pow(k, 0.72), span = PEEK.h + 0.085, s = clamp(y / span), r = Math.hypot(p[0], p[2]) || 1, e = Math.abs(q), pleat = Math.exp(-(((e - 1.08) / 0.2) ** 2)) * 0.013 * (1 - s), roll = k > 0 ? Math.sin(Math.min(1, s * 2.4) * Math.PI) * 0.030 * Math.sqrt(k) + (1 - s) * (1 - s) * 0.012 * k : 0;
  const ny = k > 0 ? top + s * (span - top) : y, rr = roll + pleat; return vset3(out, (p[0] / r) * rr, ny - y, (p[2] / r) * rr);
}
const vset3 = (o, a, b, c) => { o[0] = a; o[1] = b; o[2] = c; return o; };
/** 变形目标：可以给几个，先后就是 morphTargetInfluences 的下标 */
function morph(g, ...fns) { g.morphAttributes.position = []; g.morphAttributes.normal = []; for (const f of fns) morph1(g, f); g.morphTargetsRelative = true; return g; }
function morph1(g, fn) { const P = g.attributes.position, n = P.count, d = new Float32Array(n * 3), t = [0, 0, 0], P2 = new Float32Array(n * 3); for (let i = 0; i < n; i++) { fn([P.getX(i), P.getY(i), P.getZ(i)], t); d.set(t, i * 3); P2[i * 3] = P.getX(i) + t[0]; P2[i * 3 + 1] = P.getY(i) + t[1]; P2[i * 3 + 2] = P.getZ(i) + t[2]; } const h = new THREE.BufferGeometry(); h.setAttribute('position', new THREE.BufferAttribute(P2, 3)); h.setIndex(g.index); h.computeVertexNormals(); const N = g.attributes.normal, M = h.attributes.normal, nd = new Float32Array(n * 3); for (let i = 0; i < n; i++) nd.set([M.getX(i) - N.getX(i), M.getY(i) - N.getY(i), M.getZ(i) - N.getZ(i)], i * 3); g.morphAttributes.position.push(new THREE.BufferAttribute(d, 3)); g.morphAttributes.normal.push(new THREE.BufferAttribute(nd, 3)); }
function makeHat() {
  const root = new THREE.Group(), piv = new THREE.Group(); root.add(piv); piv.position.set(0, 0, 0);
  const gauze = K.clothMat({ color: 0x131218, trim: 0x0c0b10, gold: 0xcfa04a, lining: 0x6a1410, pat: K.PAT.gui, freq: 58, gilt: 0.2, silk: 1, uv: true, hemFreq: 44, hemGold: 0.95, rim: 0.6 }), gold = K.metalMat({ color: 0xc79c3e, trim: 0xe6c56c, rough: 0.28 });
  gauze.sheen = 0.12; gauze.sheenColor.set(0x40404c); const tubeG = (pts, r, seg, rad = 8, closed = false, flat = 1) => { const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), closed), seg, r, rad, closed); return g; };
  const bk = (g) => { const n = g.attributes.position.count, b = new Float32Array(n * 4); for (let i = 0; i < n; i++) b.set([1, 0.62, 0, 0], i * 4); g.setAttribute('bake', new THREE.BufferAttribute(b, 4)); return g; };
  const front = morph(gridGeo(168, 34, HATF, { closeU: true, flip: false, bake: (u, v) => [ss(-0.1, 0.4, 1 - Math.max(0, v - 0.62) * 0), v < 0.02 ? 0.4 : 0.6, v < 0.085 ? 1 : 0, 0] }), hatLift, hatPeek);
  const inner = morph(gridGeo(168, 16, (u, v) => HATF(u, v * 0.7, 0.004), { closeU: true, flip: true, bake: () => [0.5, 0.5, 0, 1] }), hatLift, hatPeek), backG = gridGeo(72, 26, HATB, { closeU: true });
  // 檐口、束带、前后山交缝：细金线
  const lip = (v, k) => Array.from({ length: 72 }, (_, i) => { const p = HATF(i / 72, v), r = Math.hypot(p[0], p[2]); return [p[0] * (1 + k / r), p[1], p[2] * (1 + k / r)]; });
  const wire = mergeGeometries([tubeG(lip(0.0, 0.001), 0.0046, 160, 8, true), tubeG(lip(0.09, 0.001), 0.0021, 160, 6, true)].map((g) => bk(g))); morph(wire, hatLift, hatPeek);
  // 交缝：后山每个方位向下找第一次穿进前帽的高度
  const seam = []; const fr = (p) => { const r = Math.hypot(p[0], p[2]), a = Math.atan2(p[0], p[2]) / (Math.PI * 2); let lo = 0, hi = 1; const y = p[1]; for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (HATF(a, m)[1] < y) lo = m; else hi = m; } const q = HATF(a, lo); return Math.hypot(q[0], q[2]) - r; };
  for (let i = 0; i <= 60; i++) { const u = 0.25 - 0.5 * (i / 60); let v = 0.72, hit = null; for (; v > 0; v -= 0.004) if (fr(HATB(u, v)) > 0) { hit = HATB(u, v); break; } if (hit) seam.push([hit[0], hit[1] + 0.001, hit[2] + 0.002]); }
  const top = mergeGeometries([tubeG(seam, 0.0028, 90, 6), tubeG(Array.from({ length: 48 }, (_, i) => { const p = HATB(i / 48, 0.735); return [p[0] * 1.004, p[1], p[2] + (p[2] + 0.13) * 0.01]; }), 0.0018, 120, 6, true)].map(bk));
  // 帽正：一方白玉嵌在金框里
  const fz = HATF(0, 0.47), jade = mesh(new THREE.BoxGeometry(0.034, 0.042, 0.012, 4, 4, 2).scale(1, 1, 1), K.jadeMat({ color: 0xa8b596, bake: false })), frame = mesh(bk(new THREE.TorusGeometry(0.031, 0.0042, 8, 4, Math.PI * 2).rotateZ(Math.PI / 4).scale(0.92, 1.1, 1)), gold); jade.position.set(0, 0, 0.004); frame.position.set(0, 0, 0.008); const badge = new THREE.Group(); badge.add(jade, frame); const bl = hatLift(fz, [0, 0, 0]), bp = hatPeek(fz, [0, 0, 0]);
  // 帽翅：薄纱绷在金丝框里，长得离谱
  const wingP = (u, v) => { const x = u * 0.47, w = 0.007 + 0.047 * Math.pow(ss(0.0, 0.8, u), 0.8), e = u > 0.86 ? Math.sqrt(Math.max(0, 1 - ((u - 0.86) / 0.14) ** 2)) : 1; return [x, (v - 0.5) * 2 * w * e + 0.03 * Math.sin(u * 2.6) - 0.012 * u, -0.1 * u * u]; };
  const rimP = []; for (let i = 0; i <= 26; i++) rimP.push(wingP(i / 26, 1)); for (let i = 25; i >= 0; i--) rimP.push(wingP(i / 26, 0));
  const wg = gridGeo(34, 6, wingP, { bake: () => [1, 0.6, 0, 0] }), wr = mergeGeometries([tubeG(rimP, 0.0026, 120, 6), tubeG([wingP(0, 0.5), wingP(0.3, 0.5), wingP(0.6, 0.5), wingP(0.93, 0.5)], 0.0019, 40, 6), new THREE.SphereGeometry(0.013, 14, 10).toNonIndexed ? new THREE.SphereGeometry(0.013, 14, 10) : null].filter(Boolean).map(bk));
  const mo = [mesh(front, gauze), mesh(inner, gauze), mesh(wire, gold)], wings = [];
  piv.add(...mo, mesh(backG, gauze), mesh(top, gold), badge);
  for (const m of [1, -1]) { const w = new THREE.Group(); const a = mesh(wg, gauze), b = mesh(wr, gold); w.add(a, b); w.position.set(m * 0.198, HATY + 0.098, -0.092); w.scale.x = m; piv.add(w); wings.push(w); }
  piv.traverse((o) => { o.frustumCulled = false; });
  /** turn 度：左右转；lift 0..1 右前方帽檐被扒开；peek 0..1 掀起一道窄缝（只露一只眼，3-2）；flap 度：帽翅上下扇；drop 米：还差多高没落到肩（默认 0） */
  const set = ({ turn = 0, lift = 0, peek = 0, flap = 0, drop = 0, pitch = 0 } = {}) => { piv.rotation.set(pitch * D, turn * D, 0, 'YXZ'); piv.position.y = drop; badge.position.set(bl[0] * lift + 0.02 * lift + bp[0] * peek, fz[1] + bl[1] * lift + bp[1] * peek, fz[2] + bl[2] * lift + bp[2] * peek); badge.rotation.set(-0.25 * lift, 0, -0.35 * lift); for (const x of mo) { x.morphTargetInfluences[0] = lift; x.morphTargetInfluences[1] = peek; } wings.forEach((w, i) => { w.rotation.z = (i ? -1 : 1) * flap * D; }); };
  set(); return { root, piv, set, mats: [gauze, gold] };
}

/** 单独一顶官帽（太白手里托着、扣在马头上）。原点在帽口中心；c.fx('guanmao', { pos, rot:[度,度,度], scale, matrix, turn, lift, flap }) */
defineFx('guanmao', () => {
  const root = new THREE.Group(), h = makeHat(), box = new THREE.Group(); h.root.position.y = -HATY; box.add(h.root); root.add(box);
  return { root, reset() { box.position.set(0, 0, 0); box.rotation.set(0, 0, 0); box.scale.setScalar(1); h.set(); }, set(o) { if (o.matrix) o.matrix.decompose(box.position, box.quaternion, box.scale); if (o.pos) o.pos.isVector3 ? box.position.copy(o.pos) : box.position.set(...o.pos); if (o.rot) box.rotation.set(o.rot[0] * D, o.rot[1] * D, o.rot[2] * D, 'YXZ'); if (o.scale) box.scale.setScalar(o.scale); h.set(o); return this; } };
});

// ═══════════════════════════════════════════════════════════ 翎子、绸带、虎皮
/** 雉鸡翎：黑白褐横斑，中间一根浅色羽轴，边缘是一丝丝的羽枝 */
const lingMat = (burn = 0) => mat({
  color: 0xb08a5a, roughness: 0.5, rest: true, side: THREE.DoubleSide, sss: 0x4a3420, rim: 1.4, uniforms: { uBurn: F(burn), uSoot: F(0), uDust: F(0) }, decl: 'uniform float uBurn, uSoot;',
  surf: `float x=(uv.x-.5)*2., ax=abs(x), y=p.y; float bn=vnoise2(vec2(y*46.,x>0.?3.:9.)); float barb=vnoise2(vec2((y-ax*.03)*900.,x>0.?1.:7.));
    float edge=1.-.1*bn-.2*barb*smoothstep(.45,1.,ax); edge*=1.-.75*step(.86,vnoise2(vec2((y-ax*.02)*150.,x>0.?21.:41.)))*smoothstep(.35,.8,ax);
    if(ax>edge) discard; if(uBurn>0.){ float cut=1.-uBurn*(.1+.16*vnoise2(vec2(x*7.,3.))+.1*vnoise2(vec2(x*30.,9.))); if(uv.y>cut) discard; }
    float f=y*26.-ax*ax*1.1-ax*.35; float fr=fract(f+.12*(bn-.5)); float blk=smoothstep(.0,.05,fr)*(1.-smoothstep(.3,.36,fr)); float wh=smoothstep(.3,.36,fr)*(1.-smoothstep(.47,.55,fr))+smoothstep(.93,1.,fr);
    vec3 tan=mix(vec3(.4,.24,.11),vec3(.2,.085,.035),smoothstep(.3,.95,ax)); tan=mix(tan,vec3(.52,.4,.25),smoothstep(.55,1.,uv.y)*.5); vec3 c=mix(tan,vec3(.78,.73,.62),wh*.92); c=mix(c,vec3(.018,.013,.012),blk);
    c*=.72+.5*barb*lod(400.)+.14; float ra=1.-smoothstep(.05,.1,ax); c=mix(c,vec3(.62,.5,.33),ra*.9); c=mix(c,c*.5,smoothstep(.1,.12,ax)*(1.-smoothstep(.12,.2,ax)));
    if(uBurn>0.) c*=mix(1.,.06,smoothstep(.55,.82,uv.y+.12*bn)); c*=1.-.7*uSoot*vnoise(vec3(uv.x*4.,y*30.,1.));
    s.col=c; s.rim=.22; s.rough=.46; s.h=(barb*.0003+ra*.0012)*lod(300.); s.sss=c*.3;`,
});
/** 朱红绸带（围巾飘带、丝绦）：斜纹、织金边、褶里发暗；uBurn 梢头烧焦成参差的破口 */
const chouMat = ({ color = 0xa81d12, gold = 0xcf9f45, hem = 1, burn = 0, tassel = 0, fray = 0, sheen = 0xa03020, sss = 0x5a0c06 } = {}) => mat({
  color, roughness: 0.62, rest: true, side: THREE.DoubleSide, sss, rim: 1.1, sheen: 0.3, sheenRoughness: 0.45, sheenColor: new THREE.Color(sheen), uniforms: { uG: F(new THREE.Color(gold)), uCk: F(new THREE.Vector4(hem, burn, tassel, fray)), uSoot: F(0), uChest: F(0) }, decl: 'uniform vec3 uG; uniform vec4 uCk; uniform float uSoot;',
  surf: `float x=(uv.x-.5)*2., ax=abs(x), v=uv.y; float m=vnoise2(vec2(x*2.3,p.y*7.)), n2=vnoise2(vec2(x*9.,p.y*22.)), ck=1.-smoothstep(.22,.6,110.*length(fwidth(p.xy)));
    float ta=uCk.z>0.?smoothstep(1.-uCk.z,1.-uCk.z*.92,v):0.; if(ta>.5){ float th=abs(fract(x*7.+.2*sin(p.y*40.))-.5); if(th>.4-.1*n2||v>.985-.03*n2) discard; }
    if(uCk.y>0.){ float cut=1.-uCk.y*(.05+mix(.21,.2*m+.16*n2+.1*vnoise2(vec2(x*31.,p.y*60.)),ck))*mix(.36,.8,smoothstep(.2,.95,ax)); /* 焦口从两边往里啃，当中一条总连着：从前中间也烧穿，剩下的一片片互不相连，看着是一串红渣。远了、侧着时焦边只有一两个像素，收齐，洞也合上 */ if(v>cut) discard; s.col*=mix(1.,.05,smoothstep(cut-.16,cut-.015,v)); if(vnoise2(vec2(x*5.+4.,p.y*24.))>1.12-.27*ck&&v>.45) discard; }
    if(uCk.w>0.){ float th=mix(.5,vnoise2(vec2(p.x*210.,4.)),lod(80.)), cut=1.-uCk.w*(.35+.65*th)*(.5+.8*vnoise2(vec2(p.x*24.,1.))); if(v>cut) discard; s.col*=mix(1.,1.35,smoothstep(cut-.09,cut,v)); s.col*=.78+.34*vnoise2(vec2(p.x*230.,p.y*60.))*vnoise2(vec2(p.x*60.,p.y*230.))*2.*lod(120.); }
    float tw=sin((p.x+p.y)*2200.)*.5+.5; s.col*=.84+.16*tw*lod(420.)+.1*m; s.col*=mix(.55,1.1,smoothstep(.1,.75,vnoise2(vec2(x*3.1+1.,p.y*3.))*.6+.4*m));
    float hm=(smoothstep(.8,.83,ax)-smoothstep(.93,.96,ax))*uCk.x*(1.-ta); float mt=huiwen(vec2(p.y*34.,ax*7.))*lod(120.); s.col=mix(s.col,uG*(.6+.6*n2),hm*(.45+.5*mt)); s.metal=hm*.75; s.rough=mix(.62,.36,hm);
    s.col*=1.-.75*uSoot*smoothstep(.3,.7,n2+.2*v); s.h=tw*.00004*lod(500.); s.sss*=.6*(1.-hm); s.rim=.25; if(!gl_FrontFacing){ s.rough=.92; s.metal=0.; s.col*=.7; s.rim=.08; } /* 里子不反光：带子翻过来时一道白高光，看着像塑料板的切口 */`,
});
const TIGER = /* glsl */`
/* 虎皮：黄底，黑纹从两边往里收成楔形，断断续续；下缘与襟边泛白 */
vec3 tiger(vec3 p, vec2 uv, out float blk){ vec2 q=p.xy; float w=vnoise2(q*vec2(7.,5.))*1.1+vnoise2(q*vec2(21.,14.))*.32; float y=q.y*17.+w*1.5+abs(fract(q.x*2.1+.3)-.5)*1.4; float id=floor(y); float f=abs(fract(y)-.5)*2.; float wd=.2+.42*vnoise2(vec2(q.x*6.+id*3.7,id*5.1)); float brk=smoothstep(.2,.42,vnoise2(vec2(q.x*11.+id*7.3,id*2.3)));
  blk=(1.-smoothstep(wd-.12,wd+.08,f))*brk; vec3 y0=mix(vec3(.4,.225,.035),vec3(.56,.35,.08),vnoise2(q*5.+3.)); float e=smoothstep(.8,1.,uv.y+.06*vnoise2(q*vec2(26.,8.))); float s=smoothstep(.06,.0,min(uv.x,1.-uv.x)); y0=mix(y0,vec3(.72,.62,.44),max(e*.85,s*.7)); blk*=1.-.35*max(e,s); return mix(y0,vec3(.022,.014,.01),blk); }`;
const huMat = () => mat({ color: 0xffffff, roughness: 0.9, rest: true, side: THREE.DoubleSide, rim: 0.6, sss: 0x2a1404, uniforms: { uSoot: F(0) }, decl: `uniform float uSoot;${TIGER}`, surf: 'float b; vec3 c=tiger(p,uv,b); float st=vnoise(vec3(p.x*700.,p.y*120.,0.))*lod(300.); c*=.7+.5*st; if(!gl_FrontFacing) c=vec3(.17,.11,.065)*(.8+.4*vnoise(p*40.)); s.col=c*(1.-.6*uSoot*vnoise(p*30.)); s.h=st*.0006;' });

// —— 直裰的布。p 是纸样坐标（米）：x 向他左手，肩袖缝在 ±.25，袖口在 ±.74；y 上缘 1.186 是肩线；z>0 前片。领襟（bk.z=1）的 p 是（沿领走多远，离里边多远）
const ZD = globalThis.__ZD || { bu: 0x9faab0, bu2: 0x5d7182, ling: 0x5b6f80, ling2: 0x46586a, sss: 0x1c2024, sheen: 0x8b949c };
const ZHI = /* glsl */`{
  float L=smoothstep(.4,.6,bk.z), nei=step(7.,uv.x)*(1.-L); vec2 t=p.xy; float hou=step(p.z,0.);
  /* 粗布：一根根纱粗细不匀，横竖都有结子；再细就看得见平纹。远了自己淡掉 */
  float kn=lod(300.), kw=lod(430.), kc=lod(70.); float a1=vnoise(vec3(t.x*22.,t.y*330.,1.)), a2=vnoise(vec3(t.x*22.,t.y*330.+.5,1.)), b1=vnoise(vec3(t.x*330.,t.y*22.,7.)), b2=vnoise(vec3(t.x*330.+.5,t.y*22.,7.)); vec2 w=t*1351.; vec2 sw=sin(w), cw=cos(w);
  /* 洗过太多回的布：细碎的死褶 */ vec2 o=t*34.+.7*vec2(a1,b1)*kn; float c0=vnoise(vec3(o,p.z*9.)), cx=vnoise(vec3(o.x+.22,o.y,p.z*9.))-c0, cy=vnoise(vec3(o.x,o.y+.22,p.z*9.))-c0, cs=sign(c0-.5)*smoothstep(0.,.10,abs(c0-.5));
  float wa=vnoise(vec3(t*8.,p.z*7.+2.)), wb=vnoise(vec3(t*2.6,p.z*3.+5.));
  vec3 c=s.col, zk=mix(vec3(.42,.4,.48),vec3(1.),smoothstep(.27,.7,bk.y)*.55+.45)*mix(.55,1.,smoothstep(0.,.75,bk.x)); c*=pow(zk.g,.40)/zk; /* clothMat 压褶谷压得重、还往蓝里偏，竖褶一多就像印了条纹：整个除掉，只按四成力气压暗，颜色一点不动。明暗主要交给法线和影子 */
  c*=1.+kn*(.36*(a1-.5)+.28*(b1-.5))+kw*.20*sw.x*sw.y; c*=.86+.18*wa+.10*wb; c*=mix(1.,.97+.05*smoothstep(.0,.2,abs(c0-.5)),kc);
  vec2 g=vec2(b2-b1,a2-a1)*.62*kn+vec2(cw.x*sw.y,sw.x*cw.y)*.20*kw+vec2(cx,cy)*.55*kc;
  /* 褶谷只暗不变色（布是一个颜色的），褶脊磨得发白 */ float va=smoothstep(.46,.20,bk.y), ri=smoothstep(.56,.80,bk.y); c*=1.-.16*va; c=mix(c,c*1.10+.012,ri*.6);
  if(L<.5){
    /* 缝：肩袖、后背正中。两边的布被线抽得微微起皱 */ float sx=abs(t.x)-.25, sd1=hou>.5&&abs(t.x)<.12?t.x:sx, as=abs(sd1), ks=lod(160.); c*=1.-.42*exp(-as*as*7e5)*ks; g.x+=sign(sd1)*sign(t.x*t.x-.0144)*0.+sign(sd1)*.55*exp(-as*as*9e4)*ks; g.y+=.30*sin(t.y*560.+5.*wa+9.*c0)*exp(-as*85.)*ks;
    /* 补丁：左肩前一块，右肘一块（绕过袖底缝，前后都有）。灰蓝的旧布头，针脚粗，是个不常拿针的人缝的 */
    vec2 d1=t-vec2(.205,1.112), d2=t-vec2(-.525,.990); d1=mat2(.978,.208,-.208,.978)*d1; d2=mat2(.995,-.10,.10,.995)*d2; float wob=.0022*(wa-.5)*2.; vec2 h1=vec2(.041,.034)+wob, h2=vec2(.043,.060)+wob; vec2 q1=abs(d1)-h1, q2=abs(d2)-h2; float e1=length(max(q1,0.))+min(max(q1.x,q1.y),0.)+hou*9., e2=length(max(q2,0.))+min(max(q2.x,q2.y),0.); float f=step(e2,e1); vec2 dd=mix(d1,d2,f), qq=mix(q1,q2,f); float e=mix(e1,e2,f); vec2 ne=(qq.x>qq.y?vec2(sign(dd.x),0.):vec2(0.,sign(dd.y))); float al=qq.x>qq.y?dd.y:dd.x;
    float kp=lod(120.), pm=1.-smoothstep(-.0006,.0006,e); vec3 pc=uC*(1.+kn*(.40*(b1-.5)+.30*(a1-.5))+kw*.2*sw.x*sw.y)*(.82+.26*wa)*mix(.58,1.,smoothstep(.2,.55,bk.y)*.6+.4*smoothstep(0.,.75,bk.x)); c=mix(c,pc,pm); c*=1.-.34*smoothstep(.0045,.0,e)*(1.-pm)*mix(.6,1.,kp); g-=ne*.55*exp(-e*e*4e5)*kp;
    float dl=fract(al*92.+f*.3+.06*sin(al*310.)), da=smoothstep(.10,.18,dl)*(1.-smoothstep(.62,.70,dl)), st=da*(1.-smoothstep(.0009,.0016,abs(e+.0052+.0012*sin(al*170.)))); st*=lod(130.); c=mix(c,vec3(.60,.60,.56),st*.85); g+=ne*sign(e+.0052)*.5*st; g+=ne.yx*.20*sin(al*578.)*exp(-abs(e+.0052)*220.)*kp;
    /* 袖口：一道折边，线脚，口上磨毛了、脏了 */ float ax=abs(t.x), hm=ax-.723; c*=1.-.30*exp(-hm*hm*6e5)*kp*(1.-nei); g.x+=sign(t.x)*sign(hm)*.35*exp(-hm*hm*1.2e5)*kp; float gr=smoothstep(.64,.74,ax)*(.35+.65*wa); c=mix(c,c*vec3(.66,.63,.58),gr*.55);
    if(ax>.7405){ /* 毛茬一根根比像素还细的时候，逐点丢弃会碎成马赛克：远了换成一道慢慢起伏的软边 */ float th=mix(.32+.26*vnoise(vec3(t.y*38.,p.z*9.,5.)),vnoise(vec3(t.y*620.,p.z*40.,3.))*1.25-.18,lod(210.)); if((ax-.7405)/.0060>th) discard; c*=1.05; }
    c*=mix(1.,.62,nei);
  } else { /* 领襟：双层布，两边各一道线；颈子磨着的那边发亮发灰 */ float W=.034, v=clamp(t.y,0.,W), e=min(v,W-v), kp=lod(120.); float dl=fract(t.x*105.), da=smoothstep(.12,.2,dl)*(1.-smoothstep(.6,.68,dl)); float st=da*(1.-smoothstep(.0006,.0012,abs(e-.0045)))*lod(150.); c*=1.-.20*exp(-(e-.0045)*(e-.0045)*5e5)*kp; c=mix(c,vec3(.42,.46,.48),st*.7); g.y+=sign(v-W*.5)*sign(e-.0045)*-.32*exp(-(e-.0045)*(e-.0045)*3e5)*kp; g.x+=.16*sin(t.x*330.+6.*wa)*exp(-abs(e-.0045)*300.)*kp; c=mix(c,uG*(.7+.6*wa),.35*smoothstep(.45,.8,wb+.3*(wa-.5))); c=mix(c,c*1.25+.02,.30*smoothstep(.55,.9,vnoise(vec3(t.x*30.,t.y*90.,4.)))); }
  if(!gl_FrontFacing){ c*=vec3(.50,.52,.56); g*=-1.; }
  s.col=c; s.g+=vec3(g,0.); s.h=0.; s.rough=.93; s.metal=0.; s.sss*=.6+.8*wa; s.rim=.45; }`;

// ═══════════════════════════════════════════════════════════ 装配
const strip = (g) => { const o = new THREE.BufferGeometry(); for (const k of ['position', 'normal', 'bake', 'uv']) if (g.attributes[k]) o.setAttribute(k, g.attributes[k]); o.setIndex(g.index); return o; };
const turned = (g, m) => { const o = g.clone(); o.applyMatrix4(m); return o; };
/**
 * 裙片的目标形状：不按骨骼权重硬掰（腿抬高时会被掰进大腿里），而是从腰口一节一节往下“铺”——
 * 腿朝这一片的方向抬起来，裙片就顺着大腿走；每一节都推到大腿外面。蹲、盘腿、跨步都贴着腿面。
 */
function drape(w, C, ra, rb) {
  const { nu, nv } = C, p = new THREE.Vector3(), P = [0, 0, 0], Q = [0, 0, 0], LEG = ['L', 'R'].map((s) => ({ a: INDEX['leg' + s], b: INDEX['shin' + s], d: [0, 0, 0], l: 1 })), H = INDEX.hips, len = [], O = [0, 0, 0], N = [0, 0, 0];
  for (let k = nu; k < C.pts.length; k++) { const a = C.pts[k], b = C.pts[k - nu]; len[k] = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); }
  C.follow = function () {
    const M = w.root.matrixWorld, g = this.g; for (const L of LEG) { const a = w.pos[L.a], b = w.pos[L.b]; for (let i = 0; i < 3; i++) L.d[i] = b[i] - a[i]; L.l = Math.hypot(...L.d) || 1; for (let i = 0; i < 3; i++) L.d[i] /= L.l; w.skin(O, H, [0, 0, 0]); w.skin(N, H, [0, -1, 0]); L.f = 1 + 0.24 * ss(0.05, 0.7, 1 - ((N[0] - O[0]) * L.d[0] + (N[1] - O[1]) * L.d[1] + (N[2] - O[2]) * L.d[2])); }
    for (let i = 0; i < nu; i++) {
      const top = C.pts[i], hem = C.pts[(nv - 1) * nu + i], hl = Math.hypot(hem[0], hem[2]) || 1, kl = 0.5 + 0.5 * clamp((hem[0] / hl) * 2.2, -1, 1);
      w.skin(O, H, [0, 0, 0]); w.skin(N, H, [hem[0] / hl, 0, hem[2] / hl]); for (let q = 0; q < 3; q++) N[q] -= O[q]; // 这一片朝外的方向
      w.skin(P, H, top); let k = i; p.set(...P).applyMatrix4(M); g[k * 3] = p.x; g[k * 3 + 1] = p.y; g[k * 3 + 2] = p.z;
      for (let j = 1; j < nv; j++) {
        k = j * nu + i; w.skin(O, H, C.pts[k]); w.skin(Q, H, C.pts[k - nu]); let dx = (O[0] - Q[0]) / len[k], dy = (O[1] - Q[1]) / len[k], dz = (O[2] - Q[2]) / len[k];
        for (let s = 0; s < 2; s++) { const L = LEG[s], f = ss(0.02, 0.4, L.d[0] * N[0] + L.d[1] * N[1] + L.d[2] * N[2]) * (s ? 1 - kl : kl) * 0.96; dx += (L.d[0] - dx) * f; dy += (L.d[1] - dy) * f; dz += (L.d[2] - dz) * f; }
        const e = len[k] / (Math.hypot(dx, dy, dz) || 1); P[0] += dx * e; P[1] += dy * e; P[2] += dz * e;
        for (const L of LEG) { const a = w.pos[L.a], x = P[0] - a[0], y = P[1] - a[1], z = P[2] - a[2], t = clamp(x * L.d[0] + y * L.d[1] + z * L.d[2], 0, L.l), nx = x - L.d[0] * t, ny = y - L.d[1] * t, nz = z - L.d[2] * t, r = Math.hypot(nx, ny, nz) || 1e-6, R = lerp(ra, rb, t / L.l) * L.f; if (r < R) { const c = R / r - 1; P[0] += nx * c; P[1] += ny * c; P[2] += nz * c; } }
        p.set(...P).applyMatrix4(M); g[k * 3] = p.x; g[k * 3 + 1] = p.y; g[k * 3 + 2] = p.z;
      }
    }
    this.root[0] = M.elements[12]; this.root[1] = M.elements[13]; this.root[2] = M.elements[14]; this.sc = w.w.sc;
  };
}
/** 只换索引，把网格按三角形重心留下一部分 */
function trim(geo, keep) {
  const g = geo.isInstancedBufferGeometry ? new THREE.InstancedBufferGeometry() : new THREE.BufferGeometry(), P = geo.attributes.position.array, I = geo.index.array, out = []; for (const k in geo.attributes) g.setAttribute(k, geo.attributes[k]);
  for (let i = 0; i < I.length; i += 3) { const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3; if (keep((P[a] + P[b] + P[c]) / 3, (P[a + 1] + P[b + 1] + P[c + 1]) / 3, (P[a + 2] + P[b + 2] + P[c + 2]) / 3)) out.push(I[i], I[i + 1], I[i + 2]); }
  g.setIndex(out); g.boundingSphere = geo.boundingSphere; if (geo.instanceCount !== undefined) g.instanceCount = geo.instanceCount; return g;
}
/** 只留索引用得着的顶点，另起一份小几何：每帧要改某个顶点属性时，不必把整个身子的顶点重传一遍 */
function compact(geo) {
  const g = geo.isInstancedBufferGeometry ? new THREE.InstancedBufferGeometry() : new THREE.BufferGeometry(), I = geo.index.array, map = new Map(), out = Uint16Array.from(I, (i) => { let k = map.get(i); if (k === undefined) map.set(i, (k = map.size)); return k; }), old = [...map.keys()];
  for (const k in geo.attributes) { const a = geo.attributes[k]; if (a.isInstancedBufferAttribute) { g.setAttribute(k, a); continue; } const s = a.itemSize, A = new a.array.constructor(old.length * s); old.forEach((i, j) => { for (let q = 0; q < s; q++) A[j * s + q] = a.array[i * s + q]; }); g.setAttribute(k, new THREE.BufferAttribute(A, s, a.normalized)); }
  g.setIndex(new THREE.BufferAttribute(out, 1)); g.boundingSphere = geo.boundingSphere; if (geo.instanceCount !== undefined) g.instanceCount = geo.instanceCount; g.userData = { ...geo.userData }; return g;
}
export function gear(stage, base = {}) {
  const d = decodeMesh(bin), J = base.J || d.joints, G = d.geos, H = base.H || 1.5, st = { chestP: base.chestP || [0, J.chest[1] + 0.055, 0.12] };
  const def = base.def || {}, BG = def.geos || {}, BARE = def.looks?.bare || ['rough'], FACE = BARE.filter((k) => !/^(f_)?(trunk|hand|foot|tail|nail|tuft|rough)$/.test(k)), LIMB = BARE.length > 1 ? ['hand', 'zhijia', 'tail', 'f_hand', 'f_tail'] : BARE;
  // —— 材质。金甲：泥金偏黄偏暗，嵌色是绛紫（冠）与墨革（甲）
  const mats = {}, geos = {}, parts = {}, put = (k, m, o) => { if (!G[k]) return; geos[k] = G[k]; mats[k] = m; if (o) parts[k] = o; };
  const jin = K.metalMat({ color: 0xcc9636, trim: 0xefc862, inlay: 0x2a1218, rough: 0.3, wear: 0.75, ...st }), guanM = K.metalMat({ color: 0xc89c3c, trim: 0xf0d27c, inlay: 0x3a1230, inlayRough: 0.24, rough: 0.24, wear: 0.8, ...st });
  const suo = K.metalMat({ color: 0x9a7229, trim: 0xe0b656, inlay: 0x1a1210, etch: 'suozi', freq: 96, rough: 0.4, wear: 0.4, ...st });
  const hong = K.clothMat({ color: 0xa81d12, trim: 0x7c120c, lining: 0x7a130c, gold: 0xcf9f45, pat: K.PAT.yun, freq: 16, gilt: 0, silk: 0.85, hemGold: 0.9, hemFreq: 40, sss: 0x3a0804, ...st }), hei = K.clothMat({ color: 0x17161b, trim: 0x8a1a10, lining: 0x2a272c, gold: 0xb98d32, pat: K.PAT.gui, freq: 34, gilt: 0, silk: 0.35, hemGold: 0.5, rim: 0.6, ...st });
  const lv = K.clothMat({ color: 0xb0958a, trim: 0xa9823a, lining: 0xe6ddcb, gold: 0xc79c3e, pat: K.PAT.yun, freq: 26, gilt: 0.25, silk: 0.8, hemGold: 0.95, hemFreq: 60, ...st }), pearl = K.jadeMat({ color: 0xa30b18, rough: 0.08, bake: false, sss: 0x500408, freq: 60 });
  put('guan', guanM); put('zhu', pearl); put('jia', suo); if (G.jia) geos.jia = K.restNormalUv(G.jia); /* 环按静止法线铺 */ put('jin', jin); put('jian', jin); if (base.jian) { const g = (geos.jian = G.jian.clone()), si = (g.attributes.skinIndex = G.jian.attributes.skinIndex.clone()).array, P = g.attributes.position.array; g.userData = {}; for (let i = 0; i < si.length; i += 4) { si[i] = base.jian[P[(i / 4) * 3] > 0 ? 0 : 1]; si[i + 1] = si[i + 2] = si[i + 3] = 0; } } /* 护肩挂到真身自己的两根骨头上 */ put('dai', hong); put('jinzi', hong); put('ku', hei); put('lv', lv);
  // 出炉以后的围巾：下摆烧掉一圈，缺口有深有浅，边上一道焦黑往上褪成熏黄；刚出来时焦边上还爬着一线没灭的火（uSoot>.4）
  if (G.jinzi) {
    const g = (geos.jinzib = G.jinzi.clone()), P = g.attributes.position, n = P.count, lo = new Float32Array(37).fill(9), at = (i) => ((Math.atan2(P.getX(i), P.getZ(i) + 0.01) / Math.PI) * 0.5 + 0.5) * 36, U = new Float32Array(n * 2); g.userData = {};
    for (let i = 0; i < n; i++) { const k = Math.round(at(i)) % 36; lo[k] = Math.min(lo[k], P.getY(i)); } lo[36] = lo[0];
    for (let i = 0; i < n; i++) { const a = at(i), k = Math.min(35, Math.floor(a)); U[i * 2] = a / 36; U[i * 2 + 1] = P.getY(i) - lerp(lo[k], lo[k + 1], a - k); } g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); // uv.y = 离下摆边几米
    mats.jinzib = K.clothMat({ color: 0xa81d12, trim: 0x7c120c, lining: 0x7a130c, gold: 0xcf9f45, pat: K.PAT.yun, freq: 16, gilt: 0, silk: 0.85, hemGold: 0.9, hemFreq: 40, sss: 0x3a0804, ...st, tail: `{ float ax=uv.x*6.2831853, n1=vnoise(vec3(cos(ax)*2.6,sin(ax)*2.6,3.)), n2=vnoise(p*95.), n3=vnoise(p*230.); float cut=.005+.034*smoothstep(.35,.75,n1)+.014*(n2-.35)+.005*(n3-.5), e=uv.y-cut; if(e<0.) discard;
      float ho=vnoise(p*vec3(62.,78.,62.)+4.); if(ho>.88&&e<.05) discard; float hb=smoothstep(.74,.87,ho)*smoothstep(.07,.045,e); float ch=max(1.-smoothstep(.004,.020+.012*n2,e),hb), sc=1.-smoothstep(.012,.060,e+.02*(n1-.5)); s.col=mix(s.col,s.col*vec3(.42,.30,.26),sc*.8); s.col=mix(s.col,vec3(.013,.011,.011)*(.7+.8*n3),ch); s.sss*=1.-max(ch,.7*sc); s.rough=mix(s.rough,.95,ch); s.metal*=1.-ch; s.emit*=1.-.9*ch;
      s.emit+=vec3(1.,.62,.25)*1.3*smoothstep(.42,.6,uSoot)*(1.-smoothstep(.0008,.0032,e))*smoothstep(.45,.75,vnoise(vec3(p.xy*48.,uTime*1.1))); }` });
  }
  // 冠歪：第五幕末以后换成转过一点的同一顶。歪十二度，正面一眼看得出
  const tilt = new THREE.Matrix4().makeTranslation(0, 1.44, 0).multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(-6 * D, 8 * D, -12 * D))).multiply(new THREE.Matrix4().makeTranslation(0.006, -1.438, 0)), tv = (p) => new THREE.Vector3(...p).applyMatrix4(tilt).toArray();
  if (G.guan) { geos.guanw = turned(G.guan, tilt); mats.guanw = guanM; geos.zhuw = turned(G.zhu, tilt); mats.zhuw = pearl; }
  hei.sheen = 0.15; hei.sheenColor.set(0x3a3a46); hong.sheen = 0.25; hong.sheenColor.set(0xa03020);
  put('ye', K.clothMat({ color: 0x4d6b2a, trim: 0x5e4a26, lining: 0x8a7a2e, silk: 0.3, hemGold: 0, sss: 0x33480e, rim: 0.7, ...st })); mats.ye.sheen = 0.25; if (G.cao) { geos.cao = G.cao; mats.cao = mats.ye; }
  // 直裰是师父的：和他身上那件同一匹布，灰蓝领，只是更旧、更粗、洗得发白。形状每帧由 zhiduo.js 摆（见那边开头），所以几何各要自己的一份；
  // 骨头全挂在胯上（顶点已经是摆好的位置，换算到胯的静止坐标里存），shader 里的 p 换成纸样坐标：布纹、补丁、针脚长在布上，不随褶子滑
  const zhi = d.meta.zhi && G.bu && G.ling ? ['bu', 'ling'].map((k) => {
    const g0 = G[k], n = g0.attributes.position.count, g = new THREE.BufferGeometry(), dy = (a) => { const b = new THREE.BufferAttribute(a.array.slice(), a.itemSize, a.normalized); b.usage = THREE.DynamicDrawUsage; return b; }, U = g0.attributes.uv.array, R = new Float32Array(n * 3), ax = new Float32Array(n * 2), nei = new Uint8Array(n), I4 = new Uint8Array(n * 4), W4 = new Uint8Array(n * 4);
    for (const a of ['position', 'normal', 'bake']) g.setAttribute(a, dy(g0.attributes[a])); for (let i = 0; i < n; i++) { const u = U[i * 2], v = U[i * 2 + 1], q = Math.round(u / 4), x = k === 'bu' ? u - q * 4 : u; R[i * 3] = x; R[i * 3 + 1] = v; R[i * 3 + 2] = k === 'bu' ? (q & 1 ? -0.12 : 0.12) : 0.3; ax[i * 2] = x; ax[i * 2 + 1] = v; if (q > 1) nei[i] = 1; I4[i * 4] = INDEX.hips; W4[i * 4] = 255; }
    if (k === 'ling') { const P = g0.attributes.position; for (let i = 0; i < n; i++) { ax[i * 2] = P.getX(i); ax[i * 2 + 1] = P.getY(i); } } // 领襟的 uv 是沿着领子量的；左右归哪只胳膊管，看它静止时在哪边
    g.setAttribute('uv', g0.attributes.uv); g.setAttribute('rest', new THREE.BufferAttribute(R, 3)); g.setAttribute('skinIndex', new THREE.BufferAttribute(I4, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(W4, 4, true)); g.setIndex(g0.index); g.userData.pose = g0; /* 远处减面照静止那份形状减 */ geos[k] = g;
    for (const [kind, r] of [['shadow', 0.3], ['mirror', 0.3]]) { const q = new THREE.BufferGeometry(); q.setIndex(lite(g0, r).index); for (const a in g.attributes) q.setAttribute(a, g.attributes[a]); g.userData[kind] = q; } // 影子、倒影里用三成面，顶点还是同一份
    const K0 = []; for (let i = 0; G[k + (i || '')]; i++) { const a = G[k + (i || '')].attributes; K0.push({ P: a.position.array, N: a.normal.array, B: a.bake.array }); } return { g, ax, nei: k === 'bu' ? nei : null, si: g0.attributes.skinIndex.array, sw: g0.attributes.skinWeight.array, K: K0 };
  }) : null;
  if (zhi) { const m = K.clothMat({ color: ZD.bu, trim: ZD.ling, lining: ZD.bu2, gold: ZD.ling2, silk: 0, hemGold: 0, sss: ZD.sss, rim: 0.8, ...st, rest: true, uv: true, tail: ZHI }); m.sheen = 0.3; m.sheenRoughness = 0.7; m.sheenColor.set(ZD.sheen); mats.bu = mats.ling = m; parts.bu = { order: 0.012 }; parts.ling = { order: 0.013 }; } // 次序错开：引擎会把远处同材质的部件并成一件存起来，那份是不动的
  if (G.dai) { geos.budai = G.dai; mats.budai = K.clothMat({ color: 0x9a8c76, silk: 0, hemGold: 0, ...st }); geos.kulu = G.ku; mats.kulu = K.clothMat({ color: 0x4a4238, lining: 0x8f8270, silk: 0, hemGold: 0, ...st }); }
  // —— 翎子
  const strands = {}, cloths = {}, pipe = d.meta.pipe, mir = (p, m) => [p[0] * m, p[1], p[2]], plume = [pipe, [0.085, 1.79, -0.085], [0.165, 2.02, -0.24], [0.25, 2.11, -0.48], [0.33, 2.03, -0.74], [0.39, 1.83, -0.96]];
  const wid = (u) => 0.029 * Math.min(1, 0.3 + u * 2.2) * Math.pow(Math.max(0, 1 - Math.pow(u, 3.2)), 0.55), ling = lingMat(0), lingB = lingMat(1), FS = { bone: 'head', n: 15, kind: 'feather', width: wid, stiff: [36, 7.5], zeta: 0.32, gravity: 0.22, drag: 1.1, collide: false, flutter: 0.35, maxBend: [10, 19], dev: [16, 95], hang: 0.9, seg: 4 }; // hang：低头时翎子仍往上扬，不会整根朝前戳出去
  for (const [s, m] of [['L', 1], ['R', -1]]) strands['ling' + s] = { ...FS, sideDir: [0.75, 0, m * 0.66], pts: plume.map((p) => mir(p, m)), mat: ling };
  strands.lingRw = { ...FS, sideDir: [0.75, 0, -0.66], pts: plume.map((p) => tv(mir(p, -1))), mat: ling };
  strands.lingLw = { ...FS, sideDir: [0.75, 0, 0.66], n: 8, pts: [[0, 1], [1, 0.5], [2, 0.12]].map(([i, k]) => tv(i === 2 ? [0.14, 1.95, -0.17] : plume[i])), width: (u) => wid(u * 0.45), stiff: [38, 22], mat: lingB };
  // —— 尾巴：卷起来时别钻进甲里（真身的定义上补一层腰背碰撞）
  if (def.strands?.tail) strands.tail = { ...def.strands.tail, skip: ['hips', 'legL', 'legR', 'armL', 'armR'], pad: 0.042 };
  // —— 围巾两条飘带
  const RB = { bone: 'chest', n: 32, kind: 'ribbon', seg: 2, cross: 5, stiff: [9, 0.6], zeta: 0.35, gravity: 0.62, drag: 2.6, carry: 0.5, flutter: 0.9, pad: 0.058, maxBend: [40, 20], root: 2, crest: 3, vmax: 2.8, fall: 1, twist: 0.85, ripple: 0.2, slant: 1.1, skip: ['neck', 'armL', 'armR', 'foreL', 'foreR'], width: (u) => 0.014 + 0.024 * ss(0, 0.22, u) + 0.012 * ss(0.35, 1, u) }; // 结子底下收拢、往下渐渐放宽、梢头斜裁：等宽齐头看着像块木板
  const tail = (m, k) => [[m * 0.026, 1.142, -0.092], [m * 0.07, 1.06, -0.2], [m * 0.115, 0.8, -0.36], [m * 0.15, 0.42, -0.5 - 0.06 * m], [m * 0.24, 0.1, -0.78 - 0.1 * m]].slice(0, k), red = chouMat({}), redB = chouMat({ burn: 1.6 });
  strands.jinL = { ...RB, pts: tail(1), mat: red }; strands.jinR = { ...RB, pts: tail(-1), mat: red };
  strands.jinLb = { ...RB, slant: 0, n: 16, pts: tail(1, 3), mat: redB }; strands.jinRb = { ...RB, slant: 0, n: 18, pts: [...tail(-1, 3), [-0.12, 0.62, -0.42]], mat: redB };
  // —— 丝绦：腰结垂下两条，梢上打穗
  const tao = chouMat({ hem: 0.6, tassel: 0.24 }); for (const [k, x, l] of [['taoA', 0.075, 0.36], ['taoB', 0.1, 0.29]]) strands[k] = { bone: 'hips', n: 8, kind: 'ribbon', seg: 3, pts: [[x, 0.765, 0.098], [x + 0.018, 0.765 - l * 0.4, 0.142], [x + 0.03, 0.765 - l, 0.15]], width: (u) => 0.011 + 0.005 * u, stiff: [16, 4], zeta: 0.5, gravity: 1, drag: 1.4, carry: 0.8, pad: 0.05, skip: ['hips', 'spine', 'chest', 'armL', 'armR', 'foreL', 'foreR', 'head', 'neck'], mat: tao };
  // —— 虎皮裙：一整张皮围一圈，襟口开在左前；毛是真的壳层毛
  const A0 = 0.42, SPAN = Math.PI * 2 + 0.16, hem = (u) => { const e = Math.min(u, 1 - u); return 0.232 + 0.075 * Math.exp(-e * e * 260) + 0.014 * Math.sin(u * 23) + 0.012 * Math.sin(u * 41 + 1); };
  const hupi = (R0, len, rOut) => ({ nu: 41, nv: 9, iter: 4, sub: 2, at: (u, v) => { const a = A0 + u * SPAN, k = 0.018 * (u - 0.5), ov = Math.min(u, 1 - u) < 0.06 ? (u > 0.5 ? 0.009 : -0.004) : 0, r = lerp(R0, rOut, Math.pow(v, 0.8)) + ov + k * 0.2 + 0.011 * v * Math.cos(a * 7 + 1.2), y = 0.792 - v * len(u); return [Math.sin(a) * r, y, Math.cos(a) * r * lerp(0.94, 0.9, v) - 0.004]; }, bone: (u, v) => { const x = Math.sin(A0 + u * SPAN), k = 0.62 * Math.pow(v, 0.8); return [['hips', 1 - k], ['legL', k * (0.5 + 0.5 * clamp(x * 1.6, -1, 1))], ['legR', k * (0.5 - 0.5 * clamp(x * 1.6, -1, 1))]]; }, hold: [28, 16], dev: [34, 52], vmax: 2.6, fall: 1.4, gravity: 0.8, drag: 1.1, pad: 0.036, bend: 0.3, skip: ['chest', 'spine', 'hips', 'armL', 'armR', 'foreL', 'foreR', 'head', 'neck'], mat: huMat() });
  cloths.hupi = hupi(0.112, hem, 0.158);
  cloths.buT = { ...hupi(0.105, (u) => 0.37 + 0.012 * Math.sin(u * 19), 0.152), nu: 37, nv: 11, hold: [22, 3], pad: 0.01, gravity: 0.9, bend: 0.16, mat: chouMat({ color: ZD.bu, hem: 0, fray: 0.07, sheen: ZD.sheen, sss: ZD.sss }) };
  const buD = chouMat({ color: ZD.ling, hem: 0, fray: 0.1, sheen: ZD.sheen, sss: ZD.sss }); strands.buA = { ...strands.taoA, width: (u) => 0.012 + 0.003 * u, mat: buD }; strands.buB = { ...strands.taoB, width: (u) => 0.012 + 0.003 * u, mat: buD };
  // 甲下、护腕下的皮毛一律剪掉：只留肘弯那一段，免得毛从金甲里扎出来
  const along = (a, b) => (x, y) => ((Math.abs(x) - a[0]) * (b[0] - a[0]) + (y - a[1]) * (b[1] - a[1])) / ((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2), tA = along(J.armL, J.foreL), tF = along(J.foreL, J.handL), elbow = [];
  for (const [k, from, keep] of [['zhou', 'uarm', (x, y) => tA(x, y) > 0.2], ['wan', 'farm', (x, y) => tF(x, y) < 0.45 || tF(x, y) > 0.55], ['f_zhou', 'f_uarm', (x, y) => tA(x, y) > 0.3], ['f_wan', 'f_farm', (x, y) => tF(x, y) < 0.32 || tF(x, y) > 0.76]]) {
    const src = BG[from]; if (!src) continue; const g = trim(src.isMesh ? src.geometry : src, keep); elbow.push(k); mats[k] = src.isMesh ? src.material : def.mats[from];
    if (src.isMesh) { const m = new THREE.SkinnedMesh(g, src.material); m.castShadow = false; m.receiveShadow = true; m.renderOrder = 1; geos[k] = m; } else geos[k] = g;
  }
  // 直裰的袖子宽，抬手就往肘上褪，露多少随姿势走：左右胳膊各备一整条（上臂下半截连小臂），三角从肩到腕排好队，zhiduo.js 每帧看袖口褪到哪儿，从那里往前画。袖子里头的毛不画，免得从布里扎出来
  const cuff = [], lf = Math.hypot(J.handL[0] - J.foreL[0], J.handL[1] - J.foreL[1]), la = Math.hypot(J.foreL[0] - J.armL[0], J.foreL[1] - J.armL[1]) / lf, tau = (x, y) => { const f = tF(x, y); return f > 0 ? f : Math.min(0, (tA(x, y) - 1) * la); }, bare = { L: [], R: [], bo: [] };
  for (const [n0, a0, b0, far] of [['xiaobi', 'uarm', 'farm', 0], ['f_xiaobi', 'f_uarm', 'f_farm', 1]]) for (const s of 'LR') {
    const A = BG[a0], B = BG[b0], m = s === 'L' ? 1 : -1, k = n0 + (s === 'L' ? '' : 'R'); if (!A || !B) continue; const ga = A.isMesh ? A.geometry : A, gb = B.isMesh ? B.geometry : B; if (ga.attributes.position !== gb.attributes.position) continue; const P = gb.attributes.position.array, T = [];
    for (const I of [ga.index.array, gb.index.array]) for (let i = 0; i < I.length; i += 3) { const x = (P[I[i] * 3] + P[I[i + 1] * 3] + P[I[i + 2] * 3]) / 3, y = (P[I[i] * 3 + 1] + P[I[i + 1] * 3 + 1] + P[I[i + 2] * 3 + 1]) / 3, t = tau(x, y); if (x * m > 0 && t > (far ? -0.35 : -0.5)) T.push([t, I[i], I[i + 1], I[i + 2]]); }
    T.sort((p, q) => p[0] - q[0]); let g = trim(gb, () => false); g.setIndex(T.flatMap((q) => q.slice(1))); g = compact(g); g.attributes.position.usage = THREE.DynamicDrawUsage; if (far) g.attributes.bake.usage = THREE.DynamicDrawUsage; g.userData = { ...g.userData, dyn: true }; /* 画多少随时变：别拿去减面、合并 */ bare[s].push({ g, t: Float32Array.from(T, (q) => q[0]), far, I: g.index.array.slice(), B: g.attributes.bake.array.slice(), V: Float32Array.from({ length: g.attributes.position.count }, (_, i) => tau(g.attributes.position.getX(i), g.attributes.position.getY(i))) }); parts[k] = { order: (far ? 1 : 0.01) + (s === 'L' ? 0.001 : 0.002), cast: !far }; cuff.push(k); mats[k] = B.isMesh ? B.material : def.mats[b0]; if (B.isMesh) { const q = new THREE.SkinnedMesh(g, B.material); q.castShadow = false; q.receiveShadow = true; q.renderOrder = 1; geos[k] = q; } else geos[k] = g;
  }
  // 领口里露出来的颈子和心口：从躯干上裁一小片（连毛）。前头只留交领那个尖口，后头只留领圈以上，免得毛从衣服里扎出来
  for (const [k, from, m] of [['bo', 'torso', 0], ['f_bo', 'f_torso', 0.012]]) { const src = BG[from]; if (!src) continue; const g = trim(src.isMesh ? src.geometry : src, (x, y, z) => (z > -0.01 ? (m ? y > 1.02 && x > -0.022 * ss(1.04, 1.15, y) && x < 0.012 + 0.036 * ss(1.02, 1.15, y) : y > 0.985 && x > -0.012 - 0.036 * ss(1.02, 1.15, y) && x < 0.014 + 0.042 * ss(1.0, 1.15, y)) : y > 1.172 + m * 1.5 && Math.abs(x) < 0.05)); if (bare.bo) { // 靠右肩的那几片排到最后：右胳膊一举，它们会跟着锁骨顶到领襟外头，那时候不画（见 zhiduo.js）
      const P = g.attributes.position, I = Array.from(g.index.array), T = []; for (let i = 0; i < I.length; i += 3) T.push([I[i], I[i + 1], I[i + 2]]); const far = (t) => t.some((v) => { const x = P.getX(v), y = P.getY(v); return P.getZ(v) > -0.01 && y < 1.135 && x < -0.012 * (1 + ss(1.04, 1.15, y)); }), A = T.filter((t) => !far(t)), B = T.filter(far); g.setIndex([...A, ...B].flat()); g.userData = { ...g.userData, dyn: true }; bare.bo.push({ g, n: A.length * 3, all: T.length * 3 }); parts[k] = { order: m ? 1.003 : 0.014 }; }
    cuff.push(k); mats[k] = src.isMesh ? src.material : def.mats[from]; if (src.isMesh) { const q = new THREE.SkinnedMesh(g, src.material); q.castShadow = false; q.receiveShadow = true; q.renderOrder = 1; geos[k] = q; } else geos[k] = g; }
  if (BG.nail) { geos.zhijia = trim(BG.nail, (x, y) => y > 0.35); mats.zhijia = def.mats.nail; } // 穿靴时只留手指甲
  const props = { staff: makeRuyi(stage) };
  const DS = ['guan', 'zhu', 'jia', 'jin', 'jian', 'dai', 'jinzi', 'ku', 'lv', 'hupi', 'hupiF', 'taoA', 'taoB', 'lingL', 'lingR', 'jinL', 'jinR'], swap = { guan: 'guanw', zhu: 'zhuw', /* 左翎烧短的 lingLw 不再自动换上：两根一长一短，看着像穿帮 */ lingR: 'lingRw', jinL: 'jinLb', jinR: 'jinRb', jinzi: 'jinzib' };
  const looks = { shihou: [...BARE, 'ye', 'cao'], dasheng: [...FACE, ...LIMB, ...elbow, ...DS], bagua: [...FACE, ...LIMB, ...elbow, ...DS.map((k) => swap[k] || k)], lu: [...FACE, ...LIMB, ...cuff, 'tuft', 'foot', 'nail', 'bu', 'ling', 'budai', 'kulu', 'hupi', 'hupiF', 'buT', 'buA', 'buB'] };
  function setup(w) {
    for (const k of ['jin', 'jian', 'jia']) if (w.parts[k]) w.parts[k].userData.lod = false; // 减面只管轮廓，不认得“这一圈嵌乌蓝、那一圈是金箍”，中远景里护腕就糊成一只纯金筒。甲一共一万七千面，一直用原网格
    const HU = w.cloths.hupi; { const m = HU.mesh, f = fur(m.geometry, { rest: true, length: 0.0125, density: 300, color: 0xffffff, tip: 0xd9c49a, mask: 'mix(.55,1.15,smoothstep(.75,1.,uv.y))', comb: 'vec3(0.,-1.,0.)', lean: 0.85, clump: 0.6, rim: 0.7, dark: 0.42, frag: TIGER, colorGLSL: 'float bb; c=tiger(p,uv,bb)*(.8+.5*id)*(.75+.5*h);', stateGLSL: '' }); f.matrixAutoUpdate = f.matrixWorldAutoUpdate = false; f.frustumCulled = false; w.addPart('hupiF', f, f.material, { cast: false }); }
    for (const [k, ra, rb] of [['hupi', 0.1, 0.086], ['buT', 0.09, 0.077]]) if (w.cloths[k]) drape(w, w.cloths[k], ra, rb);
    if (zhi && d.meta.zhi.qun) { const q = new Dun(w, d.meta.zhi.qun); q.hook(w.cloths.hupi, 'hupi'); q.hook(w.cloths.buT, 'buT'); q.hook(w.strands.buA, 'dai'); q.hook(w.strands.buB, 'dai', 8); }
    if (zhi) { // 直裰：骨头定了以后摆一遍布；惯性跟着引擎的步子走
      const z = new Zhiduo(w, zhi, d.meta.zhi.keys, bare), c0 = w.commit, s0 = w.simStep, i0 = w.simReset, dep = new THREE.MeshDepthMaterial(); dep.onBeforeCompile = (h) => { h.vertexShader = h.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed-=normalize(normal)*.009;'); }; dep.customProgramCacheKey = () => 'zhiduo-dep'; /* 影子里用的是减过面的布，大三角会凸到真布外头，在褶上投出一道道黑口子：往里收九毫米 */ for (const k of ['bu', 'ling', 'xiaobi', 'xiaobiR']) if (w.parts[k]) w.parts[k].customDepthMaterial = dep; // 单独投影：并进全身那份影子里的话，影子也是不动的
      w.commit = function (...a) { const r = c0.apply(this, a); if (w.parts.bu.visible || w.parts.ling.visible) z.update(); return r; }; w.simStep = function (dt) { s0.call(this, dt); if (w.parts.bu.visible) z.simStep(dt); }; w.simReset = function () { i0.call(this); z.simReset(); };
    }
    // 飘带的根长在领巾的皮上：取领巾后颈正中那一圈顶点的权重
    { const J = geos.jinzi, P = J.attributes.position.array, I = J.attributes.skinIndex.array, W = J.attributes.skinWeight.array; for (const k of ['jinL', 'jinR', 'jinLb', 'jinRb']) { const s = w.strands[k]; if (!s) continue; const [x, y, z] = s.pts[0], m = new Map(); let sum = 0; for (let v = 0; v < P.length / 3; v++) { const e = Math.exp(-((P[v * 3] - x) ** 2 + (P[v * 3 + 1] - y) ** 2 + (P[v * 3 + 2] - z) ** 2) / 0.0009); if (e > 0.02) for (let q = 0; q < 4; q++) { const g = W[v * 4 + q] * e; if (g > 0) { const b = I[v * 4 + q]; m.set(b, (m.get(b) || 0) + g); sum += g; } } } if (sum > 0) s.anchor = [...m].map(([b, g]) => [b, g / sum]); } }
    // 围巾的飘带不许钻进头发、翻上冠去：头本来有一个球，再给冠补一截
    { const b = new THREE.Box3().setFromBufferAttribute(geos.guan.attributes.position), cx = (b.min.x + b.max.x) / 2, cz = (b.min.z + b.max.z) / 2, r = (b.max.x - b.min.x) * 0.30, cap = { i: w.caps.find((c) => c.a === w.hc).i, a: [cx, b.min.y + r * 0.8, cz], b: [cx, b.max.y - r * 0.5, cz], ra: r, rb: r * 0.7, A: [0, 0, 0], B: [0, 0, 0] }; w.caps.push(cap); for (const k of ['jinL', 'jinR', 'jinLb', 'jinRb']) w.strands[k]?.caps.push(cap); }
    const hat = makeHat(); w.attach('head', hat.root); let hatOn = false, hatO = {};
    // 桃核：和 4-3 咬出来的、7-5 掌心里的、8-3 冒芽的是同一颗（同形同料，半长 HE 米）。耳边那颗的位置、躺法照 4-4 他别上去的那一下：右耳前上沿，露半颗在外头，正面看得见
    const HE = 0.0364, heG = pitWhole(56, 40), heM = pitMat(), pits = {}; heM.userData.u.uSz.value = HE; heM.userData.u.uWet.value = 0.3; heM.userData.u.uEm.value = 0.5;
    const pit = (k, bone, pos, rot, sc = 1) => { const m = mesh(heG, heM); m.userData.lod = false; m.scale.setScalar(HE * sc); m.rotation.copy(rot); const h = new THREE.Group(); h.add(m); w.attach(bone, h, { pos }); h.userData.p0 = h.position.clone(); pits[k] = h; };
    const es = def.sockets?.earR?.pos || [-0.148, 1.352, -0.03], eX = new THREE.Vector3(-0.5, 0, 1).normalize(), eY = new THREE.Vector3(-0.55, 0.8, 0).addScaledVector(eX, -0.55 * 0.5 / Math.hypot(0.5, 1)).normalize();
    pit('ear', 'head', [es[0] - 0.034, es[1] + 0.050, es[2] + 0.030], new THREE.Euler().setFromRotationMatrix(new THREE.Matrix4().makeBasis(eX, eY, new THREE.Vector3().crossVectors(eX, eY))));
    const g = w.R.armR.grip; pit('palmR', 'handR', def.sockets?.palmR?.pos || [J.handR[0] + g[0] * 0.86, J.handR[1] + g[1] * 0.86, J.handR[2] + g[2]], new THREE.Euler(0.4, 0, 0.75), 0.69); // 掌心里那颗和 7-5 近景一样大
    /** 官帽。on 戴上；turn 左右转角度；lift 0..1 右眼前的帽檐被扒开；flap 帽翅扇动角度；drop 离落到肩还差几米；lift 时右手两指自动搭到檐口，hand:false 不搭。写在 pose() 之后 */
    w.hat = (o = {}) => { hatO = o; hatOn = o.on !== false && o.on !== 0; hat.root.visible = hatOn; if (hatOn) { hat.set(o); if (!(o.drop > 0.12)) w.hide('guan', 'zhu', 'guanw', 'zhuw', 'lockM', 'kmao'); const k = ss(0, 0.6, o.lift || 0); if (k > 0 && o.hand !== false) w.arm('R', { p: w.point('maoyan'), space: 'world', pole: [1, -0.8, 0.3], fingers: [0.05, 0.98, 0.05], palm: [-0.75, 0, -0.65], hand: [10, 12, 16, 34, 52, 84, 96, 3] }, k); } return w; };
    /** 桃核放哪：'ear' 别在右耳上沿 / 'palmR' 右掌心 / false 收起；k 大小（1 = 全片同一颗的真实大小，不用再放大）；off [x,y,z] 只在这一帧挪一点（米，头骨坐标，右耳那边 +x 是往头心收），个别机位上它和耳朵之间露缝时用，默认不挪 */
    w.he = (where = 'ear', k = 1, off = null) => { for (const q in pits) { pits[q].visible = q === where; pits[q].position.copy(pits[q].userData.p0); if (off && q === where) pits[q].position.add(new THREE.Vector3(...off)); pits[q].scale.setScalar(Math.max(k, 1e-3)); } return w; };
    const r0 = w.reset.bind(w); w.reset = () => { r0(); w.hat({ on: false }); w.he(false); props.staff.userData.reset(); return w; }; w.reset();
  }
  return { geos, mats, parts, strands, cloths, props, looks, sockets: { maoyan: { bone: 'head', pos: [-0.142, HATY + 0.035, 0.24] } }, body: { hips: 0.078, chest: 0.08 }, setup };
}
