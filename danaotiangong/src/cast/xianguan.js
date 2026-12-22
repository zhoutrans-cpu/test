// 仙官。两样东西：fx('xianguan') 一次画出满殿站班的（目视前方 / 齐刷刷抬头看天花板 / 被风刮）；actor('xianguan') 是能演戏的单人（端茶拦客、赴宴夹空气）。
import { defineActor, defineFx } from '../engine/registry.js';
import { decodeMesh } from '../lib/meshbin.js';
import { mesh, mat } from '../engine/mat.js';
import { Crowd } from '../engine/crowd.js';
import { hash } from '../lib/util.js';
import bytes from '../assets/mesh/xianguan.bin';
import lo from '../assets/mesh/xianguan_lo.bin';
import { strandBake, K, Actor, silkSleeve, silkBake, innerCuff, feetIn, skirt, clothBake, wearHat, wing, handItem, elderMoves, carry, THREE } from './_elder.js';

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), smooth = (t) => { t = clamp(t); return t * t * (3 - 2 * t); }, V3 = (c) => ({ value: new THREE.Color(c) });
/** 三种袍色：月白、浅青、淡金 */
const ROBES = { yuebai: [0xc3ced6, 0x2f4a66], qing: [0x9fc4bc, 0x23504e], jin: [0xdcc48e, 0x6a4a22] }, NAMES = Object.keys(ROBES);

/** 帽口是斜的一圈（前高后低）：返回 [y0, k]，y > y0 + k*z 的墨色部件就是帽子，底下的是眉、须、靴。原来拿一个高度一刀切，帽子一摘眉毛也跟着没了 */
const rimOf = (m) => { const u = m.headH; return [m.cy + (0.285 + m.rise - 0.035 - 0.078) * u - 0.26 * m.cz, 0.26]; };

/** 帽口上沿一道细金线，和太白那顶一样：帽子是帽子、头发是头发，一眼分得开。oy 是几何自己的原点高度（飞出去的帽子原点在帽口） */
const piping = (m, oy = 0, oz = 0) => { const u = m.headH, G = (x) => x.toFixed(4); return `{ vec3 h=vec3(p.x,p.y+${G(oy - m.cy)},p.z+${G(oz - m.cz)})/${G(u)}; float r=h.y-(${G(0.285 + m.rise)}+(h.z-.3)*.26), g=smoothstep(.030,.034,r)*(1.-smoothstep(.049,.053,r))*lod(45.); s.col=mix(s.col,vec3(.62,.38,.10),g); s.metal=max(s.metal,g*.8); s.rough=mix(s.rough,.34,g); }`; };

// ————————————————————————————— 满殿站班
defineFx('xianguan', (stage) => {
  const d = decodeMesh(lo), H = 1.82, wind = { value: new THREE.Vector4() }, ck = d.meta.cuff, cl = d.meta.collar[0], DY = d.meta.drop || 0, RI = d.meta.rise * d.meta.headH, g3 = (y) => (y - DY + RI).toFixed(4), rim = rimOf(d.meta), G = (x) => x.toFixed(4); // DY：头往下坐了多少；RI：帽子往上抬了多少。按帽口高度写的几处判断跟着走
  // 风：先算出世界风向在每个人自己坐标里的方向，再按柔软度把袖子、下摆、帽翅掀过去；高频抖动让布活起来
  const blow = (amp, lift) => ({ uniforms: { uGust: wind }, vdecl: 'uniform vec4 uGust;', vert: `{ float fl=bk.w; vec3 wl=uGust.xyz*mat3(instanceMatrix); float g=length(wl); if(fl>.01&&g>.001){ float ph=id*40.+uTime*17.; float a=g*fl*(.82+.18*sin(ph+p.y*9.+p.x*14.)); p+=normalize(wl)*a*${amp.toFixed(3)}; p.y+=a*fl*${lift.toFixed(3)}*(1.+.25*sin(ph*1.3+p.x*20.+p.z*17.)); } }` });
  // iOff：x 帽子没了 y 笏板没了 z 胖瘦 w 帽子歪几弧度。后两样由 places 里的 { fat, tilt } 给，六十几个人里要有一个一眼认得出来（慢半拍的那一位）
  const off = { vdecl: 'attribute vec4 iOff;' }, FAT = '{ float ky=smoothstep(.40,.95,position.y)*(1.-smoothstep(1.20,1.50,position.y)), kf=iOff.z*(.12+.34*ky)*(1.-smoothstep(1.46,1.54,position.y)); p+=mat3(M)*vec3(position.x*kf,0.,(position.z+.02)*kf+iOff.z*.05*ky*step(0.,position.z)); }';
  // 垂袖：整片绕着小臂那条线荡起来，越往下荡得越开，成一道弧；法线跟着转。原来是每个顶点各掀各的，掀到大处就是一堆碎纸片
  const y0 = d.meta.sleeve, flap = { ...blow(0.27, 0.22), vert: `{ float fl=bk.w; vec3 wl=uGust.xyz*mat3(instanceMatrix); float g=length(wl); if(fl>.01&&g>.001){ vec3 wd=normalize(vec3(wl.x,0.,wl.z)+vec3(1e-5,0.,0.)); float ph=id*40.;
    if(fl>.58){ float k=smoothstep(0.,1.,(fl-.6)/.4), h=max(${y0.toFixed(4)}-p.y,0.); float th=1.05*(1.-exp(-1.3*g))*k*smoothstep(0.,.16,h)*(1.+.13*sin(uTime*7.+ph)+.10*sin(uTime*13.-h*16.+ph*1.7)); float c=cos(th), s1=sin(th); p+=wd*h*s1; p.y+=h*(1.-c); p-=wd*.05*k*s1*h; vec3 ax=cross(vec3(0.,1.,0.),wd); n=n*c-cross(ax,n)*s1+ax*dot(ax,n)*(1.-c); }
    else { float a=g*fl*(.88+.12*sin(ph+uTime*9.+p.y*5.)); p+=wd*a*.27; p.y+=a*fl*.22; } } }` };
  const robe = { color: 0xffffff, roughness: 0.68, side: THREE.DoubleSide, sheen: 0.6, sheenRoughness: 0.45, sheenColor: new THREE.Color(0xdfe8f0), rim: 0.8, ...flap, vdecl: flap.vdecl + off.vdecl, vert: FAT + flap.vert, surf: `
    vec3 tr=mix(vec3(.028,.069,.133),vec3(.145,.069,.016),step(1.25,s.col.r/max(s.col.b,.01))); tr=mix(tr,vec3(.017,.08,.076),step(1.2,s.col.g/max(s.col.r,.01)));
    vec3 ap=vec3(abs(p.x),p.yz); float e=max(max(step(p.y,.115),step(${ck[3].toFixed(4)},dot(ap,vec3(${ck.slice(0, 3).map((x) => x.toFixed(4))})))*step(.03,p.z)*step(p.y,1.36)*step(.62,p.y)),smoothstep(-.002,.002,p.y-${cl.toFixed(4)}+.034*smoothstep(-.02,.06,p.z))*step(length(p.xz),.098));
    vec2 q=vec2(atan(p.x,p.z+1e-5)*2.2,p.y*7.); float pa=yunwen(q)*lod(28.); s.col*=.86+.2*pa; s.col*=mix(vec3(.45,.44,.52),vec3(1.),smoothstep(.2,.62,bk.y))*mix(.62,1.,bk.x);
    float hm=huiwen(vec2(q.x*4.,p.y*20.))*lod(140.); s.col=mix(s.col,tr,e); s.col=mix(s.col,vec3(.62,.36,.08),e*hm*.8); s.metal=e*hm*.7; s.rough=mix(s.rough,.4,pa*.3+e*hm*.5); s.sss=s.col*.12; if(!gl_FrontFacing){ s.col*=.34; s.rim=0.; s.sss*=.3; }` }; // 袖口里头是同色的暗面，掀起来不翻白
  // 帽子、笏板能单独摘掉（被风掀走）：iOff.x 帽子、iOff.y 笏板。帽子收成头顶一个小发髻，笏板缩没
  // 帽翅：根跟着帽子走；头一仰，后头那两片往后颈的方向耷拉下去（越往梢越软），落到肩后，不再平平地横在自己和旁边人的脸前头
  const wg = d.meta.wing, NOHAT = `if(position.y>${G(rim[0])}+${G(rim[1])}*position.z){ mat3 M3=mat3(M); vec3 r0=vec3(sign(position.x)*${G(wg[0])},${G(wg[1])},${G(wg[2])});
    if(iOff.w!=0.){ float ca=cos(iOff.w), sa=sin(iOff.w); vec3 c0=vec3(.05*sign(iOff.w),${g3(1.715)},0.), q0=position-c0; q0=vec3(q0.x*ca+q0.y*sa,q0.y*ca-q0.x*sa,q0.z); p=(M*vec4(c0+q0,1.)).xyz; n=normalize(M3*vec3(normal.x*ca+normal.y*sa,normal.y*ca-normal.x*sa,normal.z)); r0-=c0; r0=c0+vec3(r0.x*ca+r0.y*sa,r0.y*ca-r0.x*sa,r0.z); }
    float back=clamp((M3*vec3(0.,0.,1.)).y,0.,1.); if(bk.w>0.&&back>.001){ vec3 R=(M*vec4(r0,1.)).xyz, dx=normalize(M3*vec3(sign(position.x),0.,0.)), dn=vec3(0.,-1.,0.)+dx*dx.y; dn=normalize(dn); vec3 v=p-R; float l=dot(v,dx), o=dot(v,dn), a=back*1.55*(.45+.55*clamp(l/.33,0.,1.)), c=cos(a), s1=sin(a); p+=dx*(l*(c-1.)-o*s1)+dn*(l*s1+o*(c-1.)); float nx=dot(n,dx), nd=dot(n,dn); n+=dx*(nx*(c-1.)-nd*s1)+dn*(nx*s1+nd*(c-1.)); }
    if(iOff.x>.5){ vec3 b0=vec3(0.,${G(d.meta.cy + 0.565 * d.meta.headH)},-.03), dd=normalize(position-vec3(0.,${g3(1.79)},-.01)+vec3(0.,1e-4,0.)); p=(M*vec4(b0+dd*vec3(.041,.037,.041),1.)).xyz; n=normalize(M3*dd); } }`;
  const un = 's.col/=max(vCrowd,vec3(.02));'; // 袍色只染袍子
  const skin = { ...off, vert: FAT, color: 0xeabf9e, roughness: 0.55, sss: 0x7a2412, rim: 0.8, surf: `${un} s.col*=.92+.12*vnoise(p*60.); s.col=mix(s.col,vec3(.62,.18,.12),bk.w*.6); s.col*=mix(vec3(.62,.45,.42),vec3(1.),smoothstep(.15,.5,bk.y)); s.rough=.5;
    /* 头发：发际线同 sculpt/chars/xianguan_lo.mjs 的 hairY，一处改两处都要改。边沿让发丝长短不齐地探出来；离远了发丝看不清，就只留一条软边 */ vec3 f=vec3(abs(p.x)+1e-5,p.y-${G(d.meta.cy)},p.z-${G(d.meta.cz)})/${G(d.meta.headH)}; float q=atan(f.x,f.z+.055), hy=.255+.062*smoothstep(0.,.27,q)-.184*smoothstep(.55,1.12,q)-.17*smoothstep(1.06,1.16,q)*(1.-smoothstep(1.24,1.32,q))-.3*smoothstep(1.62,2.5,q);
    float fine=lod(110.), st=mix(.5,vnoise(vec3(q*46.,f.y*3.5,f.x>.0?p.x*8.:0.))*.65+vnoise(vec3(q*120.,f.y*7.,3.))*.35,fine), hr=smoothstep(-.012,.012,f.y-hy+(st-.5)*mix(.05,.10,smoothstep(.5,.9,q)))*step(-.4,f.y)*(1.-smoothstep(.349,.356,f.x)*step(f.y,.17));
    vec3 hc=vec3(.022,.018,.021)*(.45+1.3*st)*mix(.75,1.15,smoothstep(.3,.7,bk.y)); s.col=mix(s.col,hc,hr); s.sss*=1.-hr; s.rough=mix(s.rough,.46,hr);` };
  const bl = blow(0.17, 0.12), dark = { color: 0x17161d, roughness: 0.6, rim: 1, ...bl, vdecl: bl.vdecl + off.vdecl, vert: FAT + NOHAT + bl.vert, surf: `${un} s.col=mix(s.col,vec3(.72,.68,.58),step(p.y,.044)); s.col*=.85+.3*vnoise(p*vec3(200.,20.,200.));${piping(d.meta)}` };
  const eye = { color: 0x0c0706, roughness: 0.1, rim: 0.3, surf: 'float r=length(uv); s.col=mix(vec3(.006),vec3(.07,.035,.018),smoothstep(.24,.32,r)); s.col=mix(s.col,vec3(.62,.57,.5),smoothstep(.5,.56,r)); float g=1.-smoothstep(.1,.15,length(uv-vec2(-.2,.24))); s.emit+=vec3(.7)*g*(.2+uKeyCol*.1);' };
  const belt = { ...off, vert: FAT, color: 0x8e2014, roughness: 0.5, surf: `${un} float a=atan(p.x,p.z)*12./6.28318; vec2 c=vec2(fract(a+.5)-.5,0.); float k=1.-smoothstep(.3,.34,abs(c.x)); s.col=mix(s.col,vec3(.72,.46,.13),k); s.metal=k*.8; s.rough=.35;` };
  const tab = { ...off, vert: FAT + 'if(iOff.y>.5) p=vec3(0.,-50.,0.); else if(iOff.y>.001){ float a=iOff.y*2.6, ca=cos(a), sa=sin(a); vec3 c0=vec3(0.,1.27,.29), q0=position-c0; q0=vec3(q0.x,q0.y*ca-q0.z*sa,q0.y*sa+q0.z*ca); p=(M*vec4(c0+q0,1.)).xyz; n=normalize(mat3(M)*vec3(normal.x,normal.y*ca-normal.z*sa,normal.y*sa+normal.z*ca)); }', color: 0xe6d6b0, roughness: 0.42, sss: 0x4a3418, surf: `${un} s.col*=.86+.2*vnoise(p*vec3(90.,9.,90.));` }, lids = { color: 0xe4b896, roughness: 0.55, sss: 0x7a2412, surf: un };
  const still = (w) => w.pose({ hips: [0, 0, 0], lean: [0, 0, 0], spine: [0, 0, 0], head: [2, 0, 0] }).expr({ blink: false });
  const crowd = new Crowd(stage, { joints: d.joints, geos: d.geos, mats: { robe, skin, dark, eyeL: eye, eyeR: eye, belt, tab, lids }, height: H, headH: d.meta.headH, max: 64, clips: {
    fwd: { dur: 4, frames: 2, pose: still }, up: { dur: 1, frames: 20, once: true, pose: (w, u) => { const k = smooth(u); still(w).pose({ lean: [-2.5 * k, 0, 0], spine: [-5 * k, 0, 0], head: [2 - 40 * k, 0, 0] }); } },
    nod: { dur: 1, frames: 14, once: true, pose: (w, u) => { const k = smooth(u); still(w).pose({ spine: [5 * k, 0, 0], head: [2 + 24 * k, 0, 0] }); } },
    // 6-8：往左、往右瞟一眼旁边的人
    zuo: { dur: 1, frames: 10, once: true, pose: (w, u) => { const k = smooth(u); still(w).pose({ spine: [2 * k, 9 * k, 0], head: [2 + 5 * k, 40 * k, 0] }); } }, you: { dur: 1, frames: 10, once: true, pose: (w, u) => { const k = smooth(u); still(w).pose({ spine: [2 * k, -9 * k, 0], head: [2 + 5 * k, -40 * k, 0] }); } },
    // 3-4：齐刷刷鞠一躬（腰弯下去，远景里也看得出来），由 places 里的 { clip:'gong', phase } 给
    gong: { dur: 1, frames: 14, once: true, pose: (w, u) => { const k = smooth(u); still(w).pose({ hips: [0, -0.02 * k, -0.10 * k], lean: [30 * k, 0, 0], spine: [16 * k, 0, 0], head: [2 + 14 * k, 0, 0] }); } },
    // 6-8：第一次有了影子，抬脚看看它跟不跟着。0–.25 低头，.25–.45 抬起左脚，悬着点两下，.75–1 放下；相位由 places 里的 { clip:'foot', phase } 给
    foot: { dur: 1, frames: 30, once: true, pose: (w, u) => { const d = smooth(u / 0.25), k = smooth((u - 0.25) / 0.17) * (1 - smooth((u - 0.76) / 0.2)), n = Math.sin(clamp((u - 0.45) / 0.3) * Math.PI * 4) * k; still(w).pose({ hips: [-0.06 * k, 0, 0], lean: [-4 * k, 0, 4 * k], spine: [9 * d, 0, 0], head: [2 + 30 * d, 0, 0] }); if (k > 0) w.leg('L', { p: [0.06, 0.32 * k + 0.05 * n, 0.46 * k], foot: [-20 * k + 16 * n, 0], air: k }); } } } });
  const OFF = new THREE.InstancedBufferAttribute(new Float32Array(256), 4); OFF.usage = THREE.DynamicDrawUsage; for (const k of ['robe', 'skin', 'belt', 'dark', 'tab']) crowd.meshes[k].geometry.setAttribute('iOff', OFF);
  const yawOf = (q) => (q.yaw !== undefined ? q.yaw : ((q.ry ?? 0) * 180) / Math.PI), P = (p) => (p.isVector3 ? [p.x, p.y, p.z] : p);
  return { root: crowd.root, crowd,
    reset() { crowd.reset(); wind.value.set(0, 0, 0, 0); }, commit() { crowd.commit(); },
    /**
     * places:[{ p|pos, ry 弧度|yaw 角度, robe 0..2, fat 胖 0..1, tilt 帽子歪几弧度, low 笏板放低 0..1, clip 自己的动作（fwd up nod zuo you gong foot）配 phase 0..1 }]（可直接传 lingxiao 的 anchors.officials；list 同义），或 rows:{ n 每列人数, cols 每侧几列, x 过道半宽, dx 列距, dz 行距, z0 }。
     * look 0..1 目视前方→一起抬头看天花板，stagger 个人快慢差；wind 0..1 被马群掀起；windDir 世界风向；bow 0..1 低头；sway 一人一点点的站姿差；
     * off(i) → [帽子没了, 笏板没了]（真假值；配合 fx('maofei').off 用，帽子飞走的那一刻头上就只剩发髻）
     */
    set({ places, list, rows, look = 0, up, wind: g = 0, windDir = [1, 0, 0], stagger = 0.16, bow = 0, sway = 1, off = null } = {}) {
      let L = places || list; if (!L) { const r = { n: 8, cols: 2, x: 3.2, dx: 1.12, dz: 1.5, z0: -5, ...rows }; L = []; for (const s of [-1, 1]) for (let c = 0; c < r.cols; c++) for (let i = 0; i < r.n; i++) L.push({ p: [s * (r.x + c * r.dx), 0, r.z0 + i * r.dz], yaw: -s * 90 }); }
      const k = up !== undefined ? clamp(up / 0.62) : clamp(look), v = new THREE.Vector3(...windDir).normalize().multiplyScalar(clamp(g, 0, 1.5)); wind.value.set(v.x, v.y, v.z, 0);
      for (let i = 0; i < 64; i++) { const a = off ? off(i) : null; OFF.setXYZW(i, a?.[0] ? 1 : 0, a?.[1] ? 1 : 0.49 * clamp(L[i]?.low || 0), L[i]?.fat || 0, L[i]?.tilt || 0); } OFF.needsUpdate = true;
      crowd.count = 0; L.slice(0, 64).forEach((q, i) => { const r = (n) => hash(i * 1.37 + n * 71.3 + 0.21), h = k * (1 + stagger) - r(1) * stagger, c = q.robe ?? i % 3; crowd.place(i, { pos: P(q.p || q.pos), yaw: yawOf(q) + (r(2) - 0.5) * 2.5 * sway, scale: q.scale ?? (q.side === -1 && q.row === 1 && q.col === 0 ? 0.945 : 0.985 + 0.03 * r(3)) /* 太白左肩后头那位个子矮一点：3-4 里太白的歪帽翅正好横在那儿，矮一点就只搭在他头发上，不压额头 */, clip: q.clip || (bow > 0 ? 'nod' : 'up'), phase: q.clip ? clamp(q.phase ?? 0) : bow > 0 ? clamp(bow * (1 + stagger) - r(1) * stagger) : clamp(h), rate: 0, tint: ROBES[NAMES[c]][0] }); });
      return this;
    } };
});

// ————————————————————————————— 满天的帽子、笏板、奏折（3-4）：一阵风从左到右刮过去，谁头上的帽子就从谁头上飞走，打着滚落一地
defineFx('maofei', () => {
  const d = decodeMesh(lo), DY = (d.meta.drop || 0) - d.meta.rise * d.meta.headH, rim = rimOf(d.meta), root = new THREE.Group(), R = (i, n) => hash(i * 1.73 + n * 57.1 + 0.37), ease3 = (x) => 1 - (1 - x) ** 3;
  // 从低模上把帽子单独切下来，原点放到帽口中央
  const cut = (g, c) => { const p = g.attributes.position, n = g.attributes.normal, b = g.attributes.bake, map = new Map(), P = [], N = [], B = [], I = [], ix = g.index; const v = (i) => { if (!map.has(i)) { map.set(i, P.length / 3); P.push(p.getX(i) - c[0], p.getY(i) - c[1], p.getZ(i) - c[2]); N.push(n.getX(i), n.getY(i), n.getZ(i)); B.push(b.getX(i), b.getY(i), b.getZ(i), b.getW(i)); } return map.get(i); };
    for (let i = 0; i < ix.count; i += 3) { const t = [ix.getX(i), ix.getX(i + 1), ix.getX(i + 2)]; if (t.every((q) => p.getY(q) > rim[0] + rim[1] * p.getZ(q))) I.push(...t.map(v)); } const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); o.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); o.setAttribute('bake', new THREE.Float32BufferAttribute(B, 4)); o.setIndex(I); return o; };
  const hatG = cut(d.geos.dark, [0, 1.7 - DY, 0.01]), huG = new THREE.BoxGeometry(0.056, 0.4, 0.01, 1, 6, 1), zG = new THREE.PlaneGeometry(0.62, 0.24, 24, 1), zp = zG.attributes.position; for (let i = 0; i < zp.count; i++) zp.setZ(i, 0.022 * (Math.abs(((zp.getX(i) + 0.31) / 0.155) % 1 - 0.5) * 2 - 0.5)); zG.computeVertexNormals();
  const MAX = 64, NZ = 26, hats = mesh(hatG, mat({ color: 0x17161d, roughness: 0.55, bake: true, rim: 1.2, side: THREE.DoubleSide, surf: 's.col*=.85+.3*vnoise(p*vec3(200.,20.,200.));' + piping(d.meta, 1.7 - DY, 0.01) }), { count: MAX }), hus = mesh(huG, mat({ color: 0xe6d6b0, roughness: 0.42, sss: 0x4a3418 }), { count: MAX }), zhe = mesh(zG, mat({ color: 0xf2ead6, roughness: 0.8, side: THREE.DoubleSide, sss: 0x6a5a3a, rim: 0.6, surf: 'float l=smoothstep(.36,.40,abs(fract(uv.x*16.)-.5)); s.col*=mix(1.,.62,(1.-l)*step(.12,uv.y)*step(uv.y,.86)*.35*step(.05,fract(uv.y*9.+floor(uv.x*16.)*.37))); s.col=mix(s.col,vec3(.55,.05,.03),step(uv.x,.03)+step(.97,uv.x));' }), { count: NZ }); root.add(hats, hus, zhe); for (const m of [hats, hus, zhe]) m.frustumCulled = false;
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), q1 = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1), HID = new THREE.Matrix4().makeScale(0, 0, 0);
  /** 一件东西从 a 飞到 b：s 秒，全程 D 秒，拱高 h；打滚的劲头越来越小，落地前收成 (rx,rz) 的歪姿势，再晃两下 */
  const fly = (M, i, s, { a, b, D, h, spin, rest, yaw }) => { const k = Math.min(1, s / D), x = ease3(k) * 0.65 + k * 0.35, up = Math.min(1, s / 0.35), y = a[1] * (1 - k * k) + b[1] * k * k + h * (Math.sin(Math.PI * Math.pow(k, 0.62))); const tw = (1 - k) * (1 - k * 0.4), w = s > D ? Math.exp(-(s - D) * 5) * Math.sin((s - D) * 24) * 0.35 : 0;
    p.set(a[0] + (b[0] - a[0]) * x, y, a[2] + (b[2] - a[2]) * x); q.setFromEuler(e.set(rest[0] + w, yaw + spin[1] * tw, rest[1] + w * 0.6, 'YXZ')); q1.setFromEuler(e.set(spin[0] * tw * up, 0, spin[2] * tw * up)); M.setMatrixAt(i, m4.compose(p, q.multiply(q1), one)); };
  const when = (P, i, o) => o.t0 + (P[0] + 16) / o.speed + R(i, 1) * o.spread;
  let cur = { t: -1, places: [], o: null };
  const api = { root, reset() { cur.t = -1; root.visible = false; },
    /** 第 i 个人这一刻帽子 / 笏板还在不在：直接交给 fx('xianguan') 的 off */
    off: (i) => { const { t, places, o } = cur; if (!o || t < 0 || !places[i]) return [0, 0]; const P = places[i].p, w = when([P.x, P.y, P.z], i, o); return [t > w, t > w + 0.12 + 0.2 * R(i, 8)]; },
    /** places 站班（anchors.officials）；t 秒；t0 风头从左边到、speed 风头每秒走多少米；落点在 land:[[x0,x1],[z0,z1]] 里散开，avoid:[x,z,r] 这一圈不落 */
    set({ places = [], t = 0, t0 = 0.1, speed = 34, spread = 0.55, land = [[-2.9, 2.9], [-1.2, 10.5]], avoid = null }) {
      cur = { t, places, o: { t0, speed, spread } }; root.visible = t > 0; const spot = (i, n) => { const j = i + n * 7.3 + 0.35 * R(i, n); let x = land[0][0] + (land[0][1] - land[0][0]) * ((j * 0.75487767) % 1), z = land[1][0] + (land[1][1] - land[1][0]) * ((j * 0.56984029) % 1); // 低差异序列：散得匀，不成堆
        if (avoid) { const dx = x - avoid[0], dz = z - avoid[1], l = Math.hypot(dx, dz); if (l < avoid[2]) { x = avoid[0] + (dx / (l || 1)) * avoid[2]; z = avoid[1] + (dz / (l || 1)) * avoid[2]; } } return [x, z]; };
      for (let i = 0; i < MAX; i++) { const P = places[i]?.p, w = P ? when([P.x, P.y, P.z], i, cur.o) : 1e9, s = t - w; if (s <= 0) { hats.setMatrixAt(i, HID); hus.setMatrixAt(i, HID); continue; }
        // 八成落在当中空地上，剩下的落在人堆里
        const c = R(i, 2) < 0.82 ? spot(i, 3) : [P.x + 1.5 + R(i, 5), P.z + R(i, 6)], up = R(i, 7), flip = up < 0.22; fly(hats, i, s, { a: [P.x, P.y + 1.7 - DY, P.z], b: [c[0], flip ? 0.215 : 0.012, c[1]], D: 1.5 + 1.5 * R(i, 9), h: 1.2 + 3.6 * R(i, 10) ** 1.5, spin: [(R(i, 11) - 0.5) * 26, (R(i, 12) - 0.5) * 30, (R(i, 13) - 0.5) * 18], rest: flip ? [Math.PI, 0] : [0, up > 0.8 ? 0.5 : 0], yaw: R(i, 14) * 6.28 });
        const s2 = s - 0.12 - 0.2 * R(i, 8), c2 = R(i, 15) < 0.6 ? spot(i, 16) : [P.x + 0.8 * R(i, 18), P.z + 1.2 * (R(i, 19) - 0.5)]; if (s2 <= 0) hus.setMatrixAt(i, HID); else fly(hus, i, s2, { a: [P.x, P.y + 1.35, P.z], b: [c2[0], 0.012, c2[1]], D: 1.1 + 1.1 * R(i, 20), h: 0.8 + 3.2 * R(i, 21) ** 1.5, spin: [(R(i, 22) - 0.5) * 34, (R(i, 23) - 0.5) * 20, (R(i, 24) - 0.5) * 30], rest: [Math.PI / 2, 0], yaw: R(i, 25) * 6.28 }); }
      // 奏折：从左上被卷进来，翻着跟头，最后几张慢悠悠飘下来
      for (let i = 0; i < NZ; i++) { const s = t - t0 - 0.9 * R(i, 31), c = spot(i, 32); if (s <= 0) zhe.setMatrixAt(i, HID); else fly(zhe, i, s, { a: [-11 + 6 * R(i, 34), 1.5 + 2 * R(i, 35), -1 + 9 * R(i, 36)], b: [c[0], 0.03, c[1]], D: 2.2 + 2.4 * R(i, 37), h: 2 + 3 * R(i, 38), spin: [(R(i, 39) - 0.5) * 30, (R(i, 40) - 0.5) * 16, (R(i, 41) - 0.5) * 16], rest: [-Math.PI / 2, 0], yaw: R(i, 42) * 6.28 }); }
      hats.instanceMatrix.needsUpdate = hus.instanceMatrix.needsUpdate = zhe.instanceMatrix.needsUpdate = true; return api;
    } };
  return api;
});

// ————————————————————————————— 单人
defineActor('xianguan', (stage) => {
  const d = decodeMesh(bytes), J = d.joints, H = 1.82, mt = d.meta, { hat, hatjade, hattrim, ...geos } = d.geos; geos.inner = innerCuff(geos.inner, J);
  const skin = K.skinMat({ color: 0xeec4a2, lip: 0xc06050, hair: 0x17151a, age: 0.2 }), lid = K.lidMat({ color: 0xeec2a0, line: 0x2a1814, sss: 0x8a2c18 }), eye = K.eyeMat({ iris: 0x3a2618, r: 0.52, pupil: 0.28, sclera: 0xefe6da }), ink = K.hairMat({ color: 0x1a171c, tip: 0x34303a, gloss: 0.5, streak: 24, bake: true });
  const mk = ([c, t]) => { const o = { color: c, trim: t, lining: 0xefe6d2, gold: 0xd9a441, pat: K.PAT.yun, freq: 8, gilt: 0.2, silk: 0.34, hemFreq: 21, hemGold: 0.8, sss: 0x1c2630 }; const R = [K.clothMat(o), K.clothMat({ ...o, rest: true, uv: true })]; for (const m of R) { m.sheen = 0.42; m.sheenRoughness = 0.62; } return [...R, K.clothMat({ color: t, trim: t, gold: 0xd9a441, hemFreq: 9, hemGold: 0.7, pat: K.PAT.tuan, freq: 1, gilt: 0.95, silk: 0.8, uv: true })]; }, sets = Object.fromEntries(NAMES.map((n) => [n, mk(ROBES[n])])), [robe, robeC, badge] = sets.yuebai;
  const red = K.clothMat({ color: 0xb02a1c, trim: 0xd9a441, silk: 0.8, pat: K.PAT.hui, freq: 26, gilt: 0.5 }), black = K.clothMat({ color: 0x1b1a22, trim: 0x15141b, silk: 0.55, pat: K.PAT.gui, freq: 70, gilt: 0 }), blackS = K.clothMat({ color: 0x1b1a22, hemGold: 0, silk: 0.6, pat: K.PAT.gui, freq: 60, gilt: 0, rest: true }), gold = K.metalMat({ color: 0xd9a441, rough: 0.3 }), linen = K.clothMat({ color: 0xefe6d2, trim: 0x3d5a72, hemGold: 0, silk: 0.2 });
  const wd = (u) => (u < 0.1 ? 0.005 : 0.007 + 0.009 * u), cloths = { skirt: skirt(J, H, mt.waist, { mat: robeC, bind: 1 }), sleeveL: silkSleeve(J, H, 'L', { mat: robeC, wide: 0.26 }), sleeveR: silkSleeve(J, H, 'R', { mat: robeC, wide: 0.26 }) };
  const w = new Actor(stage, { ...d, geos, name: 'xianguan', height: H, headH: mt.headH, seed: 31, cloths, strands: { wingL: wing(J, 1, mt.wing, 0.34, { width: wd, mat: blackS }), wingR: wing(J, -1, mt.wing, 0.34, { width: wd, mat: blackS }) },
    mats: { default: skin, head: skin, hands: skin, eyeL: eye, eyeR: eye, lidUL: lid, lidUR: lid, lidDL: lid, lidDR: lid, teethU: K.mouthMat(0xe6d8bc), teethD: K.mouthMat(0xe6d8bc), tongue: K.mouthMat(), stache: ink, goat: ink, brows: ink, hair: ink, robe, badge, inner: linen, belt: red, plaque: K.metalMat({ color: 0xd9a441, inlay: 0xd9a441, inlayRough: 0.3 }), boots: K.clothMat({ color: 0x1b1a22, trim: 0xe8e2d2, hemGold: 0, silk: 0.3 }) },
    face: { lidClose: 42, lidCloseD: 14, jaw: 18, brow: 14 }, body: { arm: 0.031, fore: 0.026, hips: 0.08, spine: 0.076, chest: 0.073, leg: 0.036, shin: 0.04 }, looks: Object.fromEntries(NAMES.map((n) => [n, { }])),
    moods: { 客气: { smile: 0.45, squint: 0.3, brow: 0.3 }, 目不斜视: { lid: 0.12, brow: -0.05 }, 品味: { smile: 0.25, lid: 0.45, brow: 0.45, squint: 0.2 }, 吃惊: { brow: 0.9, wide: 0.8, open: 0.4, blink: false }, 茫然: { brow: 0.6, browIn: 0.6, open: 0.1, smile: -0.15 } } });
  clothBake(w.cloths.skirt, (u, v) => [v > 0.93 ? 1 : 0, 0]); for (const s of 'LR') silkBake(w.cloths['sleeve' + s]); feetIn(w); for (const n in w.strands) strandBake(w.strands[n]);
  const setHat = wearHat(w, [[hat, black], [hatjade, K.jadeMat({ color: 0xd6e4d2 })], [hattrim, gold]], mt.hatPivot, ['wingL', 'wingR']);
  // —— 道具：笏板、茶盏（带托、带热气的茶面）、筷子
  const lathe = (p, n = 32) => new THREE.LatheGeometry(p.map(([x, y]) => new THREE.Vector2(x, y)), n), tg = new THREE.BoxGeometry(0.056, 0.4, 0.009, 6, 1, 1), tp = tg.attributes.position; for (let i = 0; i < tp.count; i++) { const x = tp.getX(i) / 0.028, y = tp.getY(i); tp.setZ(i, tp.getZ(i) - 0.006 * x * x); tp.setX(i, tp.getX(i) * (y > 0 ? 0.86 : 1)); if (y > 0) tp.setY(i, y - 0.008 * x * x); } tg.computeVertexNormals();
  const ivory = K.hairMat({ color: 0xe6d6b0, tip: 0xf0e4c4, gloss: 0.3, streak: 10 }); const hu = new THREE.Group(); hu.add(mesh(tg, ivory)); hu.userData.len = 0.4; w.addProp('hu', hu);
  const cup = new THREE.Group(), por = K.jadeMat({ color: 0xe9eee6, bake: false }), tea = K.jadeMat({ color: 0x9a6a2a, bake: false }); cup.add(mesh(lathe([[0, 0.006], [0.024, 0.006], [0.028, 0], [0.032, 0.001], [0.058, 0.01], [0.062, 0.014], [0.058, 0.0145], [0.03, 0.008], [0, 0.008]]), por), mesh(lathe([[0, 0.009], [0.017, 0.009], [0.018, 0.014], [0.03, 0.024], [0.038, 0.042], [0.042, 0.06], [0.0405, 0.0605], [0.036, 0.043], [0.028, 0.027], [0, 0.022]]), por), mesh(new THREE.CircleGeometry(0.038, 32).rotateX(-Math.PI / 2).translate(0, 0.05, 0), tea)); w.addProp('tea', cup);
  const ch = new THREE.Group(), cm = K.metalMat({ color: 0x3a1c12, trim: 0x3a1c12, inlay: 0x3a1c12, rough: 0.4, bake: false }), st = [0, 1].map((i) => { const m = mesh(new THREE.CylinderGeometry(0.0034, 0.0018, 0.25, 8).translate(0, -0.055, 0), cm), g = new THREE.Group(); g.add(m); g.position.x = i ? 0.006 : -0.006; ch.add(g); return g; }); const chop = handItem(w, ch, 'R', { a: 1.3, z: 0.42, n: 0.55, y: [-0.72, -0.12, -0.55], x: [0, 1, 0] });
  const base = elderMoves(w); carry(w); const straight = (k = 1) => w.pose({ hips: [0, 0, 0], lean: [0, 0, 0], spine: [2, 0, 0], head: [0, 0, 0], legL: { p: [-0.01, 0, 0.0], foot: [0, 10] }, legR: { p: [-0.01, 0, 0.0], foot: [0, 10] } }, k);
  /** 换袍色：'yuebai' 月白 | 'qing' 浅青 | 'jin' 淡金 */
  w.robe = (n) => { const q = sets[n]; if (!q) throw new Error('仙官没有这种袍色：' + n); w.parts.robe.material = q[0]; w.parts.badge.material = q[2]; for (const c of ['skirt', 'sleeveL', 'sleeveR']) w.cloths[c].mesh.material = q[1]; return w; };
  const look0 = w.look; w.look = function (n, ...a) { return typeof n === 'string' && sets[n] ? w.robe(n) : look0.call(w, n, ...a); };
  w.hat = (k, o = {}) => { setHat(7 * Math.abs(k) + (o.pitch || 0), 10 * k + (o.yaw || 0), -19 * k, 0.004 * Math.abs(k) + (o.up || 0), 0.012 * k); return w; };
  /** 捧笏肃立 */
  w.attend = (k = 1) => { straight(k); return w.arm('R', { p: [0.055, -0.17, 0.46], space: 'mid', pole: [1, -1, -0.1], fingers: [-0.2, 0.3, 0.93], palm: [-1, 0.0, -0.1], hand: 'fist' }, k).arm('L', { p: [0.07, -0.19, 0.49], space: 'mid', pole: [1, -1, -0.1], fingers: [-0.25, 0.3, 0.92], palm: [-1, 0, -0.1], hand: 'fist' }, k).hold('hu', 'R', { aim: [0, 0.95, 0.32], grip: 0.16 }); };
  /** 抬头看天花板 k */
  w.gaze = (k = 1) => w.pose({ lean: [-2.5 * k, 0, 0], spine: [-5 * k, 0, 0], head: [-36 * k, 0, 0] });
  /** 端茶拦客：左手托盏，右手礼貌地向前一拦。k 拦的手伸出多少 */
  w.offerTea = (k = 1) => { straight(1); w.pose({ lean: [5 * k, 10 * k, 0], spine: [5 * k, 0, 0], head: [2, -8 * k, 5 * k] }); w.arm('L', { p: [0.14, -0.14, 0.56], space: 'mid', pole: [1, -1, 0], fingers: [-0.35, 0.05, 0.95], palm: [0, 1, 0], hand: 'palm' }); w.arm('R', { p: [0.16, -0.5, 0.3], pole: [1, -0.7, 0], hand: 'relax' }).arm('R', { p: [0.1, 0.02, 0.86], pole: [1, -0.8, 0], fingers: [0.05, 0.92, 0.3], palm: [-0.05, -0.25, 1], hand: 'flat' }, k); return w.holdTea(); };
  /** 茶盏放在左掌上 */
  w.holdTea = () => w.carry('tea', { hand: 'L', up: 0.012 });
  /** 夹空气吃：u 一轮 0..1（伸筷→夹→送到嘴边→抿进去→体面地嚼）。返回 w，表情也给了，可再叠 */
  w.eatAir = (u, k = 1) => { u = ((u % 1) + 1) % 1; const go = smooth(u / 0.18) * (1 - smooth((u - 0.24) / 0.2)), up = smooth((u - 0.24) / 0.2) * (1 - smooth((u - 0.58) / 0.14)), nip = smooth((u - 0.12) / 0.08) * (1 - smooth((u - 0.52) / 0.05)), bite = smooth((u - 0.4) / 0.07) * (1 - smooth((u - 0.5) / 0.05)), chew = u > 0.56 ? Math.max(0, Math.sin((u - 0.56) * 60)) * (1 - smooth((u - 0.9) / 0.08)) : 0;
    const R = { pole: [1, -0.6, 0], hand: 'pinch' }; w.arm('R', { p: [0.1, -0.24, 0.46], space: 'mid', fingers: [-0.45, -0.1, 0.85], palm: [-0.55, -0.75, 0], ...R }, k).arm('R', { p: [0.08, -0.2, 0.74], space: 'mid', fingers: [-0.3, -0.25, 0.9], palm: [-0.5, -0.8, 0], ...R }, go * k).arm('R', { p: [1.3, -1.0, 1.3], space: 'head', fingers: [-0.7, 0.5, -0.35], palm: [-0.45, -0.75, -0.4], ...R }, up * k);
    w.pose({ spine: [4 + 5 * go - 2 * up, 0, 0], head: [2 + 10 * go - 3 * up, -6 * go, 0] }, k); const a = 7 * (1 - nip) + 1.5; st[0].rotation.z = -a * Math.PI / 360; st[1].rotation.z = a * Math.PI / 360; chop.visible = true; return w.mood('品味', k).expr({ open: Math.max(0.5 * bite, 0.12 * chew), pucker: 0.25 * chew }); };
  const r0 = w.reset; w.reset = function () { r0.call(w); w.hat(0); w.robe('yuebai'); w.hatGroup.visible = true; for (const g of w.items) g.visible = false; return w; };
  w.reset(); return w;
});
