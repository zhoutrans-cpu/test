// 动态分镜：先把布景组实验台里的同号镜头接起来，让整片能从头放到尾。导演交付后由正式的镜头替换。
import x from '../../labs/s_lingxiao.js';
import n from '../../labs/s_nantianmen.js';
import m from '../../labs/s_mawu.js';
import h from '../../labs/s_huaguo.js';
import { L, cut } from './_animatic.js';
export default {
  '3-1': L(x, '3-1'),
  '3-2': L(n, '3-2'),
  '3-3': L(m, '3-3'),
  '3-4': L(x, '3-4'),
  '3-5': L(h, '3-5'),
};
