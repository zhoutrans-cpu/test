// 在石头里攥了五百年的手：皮已经和石头一个颜色，落着青苔。套在 foshou 的骨架上（请用单独的 key 取一只，别与如来那只共用）。
import * as THREE from 'three';
import { mat } from '../../engine/mat.js';
import { CREV } from './crag.js';

// line 皮纹凸起、crack 裂纹凹陷的深浅：大特写、侧光时要调小，否则皮纹像梯田、裂纹成虚线（默认 1 与从前一样）
export function stoneSkin(h, { moss = 1, dust = 1, warm = 0, line = 1, crack = 1 } = {}) {
  h.stone ??= mat({
    color: 0x5a5148, roughness: 0.9, bake: true, rim: 1, envMapIntensity: 0.6, uniforms: { uMoss: { value: 1 }, uDust: { value: 1 }, uWarm: { value: 0 }, uLine: { value: 1 }, uCrk: { value: 1 } }, decl: 'uniform float uMoss,uDust,uWarm,uLine,uCrk;' + CREV,
    surf: /* glsl */`
    float fz0=length(fwidth(p)); float cv=smoothstep(.28,.72,bk.y), m=fbm3(p*13.), g=vnoise(p*95.)*.55+mix(.5,vnoise(p*210.),1.-smoothstep(.22,.6,210.*fz0))*.45, g3=mix(.5,vnoise(p*420.),1.-smoothstep(.22,.6,420.*fz0)); float ll=sin(dot(p,vec3(150.,560.,60.))+vnoise(p*38.)*8.)*.5+.5;
    /* 裂纹与凹凸都走解析梯度：屏幕导数在微距里会碎成一粒粒黑点、一截截虚线 */
    vec3 n1; vec4 k1=crev(p*vec3(15.,10.,15.)+(m-.5)*1.1,n1); float a1=length(n1-n*dot(n1,n)), on=smoothstep(.46,.60,k1.y)*k1.z*smoothstep(.40,.66,a1)*smoothstep(.42,.60,vnoise(p*7.+4.)), wd=(.030+.060*vnoise(p*31.+3.))*on, d1=k1.x/max(a1,.12)+(g-.5)*.035*on, z1=fz0*13.; float ck=(1.-smoothstep(wd*.3,wd+z1+.004,d1))*clamp(wd/(z1+.006),0.,1.);
    vec3 c=mix(vec3(.050,.044,.040),vec3(.215,.185,.155),clamp(m*.7+g*.35-.05,0.,1.)); c=mix(c,vec3(.23,.135,.085),smoothstep(.45,.8,bk.z+(m-.5)*.6)*.25); c=mix(c,vec3(.12,.075,.05),bk.w*.6); c*=mix(.34,1.22,cv)*(1.-.6*ck)*mix(.35,1.,smoothstep(.05,.9,bk.x));
    float up=smoothstep(.0,.8,n.y+(m-.5)*1.1); c=mix(c,vec3(.30,.27,.235)*(.7+.5*g),uDust*up*.42*smoothstep(.35,.7,vnoise(p*17.+2.)));
    float cr=smoothstep(.62,.30,bk.y); float ms=uMoss*smoothstep(.45,.70,vnoise(p*15.+9.)*.55+vnoise(p*47.)*.25+up*.22+cr*.18-.08)*smoothstep(-.35,.45,n.y)*mix(1.,.0,smoothstep(.012,.040,p.z)*smoothstep(.02,.12,p.y)*smoothstep(.0,.05,.56-p.y)); vec3 mc=mix(vec3(.030,.055,.014),vec3(.15,.205,.045),g*.7+g3*.4); c=mix(c,mc,ms);
    c*=smoothstep(-.30,.02,p.y+(m-.5)*.12); s.col=c; s.rough=.93-.1*bk.w; s.metal=0.; float un=length(vec3(dFdx(wp)))/max(length(dFdx(p)),1e-6); s.h=(m*.006+ll*.0006*bk.z*uLine*lod(90.)+ms*.0025)*un; { vec3 k=p*95.; float v0=vnoise(k), l9=lod(95.); s.g+=l9*(.0016+.004*ms)*52.*(vec3(vnoise(k+vec3(.22,0.,0.)),vnoise(k+vec3(0.,.22,0.)),vnoise(k+vec3(0.,0.,.22)))-v0)/.22; s.g+=normalize(n1)*(ck*.75+.35*smoothstep(wd*2.4+.01,wd,d1)*(1.-ck)*on)*uCrk; } s.sss=mix(vec3(.05,.018,.010),vec3(.02,.035,.006),ms); s.rim=.55*(1.-ck); s.emit+=vec3(1.,.195,.045)*uWarm*ck*.8;`,
  });
  const u = h.stone.userData.u; u.uMoss.value = moss; u.uDust.value = dust; u.uWarm.value = warm; u.uLine.value = line; u.uCrk.value = crack; if (h.parts.skin.material !== h.stone) h.parts.skin.material = h.stone; return h.stone;
}
