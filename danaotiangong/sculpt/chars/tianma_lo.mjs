// 天马群用的低模：只要一副干净的马形，光由着色器给。
import horse from './_horse.mjs';
export default ({ fast } = {}) => { const g = horse({ fast: true, leg: 1.06, slim: 0.95, neck: 1 }); return { H: 2.3, joints: g.J, meta: { crest: Array.from({ length: 6 }, (_, i) => g.crest(i / 5)) }, parts: { body: { sdf: g.all.add(g.hooves, 0.01), voxel: 0.012, tris: 900, skin: g.heat, ao: { rays: 10 } } } }; };
