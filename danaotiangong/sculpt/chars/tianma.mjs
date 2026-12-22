// 天马：马形的彗星。骨肉来自 _horse.mjs，修长、昂首。鬃与散开的光尾由 src/cast/_ice.js 的光发生成；这里另出编好的辫子与蝴蝶结。
import horse from './_horse.mjs';
export default ({ fast } = {}) => { const g = horse({ fast, leg: 1.06, slim: 0.92, neck: 1 }); return { H: 2.3, joints: g.J, meta: { ...g.ey.meta, headH: g.u * 0.55, crest: Array.from({ length: 9 }, (_, i) => g.crest(i / 8)), fore: g.h(0, 0.2, -0.08), core: g.Y([0, 1.18, 0]) }, parts: g.parts({ tris: 11000, face: 6000, braid: true }) }; };
