// 贴身短毛的皮（白马、哮天犬共用一个着色程序）：顺着身子的细毛纹、肌肉上的绸光、裸皮（鼻唇蹄）湿亮。m1 毛区，m2 裸皮红润 / ≥.9 口腔
import * as THREE from 'three';
import { mat } from '../engine/mat.js';
const C = (c) => ({ value: new THREE.Color(c) }), F = (x) => ({ value: x });
/** color 毛色，shade 凹处与毛隙的颜色，bare 裸皮，sheen 绸光颜色，gloss 0..1 光亮，low:[y0,y1] 往下渐深（泥点、蹄腕），lowCol */
export const coatMat = (o = {}) => mat({
  color: o.color ?? 0xe9e4da, roughness: o.rough ?? 0.55, bake: true, sss: o.sss ?? 0x20140c, rim: o.rim ?? 1, sheen: 0.8, sheenRoughness: 0.35, sheenColor: new THREE.Color(o.sheen ?? 0xffffff),
  uniforms: { uShade: C(o.shade ?? 0x8a7f74), uBare: C(o.bare ?? 0x9a8078), uLowC: C(o.lowCol ?? 0x8f8478), uLow: { value: new THREE.Vector3(...(o.low || [-1, -0.5]), o.gloss ?? 0.4) } }, decl: 'uniform vec3 uShade, uBare, uLowC, uLow;',
  surf: `vec3 q=p*vec3(230.,120.,60.); float st=(vnoise(q)*.6+vnoise(q*2.3)*.4), ld=lod(120.); st=mix(.5,st,ld); float big=vnoise(p*7.); float fk=smoothstep(.12,.45,bk.z);
    vec3 c=mix(uShade,s.col,clamp(.45+.7*st,0.,1.)); c=mix(uShade*.7,c,smoothstep(.05,.8,bk.x)); c*=mix(.82,1.08,smoothstep(.35,.62,bk.y))*(.93+.14*big); c=mix(uLowC,c,smoothstep(uLow.x,uLow.y,p.y+.06*(big-.5)));
    vec3 sk=uBare*(.8+.35*vnoise(p*90.))*mix(.45,1.,bk.x); sk=mix(sk,sk*vec3(1.15,.8,.78),bk.w*.5); sk=mix(sk,vec3(.05,.015,.015),smoothstep(.85,.95,bk.w));
    s.col=mix(sk,c,fk); s.rough=mix(mix(.55,.3,bk.x*smoothstep(.0,.3,.5-bk.z)),mix(.75,.38,uLow.z)+.2*(st-.5),fk); s.h=st*.0009*fk*ld+vnoise(p*500.)*.00005*(1.-fk)*lod(250.);`,
});
