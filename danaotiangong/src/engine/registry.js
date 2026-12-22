// 登记处。角色、布景、道具、特效都是“实体 entity”，用同一套生命周期；镜头里按名字取用，第一次用到时才构建。
//
// entity = {
//   root: THREE.Object3D,        // 必须
//   reset(),                     // 每帧开头调用：回到默认姿态/默认参数（可选）
//   commit(t, c),                // 镜头 run 之后、渲染之前调用：把参数写进骨骼/uniform（可选）
//   simReset(), simStep(dt),     // 布料、尾巴等需要积分的东西；跳转时先 reset 再预滚 1 秒（可选）
//   look,                        // 布景自带的光色方案（仅 set）
// }
const defs = { set: {}, actor: {}, fx: {} };
export function define(kind, name, build) { if (!defs[kind]) throw new Error('kind 只能是 set/actor/fx'); defs[kind][name] = build; }
export const defineSet = (n, b) => define('set', n, b);
export const defineActor = (n, b) => define('actor', n, b);
export const defineFx = (n, b) => define('fx', n, b);
export const has = (kind, name) => !!defs[kind][name];
export const names = (kind) => Object.keys(defs[kind]);

export class Pool {
  constructor(stage) { this.stage = stage; this.live = new Map(); this.used = new Set(); }
  get(kind, name, key = '') {
    const id = `${kind}:${name}:${key}`; let e = this.live.get(id);
    if (!e) {
      const b = defs[kind][name]; if (!b) throw new Error(`未登记的 ${kind}「${name}」。已有：${names(kind).join('、')}`);
      e = b(this.stage); if (!e?.root) throw new Error(`${kind}「${name}」没有返回 root`);
      e.kind = kind; e.id = id; this.stage.scene.add(e.root); this.live.set(id, e);
    }
    if (!this.used.has(e)) { this.used.add(e); e.root.visible = true; e.reset?.(); }
    return e;
  }
  begin() { for (const e of this.live.values()) e.root.visible = false; this.used.clear(); }
}
