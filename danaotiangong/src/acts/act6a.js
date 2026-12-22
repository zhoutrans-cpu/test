// 第六幕（上）6-1 至 6-5　（动态分镜，导演交付后替换）
import x from '../../labs/s_lingxiao.js';
import l from '../../labs/s_longgong.js';
import p from '../../labs/s_pantao.js';
import h from '../../labs/s_huaguo.js';
import { L, cut } from './_animatic.js';
export default {
  '6-1': L(x, '6-1'),
  '6-2': cut([[0, L(l, '6-2a')], [1.6, L(p, '6-2b')], [2.7, L(h, '6-2')]]),
  '6-3': L(x, '6-3'),
  '6-4': L(h, '6-4'),
  '6-5': L(x, '6-5'),
};
