import '../src/cast/_kittest.js';
import { castLab } from './cast_kit.js';
const a = castLab('t_mk', { poses: { crack: (w) => w.u('uCrack', 0.8), frost: (w) => w.u('uFrost', 0.8), dust: (w) => w.u('uDust', 0.9), chest: (w) => w.u('uChest', 1).u('uCheek', 1), eye: (w) => w.u('uEye', 1).u('uCore', 0.4), grey: (w) => w.u('uGrey', 1) } }), b = castLab('t_demo');
export default { shots: [...a.shots, ...b.shots.map((s) => ({ ...s, id: 'd_' + s.id }))] };
