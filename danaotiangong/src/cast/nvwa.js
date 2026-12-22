// 女娲：由青紫星云凝成的巨人。只有剪影与光——侧脸、云髻、流成星河的长发与披帛、没入星雾的蛇尾。
// 上身雕刻见 sculpt/chars/nvwa.mjs（1.76 米高的比例，髋心在 y≈0.9）；手是巨掌本尊，挂在腕上，所以能拈石、能按天。
import * as THREE from 'three';
import { defineActor } from '../engine/registry.js';
import { fx } from '../engine/mat.js';
import { Q, U } from '../engine/globals.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { decodeMesh } from '../lib/meshbin.js';
import { BONES } from '../lib/skeleton.js';
import { rng, clamp, smooth } from '../lib/util.js';
import { Foshou } from './foshou.js';
import { makeStars, sprinkle, NEBULA, nebulaU, VEIL, veilU } from './xingchen.js';
import bytes from '../assets/mesh/nvwa.bin';

const D = Math.PI / 180, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), vec = (p) => (p.isVector3 ? p : V(...p)), HAND = 0.187;
const PAR = { hips: null, spine: 'hips', chest: 'spine', neck: 'chest', head: 'neck', clavL: 'chest', armL: 'clavL', foreL: 'armL', handL: 'foreL', clavR: 'chest', armR: 'clavR', foreR: 'armR', handR: 'foreR' };

// 星石的光：照在星云身上，像月光照着薄云
const STAR = /* glsl */`uniform vec4 uSt; uniform vec3 uStC; uniform float uS, uDark;
vec3 starLit(vec3 wp, vec3 n){ vec3 l=uSt.xyz-wp; float d=length(l)/uS; l=normalize(l+1e-6); float w=clamp(dot(n,l)*.82+.18,0.,1.); return uStC*uSt.w*w*w/(d*d*5.+.35); }`;

// 含笑：整条唇线弯成一道浅弧（越到嘴角越高），颊丘鼓起来。全用宽而软的权重，不起折；坐标是静止姿态的米
const SMILE = /* glsl */`vec3 grin(vec3 p){ float s=sign(p.x), x=abs(p.x), a=x/.021, dy=p.y-MY; float f=a<1.?1.:exp(-((a-1.)/.62)*((a-1.)/.62)), w=exp(-(dy/.0165)*(dy/.0165))/(1.+exp(-(p.z-.045)/.006))*f, b=min(a,1.15); vec3 g=(vec3(x,dy,p.z)-vec3(.037,.027,.068))/vec3(.019,.017,.035); float h=exp(-dot(g,g));
  return uSmile*vec3(s*(.0026*b*w+.0014*h),(.0072*b*b-.0010)*w+.0030*h-dy*.16*w*(1.-b*.6),-.0026*b*b*w+.0040*h); }`.replace(/MY/g, '1.5829');

// —— 流带：沿一串控制点流动的许多细丝（发、披帛），丝与星共用同一条路
const NP = 12, CUT = '.715';
const PATH = /* glsl */`uniform vec3 uP[${NP}]; uniform vec4 uW; /* 起始半径, 末端半径, 飘动, 压扁 */ uniform float uS;
vec3 cat(float s){ float x=clamp(s,0.,.9999)*${NP - 1}.; int i=int(x); float f=x-float(i); vec3 b=uP[i], c=uP[min(i+1,${NP - 1})], a=i>0?uP[i-1]:b*2.-c, d=i+2<${NP}?uP[i+2]:c*2.-b; return .5*(2.*b+(c-a)*f+(2.*a-5.*b+4.*c-d)*f*f+(3.*b-a-3.*c+d)*f*f*f); }
vec3 flow(float s, vec2 o, float r1){ vec3 T=normalize(cat(min(s+.02,1.))-cat(max(s-.02,0.))+1e-6), A=normalize(cross(T,vec3(.13,.21,1.))), B=cross(A,T); float R=mix(uW.x,uW.y,pow(s,.8))*(1.+.35*sin(s*9.+r1*4.)); float t=uTime*.16; vec2 w=vec2(vnoise(vec3(s*3.2-t,r1*3.,o.x*2.)),vnoise(vec3(s*3.2-t+7.,r1*3.+4.,o.y*2.)))-.5;
  vec2 q=o*R+w*uW.z*s*1.6+vec2(sin(s*7.-t*5.+r1*1.5),cos(s*5.-t*4.+r1))*uW.z*s*.35; return cat(s)+(A*q.x+B*q.y*uW.w)*uS; }`;
function makeFlow({ n, seg = 40, stars, seed, wide = 0.012, u, k = 0.2, locks = 0 }) {
  const r = rng(seed), pos = [], at = [], ix = []; let c = 0; // locks：分成多少绺，同一绺的丝挤在一起、一同起伏，才像头发而不是一捆电线
  const LK = Array.from({ length: locks }, () => { const a = r() * 6.283, m = Math.sqrt(r()); return [Math.cos(a) * m, Math.sin(a) * m, r()]; });
  for (let i = 0; i < n; i++) { const a = r() * 6.283, m = Math.sqrt(r()), lk = LK[i % (locks || 1)], w0 = 0.10 + 0.22 * r(), ox = locks ? lk[0] * 0.92 + Math.cos(a) * m * w0 : Math.cos(a) * m, oy = locks ? lk[1] * 0.92 + Math.sin(a) * m * w0 : Math.sin(a) * m, q = locks ? lk[2] + 0.03 * r() : r(), L = 0.55 + 0.45 * r(); for (let j = 0; j <= seg; j++) for (let k = 0; k < 2; k++) { pos.push((j / seg) * L, k * 2 - 1, L); at.push(ox, oy, q, r() * 0 + i / n); } for (let j = 0; j < seg; j++) { const b = c + j * 2; ix.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); } c += (seg + 1) * 2; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aF', new THREE.Float32BufferAttribute(at, 4)); g.setAttribute('normal', new THREE.Float32BufferAttribute(new Float32Array(pos.length), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.setIndex(ix);
  const m = fx({ add: true, side: THREE.DoubleSide, fog: 0, uniforms: { ...u, uFk: { value: k } }, vdecl: `attribute vec4 aF; varying vec4 vF; varying vec2 vS; ${PATH}`, vs: `float s=position.x; vF=aF; vS=vec2(s/position.z,position.y); vec3 c0=flow(s,aF.xy,aF.z*6.), c1=flow(s+.012,aF.xy,aF.z*6.); vec3 sd=normalize(cross(c1-c0+1e-7,cameraPosition-c0)); p=c0+sd*position.y*${wide.toFixed(4)}*uS*(.35+1.3*aF.w*aF.w)*(.4+1.6*sin(3.1416*clamp(vS.x*.9+.08,0.,1.))); n=vec3(0.,0.,1.);`,
    decl: 'varying vec4 vF; varying vec2 vS; uniform vec3 uNA, uNB, uNC; uniform vec4 uNk; uniform float uDark, uFk, uGn, uRt;', fs: `float e=1.-vS.y*vS.y; float fl=vnoise(vec3(vS.x*9.-uTime*.35,vF.z*40.,1.)); float fd=mix(smoothstep(0.,.06,vS.x),smoothstep(.0,.34,vS.x),uRt)*pow(1.-vS.x,1.3); col=mix(mix(uNA,uNB,smoothstep(.2,.8,vF.z+vS.x*.4-.2)),uNC,.10+.5*pow(fl,3.))*(.16+1.1*fl*fl)*e*fd*uNk.x*(1.-.8*uDark)*uGn; a=uFk;` });
  const mesh = new THREE.Mesh(g, m); mesh.renderOrder = 10; const N = Math.round(stars * Q.crowd), sg = new THREE.BufferGeometry(), R = new Float32Array(N * 4), P0 = new Float32Array(N * 3); for (let i = 0; i < N; i++) { const a = r() * 6.283, w = Math.sqrt(-Math.log(1 - r() * 0.98)) * 0.75; P0.set([r(), Math.cos(a) * w, Math.sin(a) * w], i * 3); R.set([r(), r(), r(), r()], i * 4); } sg.setAttribute('position', new THREE.BufferAttribute(P0, 3)); sg.setAttribute('aR', new THREE.BufferAttribute(R, 4));
  const pts = makeStars({ geo: sg, uniforms: u, order: 11, decl: `${PATH} uniform vec3 uNA, uNB, uNC; uniform float uRt;`, body: `float s=fract(position.x+uTime*.012*(.4+aR.x)); vec2 o=position.yz*(1.+.5*s); p=flow(s,o,aR.x*6.); float big=pow(aR.w,12.); size=(.0022+.012*big)*uS; k=(.5+.5*sin(uTime*(1.+2.*aR.z)+aR.y*50.))*smoothstep(0.,.05,s)*mix(1.,smoothstep(.02,.30,s),uRt)*pow(1.-s,.7)*(.55+2.2*big); col=mix(mix(uNA,uNB,aR.y)*2.6,uNC*1.5,.3+.6*aR.z);` });
  const o = new THREE.Group(); o.add(mesh, pts); o.traverse((x) => { x.frustumCulled = false; }); return { root: o, pts };
}

class Nvwa {
  constructor(stage) {
    const d = decodeMesh(bytes), J = d.joints; this.J = J; this.root = new THREE.Group(); this.fig = new THREE.Group(); this.root.add(this.fig);
    this.bones = BONES.map((n) => { const b = new THREE.Bone(); b.name = n; return b; }); this.by = Object.fromEntries(this.bones.map((b) => [b.name, b])); this.rest = {};
    BONES.forEach((n, i) => { const p = PAR[n], b = this.bones[i], q = p ? J[p] : [0, 0, 0], j = n in PAR ? J[n] : [0, 0, 0]; b.position.set(j[0] - q[0], j[1] - q[1], j[2] - q[2]); this.rest[n] = b.position.clone(); (p ? this.by[p] : this.fig).add(b); });
    this.fig.updateMatrixWorld(true); this.skel = new THREE.Skeleton(this.bones); const nb = nebulaU({ freq: 4.0 });
    this.u = { ...nb, ...veilU(), uSt: { value: new THREE.Vector4() }, uStC: { value: new THREE.Color(0xffe9c4) }, uS: { value: 1 }, uDark: { value: 0 }, uSolid: { value: 0 }, uSmile: { value: 0 }, uGh: { value: 0 }, uE: { value: V(...J.foreL) }, uWr: { value: V(...J.handL) } };
    const fs = `if(vPart<.5){ vec3 e=uWr-uE, q=vec3(abs(vPos.x),vPos.yz); if(dot(q-uE,e)/dot(e,e)>CUT+.01*(vnoise(vPos*60.)-.5)&&q.x>uE.x) discard; } vec3 n=normalize(vNW); { vec3 gn=normalize(cross(dFdx(vWPos),dFdy(vWPos))+1e-9); gn*=sign(dot(gn,vView)+1e-6); n=normalize(mix(n,gn,smoothstep(.05,-.15,dot(n,vView))*(vPart<.5?1.-vBake.w:1.))+1e-6); } float fc=vPart<.5&&vBake.z<.5?smoothstep(-.012,.045,vPos.z)*smoothstep(1.515,1.555,vPos.y)*smoothstep(.080,.040,abs(vPos.x)):0., hl=1., lon=0., lax=0., hw=0.; if(vPart<.5&&vPos.y>1.5){ vec3 h=vec3(abs(vPos.x),vPos.y-1.6457,vPos.z)/.2286; /* 发际：和雕刻里同一条线。线下长出一根根碎发，线上淡一点，边就不是一刀切的 */ float fr=.315+.06*exp(-h.x*h.x*400.)-.17*smoothstep(.05,.30,h.x)-.12*smoothstep(.25,.33,h.x), bk=1.-smoothstep(-.26,-.10,h.z); hl=mix(fr,-.26,bk)-h.y; vec3 q=vPos-vec3(0.,1.664,-.016); lax=q.y*.69-q.z*.725; lon=atan(q.x,q.y*.725+q.z*.69); float sn=vnoise(vec3(lon*38.,lax*26.,5.))*.65+vnoise(vec3(lon*85.,lax*40.,8.))*.35; hw=vBake.z>.5?mix(1.,smoothstep(.10,.55,sn),smoothstep(-.045,.005,hl)):smoothstep(.10,.0,hl)*smoothstep(.62-.40*smoothstep(.07,.0,hl),.80-.40*smoothstep(.07,.0,hl),sn); fc*=1.-hw; } col=nebulaBody(vNp,n,vView,mix(vBake.y,.5,fc*.6),vBake.x,a); float nv=clamp(dot(n,vView),0.,1.); if(fc>0.) col*=(1.-.55*fc*(1.-nv))*mix(1.,mix(.55,1.,smoothstep(.1,.7,vBake.x)),fc); vec3 edge=mix(uNA,uNC,.6)*(pow(1.-nv,3.)*.9+pow(1.-nv,8.)*1.5)*uNk.y*mix(1.,.35,fc*(1.-smoothstep(.2,.9,vBake.x))); if(vPart<.5&&vBake.z>.3&&vBake.z<.7) { float bd=sin(atan(vPos.z+.01,vPos.y+abs(vPos.x)-1.6)*20.)*sin((abs(vPos.x)-vPos.y)*150.); col=col*.7+mix(uNA,uNC,.5)*(.03+.30*smoothstep(.52,.8,vBake.y)+.10*smoothstep(.4,.9,bd))*uNk.x; } else if(vPart<.5&&vBake.z>.7) col+=uNC*.22*pow(1.-abs(sin(atan(vPos.x,vPos.y-1.6)*34.+vnoise(vPos*30.)*2.5)),6.)*uNk.x;
      if(vPart>.5){ vec2 g=vec2(vTl.x*14.,vTl.y*92.); g.x+=.5*mod(floor(g.y),2.); vec2 f=fract(g)-vec2(.5,.0); float sc=smoothstep(.05,.0,abs(length(f*vec2(1.,.75))-.52)); col+=mix(uNA,uNC,.45)*sc*.34*(.4+pow(1.-nv,1.5))*uNk.x*(1.-vTl.y); }
      col=mix(col,edge,uDark); vec3 li=starLit(vWPos,n); col=mix(col,col*.55,fc*clamp(li.r,0.,1.)); col+=li*mix(vec3(.34,.40,.62),vec3(.92,.78,.70),fc)*mix(.5,1.,vBake.x)*(fc>.5?1.:.55+.45*vnoise(vNp*9.)); a=mix(a,.96,max(uDark,fc*clamp(li.r,0.,1.)));
      if(uVe>0.){ vec3 ld=normalize(mix(uVL,normalize(uSt.xyz-vWPos+1e-5),clamp(uSt.w*2.,0.,1.))); float hd=vPart>.5?0.:smoothstep(1.475,1.560,vPos.y+(vnoise(vPos*30.)-.5)*.05-.35*max(abs(vPos.x)-.07,0.)), hz=vPart<.5&&vBake.z>.3?1.:0.; vec3 c=veilCol(vNp,n,vView,vBake.x,ld,4.);
        if(hw>0.&&vPart<.5){ float an=lon*9.; float sk=vnoise(vec3(an*2.6,lax*5.,3.))*.40+vnoise(vec3(an*6.,lax*7.,9.))*.35+vnoise(vec3(an*15.,lax*9.,4.))*.25, rg=vBake.z>.5?smoothstep(.25,.80,vBake.y):.5; /* 丝脊亮、丝沟暗，全往脑后的云髻收拢 */ vec3 hc=c*(.66+.40*sk)*mix(.72,1.18,rg)+vec3(.034,.120,.165)*pow(sk,2.6)*(.4+.6*rg)*(.35+.65*clamp(dot(n,ld)*.6+.4,0.,1.))*uVg; c=mix(c,hc,hw); }
        c+=vec3(.105,.120,.170)*fc*clamp(dot(n,ld)*.7+.3,0.,1.)*mix(.35,1.,vBake.x)*uVg; /* 脸上再给一层柔光，五官才读得出来 */ c*=mix(1.,.12,uDark*(1.-.6*pow(1.-nv,4.))); c+=li*mix(vec3(.20,.24,.38),vec3(.95,.80,.70),fc)*mix(.45,1.,vBake.x)*mix(.0,1.,hd); { /* 闭着的眼：睑缝里的碎法线会冒亮渣，压平，只留一道柔的睫线 */ float ex=(abs(vPos.x)-.0315)/.0205, ey=vPos.y-1.6425-(abs(vPos.x)-.0315)*.10, zz=step(.03,vPos.z)*(1.-smoothstep(.75,1.15,abs(ex))), lm=exp(-pow(max(abs(ey-.0025)-.0045,0.)/.0050,2.))*zz, ln=exp(-pow(ey/.0019,2.))*zz; float lc=.45+.55*clamp(dot(uVL,vView)*.3+.5,0.,1.); c=mix(c,min(c,vec3(.105,.120,.170)*uVg*.62*lc+li*vec3(.95,.80,.70)*.42),min(1.,lm*1.3)); c*=1.-.78*ln; } c=mix(c*(.030+.16*pow(1.-nv,5.)*smoothstep(1.05,1.45,vPos.y)*(1.-smoothstep(.13,.20,abs(vPos.x)))+(vPart>.5?.30:0.)*pow(1.-nv,5.)),c,hd); col=mix(col,c,uVe); a=mix(a,1.,uVe*uSolid); }
      a=mix(a,1.,uSolid); float fd=vPart>.5?1.-smoothstep(.45,1.,vTl.y+(vnoise(vNp*5.)-.5)*.35):1.; col*=fd; a*=fd;
      if(uGh>0.){ float up=vPart>.5?0.:smoothstep(1.475,1.560,vPos.y+(vnoise(vPos*30.)-.5)*.05), g=uGh*(1.-up); /* 脖子以下化进星云：薄薄一层雾，边上只剩一道金线、一道石青线 */
        if(uPre>.5&&g>.35) discard;
        float n1=fbm3(vNp*5.+uTime*.05), n2=vnoise(vNp*17.-uTime*.07), x=1.-nv, sd=smoothstep(-.1,.5,dot(n,uVL)), sm=vPart>.5?smoothstep(.0,.10,vTl.y):smoothstep(.90,1.10,vPos.y); vec3 gc=mix(vec3(.030,.120,.180),vec3(.075,.060,.150),n1)*(.20+.9*n1*n2)+mix(vec3(.060,.330,.460),vec3(1.,.66,.30),sd)*(pow(x,5.)*.85+pow(x,2.)*.05)*(.45+.9*n2)*mix(.6,1.,sd);
        col=mix(col,gc*sm*fd*uVg,g); a=mix(a,(.10+.10*n1)*sm*fd,g); }`.replaceAll('CUT', CUT);
    const o = { add: false, bake: true, fog: 0, uniforms: this.u, decl: `uniform float uSolid, uGh, uPre; uniform vec3 uE, uWr; varying float vPart; varying vec3 vNp; varying vec2 vTl; ${NEBULA}${STAR}${VEIL}` };
    const mk = (tail, pre) => { const m = fx({ ...o, bake: !tail, uniforms: { ...o.uniforms, uPre: { value: pre } }, defines: tail ? { TAIL: 1 } : {}, vdecl: tail ? 'attribute vec2 aTl; varying float vPart; varying vec3 vNp; varying vec2 vTl;' : `varying float vPart; varying vec3 vNp; varying vec2 vTl; uniform float uSmile, uVe; ${SMILE}`, vs: tail ? 'vPart=1.; vTl=aTl; float an=aTl.x*6.2832; vNp=vec3(cos(an)*.14,aTl.y*2.6,sin(an)*.14); vBake=vec4(1.,.5,0.,0.);' : 'vPart=0.; vNp=p; vTl=vec2(0.); if(uSmile>0.&&p.y>1.5){ vec3 d0=grin(p); vec3 tx=normalize(cross(n,vec3(0.,1.,.01))), ty=cross(tx,n); float e=.0012; vec3 a1=tx*e+grin(p+tx*e)-d0, a2=ty*e+grin(p+ty*e)-d0; vec3 nn=cross(a1,a2); nn*=sign(dot(nn,n)+1e-12); n=normalize(nn+n*1e-9); p+=d0; }', fs }); return m; };
    const pair = (geo, tail, skin) => { for (const pre of [1, 0]) { const m = mk(tail, pre), x = skin ? new THREE.SkinnedMesh(geo, m) : new THREE.Mesh(geo, m); if (pre) { m.colorWrite = false; m.depthWrite = true; } x.renderOrder = pre ? 8 : 9; x.frustumCulled = false; if (skin) { x.bind(this.skel, new THREE.Matrix4()); this.fig.add(x); } else this.root.add(x); } };
    pair(d.geos.head, false, true); pair(d.geos.body, false, true);
    // 皮肤上的星
    const wt = (g) => { const B = g.attributes.bake, P = g.attributes.position; return (i) => (P.getX(i) ** 2 > 0.16 ? 0.3 : 1) * (1 - 0.92 * B.getW(i)) * (0.4 + 2 * Math.abs(B.getY(i) - 0.5)); };
    for (const [k, n, s] of [['head', 1600, 3], ['body', 3800, 4]]) { const x = makeStars({ geo: sprinkle(d.geos[k], Math.round(n * Q.crowd), rng(s), { w: wt(d.geos[k]) }), skel: this.skel, order: 11, uniforms: this.u, attrs: 'attribute vec3 aN; attribute vec4 aB;', decl: 'uniform float uS, uDark, uVe, uGh; uniform vec3 uNA, uNB, uNC, uE, uWr;', body: `float far=step(.8,aR.x), ph=fract(aR.y+uTime*(.02+.03*aR.z)); p+=aN*(.002+far*ph*.10)+(vec3(vnoise(p*6.+uTime*.1),vnoise(p*6.+9.),vnoise(p*6.+17.))-.5)*far*ph*.2; float big=pow(aR.w,10.); size=(.0018+.008*big)*uS; k=(.55+.45*sin(uTime*(1.+3.*aR.z)+aR.y*50.))*(.5+2.*big)*mix(1.,(1.-ph)*smoothstep(0.,.1,ph),far); col=mix(mix(uNA,uNB,aR.y)*2.2,uNC*1.4,.35+.5*aR.x);
      vec3 e=uWr-uE, q=vec3(abs(position.x),position.yz); if(q.x>uE.x&&dot(q-uE,e)/dot(e,e)>CUT) k=0.; if(uVe>0.) k*=mix(1.,smoothstep(1.46,1.60,position.y)*.6,mix(uVe,0.,uGh)); if(uGh>0.){ if(position.y>1.50) k*=1.-.7*uGh; else k*=mix(1.,.9*smoothstep(1.52,1.30,position.y)*smoothstep(.90,1.12,position.y),uGh); };`.replaceAll('CUT', CUT) }); this.fig.add(x); (this.skinPts ||= []).push(x); }
    // 蛇尾：每帧由控制点重算的一根管
    const S = 110, A = 18, nV = (S + 1) * (A + 1); this.S = S; this.A = A; const g = (this.tg = new THREE.BufferGeometry()), tl = new Float32Array(nV * 2), ix = []; for (let i = 0; i <= S; i++) for (let j = 0; j <= A; j++) { tl.set([j / A, i / S], (i * (A + 1) + j) * 2); if (i < S && j < A) { const a = i * (A + 1) + j, b = a + A + 1; ix.push(a, a + 1, b, b, a + 1, b + 1); } }
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(nV * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(nV * 3), 3)); g.setAttribute('uv', new THREE.BufferAttribute(tl, 2)); g.setAttribute('aTl', new THREE.BufferAttribute(tl, 2)); g.setIndex(ix); pair(g, true, false);
    // 流带
    const fu = (w) => ({ uP: { value: Array.from({ length: NP }, () => V()) }, uW: { value: new THREE.Vector4(...w) }, uGn: { value: 1 }, uRt: { value: 0 }, uS: this.u.uS, uNA: nb.uNA, uNB: nb.uNB, uNC: nb.uNC, uNk: nb.uNk, uDark: this.u.uDark });
    this.hu = fu([0.075, 0.34, 0.30, 1]); this.su = fu([0.02, 0.13, 0.16, 1]); this.tu = fu([0.10, 0.42, 0.24, 1]);
    this.hairF = makeFlow({ n: 520, seg: 44, locks: 26, stars: 7000, seed: 11, wide: 0.0034, k: 0.16, u: this.hu }); this.shawl = makeFlow({ n: 46, stars: 1500, seed: 12, wide: 0.007, k: 0.26, u: this.su }); this.mist = makeFlow({ n: 26, stars: 5200, seed: 13, wide: 0.016, k: 0.05, u: this.tu }); this.gal = makeFlow({ n: 70, seg: 30, stars: 9000, seed: 17, wide: 0.17, k: 0.02, u: { ...this.hu, uGn: (this.galK = { value: 0 }) } }); this.flows = [this.hairF, this.shawl, this.mist, this.gal]; this.flows.forEach((f) => this.root.add(f.root));
    this.hands = { R: new Foshou(stage), L: new Foshou(stage, { flip: true }) }; this.root.add(this.hands.R.root, this.hands.L.root);
    // 臂钏：两道细金箍夹一圈联珠，正好压在身子与巨掌前臂相接的那一线
    { const gs = [], T = (y, R, r) => { const q = new THREE.TorusGeometry(R, r, 10, 72); q.rotateX(Math.PI / 2); q.translate(0, y, 0); gs.push(q); }; T(-0.0062, 0.0302, 0.0013); T(0.0062, 0.0300, 0.0013); for (let i = 0; i < 26; i++) { const a = (i / 26) * 6.28318, q = new THREE.SphereGeometry(i % 13 ? 0.0024 : 0.0044, 12, 8); q.translate(Math.cos(a) * 0.0306, 0, Math.sin(a) * 0.0306); gs.push(q); }
      const g = mergeGeometries(gs), m = fx({ add: false, transparent: false, depthWrite: true, fog: 0, uniforms: this.u, decl: `${STAR} uniform vec4 uNk;`, fs: `vec3 n=normalize(vNW), r=reflect(-vView,n); float nv=clamp(dot(n,vView),0.,1.); vec3 gd=vec3(.95,.70,.36); col=gd*(.03+.30*pow(clamp(r.y*.5+.5,0.,1.),5.)+.16*smoothstep(.55,.9,r.x)+.22*pow(1.-nv,3.)); vec3 li=starLit(vWPos,n); col+=gd*li*1.3+li*pow(clamp(dot(r,normalize(uSt.xyz-vWPos+1e-5)),0.,1.),24.)*4.; col=mix(col,gd*.35*pow(1.-nv,3.),uDark)*uNk.x; a=1.;` });
      this.bangle = { L: new THREE.Mesh(g, m), R: new THREE.Mesh(g, m) }; for (const s of 'LR') { const b = this.bangle[s]; b.frustumCulled = false; b.renderOrder = 9.5; this.root.add(b); } }
    // 云髻的后半截：雕出来的髻往后散成一团团软云，再散进发河；跟着头骨走，向光的边一线泥金
    { const N = 64, q = new THREE.PlaneGeometry(1, 1), g = new THREE.InstancedBufferGeometry(), r = rng(29), A = new Float32Array(N * 4), B = new Float32Array(N * 4), K = [[0, 1.800, -0.160], [0, 1.768, -0.188], [0, 1.730, -0.205], [0, 1.692, -0.225], [0, 1.655, -0.265], [0, 1.622, -0.330], [0, 1.600, -0.430]].map((p) => V(...p)), cv = new THREE.CatmullRomCurve3(K); g.index = q.index; for (const k of ['position', 'normal', 'uv']) g.setAttribute(k, q.attributes[k]); g.instanceCount = N;
      for (let i = 0; i < N; i++) { const s = (i + r() * 0.6) / N, p = cv.getPoint(clamp(s)), w = 0.006 + 0.034 * clamp(s * 1.1) * (1 - 0.35 * s), a = r() * 6.283; A.set([p.x + Math.cos(a) * w * 1.1, p.y + Math.sin(a) * w, p.z + (r() - 0.5) * w * 1.6, (0.020 + 0.034 * r()) * (1 + 1.3 * s)], i * 4); B.set([r(), r(), r(), s], i * 4); } g.setAttribute('aC', new THREE.InstancedBufferAttribute(A, 4)); g.setAttribute('aD', new THREE.InstancedBufferAttribute(B, 4));
      const m = fx({ add: false, fog: 0, uniforms: this.u, vdecl: 'attribute vec4 aC, aD; varying vec4 vD; varying vec3 vR, vUp;', vs: 'vec3 rt=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]), u1=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]); vR=rt; vUp=u1; vD=aD; float sc=length(modelMatrix[0].xyz); vec3 cw=(modelMatrix*vec4(aC.xyz,1.)).xyz+(rt*position.x+u1*position.y)*aC.w*2.*sc; p=(inverse(modelMatrix)*vec4(cw,1.)).xyz;', decl: `varying vec4 vD; varying vec3 vR, vUp; uniform float uDark, uS; uniform vec4 uNk; ${VEIL}${STAR.replace('uniform float uS, uDark;', '')}`,
        fs: `vec2 q=(vUv-.5)*2.; float r2=dot(q,q); if(r2>1.) discard; float z=sqrt(1.-r2); vec3 n=normalize(vR*q.x+vUp*q.y+vView*z); float f=fbm3(vec3(q*1.5+vD.xy*19.,uTime*.05+vD.z*9.)), f2=vnoise(vec3(q*6.+vD.yx*31.,uTime*.08)); float d=(1.-r2)*1.15+(f-.5)*1.5+(f2-.5)*.35-.22; a=smoothstep(0.,.55,d)*.62*(1.-.55*vD.w); n=normalize(n+(vR*(f-.5)+vUp*(f2-.5))*1.1); float w=clamp(dot(n,uVL)*.6+.4,0.,1.), ed=smoothstep(.42,.04,d)*smoothstep(-.02,.12,d); float g=smoothstep(.05,.6,dot(n,uVL));
          col=mix(vec3(.014,.066,.096),vec3(.050,.078,.140),f)*(.40+1.4*w*w); col+=vec3(.030,.110,.150)*pow(vnoise(vec3((q.y+q.x*.35)*7.+vD.x*40.,q.x*1.5,vD.y*9.)),4.)*.8; /* 云里也有丝 */ col+=mix(vec3(.020,.130,.190),vec3(.95,.62,.27),g)*ed*mix(.20,.42,g); col+=starLit(vWPos,n)*vec3(.30,.32,.42)*(.5+f); col*=uVg*(1.-.75*uDark); a*=uVe; col*=a;` });
      this.yun = new THREE.Mesh(g, m); this.yun.frustumCulled = false; this.yun.renderOrder = 9.2; this.yun.matrixAutoUpdate = false; this.root.add(this.yun); }
    this.reset();
  }
  reset() {
    this.ve = 0; this.vK = {}; this.ghH = 0; this.u.uVe.value = 0; this.u.uVg.value = 1; this.u.uVL.value.set(0.75, 0.38, 0.5).normalize(); for (const q of 'LR') this.hands[q].root.visible = true;
    this.pos = V(); this.eul = new THREE.Euler(0, 0, 0, 'YXZ'); this.sc = 1; this.R = { torso: [0, 0, 0], neck: [0, 0, 0], head: [0, 0, 0] }; this.reachT = {}; this.windV = V(-1, 0.25, -0.35); this.hl = 1.9; this.hu.uW.value.set(0.075, 0.34, 0.30, 1); this.hu.uGn.value = 1; this.hs = 1; this.galK.value = 0; this.u.uSolid.value = 0; this.u.uSmile.value = 0; this.u.uGh.value = 0; this.hu.uRt.value = 0; this.tailD = { dir: V(-0.5, -1, -0.25), len: 3.0, curl: 1 }; this.sk = 1; this.pk = 1; this.shawlK = 1; this.st = null;
    this.u.uNk.value.set(1, 1, 1, 4.0); this.u.uSt.value.set(0, 0, 0, 0); this.u.uStC.value.set(0xffe9c4); this.u.uDark.value = 0; for (const s of ['L', 'R']) { const h = this.hands[s]; h.reset(); h.mode('nebula').pose('relax'); } return this;
  }
  // —— 摆放（世界坐标；scale 1 = 真人大小，补天那几镜请给几百上千）
  at(x, y, z) { this.pos.copy(x.isVector3 ? x : Array.isArray(x) ? V(...x) : V(x, y, z)); return this; }
  scale(s) { this.sc = s; return this; }
  /** 朝向（度）：yaw 0 面向 +Z；pitch 正 = 前俯；roll 侧倾 */
  face(yaw = 0, pitch = 0, roll = 0) { this.eul.set(pitch * D, yaw * D, roll * D, 'YXZ'); return this; }
  /** 腰背 [前俯, 左右转, 侧弯] 度 */
  torso(x = 0, y = 0, z = 0) { this.R.torso = [x, y, z]; return this; }
  /** 头 [低头, 左右转, 歪头] 度；颈分担四成 */
  head(x = 0, y = 0, z = 0) { this.R.head = [x, y, z]; return this; }
  /** 手（Foshou 实例，可直接 .pose()/.pose5()）：side 'R' | 'L' */
  hand(side = 'R') { return this.hands[side]; }
  /** 把某只手的掌心送到世界点 p。palm 掌心朝向、fingers 五指朝向（世界方向）；pole 肘往哪边拐；k 0..1 与垂手姿势混合；tips:true 改成让拇指与食指的指尖正中落在 p（拈东西用）；够不着时手停在臂长处 */
  reach(side, p, { palm = [0, 0, 1], fingers = [0, 1, 0], pole = [0, -1, -0.3], k = 1, tips = false } = {}) { this.reachT[side] = { p: vec(p).clone(), palm: vec(palm).clone(), fingers: vec(fingers).clone(), pole: vec(pole).clone(), k, tips }; return this; }
  /** 发与披帛往哪边飘（世界方向）；len 发长（身体单位），shawl 披帛浓淡 0..1；spread 发梢散开几倍（长成银河给 3–5），gain 发丝与发间星的亮度，sway 摆幅，river 0..1 发丝化成一条银河（柔光的星云带加上万颗星） */
  wind(dir, { len = 1.9, shawl = 1, spread = 1, gain = 1, sway = 1, river = 0 } = {}) { this.windV.copy(vec(dir)); this.hl = len; this.shawlK = shawl; this.hs = sway; this.hu.uW.value.set(0.075, 0.34 * spread, 0.30 * spread, 1); this.hu.uGn.value = gain; this.galK.value = river; return this; }
  /** 蛇尾伸向哪边，len 长度，curl 0..2 盘曲 */
  tail(dir, { len = 3.0, curl = 1 } = {}) { this.tailD = { dir: vec(dir).clone(), len, curl }; return this; }
  /** 星石的光：pos 世界坐标，k 强度，col 光色（补天的星用默认白金；最后那块用橘红 0xff7a3c） */
  star(pos, k = 1, col = 0xffe9c4) { const p = vec(pos); this.u.uSt.value.set(p.x, p.y, p.z, k); this.u.uStC.value.set(col); this.st = [p.clone(), k, col]; return this; }
  /** 含笑 0..1：嘴角一提，颊丘微鼓 */
  smile(k = 1) { this.u.uSmile.value = k; return this; }
  /** 藏进暗里 0..1（0 = 原来的样子）：只看得见侧脸、一只手、一条长发化成的尘带；躯干、另一只手、披帛都沉进黑里，云髻往后散成一团云。dir 光从哪边来，g 明暗，hide 藏哪只手，arm 前臂化进暗处的长短 */
  veil(k = 1, { dir, g = 1, hide = 'L', arm = 0.75 } = {}) { this.ve = k; this.u.uVe.value = k; this.u.uVg.value = g; if (dir) this.u.uVL.value.copy(vec(dir)).normalize(); this.vK = { g, hide, arm }; return this; }
  /** 化进星云 0..1：脖子以下（连手臂、蛇尾）褪成一层薄雾，只剩细细的边光和星尘，侧脸和长发还在。hand 手褪多少（默认跟身子一样；手里还有活时给小一点）；root 发根那团星光收多少 */
  ghost(k = 1, { hand = k, root = k } = {}) { this.u.uGh.value = k; this.ghH = hand; this.hu.uRt.value = root; return this; }
  /** 整体浓淡 0..1；dark 0..1 内里沉下去，只剩一道剪影与边光；edge 边光倍数；stars 身上星点倍数；skin 只管皮肤上那层星（脸部近景给 .1，免得糊一脸光斑），solid 1 身子不透（身后是亮的天幕时用，免得金缝从她身上透出来） */
  k(k = 1, { dark = 0, edge = 1, stars = 1, solid = 0, skin = stars } = {}) { this.pk = k * skin; this.u.uSolid.value = solid; for (const q of 'LR') this.hands[q].nu.uSolid.value = solid; this.u.uNk.value.set(k, k * edge, stars * k, 4.0); this.sk = k * stars; this.u.uDark.value = dark; return this; }
  /** 世界坐标：'mouth' 唇前 'face' 眉心 'head' 'chest' 'hips' 或骨名 */
  point(n) { this.solve(); const u = this.J.head, h = this.by.head; const off = { mouth: [0, 1.76 - 0.2286 * 0.775 - u[1], 0.115], face: [0, 1.76 - 0.2286 * 0.45 - u[1], 0.1] }[n]; return off ? V(...off).applyMatrix4(h.matrixWorld) : this.by[n].getWorldPosition(V()); }
  solve() {
    const f = this.fig, q = new THREE.Quaternion(), E = new THREE.Euler(), set = (n, x, y, z) => this.by[n].quaternion.setFromEuler(E.set(x * D, y * D, z * D, 'YXZ')); f.position.copy(this.pos); f.quaternion.setFromEuler(this.eul); f.scale.setScalar(this.sc); f.updateMatrixWorld(true);
    // at() 指的是髋心，方便从腰往上构图
    f.position.sub(V(...this.J.hips).multiplyScalar(this.sc).applyQuaternion(f.quaternion)); const T = this.R.torso, Hd = this.R.head; set('spine', T[0] * 0.5, T[1] * 0.45, T[2] * 0.5); set('chest', T[0] * 0.5, T[1] * 0.55, T[2] * 0.5); set('neck', Hd[0] * 0.4, Hd[1] * 0.4, Hd[2] * 0.4); set('head', Hd[0] * 0.6, Hd[1] * 0.6, Hd[2] * 0.6);
    for (const s of ['L', 'R']) { const m = s === 'L' ? 1 : -1; set('clav' + s, 0, 0, 0); set('arm' + s, 6, 0, -m * 30); set('fore' + s, -14, 0, -m * 6); set('hand' + s, 0, 0, 0); } f.updateMatrixWorld(true);
    for (const s of ['L', 'R']) this.arm(s);
  }
  arm(s) {
    const h = this.hands[s], R = this.reachT[s], b = this.by, hs = HAND * this.sc, A = b['arm' + s], F = b['fore' + s], W = b['hand' + s], pa = V(), pf = V(), pw = V(); h.scale(hs);
    const restDir = (n, c) => V(...this.J[c]).sub(V(...this.J[n])).normalize(), figQ = this.fig.quaternion;
    // 让骨 n（静止时指向 c）指向世界方向 dir
    const pointAt = (n, c, dir) => { const B = b[n], pq = B.parent.getWorldQuaternion(new THREE.Quaternion()), r = restDir(n, c), l = dir.clone().applyQuaternion(pq.clone().invert()); B.quaternion.setFromUnitVectors(r, l.normalize()); B.updateMatrixWorld(true); };
    if (R) {
      h.aim(R.fingers, R.palm).palmAt(R.p); if (R.tips) { const g = h.point('tip0').add(h.point('tip1')).multiplyScalar(0.5); h.palmAt(R.p.clone().multiplyScalar(2).sub(g)); } const tw = h.point('wrist'); A.getWorldPosition(pa); F.getWorldPosition(pf); W.getWorldPosition(pw); if (R.k < 1) tw.lerp(pw, 1 - R.k);
      // 肩先跟过去一点，再解两段骨
      const m = s === 'L' ? 1 : -1, rl = tw.clone().sub(pa).divideScalar(this.sc).applyQuaternion(figQ.clone().invert()); b['clav' + s].quaternion.setFromEuler(new THREE.Euler(0, -m * clamp(rl.z * 0.35, -0.2, 0.35) , m * clamp(rl.y * 0.42, -0.15, 0.42), 'YXZ')); b['clav' + s].updateMatrixWorld(true); A.getWorldPosition(pa);
      const l1 = this.rest['fore' + s].length() * this.sc, l2 = this.rest['hand' + s].length() * this.sc, to = tw.clone().sub(pa), dd = Math.min(to.length(), (l1 + l2) * 0.997); to.normalize(); const c = clamp((l1 * l1 + dd * dd - l2 * l2) / (2 * l1 * dd), -1, 1), pole = R.pole.clone().addScaledVector(to, -R.pole.dot(to)); if (pole.lengthSq() < 1e-8) pole.set(0, -1, 0.01); pole.normalize();
      const e = pa.clone().addScaledVector(to, l1 * c).addScaledVector(pole, l1 * Math.sqrt(1 - c * c)), w = pa.clone().addScaledVector(to, dd); pointAt('arm' + s, 'fore' + s, e.clone().sub(pa)); pointAt('fore' + s, 'hand' + s, w.clone().sub(e)); h.at(w); h.forearm(e.clone().sub(w));
    } else { F.getWorldPosition(pf); W.getWorldPosition(pw); const dir = pw.clone().sub(pf).normalize(), fq = figQ, palm = V(s === 'L' ? -0.8 : 0.8, -0.2, -0.1).applyQuaternion(fq); h.aim(dir, palm).at(pw); h.forearm(dir.clone().negate()); }
    if (this.st) h.lamp(this.st[1], { at: this.st[0], r: 0 }).lampColor(this.st[2]);
  }
  commit() {
    this.solve(); const s = this.sc, u = this.u, t = U.uTime.value; u.uS.value = s; const k = u.uNk.value; for (const h of [this.hands.L, this.hands.R]) { h.nk = k.x > 0 ? 1 : 0; if (this.ve > 0) { h.nu.uVe.value = this.ve; h.nu.uVg.value = this.vK.g; h.nu.uVL.value.copy(u.uVL.value); if (this.st && this.st[1] > 0.02) h.nu.uVL.value.lerp(this.st[0].clone().sub(h.point('palm')).normalize(), clamp(this.st[1] * 2)).normalize(); h.sk.uFade.value = this.vK.arm; if (h === this.hands[this.vK.hide]) h.root.visible = false; } h.nu.uDim.value = clamp(k.x) * (1 - 0.8 * u.uDark.value); h.nu.uGh.value = this.ghH; h.commit(); }
    this.yun.visible = this.ve > 0.01; if (this.yun.visible) { this.yun.matrix.copy(this.by.head.matrixWorld).multiply(new THREE.Matrix4().makeTranslation(-this.J.head[0], -this.J.head[1], -this.J.head[2])); this.yun.matrixWorldNeedsUpdate = true; } this.bangle.L.visible = this.bangle.R.visible = this.ve < 0.5;
    for (const q of 'LR') { const a = this.by['fore' + q].getWorldPosition(V()), w = this.by['hand' + q].getWorldPosition(V()), b = this.bangle[q], d = w.clone().sub(a); b.position.copy(a).addScaledVector(d, 0.70); b.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); b.scale.setScalar(s * 1.09); }
    const nv = V(), wd = this.windV.clone().normalize(), side = V().crossVectors(wd, V(0, 0, 1)); if (side.lengthSq() < 1e-4) side.set(0, 1, 0); side.normalize();
    // 发：从后脑往风里去，走一条缓缓摆的 S
    const hm = this.by.head.matrixWorld, y0 = this.J.head[1], P = this.hu.uP.value, a = V(0, 1.725 - y0, -0.105).applyMatrix4(hm), b1 = V(0, 1.695 - y0, -0.200).applyMatrix4(hm), d0 = b1.clone().sub(a).normalize(); P[0].copy(a); P[1].copy(b1); for (let i = 2; i < NP; i++) { const x = (i - 1) / (NP - 2); P[i].copy(b1).addScaledVector(d0, s * 0.35 * Math.sin(x * 1.57)).addScaledVector(wd, s * this.hl * x).addScaledVector(side, s * 0.20 * this.hs * x * Math.sin(x * 5.2 - t * 0.35)).addScaledVector(V(0, -1, 0), s * 0.35 * x * (1 - x) * 1.6); }
    // 披帛：右肘绕背后到左肘再飘走
    const eR = this.by.foreR.getWorldPosition(V()), eL = this.by.foreL.getWorldPosition(V()), bk = V(0, 0.02, -0.24).applyMatrix4(this.by.chest.matrixWorld), S = this.su.uP.value; S[0].copy(eR).addScaledVector(wd, s * 0.5).addScaledVector(side, -s * 0.35); S[1].copy(eR).addScaledVector(V(0, -1, 0), s * 0.05); S[2].copy(eR).lerp(bk, 0.5).addScaledVector(V(0, 1, 0), s * 0.06); S[3].copy(bk); S[4].copy(eL).lerp(bk, 0.45).addScaledVector(V(0, 1, 0), s * 0.06); S[5].copy(eL).addScaledVector(V(0, -1, 0), s * 0.05); for (let i = 6; i < NP; i++) { const x = (i - 5) / (NP - 6); S[i].copy(eL).addScaledVector(wd, s * 1.7 * x).addScaledVector(side, s * 0.30 * Math.sin(x * 5.4 - t * 0.4)).addScaledVector(V(0, -1, 0), s * 0.45 * x); }
    this.shawl.root.visible = this.shawlK > 0 && this.ve < 0.5; this.flows.forEach((f, i) => { f.pts.material.uniforms.uK.value = this.sk * (1 - 0.6 * u.uDark.value) * (i === 1 ? this.shawlK : i === 0 ? this.hu.uGn.value : i === 3 ? this.galK.value * 1.6 : 1); }); for (const x of this.skinPts) x.material.uniforms.uK.value = this.pk * (1 - 0.5 * u.uDark.value); this.gal.root.visible = this.galK.value > 0.002;
    // 尾：从髋往下，左右回环着沉进星雾
    const TD = this.tailD, dn = V(0, -1, 0).transformDirection(this.by.hips.matrixWorld), td = TD.dir.clone().normalize(), sx = V().crossVectors(td, V(0, 0, 1)); if (sx.lengthSq() < 1e-4) sx.set(1, 0, 0); sx.normalize(); const sy = V().crossVectors(sx, td), o = this.by.hips.getWorldPosition(V()), pts = [o.clone().addScaledVector(dn, s * 0.03), o.clone().addScaledVector(dn, s * 0.18)]; for (let i = 1; i < 12; i++) { const x = i / 11, w = TD.curl * s * 0.36 * smooth(clamp(x * 2.2)); pts.push(o.clone().addScaledVector(dn, s * 0.34 * (1 - Math.exp(-x * 5))).addScaledVector(td, s * TD.len * x).addScaledVector(sx, w * Math.sin(x * 9.5 - t * 0.22)).addScaledVector(sy, w * 0.7 * Math.cos(x * 9.5 - t * 0.22) - w * 0.7 * 0.0)); }
    const cv = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), Sg = this.S, An = this.A, pos = this.tg.attributes.position, nrm = this.tg.attributes.normal, X0 = V(1, 0, 0).transformDirection(this.by.hips.matrixWorld), c = V(), T = V(), B = V(), N = X0.clone(); for (let i = 0; i <= Sg; i++) { const v = i / Sg; cv.getPoint(v, c); cv.getTangent(v, T); N.addScaledVector(T, -N.dot(T)).normalize(); B.crossVectors(T, N); const g = smooth(clamp(v * 7)), r = s * (0.153 + 0.012 * Math.sin(clamp(v * 9) * 3.14)) * Math.pow(1 - v, 0.72), rx = r, rz = r * (0.745 + 0.255 * g); for (let j = 0; j <= An; j++) { const a2 = (j / An) * 6.28318, ca = Math.cos(a2), sa = Math.sin(a2), id = i * (An + 1) + j; pos.setXYZ(id, c.x + N.x * ca * rx + B.x * sa * rz, c.y + N.y * ca * rx + B.y * sa * rz, c.z + N.z * ca * rx + B.z * sa * rz); nv.copy(N).multiplyScalar(ca / rx).addScaledVector(B, sa / rz).normalize(); nrm.setXYZ(id, nv.x, nv.y, nv.z); } } pos.needsUpdate = nrm.needsUpdate = true;
    const M = this.tu.uP.value; for (let i = 0; i < NP; i++) cv.getPoint(0.06 + 0.94 * (i / (NP - 1)), M[i]);
  }
}
defineActor('nvwa', (stage) => new Nvwa(stage));
export { Nvwa };
