// 显卡上的慢活（烘星云、拍天空、滤环境反射）排队做：一次只画一小块，绝不卡住正在放的画面。
// 截图工具和“马上就要用”的场合当场做完，结果一模一样；正片后台准备时进队，由 prep.js 每帧取一小块。
import * as THREE from 'three';
const LIST = []; let lazy = false, cur = null;
/** gen 是生成器函数：每 yield 一次表示“这一小块画完了，可以先让一让”。返回后贴图对象已经存在，只是内容可能稍后才到 */
export function later(gen) { const g = gen(); if (!lazy) { while (!g.next().done); return; } LIST.push(g); }
export const jobs = {
  get n() { return LIST.length + (cur ? 1 : 0); },
  set lazy(v) { lazy = v; }, get lazy() { return lazy; },
  /** 做一小块 */
  step() { cur ??= LIST.shift(); if (!cur) return; let r; try { r = cur.next(); } catch (e) { cur = null; throw e; } if (r.done) cur = null; },
  /** 等不及了，全部当场做完 */
  all() { const z = lazy; lazy = false; try { while (jobs.n) jobs.step(); } finally { lazy = z; } },
};
/** 让出一下，好让界面喘口气。不用 setTimeout：切到别的标签页以后它一秒才走一次，备片和导出视频都会停在那儿 */
export const hop = (() => { const q = []; let ch; return () => new Promise((r) => { if (!ch) { ch = new MessageChannel(); ch.port1.onmessage = () => q.shift()?.(); } q.push(r); ch.port2.postMessage(0); }); })();
/** 把分段的建造函数（function*）一口气跑完，拿到返回值。不需要分段的地方用它 */
export const run = (g) => { let r; do r = g.next(); while (!r.done); return r.value; };
/** 能重画的贴图按先后编号：显存里放掉以后，照原来的次序重画（后烘的可能要用先烘的） */
export const SEQ = { n: 0 };
/** 把场景拍进立方体贴图，每面切成 n×n 块，画一块 yield 一次。before/after 在每一块前后调用（临时改状态用） */
export function* cube(r, scene, rt, n = 1, { near = 0.1, far = 100, before, after } = {}) {
  const cc = new THREE.CubeCamera(near, far, rt), S = Math.ceil(rt.width / n), mip = rt.texture.generateMipmaps; cc.coordinateSystem = r.coordinateSystem; cc.updateCoordinateSystem(); cc.updateMatrixWorld(true); rt.scissorTest = n > 1;
  for (let f = 0; f < 6; f++) for (let i = 0; i < n * n; i++) {
    const end = f === 5 && i === n * n - 1, old = r.getRenderTarget(), of = r.getActiveCubeFace(), sa = r.shadowMap.autoUpdate; rt.scissor.set((i % n) * S, Math.floor(i / n) * S, S, S); rt.texture.generateMipmaps = mip && end; before?.(); r.shadowMap.autoUpdate = false;
    try { r.setRenderTarget(rt, f); r.render(scene, cc.children[f]); } finally { r.shadowMap.autoUpdate = sa; after?.(); r.setRenderTarget(old, of); } rt.texture.generateMipmaps = mip; if (!end) yield;
  }
  rt.scissorTest = false; rt.scissor.set(0, 0, rt.width, rt.height);
}
