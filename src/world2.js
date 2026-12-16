// 《大闹天空》的世界：布景、角色、特效都登记在这里，并提供「每帧归零」的默认状态。
import * as THREE from 'three';
import { V } from './util.js';
import { M, basic, std, add, glowSprite, fresnelMat, beamMat } from './base.js';
import { buildStars, buildSky, buildSpeed, Burst, Shards, buildLingshan, buildHand } from './props.js';
import { buildWukong, buildCloud, buildHolo, buildPod, POSE } from './cast.js';
import { buildGod, buildFleet, buildHorses, buildFairies, buildDragon } from './cast2.js';
import {
  buildHuaguo, buildEgg, buildBanner, buildSea, buildPin, buildHeaven, buildStable, buildGarden, buildPeach, buildPit,
  buildJar, buildFeast, buildGourd, buildTushita, buildFurnaceIn, buildAltar, buildWuxing, buildSeal, buildSprout,
  buildTemple, buildRing, buildDizzy, buildNet, buildBolt, buildMotes, inkMat,
} from './sets2.js';

// 天庭各处相对南天门的固定位置（花果山、龙宫、炉内、五行山各自独占原点，从不同框）
export const STAGE = {
  STB: V(520, 90, 60),      // 御马监
  GAR: V(-420, 110, 260),   // 蟠桃园
  FE: V(-560, 80, -260),    // 瑶池
  TU: V(420, 160, -420),    // 兜率宫
  AL: V(-260, 70, -520),    // 斩妖台
};

export function buildWorld(scene) {
  const W = { groups: {} }, tickers = [], states = [], home = {};
  const reg = (name, obj, at) => {
    if (obj.isObject3D) obj = { g: obj };
    W[name] = obj; W.groups[name] = obj.g; scene.add(obj.g);
    if (obj.tick) tickers.push(obj);
    if (obj.st) states.push([obj.st, { ...obj.st }]);
    if (at) home[name] = at;
    return obj;
  };

  W.stars = buildStars(); W.sky = buildSky();
  scene.add(W.stars, W.sky);
  reg('speed', buildSpeed());

  // 布景
  reg('huaguo', buildHuaguo());
  reg('sea', buildSea());
  reg('heaven', buildHeaven());
  reg('stable', buildStable(), STAGE.STB);
  reg('garden', buildGarden(), STAGE.GAR);
  reg('feast', buildFeast(), STAGE.FE);
  reg('tushita', buildTushita(), STAGE.TU);
  reg('altar', buildAltar(), STAGE.AL);
  reg('furnaceIn', buildFurnaceIn());
  reg('wuxing', buildWuxing());
  reg('ling', buildLingshan());
  reg('hand', buildHand());
  // 道具
  reg('egg', buildEgg()); reg('banner', buildBanner()); reg('pin', buildPin());
  reg('peach', buildPeach()); reg('jar', buildJar()); reg('gourd', buildGourd());
  reg('temple', buildTemple()); reg('ring', buildRing()); reg('dizzy', buildDizzy());
  reg('net', buildNet()); reg('bolt', buildBolt()); reg('seal', buildSeal()); reg('sprout', buildSprout());
  reg('snow', buildMotes({ n: 500, color: [1.3, 1.4, 1.6], box: [30, 16, 30], vel: [0.6, -1.6, 0.2], size: 0.5, sway: 0.5, seed: 141 }));
  reg('petals', buildMotes({ n: 300, color: [1.6, 0.75, 0.95], box: [30, 16, 30], vel: [1.2, -0.9, 0.4], size: 0.55, sway: 0.8, seed: 143 }));
  W.pits = [0, 1, 2, 3].map((i) => reg('pit' + i, buildPit()));
  // 角色
  reg('wk', buildWukong()); reg('cloud', buildCloud()); reg('cloud2', buildCloud());
  reg('holo', buildHolo()); reg('pod', buildPod());
  reg('dragon', buildDragon());
  reg('jade', buildGod('jade')); reg('nezha', buildGod('nezha')); reg('erlang', buildGod('erlang'));
  reg('fleet', buildFleet(320)); reg('horses', buildHorses(80)); reg('fairies', buildFairies());

  // 如来中指上的那一行字
  {
    const j1 = W.hand.g.children[3].children[0].children[1].children[0], L1 = 190 * 0.84, R1 = 48 * 0.88;
    W.grafMat = inkMat('齐天大圣到此一游', { w: 256, h: 2048, color: '#ffe08a' }, 2.6);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(26, 132), W.grafMat);
    m.position.set(0, R1 + 0.6, L1 / 2 + R1 * 0.4); m.rotation.set(-Math.PI / 2, 0, Math.PI);
    j1.add(m); W.graf = m;
  }

  // 特效
  const fx = (W.fx = {});
  fx.gold = new Burst(320, { color: '#ffd070', k: 2.2, size: 0.12, seed: 1 });
  fx.flower = new Burst(2600, { color: '#fff0c0', k: 1.5, size: 0.6, flower: true, seed: 2 });
  fx.red = [0, 1, 2].map((i) => new Burst(240, { color: '#ff9a3a', k: 2.4, size: 0.5, seed: 10 + i }));
  fx.rock = [0, 1, 2].map((i) => new Burst(260, { color: '#d8cdb4', k: 1.3, size: 1.6, seed: 30 + i }));
  fx.blue = new Burst(420, { color: '#6fd8ff', k: 1.6, size: 1.2, seed: 40 });
  fx.bursts = [fx.gold, fx.flower, ...fx.red, ...fx.rock, fx.blue];
  for (const b of fx.bursts) scene.add(b.obj);
  fx.shards = new Shards(90, std(0x6c726a, { roughness: 0.95 }));
  fx.bricks = new Shards(26, basic('#ff7a2a', 2.6), 19);
  scene.add(fx.shards.mesh, fx.bricks.mesh);
  fx.shell = M(new THREE.SphereGeometry(1, 32, 20), fresnelMat('#ffe9b0', { base: 0.25, rim: 1.2, pow: 1.5, additive: true }), scene);
  const up = (geo) => { geo.translate(0, 0.5, 0); return geo; };
  fx.shaft = M(up(new THREE.CylinderGeometry(1, 1, 1, 32, 1, true)), beamMat('#ffcf70', 0.5, 2), scene);
  fx.eyes = [0, 1].map(() => M(up(new THREE.CylinderGeometry(1, 1, 1, 8, 1, true)), add('#ffc93a', 2.4), scene));
  const cone = new THREE.ConeGeometry(1, 1, 20, 1, true); cone.translate(0, -0.5, 0); // 尖端在原点，向 -Y 张开
  fx.scan = M(cone, beamMat('#7fe9ff', 1.3, 1.2), scene);
  fx.ripples = [0, 1, 2].map(() => M(new THREE.TorusGeometry(1, 0.012, 4, 48), add('#8fe9ff', 1.6), scene));
  fx.spark = glowSprite('#ffe9a0', 2.4, 1, scene);
  fx.five = ['#ffd870', '#6ae08a', '#6ab8ff', '#ff6a4a', '#d8a860'].map((c) => glowSprite(c, 1.3, 1, scene));
  fx.cap = M(new THREE.SphereGeometry(0.34, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.42), std(0xf4f8ff, { emissive: 0x8090a0, emissiveIntensity: 0.6 }), scene);
  fx.all = [fx.shell, fx.shaft, ...fx.eyes, fx.scan, ...fx.ripples, fx.spark, ...fx.five, fx.cap];

  // 灯：数量恒定，避免切镜时重编译着色器
  W.hemi = new THREE.HemisphereLight(0x9aa8ff, 0x2a1408, 0.4);
  W.key = new THREE.DirectionalLight(0xfff1dc, 1.9);
  W.rim = new THREE.DirectionalLight(0xff6a3a, 1.6);
  W.pl1 = new THREE.PointLight(0xffffff, 0, 0, 2);
  W.pl2 = new THREE.PointLight(0xffffff, 0, 0, 2);
  scene.add(W.hemi, W.key, W.key.target, W.rim, W.rim.target, W.pl1, W.pl2);

  /** 每帧先归零，再由当前镜头改写：保证时间轴可随意拖动。 */
  W.reset = () => {
    for (const k in W.groups) {
      const g = W.groups[k];
      g.visible = false; g.rotation.set(0, 0, 0); g.scale.setScalar(1);
      if (home[k]) g.position.copy(home[k]); else g.position.set(0, 0, 0);
    }
    for (const [st, st0] of states) Object.assign(st, st0);
    W.wk.pose(POSE.stand);
    W.wk.body.position.set(0, 0, 0);
    W.sprout.flower.scale.setScalar(1);
    W.sea.towers.rotation.set(0, 0, 0);
    W.ling.halo.material.uniforms.uK.value = 1.5;
    W.grafMat.uniforms.uReveal.value = 0;
    for (const b of fx.bursts) b.obj.visible = false;
    fx.shards.mesh.visible = false; fx.bricks.mesh.visible = false;
    for (const o of fx.all) { o.visible = false; o.rotation.set(0, 0, 0); }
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
