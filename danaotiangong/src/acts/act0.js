// 动态分镜：先把布景组实验台里的同号镜头接起来，让整片能从头放到尾。导演交付后由正式的镜头替换。
import b from '../../labs/s_butian.js';
import h from '../../labs/s_huaguo.js';
import { L, cut } from './_animatic.js';
export default {
  '0-1': L(b, '0-1'),
  '0-2': L(b, '0-2'),
  '0-3': cut([[0, L(b, '0-3')], [4.6, L(h, '0-3')]]),
  '0-4': L(h, '0-4'),
};
