// 营造库入口：天宫的一切建筑从这里取。用法见各函数注释；全部返回 { root, anchors }。
export * from './arch/build.js';
export * from './arch/parts.js';
export { roof, roofShape } from './arch/roof.js';
export { chiwen, beast, dragonHead, dragonLeg, dragonBody, coilDragon, xiangyun } from './arch/dragon.js';
export { archMats, tint, palette, farMat } from './arch/mats.js';
export { Kit, Geo, box, prism, lathe, sweep, grid, nets, M4, M4e, M4b, memo } from './arch/prim.js';
