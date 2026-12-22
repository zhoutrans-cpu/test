// 第六幕（下）6-6 至 6-9　（动态分镜，导演交付后替换）
import x from '../../labs/s_lingxiao.js';
import l from '../../labs/s_longgong.js';
import p from '../../labs/s_pantao.js';
import { L, cut } from './_animatic.js';
export default {
  '6-6': L(x, '6-6'),
  '6-7': cut([[0, L(x, '6-7')], [2.6, L(p, '6-7b')], [5.0, L(l, '6-7c')]]),
  '6-8': L(x, '6-8'),
  '6-9': L(x, '6-9'),
};
