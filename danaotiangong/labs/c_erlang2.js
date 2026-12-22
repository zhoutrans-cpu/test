import { castLab, talk, LIGHTS } from './cast_kit.js';
import '../src/cast/erlang2.js';
import '../src/fx/index.js';
import { at } from '../src/lib/util.js';
const D = Math.PI / 180;
/** 冷蓝逆光：第五幕二郎神专用 */
const cold = (c, az = 200, k = 1) => { c.key({ dir: [Math.sin(az * D), .5, Math.cos(az * D)], col: 0xbcd4ff, int: 5 * k }); c.fill({ dir: [.7, .15, .7], col: 0x3f5f8c, int: .7 }); c.hemi({ sky: 0x4a6694, gnd: 0x10141c, int: .5 }); c.rim({ col: 0xbfd8ff, int: 2.2, dir: [Math.sin(az * D), .4, Math.cos(az * D)] }); c.env('studio', .35); };
export default castLab('erlang2', {
  poses: {
    poke(w, t, c) { w.pose('neutral').lean([0, -14, 0]).spine([-2, -4, 0]).handBehind('L').head({ yaw: 6, pitch: 3 }).mood('冷').poke('R', [-.3, 1.62, .86]); w.gaze([.4, 1.5, 4]); cold(c, 215); c.orbit([-.1, 1.5, .1], 3.4, 62 * D, -4 * D, 26); },
    pokeface(w, t, c) { w.pose('neutral').lean([0, -14, 0]).handBehind('L').mood('冷').poke('R', [-.3, 1.62, .86]).expr({ open: .5 * talk(t) }); w.gaze([1.5, 1.7, 4]); cold(c, 215); const e = w.point('eye'); c.orbit([e.x, e.y - .02, e.z - .05], 2.1, 48 * D, -2 * D, 17); },
    skyeye(w, t, c) { w.pose('neutral').handBehind('R').handBehind('L').head({ pitch: -24 }).mood('审视').eye3(at(t, .2, 1.4)); cold(c, 160, .7); const p = w.point('eye3'); const q = p.clone().addScaledVector(w.dir('head'), 30); c.fx('beam', { pos: p, to: q, width: .05, flare: 6, col: { hot: 0xeaf4ff, mid: 0x7fb4ff, edge: 0x2a58b0 }, grow: at(t, .8, 1.5), k: at(t, .8, 1.3) }); const e = w.point('eye'); c.orbit([e.x, e.y + .02, e.z], 2.6, 58 * D, 2 * D, 20); },
    pushpeach(w, t, c) { w.pose('neutral').lean([3, 0, 0]).spine([2, -8, 0]).head({ pitch: 5 }).mood('软').arm('R', { p: [-.05, -.3, .78], pole: [.8, -1, 0], fingers: [0, .15, 1], palm: [-.2, .9, -.2], hand: 'palm' }).handBehind('L').gaze([-.1, .9, 1]); cold(c, 180); c.orbit([0, 1.35, .25], 4, 90 * D, 0, 26); },
    blade(w, t, c) { w.pose('neutral').lean([-2, -10, 3]).head({ yaw: 10 }).mood('冷').hold('dao', 'R', { plant: 1, aim: [.06, 1, .03] }).arm('R', { p: [.52, -.28, .3], pole: [1, -.6, -.2] }).handBehind('L'); cold(c, 210); c.orbit([0, 1.12, 0], 7.2, 22 * D, -6 * D, 24); },
    boots(w, t, c) { w.pose('neutral'); cold(c, 200); c.orbit([0, .3, 0], 1.9, 30 * D, 3 * D, 26); },
    hand(w, t, c) { w.pose('neutral').lean([0, -14, 0]).handBehind('L').poke('R', [-.3, 1.62, .86]); cold(c, 215); const p = w.point('indexR1'); c.orbit([p.x, p.y, p.z], 1, 75 * D, 10 * D, 22); },
  },
  extra: [
    ...[['平静', 25], ['不耐烦', 25], ['认真', 20], ['若有所思', 40], ['淡笑', 30], ['软', 90], ['冷', 0], ['听见', 30]].map(([m, az], i) => ({ id: 'n' + i, dur: 3, run(t, u, c) { c.set('caststudio'); const w = c.actor('erlang2').at(0, 0, 0).pose('neutral').mood(m).expr({ blink: false }).gaze([m === '若有所思' ? -1 : .5, m === '若有所思' ? 1.5 : 1.9, 3], .6); const e = w.point('eye'); c.key({ dir: [-.8, .5, .35], col: 0xdfe9ff, int: 3.4 }); c.fill({ dir: [.7, .2, .7], col: 0x6f8fc0, int: .7 }); c.rim({ col: 0xbfd8ff, int: 1.8, dir: [.8, .4, -.6] }); c.env('studio', .4); c.orbit([e.x, e.y + .02, e.z - .05], 2, az * D, 0, 12); c.shadow([0, 1.9, 0], .4); } })),
    ...[.4, 0, 1].map((lid, i) => ({ id: 'z' + i, dur: 3, run(t, u, c) { c.set('caststudio'); const w = c.actor('erlang2').at(0, 0, 0).pose('neutral').expr({ lid, blink: false }).gaze([0, 1.9, 5], 1); const e = w.point('eye'); c.key({ dir: [.6, .6, .8], col: 0xffffff, int: 3 }); c.orbit([e.x + .03, e.y, e.z], 1.2, 15 * D, 0, 6); c.shadow([0, 1.95, 0], .3); } })),
    ...[[20, 4], [75, 4], [150, 12]].map(([az, el], i) => ({ id: 'g' + i, dur: 3, run(t, u, c) { c.set('caststudio'); const w = c.actor('erlang2').at(0, 0, 0).pose('neutral').expr({ blink: false }); const e = w.point('eye'); c.key({ dir: [Math.sin(az * D + .8), .5, Math.cos(az * D + .8)], col: 0xe6eeff, int: 3 }); c.orbit([e.x, e.y + .1, e.z - .1], 2, az * D, el * D, 10); c.shadow([0, 2, 0], .4); } })),
    ...[.25, 1].map((k, i) => ({ id: 'e' + i, dur: 3, run(t, u, c) { c.set('caststudio'); const w = c.actor('erlang2').at(0, 0, 0).pose('neutral').mood('认真').expr({ blink: false }).eye3(k); const e = w.point('eye'); cold(c, 215); c.orbit([e.x, e.y + .02, e.z], 1.6, 18 * D, 0, 9); c.shadow([0, 2, 0], .4); } })),
    { id: 'prof', dur: 3, run(t, u, c) { c.set('caststudio'); const w = c.actor('erlang2').at(0, 0, 0).pose('neutral').expr({ blink: false }); const e = w.point('eye'); c.key({ dir: [.8, .5, .6], col: 0xffffff, int: 3 }); c.orbit([e.x, e.y - .02, e.z - .08], 2, 90 * D, 0, 12); c.shadow([0, 1.9, 0], .4); } },

    ...[[0, .35], [0, .9], [1, 0]].map(([lid, open], i) => ({ id: 'm' + i, dur: 3, run(t, u, c) { c.set('caststudio'); const w = c.actor('erlang2').at(0, 0, 0).pose('neutral').expr({ lid, open, blink: false }); const e = w.point('eye'); c.orbit([e.x, e.y - .02, e.z], 1.6, 18 * D, 0, 8); c.shadow([0, 1.95, 0], .4); } })),
    { id: 'cu', dur: 3, run(t, u, c) { c.set('caststudio'); const w = c.actor('erlang2').at(0, 0, 0).pose('neutral').mood('冷').gaze([1.2, 1.95, 4]); cold(c, 215); const e = w.point('eye'); c.orbit([e.x, e.y - .02, e.z - .06], 2, 32 * D, -2 * D, 11); c.shadow([0, 1.9, 0], .5); } },
    { id: 'cuh', dur: 3, run(t, u, c) { c.set('caststudio'); const w = c.actor('erlang2').at(0, 0, 0).pose('neutral').gaze([.3, 1.95, 4]); const e = w.point('eye'); c.orbit([e.x, e.y - .02, e.z - .06], 2, 10 * D, 0, 11); LIGHTS.hall(c, w); c.shadow([0, 1.9, 0], .5); } },
    { id: 'cus', dur: 3, run(t, u, c) { c.set('caststudio'); const w = c.actor('erlang2').at(0, 0, 0).pose('neutral').mood('软').gaze([.1, 1.2, 3]); cold(c, 180); const e = w.point('eye'); c.orbit([e.x, e.y - .02, e.z - .09], 2, 90 * D, 0, 11); } },
    { id: 'bust', dur: 3, run(t, u, c) { c.set('caststudio'); const w = c.actor('erlang2').at(0, 0, 0).pose('neutral').floor(0).handBehind('L').mood('冷').gaze([2, 1.9, 5]); cold(c, 205); c.orbit([0, 1.72, 0], 2.8, 30 * D, -3 * D, 20); c.shadow([0, 1.6, 0], 1); } },
    { id: 'sil', dur: 3, run(t, u, c) { c.set('caststudio'); c.actor('erlang2').at(0, 0, 0).pose('neutral').floor(0).tint(0x000000, 1); c.key({ int: 0 }); c.fill({ int: 0 }); c.rim({ int: 0 }); c.hemi({ sky: 0, gnd: 0, int: 0 }); c.env('studio', 0); c.orbit([0, 1.1, 0], 7, 20 * D, 2 * D, 24); } },
    { id: 'blink', dur: 3, run(t, u, c) { c.set('caststudio'); const w = c.actor('erlang2').at(0, 0, 0).pose('neutral').expr({ lid: 1, open: .5 }).eye3(.5); const e = w.point('eye'); c.orbit([e.x, e.y - .02, e.z], 1.7, 15 * D, 0, 14); } },
  ],
});
