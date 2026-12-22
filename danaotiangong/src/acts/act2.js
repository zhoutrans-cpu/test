// 动态分镜：先把布景组实验台里的同号镜头接起来，让整片能从头放到尾。导演交付后由正式的镜头替换。
import l from '../../labs/s_longgong.js';
import t from '../../labs/s_tianting.js';
import { L, cut } from './_animatic.js';
export default {
  '2-1': L(l, '2-1'),
  '2-2': L(l, '2-2'),
  '2-3': L(l, '2-3'),
  '2-4': cut([[0, L(l, '2-4')], [2.9, L(t, '2-4')]]),
};
