// 哮天犬：墨色短毛的细犬，吻、胸、腿渐成铁灰。坐得端正，眼皮却只抬一半——和主人一样，什么都看穿了，懒得说。
import * as THREE from 'three';
import { defineActor } from '../engine/registry.js';
import { decodeMesh } from '../lib/meshbin.js';
import { mat } from '../engine/mat.js';
import bytes from '../assets/mesh/xiaotian.bin';
import * as K from './kit.js';
import { Quad, QPOSES, QGAITS } from './quad.js';

/** 短毛：毛顺着身子往后往下倒，腿上直着往下。远看是一绺绺明暗（中频），凑近才见毛丝（高频，走解析梯度，免得碎成方格）。
 *  高光只留在毛尖一层：整片光滑的高光会像抛光的皮革。铁灰的分布照“铁包银”：吻侧、眉点、喉胸、腹、小腿 */
const C = (c) => ({ value: new THREE.Color(c) }), shortCoat = () => mat({
  color: 0x0f1218, roughness: 0.7, bake: true, sss: 0x05070b, rim: 1.25, sheen: 0.55, sheenRoughness: 0.55, sheenColor: new THREE.Color(0x4a5a78),
  uniforms: { uSilver: C(0x444d5c), uSkin: C(0x0d0c0f) }, decl: `uniform vec3 uSilver, uSkin; float gJia=0.;
    vec3 bodyQ(vec3 p){ return vec3(p.x, p.y*.86-p.z*.5, (p.y*.5+p.z*.86)*.16); } vec3 legQ(vec3 p){ return vec3(p.x, p.y*.14, p.z); }`,
  surf: `float fk=smoothstep(.12,.45,bk.z), lg=1.-smoothstep(.36,.52,p.y); vec3 qb=mix(bodyQ(p),legQ(p),step(.5,lg)); float seam=1.-smoothstep(.0,.35,.5-abs(lg-.5));
    float big=vnoise(p*7.), m1=vnoise(qb*110.), m2=vnoise(qb*230.+7.), mid=(m1*.6+m2*.4*lod(220.))/(.6+.4*lod(220.)), f0=vnoise(qb*620.), hi=lod(560.);
    vec3 H=vec3(p.x,p.y-.932,p.z-.402)*3.6; float Y=H.y*.966+H.z*.259, Z=H.z*.966-H.y*.259, X=abs(H.x);
    float hd=smoothstep(-.28,-.12,Z)*smoothstep(-.42,-.3,Y), muz=smoothstep(.3,.75,Z+(.5-big)*.2)*smoothstep(.06,-.05,Y)+.9*exp(-(pow(X-.1,2.)+pow(Y-.2,2.))*420.)*step(.1,Z);
    float under=.8*smoothstep(.12,.26,p.z)*smoothstep(.72,.56,p.y)*smoothstep(.085,.02,abs(p.x))+smoothstep(.3,.06,p.y)+.3*smoothstep(.6,.52,p.y+.25*max(0.,-p.z))*smoothstep(.09,.03,abs(p.x));
    float sv=clamp(mix(under,muz,hd)+(mid-.5)*.35,0.,1.); vec3 c=mix(s.col,uSilver,sv*.72);
    c*=mix(.72,1.26,mid)*mix(1.,.72+.56*f0,hi)*mix(.86,1.1,smoothstep(.35,.62,bk.y))*(.9+.2*big); c*=mix(.3,1.,smoothstep(.05,.8,bk.x));
    vec3 sk=uSkin*(.8+.35*vnoise(p*90.))*mix(.45,1.,bk.x); sk=mix(sk,vec3(.05,.015,.015),smoothstep(.85,.95,bk.w));
    float lp=pow(clamp((.9-Z)*2.17,0.,1.),1.5), slit=smoothstep(.032,.014,abs(Y+.09+.034*lp))*smoothstep(.41,.46,Z)*step(Z,.99); c*=1.-.93*slit; sk*=1.-.8*slit; // 嘴缝压暗：缝里的断面朝着光，不压会露出一排白点
    float jia=fk*max(1.-smoothstep(.4,.7,bk.x),smoothstep(.11,.07,abs(p.x))*smoothstep(.76,.66,p.y)*smoothstep(.44,.5,p.y)*smoothstep(-.12,-.02,p.z));
    gJia=jia; s.col=mix(sk,c,fk); s.rim=(1.-slit)*(1.-jia); /* 夹缝里（两腿之间、腋下）不吃轮廓光：那里皮挤着皮，一吃光就碎成亮点；高光也一并压成哑的 */ s.rough=slit>.5?.9:mix(mix(.55,.3,bk.x*smoothstep(0.,.3,.5-bk.z)),.6+.26*(1.-mid)-.08*f0*hi,fk); s.rough=mix(s.rough,1.,jia); s.h=(m1*.0007+m2*.0005*lod(220.))*fk*(1.-seam);
    if(hi*fk>.01){ vec3 e=vec3(.0004,0.,0.); vec3 g=vec3(vnoise(mix(bodyQ(p+e.xyy),legQ(p+e.xyy),step(.5,lg))*620.),vnoise(mix(bodyQ(p+e.yxy),legQ(p+e.yxy),step(.5,lg))*620.),vnoise(mix(bodyQ(p+e.yyx),legQ(p+e.yyx),step(.5,lg))*620.))-f0; s.g+=g/.0004*.00022*hi*fk*(1.-seam)*(1.-jia); }`,
  fin: 'outgoingLight=mix(outgoingLight,min(outgoingLight,diffuseColor.rgb*1.2+.004),gJia);', // 夹缝里再亮也亮不过毛色本身：绒光擦着碎皮会冒白点
});

defineActor('xiaotian', (stage) => {
  const d = decodeMesh(bytes), coat = shortCoat(), lid = K.lidMat({ color: 0x1b202a, line: 0x020203, sss: 0x020204 }), eye = K.eyeMat({ iris: 0x7f9bb2, r: 0.74, pupil: 0.36, sclera: 0x1c1f25, scleraRim: [0.6, 0.6, 0.65], spark: 0.9 });
  coat.side = THREE.DoubleSide; // 坐下时两腿之间的皮挤着皮，有几片翻了面：单面画会从那里漏出身后的亮地，成几粒白点
  const w = new Quad(stage, {
    ...d, name: 'xiaotian', height: 1.25, headH: d.meta.headH, eyeYaw: d.meta.eyeYaw, seed: 3, breath: 0.012, legK: { F: [0.55, 0.9], H: [1, 1.05] }, defaultLook: 'full', tail: { lift: -40, curl: 150 },
    mats: { default: coat, eyeL: eye, eyeR: eye, lidUL: lid, lidUR: lid, lidDL: lid, lidDR: lid, maw: K.lidMat({ color: 0x040305, line: 0x020203, sss: 0 }), collar: K.metalMat({ color: 0xaab4c0, inlay: 0x9fc0c8, inlayRough: 0.15, rough: 0.34, mottle: 0.4 }) }, looks: { full: ['tail', ...Object.keys(d.geos)] }, face: { lidClose: 52, lidCloseD: 18, brow: 8, jaw: 24, eyeMax: 20 },
    strands: { tail: { bones: [1, 2, 3, 4, 5, 6, 7, 8].map((i) => 'tail' + i), stiff: [46, 32], gravity: 0.3 } }, gaze: { yaw: 85, pitch: 40, head: 0.85 },
    // 眼皮平时就垂着四成：不是困，是犯不上全睁开
    moods: { 冷: { lid: 0.36, brow: -0.1, browIn: 0.15, ears: { fwd: 0.35 } }, 警觉: { lid: 0.08, wide: 0.15, brow: -0.2, ears: { fwd: 0.8 } }, 凶: { lid: 0.12, brow: -0.8, browIn: -0.7, open: 0.35, ears: { fwd: -0.5 } }, 松: { lid: 0.55, ears: { fwd: 0 } } },
    // 坐：腰是竖的，胸廓只仰四五十度（弓腰匀出来的），胸前到前腿才是一条斜线；以前整个躯干一起竖起来，深胸就悬在腿前头成了一只球
    poses: {
      sit: { ...QPOSES.square, hips: [0, -0.485, 0], lean: [-82, 0, 0], spine: [31, 0, 0], neck: [41, 0, 0], head: [12, 0, 0], F: { p: [0, 0, 0.07] }, H: { fk: [-1, 94, -94, 71, 12] }, tail: { lift: 72, curl: 210, side: 30 } },
      lie: { ...QPOSES.square, hips: [0, -0.68, 0], lean: [-14, 0, 0], neck: [6, 0, 0], head: [8, 0, 0], F: { fk: [22, -88, 0, 76, 2] }, H: { fk: [-46, 88, -98, 68, 14] }, tail: { lift: -2, curl: 60, side: 40 } },
    }, gaits: { walk: { ...QGAITS.walk, stride: 1.6, lift: 0.11 }, trot: { ...QGAITS.trot, stride: 2.4 }, gallop: { ...QGAITS.gallop, stride: 5.6, spine: 26 } },
  });
  // 耳是贴着颈往后折的：往后抿、往下耷都没有余地了（会戳进颈里），只留一点点；往前是把耳根支起来
  const E0 = w.ears.bind(w); w.ears = (o = {}, side, k) => E0({ ...o, fwd: o.fwd < 0 ? o.fwd * 0.06 : o.fwd, droop: (o.droop || 0) * 0.12, turn: (o.turn || 0) * 0.4 }, side, k);
  /** 坐着缓缓转头：k 0 正前 … ±1 朝左右约 70 度，耳朵先转半拍 */
  w.lookSide = (k) => { w.head({ yaw: 70 * k, pitch: -2, roll: -3 * k }); return w.ears({ fwd: 0.3, turn: 18 * Math.abs(k) }, k > 0 ? 'L' : 'R'); };
  /** 眼里的冷光 0..1 */
  w.coldEye = (k) => w.u('uEye', k * 0.2);
  // 眼皮不吃轮廓光：它是一圈薄边，吃了就是眼下那块白。身子与项圈不减面：剪影就靠这几条线
  lid.userData.u.uRim.value = 0; for (const k of ['body', 'collar', 'ears']) w.parts[k].userData.lod = false;
  w.reset(); return w;
});
