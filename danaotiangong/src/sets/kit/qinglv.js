// 青绿山水的“峰”。与 nature/rock.js 的石柱不同：石柱直上直下，远看像帘子；这里每座峰是几片斜面夹出来的尖，
// 坡脚外扩、坡上有一级级能长树的石台，大峰前面叠小峰（层峦叠嶂），每座峰各自从赭石的脚晕染到石青的尖。
import * as THREE from 'three';
import { mat, mesh } from '../../engine/mat.js';
import { run } from '../../engine/jobs.js';
import { V, clamp, lerp, rng, noise3, fbm3, ridge3, TAU } from '../../lib/util.js';
import { geoOf, merge, M4, bakeCurv, bakeAO, sstep, INK } from './nature/core.js';

/**
 * 一座峰。H 高、R 坡脚半径；facets 斜面数；sharp >1 更尖；ledge 0..1 石台深浅；steps 石台级数；lean [x,z] 峰尖偏移；
 * cut 峰头在这个高度以下慢慢收圆（藏在平台底下当山身用）；tone 0 偏绿..1 偏青；k [脚, 尖] 设色高度
 */
export function fengGeo({ H = 40, R = 10, seed = 1, cols = 40, rows = 34, facets = 7, sharp = 1, ledge = 0.55, steps, lean, cut = null, tone = 0.5, k = [0, 1], foot = 0.45, rough = 1 } = {}) {
  const r = rng(seed * 733 + 11), F = [], P = [], T = [], B = [], I = [], W = cols + 1, S = seed * 3.71 % 97, ns = steps ?? clamp(H / (R * 0.62), 2, 9), L = lean ?? [(r() - 0.5) * R * 0.7, (r() - 0.5) * R * 0.7];
  for (let i = 0; i < facets; i++) F.push([(i + r() * 0.75) / facets * TAU, (0.36 + r() * 0.62) * sharp, 0.78 + r() * 0.34]);
  for (let j = 0; j <= rows; j++) {
    const v = 1 - (1 - j / rows) ** 1.18, cx = L[0] * v * v + (noise3(S, v * 2.6, 1) - 0.5) * R * 0.45 * v, cz = L[1] * v * v + (noise3(S, v * 2.6, 9) - 0.5) * R * 0.45 * v;
    for (let i = 0; i <= cols; i++) {
      const a = ((i % cols) / cols) * TAU, c = Math.cos(a), s = Math.sin(a), n0 = noise3(c * 1.1 + S, v * 1.6, s * 1.1 + 4), at = a + (noise3(c * 0.9 + S, v * 2.4, s * 0.9 + 20) - 0.5) * 0.9;
      const q = v * ns + n0 * 1.7, f = q - Math.floor(q), st = (Math.floor(q) + sstep(0.3, 1, f) - n0 * 1.7) / ns, on = ledge * sstep(0.32, 0.6, noise3(c * 1.7 + S + 7, v * 3, s * 1.7)), vq = clamp(lerp(v, st, on * (1 - v ** 6)), 0, 1);
      let e = 0; for (const [fa, ex, w] of F) { const d = Math.cos(at - fa); if (d > 0) e += (d / (w * (1 - vq) ** ex + 1e-4)) ** 9; } let rad = Math.min(1.5, e ** (-1 / 9));
      const g = ridge3(c * 1.7 + S, v * 1.3, s * 1.7, 2), fb = fbm3(c * 2.3 + S, v * H / R * 0.8, s * 2.3, 2) - 0.5; // 频率不能高过网格，否则崖面上全是一格格的缺口
      rad *= 1 + rough * ((g - 0.42) * 0.46 * (1 - v ** 6) + fb * 0.34); rad *= 1 + foot * Math.exp(-v * 7);
      const sh = noise3(c * 0.8 + S + 40, v * 4.2 * H / (R * 5), s * 0.8) - 0.48, s2 = noise3(c * 1.5 + S, v * 8.5 * H / (R * 5), s * 1.5 + 60) - 0.5; rad *= 1 + rough * (0.95 * sh + 0.5 * s2) * Math.sin(Math.PI * Math.min(1, 0.12 + v * 0.93)) ** 0.7; // 肩、鼻、凹颈：轮廓不能是一顶顶尖帽子
      let y = H * v + fb * R * 0.16 * (1 - v ** 4); let kk = v; if (cut !== null) { const c0 = cut - R * 0.55; if (y > c0) { y = c0 + R * 0.55 * (1 - Math.exp((c0 - y) / (R * 0.55))); kk = y / cut * 0.8; } }
      P.push(cx + c * rad * R, y, cz + s * rad * R); T.push(i / cols, v); B.push(clamp(0.55 + 0.6 * g), 0.5, clamp(lerp(k[0], k[1], kk) + (n0 - 0.5) * 0.22), clamp(tone + (n0 - 0.5) * 0.7));
    }
  }
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const a = j * W + i, b = a + 1, c = a + W; I.push(a, c, b, b, c, c + 1); }
  const g = geoOf(P, I, { uv: T, bake: B }), N = g.attributes.normal.array; for (let j = 0; j <= rows; j++) { const a = j * W * 3, b = a + cols * 3; for (let q = 0; q < 3; q++) N[a + q] = N[b + q] = (N[a + q] + N[b + q]) / 2; } return g;
}

/**
 * 层峦：一座主峰，前后叠着一圈圈矮下去的小峰。n 附峰数，wide 摊开多宽（主峰坡脚的倍数），detail 网格密度，face 附峰偏向哪一边（弧度，不给就均匀）
 * hmax 附峰最高到哪里；foot 坡脚外扩；inv:true 倒过来当悬岛的石根。返回几何（原点在主峰脚底正中）
 */
export const luanGeo = (o) => run(luanGeoG(o));
export function* luanGeoG({ H = 60, R = 13, n = 9, wide = 1.25, seed = 1, detail = 1, tone = 0.5, sharp = 1, cut = null, face = null, low = 0.2, ledge = 0.55, inv = false, k = [0, 1], ao = 40, hmax = 1e9, foot = 0.45 } = {}) {
  const r = rng(seed * 131 + 9), L = [], d1 = (x) => Math.max(8, Math.round(x * detail)); L.push(fengGeo({ H, R, seed: seed * 7 + 1, cols: d1(46), rows: d1(40), tone, sharp, cut, ledge, k, foot }));
  for (let i = 0; i < n; i++) {
    if (i % 4 === 0) yield;
    const u = (i + 0.35 + r() * 0.5) / n, a = face === null ? i * 2.39996 + r() * 0.7 : face + (i % 2 ? 1 : -1) * (0.25 + r() * 1.5) * (0.5 + u), d = R * lerp(0.55, wide, u ** 0.8), h = Math.min(H * lerp(0.80, low, u ** 0.75) * (0.8 + r() * 0.36), hmax * (0.72 + 0.28 * r())), w = R * lerp(0.62, 0.40, u) * (0.75 + r() * 0.5);
    L.push({ geo: fengGeo({ H: h, R: w, seed: seed * 31 + i * 5, cols: d1(lerp(30, 20, u)), rows: d1(lerp(28, 16, u)), facets: 6, tone: clamp(tone + (r() - 0.5) * 0.8), sharp: sharp * (0.85 + r() * 0.35), lean: [Math.cos(a) * w * 0.25, Math.sin(a) * w * 0.25], ledge, k, foot }), m: M4([Math.cos(a) * d, -H * 0.004 * i, Math.sin(a) * d]) });
  }
  yield; const g = merge(L); if (inv) { const P = g.attributes.position.array, N = g.attributes.normal.array, X = g.index.array, B = g.attributes.bake.array; for (let i = 1; i < P.length; i += 3) { P[i] *= -1; N[i] *= -1; } for (let i = 0; i < X.length; i += 3) { const t = X[i]; X[i] = X[i + 1]; X[i + 1] = t; } for (let i = 2; i < B.length; i += 4) B[i] = 0.34 - B[i] * 0.34; }
  yield; bakeCurv(g, 1.7, 3); yield; if (ao) bakeAO(g, { res: ao, k: 0.95 }); return g;
}

export const DECL = `uniform vec3 uQing,uLv,uZhe,uMo,uJin; uniform vec4 uQk; /* 纹理频率, 描金, 苔草, 凹凸 */
/* 皴的凹凸：竖向拉长的脊沟两级。给解析梯度用——屏幕导数在大全景里会把崖面碎成一格格的砖 */
float hq(vec3 q, vec3 o, vec2 b){ vec3 a=vec3(dot(q,vec3(.80,-.30,.52)),dot(q,vec3(.17,.94,.29))*.26,dot(q,vec3(-.57,-.14,.81)))+o; float x=abs(vnoise(a*3.2)*2.-1.), y=b.y>0.?abs(vnoise(a*8.6+5.)*2.-1.):0.; float z=b.y>.85?abs(vnoise(a*vec3(21.,30.,21.)+9.)*2.-1.)*(b.y-.85)*6.6:0.; return min(x,.55)*.17*b.x+min(y,.6)*.062*b.y+min(z,.7)*.026; }`;
// 设色照古法：赭石打底，石绿罩山腰，石青点峰头，每一层先淡后浓（叠晕）；凹处积墨，棱上勾一线泥金，石台上点苔。
// 皴笔断断续续、随形扭转，并且只出现在一片片区域里：处处都皴就成了布纹。
export const SURF = /* glsl */`
  vec3 q=p*uQk.x; float up=n.y, l1=lod(uQk.x*3.6), l2=lod(uQk.x*9.5), l3=lod(uQk.x*24.);
  vec3 qg=mat3(.36,.48,-.80,-.80,.60,0.,.48,.64,.60)*q; float fz=uQk.x*length(fwidth(p)), b2=1.-smoothstep(.07,.22,fz*8.6), b3=1.-smoothstep(.07,.22,fz*27.); float w=vnoise(q*.62+3.), m=fbm3(q*1.5+11.), g3=mix(.5,vnoise(qg*24.),l3), pa=vnoise(q*.95+30.);
  /* 噪声格子转一个角度：正着放，格线会在崖面上印出一块块砖 */
  vec3 qr=mat3(.80,.17,-.57,-.30,.94,-.14,.52,.29,.81)*q, qs=vec3(qr.x,qr.y*.26,qr.z)+(vec3(w,m*.6,m)-.5)*.95; float steep=1.-smoothstep(.40,.80,abs(up));
  float s1=1.-abs(vnoise(qs*3.2)*2.-1.), s2=1.-abs(vnoise(qs*8.6+5.)*2.-1.), s3=1.-abs(vnoise(qs*vec3(27.,38.,27.)+9.)*2.-1.); float cun=(pow(s1,6.)*l1*.8+pow(s2,5.)*l2*.6+pow(s3,4.)*l3*.35)*smoothstep(.34,.66,pa)*steep;
  float sn=vnoise(vec3(qr.x*.6+m*1.3,qr.y*1.9+w*2.6,qr.z*.6)), crk=pow(1.-abs(sn*2.-1.),12.)*l1*steep*smoothstep(.62,.36,pa); cun=min(cun+crk*.35,1.);
  float cv=(bk.y-.5)*2., k=bk.z+(m-.5)*.30+cv*.10+up*.05, hue=clamp(bk.w+(id-.5)*.5,0.,1.);
  vec3 zhe=uZhe*(.70+.75*w), pale=vec3(.36,.335,.20), lv=uLv*mix(vec3(.50,.50,.62),vec3(2.1,1.15,1.05),m), qing=mix(uQing*vec3(.62,.62,.80),vec3(.075,.235,.300),w);
  vec3 c=mix(zhe,pale,smoothstep(.10,.26,k)*.45); c=mix(c,lv,smoothstep(.20,.46,k)); c=mix(c,mix(lv,uQing*1.5+.03,.6),smoothstep(.46,.62,k+(hue-.5)*.45)*.7); c=mix(c,qing,smoothstep(.60,.90,k+(hue-.5)*.45));
  c*=mix(.42,1.42,smoothstep(-.55,.55,cv+(g3-.5)*.25)); c=mix(c,uMo,clamp(cun*.62+smoothstep(.0,-.75,cv)*.45,0.,.88)); c*=.78+.44*g3; c*=mix(.30,1.12,smoothstep(.12,.92,bk.x)); /* 山坳沉下去，山脊浮上来 */
  float turf=smoothstep(.40,.80,up+(m-.5)*.6)*uQk.z; vec3 gr=mix(uLv*vec3(.45,.75,.35),uLv*vec3(1.35,1.02,.60),g3*.6+w*.4); c=mix(c,gr,turf*.88);
  float dot_=smoothstep(.60,.74,vnoise(qg*12.+7.))*smoothstep(.02,.30,up)*(1.-smoothstep(.75,.95,up))*lod(uQk.x*12.)*uQk.z; c=mix(c,c*vec3(.45,.62,.45),dot_*.8);
  float ed=smoothstep(.42,.86,cv+(g3-.5)*.35)*smoothstep(.25,.6,bk.z)*(.35+.65*smoothstep(.35,.6,w))*(1.-turf)*uQk.y; s.col=mix(c,uJin,ed*.7); s.metal=ed*.6; s.rough=mix(.90,.42,ed);
  vec3 qo=(vec3(w,m*.6,m)-.5)*.95; vec2 hb=vec2(1.-smoothstep(.35,.9,fz*3.2),1.-smoothstep(.3,.8,fz*8.6)); float h0=hq(q,qo,hb), he=max(.03,fz*.7); vec3 hg=vec3(hq(q+vec3(he,0.,0.),qo,hb),hq(q+vec3(0.,he,0.),qo,hb),hq(q+vec3(0.,0.,he),qo,hb))-h0; hg/=he; s.g=hg*uQk.w*mix(.45,1.,steep);
  s.h=((1.-s3*s3)*.016*b3+g3*.012*b3+dot_*.03*b2-crk*.03*b2)/uQk.x*uQk.w; s.ao=1.-cun*.45; s.rim=.55+.5*ed; s.sss=gr*turf*.25;
`;
const cache = {};
/** 青绿山石材质。scale 纹理频率（1/米：远山 .1–.2，近石 1）；gold 描金；moss 石台上的草；bump 凹凸；inst 是否带实例随机数 */
export function qlMat({ scale = 0.2, gold = 0.6, moss = 1, bump = 1, qing = INK.qing, lv = INK.lv, zhe = 0x7a5238, mo = 0x14161c, jin = 0xd9a443, inst = false } = {}) {
  const key = JSON.stringify([scale, gold, moss, bump, qing, lv, zhe, mo, jin, inst]), C = (x) => ({ value: new THREE.Color(x) });
  return (cache[key] ??= mat({ color: 0xffffff, roughness: 0.88, envMapIntensity: 0.6, bake: true, iid: inst, decl: DECL, surf: SURF, rim: 1, uniforms: { uQing: C(qing), uLv: C(lv), uZhe: C(zhe), uMo: C(mo), uJin: C(jin), uQk: { value: new THREE.Vector4(scale, gold, moss, bump) } } }));
}
/** 一座层峦。参数同 luanGeo，另有 look（qlMat 的参数）。返回 { root, geo } */
export const luan = (o) => run(luanG(o));
/** 分段版，布景的 function* 里写 yield* luanG(...) */
export function* luanG(o = {}) { const g = yield* luanGeoG(o); return { root: mesh(g, qlMat({ scale: 11 / (o.H || 60), ...o.look })), geo: g }; }
