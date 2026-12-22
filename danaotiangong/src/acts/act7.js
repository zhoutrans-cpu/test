// 动态分镜：先把布景组实验台里的同号镜头接起来，让整片能从头放到尾。导演交付后由正式的镜头替换。
import x from '../../labs/s_lingxiao.js';
import p from '../../labs/s_pantao.js';
import z from '../../labs/s_zhangxin.js';
import h from '../../labs/s_huaguo.js';
import { L, cut } from './_animatic.js';
export default {
  '7-1': L(x, '7-1'),
  '7-2': L(p, '7-2'),
  '7-3': L(z, '7-3'),
  '7-4': L(z, '7-4'),
  '7-5': L(z, '7-5'),
  '7-6': L(h, '7-6'),
  '7-7': L(h, '7-7'),
};
