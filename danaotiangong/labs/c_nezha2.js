import { castLab, talk, LIGHTS } from './cast_kit.js';
import '../src/cast/nezha2.js';
import '../src/fx/index.js';
import { at } from '../src/lib/util.js';
const D = Math.PI / 180;
/** 第五幕：天庭白金底光 + 冷白船灯 */
const deck = (c) => { c.key({ dir: [-.55, .7, .35], col: 0xfff0dc, int: 3.4 }); c.fill({ dir: [.7, .2, .7], col: 0x7f9ac8, int: .9 }); c.hemi({ sky: 0xa8bee8, gnd: 0x4a4650, int: .6 }); c.rim({ col: 0xfff2d8, int: 1.7, dir: [.5, .4, -.8] }); c.env('studio', .5); };
export default castLab('nezha2', {
  poses: {
    bow(w, t, c) { w.pose('proud').mood('凶').ride(1).arms6(at(t, .1, 1.1)).gaze([.6, 1.4, 4]); deck(c); c.orbit([0, .98, 0], 4.6, 22 * D, -5 * D, 28); },
    shout(w, t, c) { w.pose('proud').lean([10, 0, 0]).ride(1).arms6(1).mood('喊').expr({ open: .55 + .45 * talk(t) }).gaze([.3, 1.5, 4]); deck(c); const e = w.point('eye'); c.orbit([e.x, e.y - .1, e.z - .05], 2.4, 20 * D, -3 * D, 20); },
    spear(w, t, c) { w.pose('thrust').hold('spear', 'R', { aim: [-.1, .12, 1], grip: .42, two: .7 }).mood('凶').ride(1).gaze([.4, 1.2, 5]); deck(c); c.orbit([0, .95, .2], 4.6, 60 * D, 3 * D, 28); },
    plant(w, t, c) { w.pose('relaxed').hold('spear', 'R', { plant: 1, aim: [.05, 1, .02] }).arm('R', { p: [.5, -.2, .3], pole: [1, -.6, -.3] }).mood('不服'); deck(c); c.orbit([0, .75, 0], 4.2, 18 * D, 2 * D, 26); },
    ball(w, t, c) { w.pose('ready').spinball(t * 2.3, 1).up(.6); deck(c); c.orbit([0, 1.2, 0], 5.5, 62 * D, 3 * D, 30); },
    ballin(w, t, c) { w.pose('ready').arms6(1, .2).ride(1).spinball(.12, .45).mood('喊'); deck(c); c.orbit([0, 1.1, 0], 5.5, 50 * D, 3 * D, 30); },
    top(w, t, c) { w.top(t * 1.9 + .1, 1).up(.7); deck(c); c.orbit([0, 1.2, 0], 4.4, 20 * D, 4 * D, 28); },
    dizzy(w, t, c) { w.pose('fallen', .0).pose('relaxed').dizzy(t, 1); deck(c); const e = w.point('eye'); c.orbit([e.x, e.y - .03, e.z - .05], 1.9, 14 * D, 0, 16); },
    feet(w, t, c) { w.pose('neutral').ride(1); deck(c); c.orbit([0, .3, 0], 1.9, 40 * D, 6 * D, 24); },
    barefoot(w, t, c) { w.pose('neutral'); deck(c); c.orbit([0, .16, .03], 1.4, 35 * D, 14 * D, 18); },
  },
  extra: [
    { id: 'big', dur: 3, run(t, u, c) { c.set('caststudio'); const w = c.actor('nezha2').at(0, 0, 0).pose('neutral').mood('凶').gaze([.35, 1.15, 4]); deck(c); const e = w.point('eye'); c.orbit([e.x, e.y + .03, e.z - .06], 2, 16 * D, -2 * D, 8.5); c.shadow([0, 1.1, 0], .5); } },
    { id: 'bigs', dur: 3, run(t, u, c) { c.set('caststudio'); const w = c.actor('nezha2').at(0, 0, 0).pose('neutral').mood('喊').gaze([.35, 1.15, 4]); LIGHTS.hall(c, w); const e = w.point('eye'); c.orbit([e.x, e.y + .03, e.z - .06], 2, -28 * D, 0, 8.5); c.shadow([0, 1.1, 0], .5); } },
    // 六种神态：同一机位，缩小了也要分得开
    ...['凶', '喊', '得意', '愣', '晕', '不服'].map((n) => ({ id: 'x' + n, dur: 3, run(t, u, c) { c.set('caststudio'); const w = c.actor('nezha2').at(0, 0, 0).pose('neutral'); if (n === '晕') w.dizzy(t); else w.mood(n); w.gaze([.35, 1.15, 4]); deck(c); const e = w.point('eye'); c.orbit([e.x, e.y + .01, e.z - .06], 2, 16 * D, -2 * D, 11.5); c.shadow([0, 1.1, 0], .5); } })),
    ...[[0, .35], [0, .9], [1, 0]].map(([lid, open], i) => ({ id: 'm' + i, dur: 3, run(t, u, c) { c.set('caststudio'); const w = c.actor('nezha2').at(0, 0, 0).pose('neutral').expr({ lid, open, blink: false }); const e = w.point('eye'); c.orbit([e.x, e.y - .02, e.z], 1.6, 18 * D, 0, 8); c.shadow([0, 1.1, 0], .4); } })),
    { id: 'cu', dur: 3, run(t, u, c) { c.set('caststudio'); const w = c.actor('nezha2').at(0, 0, 0).pose('neutral').mood('凶').gaze([.8, 1.2, 4]); deck(c); const e = w.point('eye'); c.orbit([e.x, e.y + .02, e.z - .06], 2, 22 * D, -2 * D, 11.5); c.shadow([0, 1.1, 0], .5); } },
    { id: 'cuh', dur: 3, run(t, u, c) { c.set('caststudio'); const w = c.actor('nezha2').at(0, 0, 0).pose('neutral').gaze([.2, 1.1, 4]); const e = w.point('eye'); c.orbit([e.x, e.y + .02, e.z - .06], 2, 0, 0, 11.5); LIGHTS.hall(c, w); c.shadow([0, 1.1, 0], .5); } },
    { id: 'blink', dur: 3, run(t, u, c) { c.set('caststudio'); const w = c.actor('nezha2').at(0, 0, 0).pose('neutral').expr({ lid: 1 }); const e = w.point('eye'); c.orbit([e.x, e.y + .02, e.z], 1.9, 15 * D, 0, 12); } },
    { id: 'sil', dur: 3, run(t, u, c) { c.set('caststudio'); c.actor('nezha2').at(0, 0, 0).pose('proud').floor(0).tint(0x000000, 1); c.key({ int: 0 }); c.fill({ int: 0 }); c.rim({ int: 0 }); c.hemi({ sky: 0, gnd: 0, int: 0 }); c.env('studio', 0); c.orbit([0, .75, 0], 5, 20 * D, 2 * D, 24); } },
  ],
});
