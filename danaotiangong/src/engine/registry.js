// 登记处。角色、布景、道具、特效都是“实体 entity”，用同一套生命周期；镜头里按名字取用，第一次用到时才构建。
//
// entity = {
//   root: THREE.Object3D,        // 必须
//   reset(),                     // 每帧开头调用：回到默认姿态/默认参数（可选）
//   commit(t, c),                // 镜头 run 之后、渲染之前调用：把参数写进骨骼/uniform（可选）
//   simReset(), simStep(dt),     // 布料、尾巴等需要积分的东西；跳转时先 reset 再预滚 1 秒（可选）
//   look,                        // 布景自带的光色方案（仅 set）
// }
// 建造函数可以写成 function* (stage) { …; yield; …; return entity }：大布景每做完一段就 yield 一下，后台准备时就不会卡住正在放的画面。
import { jobs } from './jobs.js';
const defs = { set: {}, actor: {}, fx: {} };
export function define(kind, name, build) { if (!defs[kind]) throw new Error('kind 只能是 set/actor/fx'); defs[kind][name] = build; }
export const defineSet = (n, b) => define('set', n, b);
export const defineActor = (n, b) => define('actor', n, b);
export const defineFx = (n, b) => define('fx', n, b);
export const has = (kind, name) => !!defs[kind][name];
export const names = (kind) => Object.keys(defs[kind]);

/** 后台准备时用：时间片用完了，下次再接着建 */
export const HALT = Symbol('halt');
export class Pool {
  constructor(stage) { this.stage = stage; this.live = new Map(); this.used = new Set(); this.making = new Map(); this.deep = 0; this.cost = {}; this.brake = null; }
  /** 建一个实体。建造函数可以是生成器（function*），里头每 yield 一次就是一个可以停下来的地方；刹车 brake={end,units} 只在后台准备时才有，时间用完抛 HALT，下回从停下的地方接着建 */
  build(kind, name, id) {
    const B = this.deep ? null : this.brake, full = () => B && B.units > 0 && performance.now() >= B.end; let g = this.making.get(id), e, t = performance.now();
    const lap = () => { const d = performance.now() - t, c = (this.cost[id] ??= [0, 0]); c[0] += d; c[1] = Math.max(c[1], d); if (B) B.units++; };
    if (!g) {
      const b = defs[kind][name]; if (!b) throw new Error(`未登记的 ${kind}「${name}」。已有：${names(kind).join('、')}`); if (full()) throw HALT;
      this.deep++; try { e = b(this.stage); } finally { this.deep--; } if (e && !e.root && e.next) { this.making.set(id, (g = e)); e = null; } else lap();
    }
    while (g) { if (full()) throw HALT; let r; t = performance.now(); this.deep++; try { r = g.next(); } catch (x) { this.making.delete(id); throw x; } finally { this.deep--; } lap(); if (r.done) { e = r.value; g = null; this.making.delete(id); } }
    if (!e?.root) throw new Error(`${kind}「${name}」没有返回 root`); return e;
  }
  get(kind, name, key = '') {
    const id = `${kind}:${name}:${key}`; let e = this.live.get(id);
    if (!e) { e = this.build(kind, name, id); e.kind = kind; e.id = id; this.stage.scene.add(e.root); this.live.set(id, e); if (!this.brake) jobs.all(); }
    if (!this.used.has(e)) { this.used.add(e); e.root.visible = true; e.reset?.(); }
    return e;
  }
  begin() { for (const e of this.live.values()) e.root.visible = false; this.used.clear(); }
}
