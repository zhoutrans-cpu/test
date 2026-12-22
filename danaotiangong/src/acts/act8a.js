// 尾声（上）8-1 至 8-4　（动态分镜，导演交付后替换）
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
};
