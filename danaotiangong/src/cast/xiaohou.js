// 小猴 xiaohou（0 小猴 … 1 老猴，w.age(k)）与小毛猴 xiaomaohou。装配与专属方法见 hou.js。
import { defineActor } from '../engine/registry.js';
import { decodeMesh } from '../lib/meshbin.js';
import bin from '../assets/mesh/xiaohou.bin';
import mao from '../assets/mesh/xiaomaohou.bin';
import { makeHou } from './hou.js';

defineActor('xiaohou', (stage) => makeHou(stage, decodeMesh(bin), { name: 'xiaohou', seed: 3 }));
// 小毛猴：绒更长更软更浅，眼珠更大更黑，不带草毯
defineActor('xiaomaohou', (stage) => makeHou(stage, decodeMesh(mao), { name: 'xiaomaohou', seed: 8, blanket: false, color: 0xa87440, pale: 0xf0d8b0, furTip: 0xffe6bc, skin: 0xffd0b4, iris: 0x5a2c10, irisR: 0.84, pupil: 0.5, fur: 0.0165, density: 760, oldScale: 0 }));
