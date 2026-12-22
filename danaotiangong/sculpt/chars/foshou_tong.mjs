// 如来的青铜佛手：骨架、手形与 foshou.mjs 完全一样（同一份 meta.hand），只重雕皮面，规矩写在那边的 tong 分支里。
// 单独存一份，是因为女娲的星云手、五百年的石手还用原来那张皮，那两处的样子不许变。
import hand from './foshou.mjs';
export default (o = {}) => { const d = hand({ ...o, tong: true }); return { H: 1, joints: d.joints, meta: {}, parts: { skin: d.parts.skin } }; };
