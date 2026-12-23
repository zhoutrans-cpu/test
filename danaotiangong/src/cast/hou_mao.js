// 猴子的真毛丝：壳层毛离近了会露出一片片的“鳞”，发际也只能靠像素裁出边来。这里从毛皮网格上撒根，长出一根根有粗细、有弧度的细毛，
// 盖在壳层上面：脸周一圈（自动，走近才画）和手腕前臂（coat，特写镜头点名才造）。几何格式与 hou.js 的 tufts 相同，共用一个材质、一个着色程序。
import * as THREE from 'three';
import { clamp, smooth, lerp, rng, noise3 } from '../lib/util.js';

/**
 * 冷光下的毛色。引擎的轮廓光有一多半是不乘毛色、直接加上去的，蓝白的边一糊，金棕的毛就成了灰毛；冷主光再把剩下的棕滤成灰紫。放在 fin 里补这一笔：
 * ① 冷轮廓光收到三分之一，再乘上毛自己的颜色（身上几乎没受光、只靠勾边认形的地方照旧，黑里的剪影不变）；② 受光的颜色往“同样亮度、毛的本色”拉回 k，光本身暖就不动；③ 暗部垫到主光的 fl 成。
 * 只认冷光：暖灯、白天的镜头里各项都是 0。染成剪影的（uTint）不管。lk 是导演没法、也不必去调的内部倍数（霜、真毛特写时收掉）
 */
export const LENG = /* glsl */`
const vec3 LW=vec3(.3,.55,.15);
float lengOf(vec3 c){ return smoothstep(.05,.24,(c.b-c.r)/(c.r+c.g+c.b+1e-4)); }
/* rr：引擎刚加上去的那份轮廓光（还没乘颜色的混合）；fo 1 = 没受光的地方也照收 */
vec3 lengRim(vec3 lit, vec3 alb, vec3 rr, float lk, float fo){ vec3 m=mix(vec3(1.),alb*1.6,.45), old=rr*m; float q=lengOf(uRimCol)*(1.-uTint.a)*lk; q*=max(fo,smoothstep(.004,.05,dot(max(lit-old,0.),LW))); return max(lit+(rr*min(alb/max(dot(alb,LW),.05),vec3(2.2))*.3-old)*q,0.); }
vec3 leng(vec3 lit, vec3 emit, vec3 alb, vec3 rr, float k, float fl, float lk){ lit=lengRim(lit,alb,rr,lk,0.); vec3 r=max(lit-emit,0.), L=r/max(alb,vec3(.02)); float g=(1.-uTint.a)*(1.-uYe)*lk, la=max(dot(alb,LW),.004), l=dot(r,LW), c=lengOf(L)*g;
  float kc=lengOf(uKeyCol)*g, f0=la*dot(uKeyCol,LW)*fl; r=mix(r,alb*(l/la),k*c); r+=mix(alb/la,vec3(.78,.98,1.2),.3)*(max(f0-l,0.)*.85*kc); /* 垫的这点底光掺三成夜色：全用毛色，暗面会像点着了一样往外冒橘 */ return r+emit; }`;
/** 写在 fin 开头：引擎刚加上去的那份轮廓光，照 engine/mat.js 的式子再算一遍（它的中间量到 fin 这儿已经出了作用域；那边改了这里要跟着改） */
export const RR = /* glsl */`vec3 rr; { vec3 rv=normalize(vViewPosition), rn=normalize(mix(normal,nonPerturbedNormal,.8*smoothstep(.003,.015,length(fwidth(vWPos))))); rr=uRimCol*(pow(1.-saturate(dot(rn,rv)),uRimP)*smoothstep(-.35,.85,dot(inverseTransformDirection(rn,viewMatrix),uRimDir))*uRim*S.rim*(.3+.7*bAo)); } `;

const CACHE = new WeakMap(), ss = (a, b, x) => smooth((x - a) / (b - a));
/** 几何按雕刻数据缓存：同一只猴在片里有好几个分身（老手、远处的他），顶点只存一份；画多少根各管各的 */
function share(pelt, key, make) { let m = CACHE.get(pelt); if (!m) CACHE.set(pelt, (m = {})); const g = (m[key] ??= make()), s = new THREE.BufferGeometry(); for (const k in g.attributes) s.setAttribute(k, g.attributes[k]); s.setIndex(g.index); s.boundingSphere = g.boundingSphere; s.userData.dyn = true; return s; }

/**
 * 在网格上撒 n 根毛。where(p,n,b) → 疏密权重；hair(p,n,b,R) → { len 米, d0 根向, d1 梢向, lift 根离皮多高, w 半宽, young/old 小时候与老了各长几成, sag 下垂, pale 0..1 浅毛, skin 0..1 根部有多像皮肤, tone 明暗 } 或 null。
 * b = 烘焙 [遮蔽, 曲率, 毛长, 浅毛]。撒点用黄金分割序列：只画前面几成也仍然均匀，远了就少画。
 */
function hairs(pelt, n, seg, seed, where, hair) {
  const P = pelt.attributes.position, N = pelt.attributes.normal, B = pelt.attributes.bake, I = pelt.index, SI = pelt.attributes.skinIndex, SW = pelt.attributes.skinWeight, R = rng(seed), V = () => new THREE.Vector3(), a = V(), b = V(), c = V(), t = V(), p = V(), nn = V(), bk = [0, 0, 0, 0], cdf = [], tri = []; let sum = 0;
  const bake = (i, j) => (j === 0 ? B.getX(i) : j === 1 ? B.getY(i) : j === 2 ? B.getZ(i) : B.getW(i));
  for (let i = 0; i < I.count; i += 3) { const v = [I.getX(i), I.getX(i + 1), I.getX(i + 2)]; a.fromBufferAttribute(P, v[0]); b.fromBufferAttribute(P, v[1]); c.fromBufferAttribute(P, v[2]); p.copy(a).add(b).add(c).multiplyScalar(1 / 3); nn.fromBufferAttribute(N, v[0]); for (let j = 0; j < 4; j++) bk[j] = (bake(v[0], j) + bake(v[1], j) + bake(v[2], j)) / 3; const w = where(p, nn, bk); if (!(w > 0)) continue; sum += w * t.crossVectors(b.sub(a), c.sub(a)).length(); cdf.push(sum); tri.push(v); }
  const pick = (x) => { let l = 0, h = cdf.length - 1; while (l < h) { const m = (l + h) >> 1; if (cdf[m] < x) l = m + 1; else h = m; } return l; };
  const vn = n * (seg + 1) * 2, F = (k, T = Uint16Array) => new T(vn * k), pos = F(3, Float32Array), rt = F(3, Float32Array), nor = F(4), uv = F(2), gr = F(4), sd = F(4), sw = F(4, Uint8Array), si = F(4, Uint8Array), hf = THREE.DataUtils.toHalfFloat, /* 一身真毛四十万个顶点：除了位置和毛根，朝向粗细都用半精度，骨号、权重照网格原样各一字节，每个顶点 60 字节（全用浮点要 100） */ idx = new Uint32Array(n * (seg * 2 - 1) * 3); let nv = 0, ni = 0, at = R();
  const d = V(), q = V(), side = V();
  for (let k = 0, tries = 0; k < n && tries < n * 6 && tri.length; tries++) {
    at = (at + 0.61803398875) % 1; const T = tri[pick(at * sum)]; let u1 = R(), v1 = R(); if (u1 + v1 > 1) { u1 = 1 - u1; v1 = 1 - v1; } const W = [1 - u1 - v1, u1, v1]; p.set(0, 0, 0); nn.set(0, 0, 0); for (let j = 0; j < 4; j++) bk[j] = 0;
    for (let i = 0; i < 3; i++) { p.addScaledVector(t.fromBufferAttribute(P, T[i]), W[i]); nn.addScaledVector(t.fromBufferAttribute(N, T[i]), W[i]); for (let j = 0; j < 4; j++) bk[j] += bake(T[i], j) * W[i]; } nn.normalize();
    const h = hair(p, nn, bk, R); if (!h) continue; k++; const m = T[W[0] > W[1] ? (W[0] > W[2] ? 0 : 2) : W[1] > W[2] ? 1 : 2], spin = (R() - 0.5) * 1.8, tone = h.tone ?? 1, code = -(0.02 + clamp(h.pale) * 0.9 + Math.round(clamp(h.skin) * 7)), l0 = V().copy(p).addScaledVector(nn, h.lift - 0.0006), lean = (R() - 0.5) * 0.5; q.copy(l0);
    for (let i = 0; i <= seg; i++) {
      const v = i / seg; d.copy(h.d0).lerp(h.d1, v).normalize(); if (i) q.addScaledVector(d, h.len / seg); side.crossVectors(d, nn); if (side.lengthSq() < 1e-8) side.set(1, 0, 0); side.normalize(); t.copy(side); side.applyAxisAngle(d, spin); const w = h.w * Math.pow(1 - v, 0.55) * Math.min(1, 0.3 + v * 2.4); /* 根也收细：短毛的根若是平头，贴着皮肤就像一排刷子 */
      for (const s of [-1, 1]) { const o = nv * 3, o4 = nv * 4; pos[o] = q.x; pos[o + 1] = q.y; pos[o + 2] = q.z; nor[o4] = hf(nn.x - d.x * 0.15 + t.x * lean); nor[o4 + 1] = hf(nn.y - d.y * 0.15 + t.y * lean); nor[o4 + 2] = hf(nn.z - d.z * 0.15 + t.z * lean); uv[nv * 2] = hf((s + 1) / 2); uv[nv * 2 + 1] = hf(v); rt[o] = l0.x; rt[o + 1] = l0.y; rt[o + 2] = l0.z; gr[o4] = hf(h.young); gr[o4 + 1] = hf(h.old); gr[o4 + 2] = hf(h.sag); gr[o4 + 3] = hf(code); sd[o4] = hf(side.x * w * s); sd[o4 + 1] = hf(side.y * w * s); sd[o4 + 2] = hf(side.z * w * s); sd[o4 + 3] = hf(tone); si[o4] = SI.getX(m); si[o4 + 1] = SI.getY(m); si[o4 + 2] = SI.getZ(m); si[o4 + 3] = SI.getW(m); sw[o4] = Math.round(SW.getX(m) * 255); sw[o4 + 1] = Math.round(SW.getY(m) * 255); sw[o4 + 2] = Math.round(SW.getZ(m) * 255); sw[o4 + 3] = Math.round(SW.getW(m) * 255); nv++; }
      if (i) { const z = nv - 4; idx[ni++] = z; idx[ni++] = z + 1; idx[ni++] = z + 2; if (i < seg) { idx[ni++] = z + 1; idx[ni++] = z + 3; idx[ni++] = z + 2; } }
    }
  }
  const G = new THREE.BufferGeometry(), A = (name, x, k, norm) => { const a = new THREE.BufferAttribute(x.subarray(0, nv * k), k, norm); if (x instanceof Uint16Array) a.isFloat16BufferAttribute = true; G.setAttribute(name, a); }; A('position', pos, 3); A('normal', nor, 4); A('uv', uv, 2); A('aRoot', rt, 3); A('aGr', gr, 4); A('aSide', sd, 4); A('skinIndex', si, 4); A('skinWeight', sw, 4, true); G.setIndex(new THREE.BufferAttribute(idx.subarray(0, ni), 1)); G.computeBoundingSphere(); return G;
}

/** 与 kit.js 的 HAIRLINE 同一条发际线（那边逐像素，这边逐根），改一处要改两处 */
export function heartD(x, y, age) {
  const ax = Math.abs(x); y -= age * ss(0, 0.16, y) * (0.032 + 0.034 * Math.exp(-ax * ax * 90)); const a = Math.hypot((ax - 0.155) / 0.19, (y - 0.06) / 0.17) - 1, b = Math.hypot(ax / 0.27, (y + 0.17) / 0.255) - 1, h = Math.max(0.35 - Math.abs(a - b), 0) / 0.35;
  return Math.min(a, b) - h * h * 0.0875 - age * quan(ax, y) + age * (0.32 * ss(-0.33, -0.41, y) + 0.24 * ss(-0.15, -0.28, y) * ss(0.08, 0.2, ax));
}
const quan = (ax, y) => 0.42 * Math.exp(-(((ax - 0.315) / 0.075) ** 2) - ((y + 0.085) / 0.095) ** 2);

/** 脸周：发际两边是短短的绒，从肤色过渡到毛色；越往外越长，盖住壳层。lenFur = 壳层毛长（米） */
export function faceHair(pelt, { cy, u, fur }) {
  return share(pelt, 'face', () => { const f = new THREE.Vector3(), C = new THREE.Vector3(), T = new THREE.Vector3(), Y0 = (p) => f.set(p.x / u, (p.y - cy) / u, p.z / u);
    return hairs(pelt, 13000, 3, 67, (p, n, b) => { Y0(p); const ax = Math.abs(f.x); if (f.y < -0.56 || f.z < -0.42 || f.y > 0.44) return 0; if (ax > 0.4 && f.y > -0.2 && f.y < 0.28) return 0; if (f.z < 0.06) return 1.1 * ss(-0.42, -0.05, f.z); const dy = heartD(f.x, f.y, 0), da = heartD(f.x, f.y, 1), m = Math.max(dy, da); const chin = ss(-0.27, -0.36, f.y); if (m < -0.3 - 0.14 * chin) return 0; const near = m < 0.35 || Math.min(dy, da) < 0.35, top = ss(0.02, -0.05, f.y) * ss(-0.3, -0.22, f.y) * ss(0.17, 0.24, ax); return (near ? 3 : 1.2) * (1 + 1.6 * chin + (near ? 2.2 * top : 0)); /* 颊毛上沿全靠长在那儿的毛自己盖，多撒；下巴要跟须接上，也多撒 */ },
      (p, n, b, R) => {
        Y0(p); const ax = Math.abs(f.x), front = ss(0.03, 0.16, f.z), j = (noise3(f.x * 15 + 9, f.y * 15, f.z * 15) - 0.5) * 0.2, dy = lerp(0.6, heartD(f.x, f.y, 0) + j, front), da = lerp(0.6, heartD(f.x, f.y, 1) + j, front), r = R(), chin = ss(-0.27, -0.36, f.y) * front, yy = ss(-0.3, 0.2, dy - 0.2 * chin) * (1 - 0.35 * chin) > r /* 小时候下巴是光的，别长出胡茬来 */, oo = ss(-0.24, 0.12, da + 0.15 * chin) > r; if (!yy && !oo) return null;
        const jaw = ss(-0.12, -0.32, f.y) * front, ly = u * (0.017 + 0.058 * ss(-0.22, 0.42, dy)) /* 越靠脸越短越细，朝后贴着：交界才是一层绒，不是一排刷子 */ * lerp(1, 0.6, jaw), lo = u * (0.032 + 0.07 * ss(-0.15, 0.55, da)) * (1 + 1.1 * jaw), len = Math.max(ly, lo), x = f.x < 0 ? -1 : 1, sh = (d) => fur * b[2] * (0.13 + 0.87 * ss(-0.1, 0.62, d));
        // 毛流：额上往后梳，颊上往后往下梳，跟壳层一致
        C.set(f.x * 2.2, f.y + 0.02, -0.42).normalize(); C.y -= 0.35; const ck = ss(0.06, -0.12, f.y) * ss(0.1, 0.24, Math.abs(f.x)); C.lerp(T.set(x * 0.42, -0.8, -0.62), ck); C.addScaledVector(n, -C.dot(n)).normalize(); T.crossVectors(n, C); C.addScaledVector(T, (R() - 0.5) * 0.4 + (noise3(f.x * 9, f.y * 9 + 4, f.z * 9) - 0.5) * 0.6).normalize();
        const d = Math.max(yy ? dy : -1, oo ? da : -1), up = 0.16 + 0.3 * R(), k = (0.72 + 0.4 * R()) * (1 - 0.22 * ck);
        return { len: len * k, d0: new THREE.Vector3().copy(C).addScaledVector(n, up), d1: new THREE.Vector3().copy(C).addScaledVector(n, -0.12 + 0.2 * R()), lift: (yy ? (oo ? (sh(dy) + sh(da)) * 0.5 : sh(dy)) : sh(da)) * (0.42 + 0.5 * R()), w: u * (0.0009 + 0.0005 * R()) * lerp(0.68, 1, ss(-0.1, 0.4, d)), young: yy ? ly / len : 0, old: oo ? lo / len : 0, sag: 0.08 + 0.25 * jaw, pale: b[3], skin: 1 - ss(-0.12, 0.44, d), tone: (0.82 + 0.28 * R()) /* 根根明暗差太大，冷光下就是灰白毛夹黑缝 */ * lerp(lerp(0.74, 0.92, chin), 1, ss(0.1, 0.8, b[0])) * lerp(0.3, 1, ss(0.16, 0.25, Math.hypot(ax - 0.178, f.y, f.z - 0.212))) * (1 - 0.62 * Math.exp(-(((ax - 0.31) / 0.075) ** 2) - ((f.y + 0.07) / 0.08) ** 2)) };
      }); });
}

/**
 * 手腕到肘的一身真毛。E 肘、W 腕（静止姿态关节），k 身量，m +1 左 -1 右。
 * 前臂上长一厘米半，近腕开始收短，过了腕一路短到两毫米的绒，盖住手背一多半、越往指根越稀。毛是伏着的，朝向乱一点：根根都指着手指，就成了一把刷子
 */
export function armHair(body, { E, W, k, m, fur, u }) {
  return share(body, 'arm' + m, () => { const e = new THREE.Vector3(...E), ax = new THREE.Vector3(...W).sub(e), L = ax.length(), C = new THREE.Vector3(), T = new THREE.Vector3(), q = new THREE.Vector3(), kk = 0.051 * k; ax.normalize(); const sa = (p) => q.copy(p).sub(e).dot(ax); // 沿手臂的距离，米
    const nz = (p, f) => noise3((p.x * f) / k, (p.y * f) / k, (p.z * f) / k) - 0.5;
    return hairs(body /* 从身体那张细网格上长：毛皮网格粗，短绒会埋进皮里 */, 68000, 2, 91, (p, n, b) => { if (p.x * m < 0.02 || Math.abs(p.x) < Math.min(Math.abs(E[0]), Math.abs(W[0])) - 0.03 * k) return 0; const d = sa(p), h = (d - L) / kk; if (d < 0.02 * L || q.addScaledVector(ax, -d).length() > 0.075 * k) return 0; return (0.12 + 0.75 * ss(-2.4, -1.4, h) + 1.7 * ss(-1.2, -0.3, h) + 2.6 * ss(-0.8, -0.3, h) * ss(0.5, 0.15, h) /* 腕子一拧，这圈皮被扯开，毛会稀 */) * (1 + 1.6 * ss(-0.1, 0.3, h)) * ss(0.95, 0.7, h); },
      (p, n, b, R) => {
        const h = (sa(p) - L) / kk + nz(p, 60) * 0.16, f = Math.max(0.62 * ss(0.03, 0.75, b[2]), 0.5 * (1 - ss(-0.15, 0.85, h))) /* 腕子内侧雕刻里毛少，一拧过来就是一道光皮：腕以上一圈都长满，往掌根一路稀下去 */; if (ss(-0.01, 0.2, f + nz(p, 60) * 0.06) * (1 - 0.92 * ss(0.12, 0.92, h)) < R()) return null;
        const g = 1 - ss(-1.9, 0.05, h), g2 = 1 - ss(-0.45, 0.7, h), k2 = 0.6 + 0.6 * R(), th = lerp(0.6, 1, ss(0.02, 0.4, f)) * k2, ly = (lerp(0.0010, 0.0056, g2) + 0.0092 * g) * th, lo = (lerp(0.0022, 0.0150, 1 - ss(0.1, 0.95, h)) + 0.0085 * (1 - ss(-0.9, 0.5, h))) * th * (0.7 + 0.55 * R()), len = Math.max(ly, lo); // 老了毛长过腕：他的手翻得厉害，腕上那圈皮拧着，得有毛盖住
        const ju = 0.62 * ss(-0.95, -0.5, h) * ss(0.55, 0.2, h) /* 腕子往手掌张开成个凹弧，贴着皮长的毛会埋进掌根里：这一圈多翘一点 */; C.copy(ax).addScaledVector(n, -ax.dot(n)).normalize(); T.crossVectors(n, C); C.addScaledVector(T, (R() - 0.5) * 0.5 + nz(p, 30) * 0.45).normalize(); // 从肘往腕一顺，只留一点乱
        return { len: k * len, d0: new THREE.Vector3().copy(C).addScaledVector(n, 0.2 + 0.32 * R() + ju), d1: new THREE.Vector3().copy(C).addScaledVector(n, -0.14 + 0.26 * R() + ju).addScaledVector(T, (R() - 0.5) * 0.35), lift: 0.0004 * k + fur * f * 0.22 * R() * g, w: k * (0.000045 + 0.00004 * R()) * lerp(0.6, 1, g2) * (1 + 0.6 * ss(-0.7, -0.2, h) * ss(0.8, 0.3, h)), young: (0.92 * ly) / len, old: lo / len, sag: 0.06, pale: lerp(Math.max(b[3], 0.3), 0.6, ss(-1.2, 0.2, h)), skin: 0.95 * (1 - g2 * ss(0.05, 0.4, f)), tone: (0.92 + 0.2 * R()) * lerp(0.82, 1, ss(0.1, 0.8, b[0])) };
      }); });
}
