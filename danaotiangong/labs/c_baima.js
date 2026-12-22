// 白马的试戏台
import { castLab, LIGHTS } from './cast_kit.js';
import '../src/cast/baima.js';
import '../src/cast/taibai.js';
const D = Math.PI / 180;
export default castLab('baima', { poses: {
  walk(w, t, c) { w.walk(t * 1.1).mood('温顺').rein([0.25, 1.05, 2.2]); c.orbit([0, 1, 0.3], 7.5, 80 * D, 4 * D, 26); }, face(w, t, c) { w.mood('温顺'); const e = w.point('eye'); c.orbit([e.x, e.y - 0.12, e.z], 2.8, 48 * D, 3 * D, 26); },
  lead(w, t, c) { const z = t * 1.0; w.at(0, 0, z - 1.2).walk(z).mood('温顺'); const m = c.actor('taibai').at(-0.55, 0, z + 1.1).walk(z).arm('L', { p: [0.1, -0.7, -0.35], hand: 'grip' }).floor(0); w.rein(m.point('handL')).gaze(m, 0.3); LIGHTS.night(c); c.orbit([0, 1, z], 9, 60 * D, 4 * D, 28); },
  graze(w, t, c) { w.look('bare').pose('graze').mood('困'); c.orbit([0, 0.9, 0.2], 7.5, 60 * D, 5 * D, 26); }, trot(w, t, c) { w.look('bare').trot(t * 3); c.orbit([0, 1, 0], 7.5, 85 * D, 4 * D, 26); },
} });
