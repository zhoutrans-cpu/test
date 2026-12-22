// 天舟方阵：看不到头的点阵，跟着摄影机走。每艘船的格子号由实例序号现算，站位与倒下的角度全是“格子号 + 波前 W”的纯函数，
// 所以几万艘船没有一个属性缓冲，也没有状态。三档船身 + 一档船灯，由内向外套着四个盒子，盒子随相机格子移动。
import * as THREE from 'three';
import { fx, mesh } from '../../engine/mat.js';
import { shipGeo, shipMat, LAMP } from './ship.js';

/** 与着色器 fallA 完全一致的 CPU 版：x=(W-s)/width → 0..1 倒下的程度（导演算“某艘船此刻倒了多少”用） */
export const fallA = (x) => (x <= 0 ? 0 : x < 1 ? x * x * (0.35 + 0.65 * x) : 1 - 0.13 * Math.abs(Math.sin((x - 1) * 4.2)) * Math.exp(-(x - 1) * 1.5));

const GL = /* glsl */`
uniform vec3 uN,uC0,uSp,uOrg,uLo,uHi,uInC,uInH; uniform vec4 uWv,uWc,uWk,uRp,uHole; uniform float uShiver; uniform vec4 uFl; varying float vWv;
float flashA(float x){ return smoothstep(-.55,-.12,x)*(1.-smoothstep(.2,.75,x)); } /* 浪头刚到、船还没斜的那一下 */
float fallA(float x){ if(x<=0.) return 0.; if(x<1.) return x*x*(.35+.65*x); return 1.-.13*abs(sin((x-1.)*4.2))*exp(-(x-1.)*1.5); }
float h13(vec3 q){ q=fract(q*.1031); q+=dot(q,q.zyx+31.32); return fract((q.x+q.y)*q.z); }
bool cellOf(int id, out vec3 ix){ int nx=int(uN.x+.5), ny=int(uN.y+.5); ix=vec3(float(id%nx),float((id/nx)%ny),float(id/(nx*ny)))-floor(uN*.5)+uC0;
  if(any(lessThan(ix,uLo))||any(greaterThan(ix,uHi))) return false; vec3 d=abs(ix-uInC); if(d.x<=uInH.x&&d.y<=uInH.y&&d.z<=uInH.z) return false;
  vec2 q=ix.xz*uSp.xz+uOrg.xz-uHole.xy; return dot(q,q)>=uHole.z*uHole.z; }
/* 这一格的波程 s、倒向 dir、花纹相位 ph */
float waveS(vec2 q, out vec2 dir, out float ph){ vec2 d=q-uWc.xy; float r=max(length(d),1.); vec2 e=d/r; float th=atan(d.y,d.x); float s1=r-uWk.y*th*.15915494; vec2 tn=vec2(-e.y,e.x);
  vec2 sd=normalize(e*uWk.w+tn*(1.-uWk.w)+1e-5); dir=normalize(mix(uWc.zw,sd,uWk.x)+1e-5); ph=r/max(uRp.x,1.)*6.2831853-uRp.y*th; return mix(dot(d,uWc.zw)+uWk.z*(uWc.y-q.y),s1,uWk.x); }
/* 倒下的角度（弧度）；back 往回看多少米波程，给灯光拖影用 */
float leanA(vec3 ix, float s, float ph, float back){ float j=(h13(ix+7.)-.5)*uWv.w; float x=(uWv.x-back-s)/uWv.y+j; float a=fallA(x); a*=1.+.10*(h13(ix+3.)-.5)*smoothstep(.8,1.2,x); a*=1.-uRp.z*(.5+.5*cos(ph-uRp.w))*smoothstep(1.,2.,x); return a*uWv.z; }
vec3 topple(vec3 p, vec2 d, float a){ vec3 k=vec3(d.y,0.,-d.x); float c=cos(a),s=sin(a); return p*c+cross(k,p)*s+k*dot(k,p)*(1.-c); }
`;
const VERT = /* glsl */`
  vWv=-9.; if(uN.x>.5){ vec3 ix; if(!cellOf(gl_InstanceID,ix)){ p=vec3(0.,-1e6,0.); } else {
    vec3 o=ix*uSp+uOrg; vec2 dir; float ph; float s=waveS(o.xz,dir,ph); float a=leanA(ix,s,ph,0.);
    if(bk.y>6.5&&bk.y<7.5){ float fl=uv.y*.16; p.x+=sin(uTime*3.1+uv.y*1.3+h13(ix)*40.)*fl*.5; p.z+=sin(uTime*2.3+uv.y*.9+h13(ix)*17.)*fl*.35; }
    p=topple(p,dir,a); n=topple(n,dir,a); p.y-=a*1.2; p+=o; vWv=(uWv.x-s)/uWv.y; } }
`;
// 浪头经过：船先被自己的灯照亮一下，倒过去以后压暗
const WAVE = 's.emit+=(s.col*.9+.02)*vec3(.72,.86,1.)*uFl.x*.35*flashA(vWv)*bk.x; { float af=1.-uFl.y*smoothstep(.9,1.7,vWv); s.col*=af; s.emit*=af; s.rim*=af; }', WDECL = 'uniform vec4 uFl; varying float vWv; float flashA(float x){ return smoothstep(-.55,-.12,x)*(1.-smoothstep(.2,.75,x)); }';

export class Fleet {
  /** sp 间距 [左右, 上下, 前后] 米；org 第 0 格的位置 */
  constructor({ sp = [20, 27, 34], org = [0, 0, 0] } = {}) {
    const V3 = () => ({ value: new THREE.Vector3() }), V4 = (...a) => ({ value: new THREE.Vector4(...a) });
    this.root = new THREE.Group(); this.root.name = 'fleet'; this.sp = sp; this.org = org;
    this.sh = { uSp: { value: new THREE.Vector3(...sp) }, uOrg: { value: new THREE.Vector3(...org) }, uLo: V3(), uHi: V3(), uWv: V4(-1e6, 60, 1.05, 0.1), uWc: V4(0, 0, 1, 0), uWk: V4(0, 0, 0, 1), uRp: V4(300, 0, 0, 0), uHole: V4(0, 0, -1, 0), uShiver: { value: 0 }, uNear: V4(1, 0, 0, 0), uShy: V4(0, 0, 0, 0), uFl: V4(0, 0, 0, 0) };
    const lampC = { value: new THREE.Color(0.8, 0.9, 1) }, lampK = { value: 1 }; this.lampC = lampC; this.lampK = lampK;
    this.lods = [1, 0, -1].map((d) => {
      const g = new THREE.InstancedBufferGeometry().copy(shipGeo(d).build()); g.instanceCount = 0;
      const own = { uN: V3(), uC0: V3(), uInC: V3(), uInH: V3() }, m = shipMat({ vert: VERT, vdecl: GL, decl: WDECL, surf: WAVE, uniforms: { ...this.sh, ...own, uLampC: lampC, uLampK: lampK } });
      const k = mesh(g, m, { cast: false, receive: d === 1, cull: false }); this.root.add(k); return { k, g, u: own };
    });
    // 船灯：细长的面片，从“刚才的位置”拉到“现在的位置”，就是灯光拖影；最小两三个像素，再远也是一粒
    const q = new THREE.PlaneGeometry(2, 2), g = new THREE.InstancedBufferGeometry().copy(q), own = { uN: V3(), uC0: V3(), uInC: V3(), uInH: V3() }; g.instanceCount = 0;
    this.lu = { uLp: V4(1.1, 1.3, 0, 1), uLq: V4(0, 1, 0, 0), uMast: { value: 0 }, uC1: { value: new THREE.Color(0.75, 0.88, 1.0) }, uC2: { value: new THREE.Color(0.18, 0.36, 0.85) }, uC3: { value: new THREE.Color(1, 0.97, 0.88) } };
    const m = fx({ fog: 0.75, uniforms: { ...this.sh, ...own, ...this.lu }, vdecl: `${GL} uniform vec4 uLp,uLq; uniform float uMast; uniform vec4 uShy; varying vec4 vL;`, decl: 'varying vec4 vL; uniform vec3 uC1,uC2,uC3; uniform vec4 uLq;',
      vs: /* glsl */`vL=vec4(0.); vec3 ix; vec2 qd=position.xy; int twin=int(uLp.w+.5); int id2=gl_InstanceID/twin; bool mast=gl_InstanceID-id2*twin==1; if(!cellOf(id2,ix)) p=vec3(0.,-1e6,0.); else {
        vec3 o=ix*uSp+uOrg; vec2 dir; float ph; float s=waveS(o.xz,dir,ph); float a=leanA(ix,s,ph,0.), b=leanA(ix,s,ph,uLp.z)*(1.-uLq.x); vec2 ms=(vec2(h13(ix+5.),h13(ix+9.))-.5)*uFl.z*smoothstep(1.,2.,(uWv.x-s)/uWv.y); /* 倒过的船不再一格一格对得那么齐：顶视时灯点才不会和像素格打出摩尔纹 */ vec3 L=mast?vec3(0.,21.5,-1.7):vec3(${LAMP.map((x) => x.toFixed(3)).join(',')});
        vec3 A=topple(L,dir,a)+o-vec3(0.,a*1.2,0.), B=topple(L,dir,b)+o-vec3(0.,b*1.2,0.); A.xz+=ms; B.xz+=ms; vec3 mid=.5*(A+B), ax=A-B; float len=length(ax); vec3 vw=cameraPosition-mid; float dist=max(length(vw),.1); vw/=dist;
        float px=2.*dist/(projectionMatrix[1][1]*uRes.y); float R=max(uLp.x,px*uLp.y); float dim=min(1.,pow(uLp.x/R,.8)); 
        vec3 T=len>R*.05?ax/len:vec3(0.,1.,0.); vec3 S=cross(T,vw); float sl=length(S); if(sl<.05){ T=normalize(cross(vw,vec3(1.,0.,.01))); S=cross(T,vw); sl=length(S); } S/=max(sl,1e-3); T=normalize(cross(vw,S)); float hl=abs(dot(ax,T))*.5; if(dot(ax,T)<0.) T=-T;
        p=mid+S*qd.x*R+T*qd.y*(hl+R); float x=(uWv.x-s)/uWv.y; float mv=smoothstep(.15,.9,x)*(1.-smoothstep(1.,2.6,x)); float rp=.5+.5*cos(ph-uRp.w);
        vL=vec4(hl/R, dim, mv, mix(1.,mix(uLq.z,uLq.w,pow(rp,1.6)),uLq.y*smoothstep(1.,2.,x))); vL.w*=.8+.4*h13(ix+11.); vL.w*=(1.+uFl.x*flashA(x))*(1.-uFl.y*smoothstep(.9,1.7,x)); vL.z*=1.-.75*min(1.,uFl.y); vL.w*=smoothstep(4.,14.,dist)*(mast?uMast:1.); if(uShy.w>0.){ vec3 hr=uShy.xyz-cameraPosition; float hd=length(hr); hr/=hd; vec3 lr=normalize(mid-cameraPosition); float off=length(lr*(hd/max(dot(lr,hr),.05))-hr*hd); vL.w*=mix(.0,1.,smoothstep(uShy.w,uShy.w*2.2,off)); } /* 避让：灯落在某人脸旁边就熄掉 */ }`,
      fs: /* glsl */`float hl=vL.x; float y=vUv.y*2.-1., x=vUv.x*2.-1.; float yy=y*(hl+1.); float d=length(vec2(x,yy-clamp(yy,-hl,hl))); float tail=hl>.05?clamp((yy+hl)/(2.*hl),0.,1.):1.; float g=exp(-d*d*7.)*1.+.10*exp(-d*3.)*(1.-smoothstep(.7,1.,d)); g*=mix(.25,1.,tail*tail)/(1.+hl*.32);
        float w=vL.w; col=mix(uC2,uC1,smoothstep(.1,.9,w)); col=mix(col,uC3,clamp(vL.z*.9,0.,1.)); col*=g*vL.y*w*(1.+2.6*vL.z)*uK; a=1.; `.replace('*uK;', ';') });
    const k = mesh(g, m, { cast: false, receive: false, cull: false, order: 2 }); this.root.add(k); this.lamp = { k, g, u: own, m }; this.reset();
  }
  reset() { this.o = { W: -1e6, width: 60, ang: 60, center: [0, 0], dir: [1, 0], kind: 'plane', swirl: 0, out: 0.55, lambda: 300, arms: 0, ripple: 0, rphase: 0, hole: 0, holeC: null, front: 0, back: -400, side: 400, layers: [0, 7], lamp: 1, lampR: 1.1, lampPx: 1.3, trail: 0, expo: 0, bright: [0.25, 2.2], pattern: 0, jitter: 0.1, hull: true, top: null, rowDelay: 0, dull: 0, shy: null, flash: 0, after: 0, mess: 0 }; }
  set(o) { Object.assign(this.o, o); return this; }
  /** 某点此刻倒了多少 0..1（平面波/径向波，不含花纹） */
  leanAt(x, z) { const o = this.o, dx = x - o.center[0], dz = z - o.center[1], s = o.kind === 'plane' ? dx * o.dir[0] + dz * o.dir[1] - dz * o.rowDelay : Math.hypot(dx, dz) - o.swirl * Math.atan2(dz, dx) / (Math.PI * 2); return fallA((o.W - s) / o.width); }
  commit(stage) {
    const o = this.o, s = this.sh, [sx, sy, sz] = this.sp, f = stage.camLook.clone().sub(stage.camPos).normalize(), c = stage.camPos, dl = Math.hypot(...o.dir) || 1, rad = o.kind === 'plane' ? 0 : 1;
    s.uWv.value.set(o.W, o.width, (o.ang * Math.PI) / 180, o.jitter); s.uWc.value.set(o.center[0], o.center[1], o.dir[0] / dl, o.dir[1] / dl); s.uWk.value.set(rad, o.swirl, o.rowDelay, o.out); s.uRp.value.set(o.lambda, o.arms, o.ripple, o.rphase); const h = o.holeC || o.center; s.uHole.value.set(h[0], h[1], o.hole > 0 ? o.hole : 0, 0);
    s.uLo.value.set(-o.side, o.layers[0], o.back); s.uHi.value.set(o.side, o.layers[1], o.front); this.lampK.value = o.lamp; s.uNear.value.y = o.dull; if (o.shy) s.uShy.value.set(...o.shy); else s.uShy.value.w = 0; s.uFl.value.set(o.flash, o.after, o.mess, 0);
    this.lu.uLp.value.set(o.lampR, o.lampPx, o.trail, o.pattern > 0.01 ? 2 : 1); this.lu.uMast.value = o.pattern; this.lu.uLq.value.set(o.expo, o.pattern, o.bright[0], o.bright[1]); this.lamp.m.uniforms.uK.value = o.lamp * 2.4;
    const top = o.top ?? (Math.abs(f.y) > 0.75 ? 1 : 0), ci = [(c.x - this.org[0]) / sx, (c.y - this.org[1]) / sy, (c.z - this.org[2]) / sz], ff = [f.x, f.y, f.z];
    const dims = top ? [[3, 1, 3], [9, 3, 7], [71, 2, 47], [231, 1, 105]] : [[5, 3, 3], [11, 5, 9], [37, 7, 27], [121, 8, 91]], CX = (i, d, k) => Math.round(ci[i] + (top ? 0 : ff[i] * (d - 1) * 0.5 * k));
    let pc = null, ph = null; [...this.lods, this.lamp].forEach((L, i) => {
      const d = dims[i], u = L.u, C = top ? [Math.round(ci[0]), o.layers[1] - (d[1] >> 1), Math.round(ci[2])] : [CX(0, d[0], 0.9), i === 3 ? Math.round((o.layers[0] + o.layers[1] + 1) / 2) : CX(1, d[1], 0.8), CX(2, d[2], 0.9)];
      if (pc && !top) for (let a = 0; a < 3; a++) C[a] = Math.min(Math.max(C[a], pc[a] - ((d[a] - 1) >> 1) + ph[a]), pc[a] + ((d[a] - 1) >> 1) - ph[a]); // 外盒必须包住内盒
      u.uN.value.set(...d); u.uC0.value.set(...C); if (pc && i < 3) { u.uInC.value.set(...pc); u.uInH.value.set(...ph); } else u.uInH.value.set(-1, -1, -1); L.k.visible = i === 3 || (o.hull && !(top && c.y > 700)); L.g.instanceCount = d[0] * d[1] * d[2] * (i === 3 && o.pattern > 0.01 ? 2 : 1); if (L.k.visible && i < 3) { pc = C; ph = d.map((x) => (x - 1) >> 1); }
    });
  }
}
