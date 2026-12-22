// 营造零件台：盘龙柱、鸱吻、祥云、栏杆、须弥座等单件近看。
import * as THREE from 'three';
import { defineSet } from '../src/engine/registry.js';
import { makeSky } from '../src/engine/sky.js';
import { Kit, archMats, column, plinth, rectPts, railing, stairs, lantern, standLamp, banner, censer, M4, coilDragon, xiangyun, chiwen, beast, columnBase, puzuo, screen, throne, huabiao, island, corridor, dragonHead } from '../src/sets/kit/arch.js';
const LK = { key: { dir: [0.7, 0.6, -0.35], col: 0xffd9a8, int: 4.5 }, fill: { dir: [-0.7, 0.2, 0.7], col: 0x7f9cff, int: 0.7 }, hemi: { sky: 0x7f98d8, gnd: 0x9a6a48, int: 0.4 }, env: { id: 'studio', k: 0.7 }, rim: { col: 0xffd9a8, int: 0.8 }, fog: { col: 0x18233f, dens: 0.004, hk: 0, hy: 0 } };
defineSet('archParts', (stage) => {
  const root = new THREE.Group(); root.add(makeSky(stage, { top: 0x070b1c, mid: 0x1c2a52, bot: 0x0a0d18, nebula: { seed: 5, amount: 0.6 }, nebK: 0.6 }).root);
  const k = new Kit(archMats()); plinth(k, rectPts(16, 9), -1.6, 1.6, { floor: 'brick', floorMode: 1 }); railing(k, [[-15.6, 0, -8.6], [15.6, 0, -8.6]]);
  column(k, -4, 0, 0, 11, 1.5, { detail: 2, band: true }); k.push(M4(-4, 0, 0)); coilDragon(k, { Rc: 0.75, y0: 1.2, y1: 6.8, turns: 1.7, R: 0.30 }); k.pop();
  column(k, 4, 0, 0, 11, 1.5, { detail: 2 }); censer(k, 0, 0, 1.5, 2.4); standLamp(k, 2, 0, 2.2); standLamp(k, -1.8, 0, 2.2); lantern(k, 0, 7, -2, 1.8); banner(k, 2.0, 9, -1, 1.0, 5.5); banner(k, 6.4, 9, 0.8, 1.0, 5.5, 0, 1);
  k.put('gold', xiangyun(), M4(8.5, 1.4, 1, -0.3, 1.4)); k.put('gold', chiwen(), M4(11.5, 0, 1, 0, 3.4)); k.put('gold', beast(), M4(-8, 0, 2, 0.5, 1.6)); k.put('paint', puzuo(0.05, 4, 2).g, M4(-11, 0, 0, 0.5));
  k.push(M4(0, 0, 9.35)); stairs(k, { w: 5, h: 1.6, danbi: 1.7 }); k.pop(); root.add(k.done('p').translateY(0)); return { root, look: LK };
});
defineSet('archRow2', (stage) => { const root = new THREE.Group(); root.add(makeSky(stage, { top: 0x070b1c, mid: 0x1c2a52, bot: 0x0a0d18, nebula: { seed: 5, amount: 0.6 }, nebK: 0.6 }).root); const k = new Kit(archMats()); plinth(k, rectPts(9, 5), -1, 1, { floor: 'brick' }); k.push(M4(0, 0, 0.5)); throne(k, { s: 1.25 }); k.pop(); k.push(M4(0, 0, -2)); screen(k, { w: 9, h: 6.2 }); k.pop(); root.add(k.done('q'));
  const h = huabiao({ H: 14, detail: 2 }); h.root.position.set(-16, 0, -4); root.add(h.root); const i = island({ sides: 8, r: 9, detail: 2 }); i.root.position.set(24, 1, -8); root.add(i.root); const c = corridor({ path: [[-60, -2, -26], [-20, -2, -26]], detail: 2 }); root.add(c.root); return { root, look: LK }; });
const S2 = (id, p, l, f, sh = [[0, 4, 0], 12]) => ({ id, dur: 4, run(t, u, c) { c.set('archRow2'); c.cam(p, l, f); c.shadow(...sh); c.mirror(0, 1); } });
const S = (id, p, l, f, sh = [[0, 4, 0], 12]) => ({ id, dur: 4, run(t, u, c) { c.set('archParts'); c.cam(p, l, f); c.shadow(...sh); c.mirror(0, 1); } });
export default { shots: [S2('throne', [-4, 2.6, 11], [0, 3.4, 0], 38, [[0, 3, 0], 8]), S2('huabiao', [-19, 3, 9], [-16, 8, -4], 50, [[-16, 7, -4], 9]), S2('island', [14, 1, 14], [24, -3, -8], 42, [[24, -4, -8], 16]), S2('corr', [-15, 1, -14], [-32, 2, -26], 44, [[-30, 1, -26], 16]), S('dragon', [-1.6, 5.5, 9], [-3.8, 6.2, 0], 38, [[-4, 6, 0], 5]), S('head', [-1.8, 7.2, 4.4], [-3.8, 7.7, 1], 34, [[-4, 7, 1], 3]), S('chi', [8, 2.6, 8], [11.2, 1.7, 1], 30, [[11, 2, 1], 4]), S('row', [0, 2.6, 17], [0, 3.4, 0], 44), S('misc', [9, 2, 9], [8, 2.2, 0], 44), S('left', [-7, 2, 9], [-9, 2.4, 0], 40), S('stair', [6, 2.5, 19], [0, -0.4, 8], 34, [[0, 0, 9], 8])] };
