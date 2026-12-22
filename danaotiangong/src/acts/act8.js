// 动态分镜：先把布景组实验台里的同号镜头接起来，让整片能从头放到尾。导演交付后由正式的镜头替换。
import h from '../../labs/s_huaguo.js';
import w from '../../labs/s_wuxing.js';
import y from '../../labs/s_yinzhi.js';
import l from '../../labs/s_longgong.js';
import p from '../../labs/s_pantao.js';
import { L, cut } from './_animatic.js';
export default {
  '8-1': L(h, '8-1'),
  '8-2': L(w, '8-2'),
  '8-3': L(w, '8-3'),
  '8-4': cut([[0, L(h, '8-4')], [2.5, L(p, '8-4b')], [4.0, L(l, '8-4b')], [6.0, L(y, '8-4c')]]),
  '8-5': L(y, '8-5'),
  '8-6': L(h, '8-6'),
  '8-7': L(y, '8-7'),
  '8-8': L(y, '8-8'),
};
