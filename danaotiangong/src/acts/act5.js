// 动态分镜：先把布景组实验台里的同号镜头接起来，让整片能从头放到尾。导演交付后由正式的镜头替换。
import j from '../../labs/s_jianzhen.js';
import z from '../../labs/s_xingzuo.js';
import y from '../../labs/s_yunyuan.js';
import b from '../../labs/s_bagualu.js';
import c from '../../labs/s_cengtian.js';
import x from '../../labs/s_lingxiao.js';
import { L, cut } from './_animatic.js';
export default {
  '5-1': L(j, '5-1'),
  '5-2': L(j, '5-2'),
  '5-3': L(j, '5-3'),
  '5-4': L(j, '5-4'),
  '5-5': L(z, '5-5'),
  '5-6': L(z, '5-6'),
  '5-7': L(y, '5-7'),
  '5-8': L(b, '5-8'),
  '5-9': L(b, '5-9'),
  '5-10': L(c, '5-10'),
  '5-11': L(x, '5-11'),
};
