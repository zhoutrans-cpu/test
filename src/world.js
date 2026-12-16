// 把所有布景与角色装进一个场景，并提供「每帧归零」的默认状态。
import * as THREE from 'three';
import { V } from './util.js';
import { M, add, basic, std, col, glowSprite, fresnelMat, beamMat } from './base.js';
import {
  buildStars, buildSky, buildSpeed, Burst, Shards, buildRidge, buildPlanet, buildLotus,
  buildLingshan, buildHand, buildVase, buildVaseInside, buildBelly, buildSlab,
} from './props.js';
import {
  buildShip, buildPod, buildWukong, buildCloud, buildImps, buildBoat, buildLion, buildElephant,
  buildPeng, buildHolo, POSE,
} from './cast.js';

// 各布景在世界中的固定位置
export const STAGE = {
  A: V(0, 110, 470),            // 山门前的战场
  SHIP0: V(0, 100, 900),        // 白龙号泊位
  WM: V(0, 112, 520),           // 悟空迎战处
  W2: V(0, 138, 520),           // 宝瓶悬停处
  LION0: V(-78, 104, 440), ELE0: V(78, 104, 440), PENG0: V(0, 187, 374), LC: V(0, 108, 455),
  VIN: V(6000, 0, 0), BELLY: V(-6000, 0, 0),
  PLANET: V(5200, 600, -5200), GRIEF: V(5200 - 270, 600 - 45, -5200 + 900),
  LING: V(0, 7000, 0), HAND: V(-7000, 0, 3000),
};

export function buildWorld(scene) {
  const W = { groups: {} };
  const reg = (name, obj, g = obj.g) => { W[name] = obj; W.groups[name] = g; scene.add(g); return obj; };

  W.stars = buildStars(); W.sky = buildSky();
  scene.add(W.stars, W.sky);
  reg('speed', { g: buildSpeed() });

  reg('ridge', buildRidge());
  reg('planet', buildPlanet()).g.position.copy(STAGE.PLANET);
  reg('ling', buildLingshan()).g.position.copy(STAGE.LING);
  reg('hand', buildHand()).g.position.copy(STAGE.HAND);
  reg('vin', buildVaseInside()).g.position.copy(STAGE.VIN);
  reg('belly', buildBelly()).g.position.copy(STAGE.BELLY);
  reg('vase', buildVase());
  reg('slab', { g: buildSlab() });
  reg('ship', buildShip());
  reg('pod', buildPod());
  reg('wk', buildWukong());
  reg('cloud', buildCloud());
  reg('imps', buildImps(220));
  reg('xzf', buildBoat(false));
  reg('fake', buildBoat(true));
  reg('lion', buildLion());
  reg('ele', buildElephant());
  reg('peng', buildPeng());
  reg('holo', buildHolo());
  reg('lotusA', { g: buildLotus(26, 0x4aa8e8, 0x9fe0ff, 1.3) });
  reg('lotusB', { g: buildLotus(26, 0xf4f0e6, 0xffe9b0, 1.2) });

  // 特效
  const fx = (W.fx = {});
  fx.gold = new Burst(320, { color: '#ffd070', k: 2.2, size: 0.12, seed: 1 });
  fx.flower = new Burst(2600, { color: '#ffffff', k: 1.5, size: 0.6, flower: true, seed: 2 });
  fx.red = [0, 1, 2].map((i) => new Burst(240, { color: '#ff7a2a', k: 2.4, size: 0.5, seed: 10 + i }));
  fx.suck = [0, 1].map((i) => new Burst(520, { color: '#9fe2ff', k: 1.0, size: 0.45, seed: 20 + i }));
  fx.rock = [0, 1, 2].map((i) => new Burst(260, { color: '#d8cdb4', k: 1.3, size: 1.6, seed: 30 + i }));
  fx.blue = new Burst(320, { color: '#8fd0ff', k: 2.4, size: 1.2, seed: 40 });
  fx.white = new Burst(320, { color: '#fff6e0', k: 2.4, size: 1.2, seed: 41 });
  for (const b of [fx.gold, fx.flower, ...fx.red, ...fx.suck, ...fx.rock, fx.blue, fx.white]) scene.add(b.obj);
  fx.shards = new Shards(110, new THREE.ShaderMaterial({
    vertexShader: /* glsl */`varying vec3 vN; varying vec3 vV; varying vec3 vW;
      void main(){ vec4 w = modelMatrix*instanceMatrix*vec4(position,1.); vW = w.xyz; vec4 mv = viewMatrix*w; vN = normalize(normalMatrix*mat3(instanceMatrix)*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
    fragmentShader: /* glsl */`varying vec3 vN; varying vec3 vV; varying vec3 vW;
      void main(){ float f = pow(1.-abs(dot(normalize(vN),normalize(vV))),1.5);
        vec3 c = mix(vec3(.05,.3,.95), vec3(1.05,.34,.04), step(0., sin(vW.x*.35+vW.y*.2)));
        gl_FragColor = vec4(c*(.25+f*1.6),1.); }`,
    side: THREE.DoubleSide,
  }));
  scene.add(fx.shards.mesh);
  fx.shell = M(new THREE.SphereGeometry(1, 32, 20), fresnelMat('#ffffff', { base: 0.25, rim: 1.2, pow: 1.5, additive: true }), scene);
  const shaftGeo = new THREE.CylinderGeometry(1, 1, 1, 32, 1, true); shaftGeo.translate(0, 0.5, 0);
  fx.shaft = M(shaftGeo, beamMat('#ffcf70', 0.5, 2), scene);
  fx.haloRing = M(new THREE.TorusGeometry(34, 0.9, 6, 64), basic('#ffd070', 2.4), scene);
  fx.haloRing.rotation.x = Math.PI / 2;
  fx.tear = glowSprite('#bfe6ff', 1.6, 0.3, scene);
  fx.all = [fx.shell, fx.shaft, fx.haloRing, fx.tear];

  // 灯：数量恒定，避免切镜时重编译着色器
  W.hemi = new THREE.HemisphereLight(0x9aa8ff, 0x2a1408, 0.4);
  W.key = new THREE.DirectionalLight(0xfff1dc, 1.9);
  W.rim = new THREE.DirectionalLight(0xff6a3a, 1.6);
  W.pl1 = new THREE.PointLight(0xffffff, 0, 0, 2);
  W.pl2 = new THREE.PointLight(0xffffff, 0, 0, 2);
  scene.add(W.hemi, W.key, W.key.target, W.rim, W.rim.target, W.pl1, W.pl2);

  const tickers = [W.ridge, W.planet, W.ling, W.vin, W.belly, W.vase, W.ship, W.wk, W.cloud, W.xzf, W.fake, W.lion, W.ele, W.peng, W.holo];

  /** 每帧先归零，再由当前镜头改写：保证时间轴可随意拖动。 */
  W.reset = (T) => {
    for (const k in W.groups) {
      const g = W.groups[k];
      g.visible = false;
      if (k !== 'ridge' && k !== 'planet' && k !== 'ling' && k !== 'hand' && k !== 'vin' && k !== 'belly') {
        g.position.set(0, 0, 0); g.rotation.set(0, 0, 0); g.scale.setScalar(1);
      }
    }
    W.lion.g.scale.setScalar(22); W.ele.g.scale.setScalar(20);
    Object.assign(W.ship.st, { thrust: 0.3, eye: 1 });
    Object.assign(W.wk.st, { eye: 0, hairs: 0, wind: 1 });
    W.wk.pose(POSE.stand);
    W.cloud.st.trail = 0;
    Object.assign(W.lion.st, { jaw: 0.08, eye: 1, mane: 1, disc: 0 });
    Object.assign(W.ele.st, { curl: 0.16, reach: 0, beam: 0, beamLen: 3 });
    Object.assign(W.peng.st, { phase: T * 1.3, amp: 0.1, fold: 0, talon: 0, lift: 0.12 });
    W.peng.head.rotation.set(0, 0, 0);
    Object.assign(W.xzf.st, { lamp: 1, clap: 0 }); W.fake.st.lamp = 1;
    W.holo.st.on = 1;
    W.vase.mat.uniforms.uCrack.value = 0; W.vase.beam.visible = false;
    W.vin.flames.mat.uniforms.uLevel.value = 0; W.vin.wallMat.uniforms.uGlow.value = 0;
    W.vin.drill.visible = false; W.vin.ray.visible = false; W.vin.sparks.obj.visible = false;
    W.belly.caveMat.uniforms.uHit.value = 0;
    W.ling.halo.material.uniforms.uK.value = 1.5;
    for (const b of [fx.gold, fx.flower, ...fx.red, ...fx.suck, ...fx.rock, fx.blue, fx.white]) b.obj.visible = false;
    fx.shards.mesh.visible = false;
    for (const o of fx.all) o.visible = false;
    fx.haloRing.scale.setScalar(1);
    W.groups.speed.material.uniforms.uAlpha.value = 0;
    W.pl1.intensity = 0; W.pl2.intensity = 0;
  };

  W.tick = (T) => {
    for (const t of tickers) t.tick(T);
    W.stars.material.uniforms.uTime.value = T;
    W.groups.speed.material.uniforms.uTime.value = T;
  };
  return W;
}
