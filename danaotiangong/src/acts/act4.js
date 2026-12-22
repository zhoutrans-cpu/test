// 动态分镜：先把布景组实验台里的同号镜头接起来，让整片能从头放到尾。导演交付后由正式的镜头替换。
import p from '../../labs/s_pantao.js';
import y from '../../labs/s_yaochi.js';
import { L, cut } from './_animatic.js';
export default {
  '4-1': L(p, '4-1'),
  '4-2': L(p, '4-2'),
  '4-3': L(p, '4-3'),
  '4-4': L(p, '4-4'),
  '4-5': L(y, '4-5'),
};
