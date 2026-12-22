// 机器人试玩：脱离浏览器跑整局，看难度和各样神通的强弱。
//   node game/tools/bot.mjs [局数=20] [水平 0..1=0.7] [vw=1280] [vh=720] [大圣难度=0]
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
const dir = fileURLToPath(new URL('../', import.meta.url));
const [runs = 20, skill = 0.7, vw = 1280, vh = 720, hard = 0] = process.argv.slice(2).map(Number);
const ctx = vm.createContext({ console, Math, Float32Array, Int32Array, Uint8Array, Int8Array, ArrayBuffer });
for (const f of ['js/data.js', 'js/sim.js', 'tools/brain.js']) vm.runInContext(readFileSync(dir + f, 'utf8'), ctx, { filename: f });
const { Sim, Brain } = vm.runInContext('({ Sim, Brain })', ctx);

const all = [], use = {}, MARKS = [300, 1000, 3600, 8000, 14000, 24000, 33000, 47000], reach = MARKS.map(() => []);
for (let r = 0; r < runs; r++) {
  let peak = 0, boss = [], bt = 0, falls = [], cards = 0, slow = 0, mi = 0;
  Sim.on.boss = (d) => { bt = Sim.st.t; }; Sim.on.act = () => boss.push((Sim.st.t - bt).toFixed(0)); let lastLives = 3; Sim.on.final = () => {};
  Sim.reset({ vw, vh, hard: !!hard }); const bot = Brain(Sim, skill);
  const dt = 1 / 60; let n = 0; const t0 = performance.now();
  while (!Sim.st.over && Sim.st.t < 1500) {
    const s0 = performance.now(); Sim.step(dt, bot.think(dt)); slow = Math.max(slow, performance.now() - s0); n++;
    const st = Sim.st; peak = Math.max(peak, Sim.E.n); if (st.lives < lastLives) { lastLives = st.lives; falls.push(st.kills); }
    while (st.pending) { Sim.take(bot.choose(Sim.offer())); cards++; } if (st.final === 1) Sim.judge(r % 2 === 0);
    while (mi < MARKS.length && st.kills >= MARKS[mi]) reach[mi++].push([st.t, st.lv]);
  }
  const st = Sim.st; all.push({ k: st.kills, t: st.t, won: st.won }); const tot = Object.values(st.dmg).reduce((a, b) => a + b, 0);
  for (const k in st.dmg) (use[k] = use[k] || []).push((st.dmg[k] / tot) * 100);
  console.log(`${st.won ? '通关' : '倒下'} ${String(st.kills).padStart(5)} 只 ${(st.t / 60).toFixed(1)} 分 Lv${st.lv} 选卡${cards} 一棒${st.best} 峰值${peak} 魔头用时[${boss}] 拔毛@[${falls}] ${Object.entries(st.skills).map(([k, v]) => k + v).join(' ')} | ${((performance.now() - t0) / n).toFixed(2)}ms`);
}
const med = (a) => a.slice().sort((x, y) => x - y)[a.length >> 1];
console.log(`\n通关 ${all.filter((x) => x.won).length}/${runs}  击杀中位 ${med(all.map((x) => x.k))}  时长中位 ${(med(all.map((x) => x.t)) / 60).toFixed(1)} 分`);
console.log('进度（中位秒数/等级）：', MARKS.map((m, i) => reach[i].length ? `${m}:${med(reach[i].map((x) => x[0])).toFixed(0)}s/Lv${med(reach[i].map((x) => x[1]))}` : `${m}:-`).join('  '));
console.log('伤害占比%：', Object.entries(use).map(([k, v]) => `${k} ${(v.reduce((a, b) => a + b, 0) / v.length).toFixed(0)}(${v.length}局)`).join('  '));
