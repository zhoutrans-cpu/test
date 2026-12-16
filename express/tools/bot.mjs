// 即兴玩家：只看得见预览线（和真人一样长），哪条线的尽头离目标近就往哪拉，
// 眼看要撞、要飞丢、或者越飞越远时，再翻一个筋斗修正。
// 用来检验每一关不照参考路线、不靠背板，是否也能凭临场修正送到。
//   node tools/bot.mjs          全部关卡，三种脾气各跑一遍
//   node tools/bot.mjs 4 7      只跑第 4、7 单
import { LEVELS } from '../src/levels.js';
import { compile, newState, burn, step, preview, bodyAt, EV, DV_MAX } from '../src/physics.js';

const only = process.argv.slice(2).filter((a) => /^\d+$/.test(a)).map((a) => +a - 1);
const PTS = new Float32Array(800), TMP = newState({ sx: 0, sy: 0, fuel: 0 }), GP = { x: 0, y: 0 };
const D2R = Math.PI / 180;
const bits = (n) => { let c = 0; while (n) { c += n & 1; n >>= 1; } return c; };
const NAMES = { 1: '撞', 2: '送达', 3: '飞丢', 4: '气尽', 5: '空手', 9: '超时' };

// 三种脾气：省着用的、一般的、大手大脚的
const KINDS = [
  { name: '省', kCost: 1.0, margin: 40, every: 96, da: 5, off: 0 },
  { name: '中', kCost: 0.6, margin: 30, every: 72, da: 6, off: 2 },
  { name: '莽', kCost: 0.3, margin: 20, every: 48, da: 8, off: 3 },
];

/** 这一拉的预览线好不好：能送到最好，出事最差，否则看线头离目标多远。 */
function rate(w, s, dvx, dvy, P) {
  const cost = Math.hypot(dvx, dvy);
  if (cost > s.fuel - 1) return Infinity;
  const pv = preview(w, s, dvx, dvy, w.preview, PTS, TMP);
  if (pv.ev === EV.DELIVER) return -1e6 + cost;
  if (pv.ev) return 1e6;
  let d;
  if (pv.picked !== w.allPicked) { let k = 0; while (pv.picked & (1 << k)) k++; d = Math.hypot(w.picks[k].x - pv.x, w.picks[k].y - pv.y); }
  else { bodyAt(w.target, pv.t, GP); d = Math.hypot(GP.x - pv.x, GP.y - pv.y) - w.target.r; }
  return d + cost * P.kCost - bits(pv.picked) * 3000;
}

function best(w, s, P, mags, base) {
  let bs = base, dv = null;
  for (let a = P.off; a < 360; a += P.da) {
    const c = Math.cos(a * D2R), sn = Math.sin(a * D2R);
    for (const m of mags) {
      const r = rate(w, s, c * m, sn * m, P);
      if (r < bs) { bs = r; dv = [c * m, sn * m]; }
    }
  }
  return dv;
}

function play(L, P) {
  const w = compile(L), s = newState(w);
  const dv0 = best(w, s, P, [70, 120, 170, 220, 270, 320, 370, 420], Infinity);
  if (!dv0) return { ev: 9, used: 0, flips: 0 };
  burn(s, dv0[0], dv0[1]);
  let ev = 0, flips = 0, next = P.every;
  while (!ev && s.n < 24000) {
    if (s.n >= next) {
      next = s.n + P.every;
      const base = rate(w, s, 0, 0, P);
      if (base > -1e5) {
        // 线头出事，或者线头比现在还远：考虑修正
        let cur;
        if (s.picked !== w.allPicked) { let k = 0; while (s.picked & (1 << k)) k++; cur = Math.hypot(w.picks[k].x - s.x, w.picks[k].y - s.y); }
        else { bodyAt(w.target, s.t, GP); cur = Math.hypot(GP.x - s.x, GP.y - s.y) - w.target.r; }
        const away = base >= 1e6 || base + bits(s.picked) * 3000 > cur;
        if (away) {
          const dv = best(w, s, P, [30, 60, 100, 150, 220, 300], base - P.margin);
          if (dv) { burn(s, dv[0], dv[1]); flips++; }
        }
      }
    }
    ev = step(w, s);
  }
  return { ev: ev || 9, used: w.fuel - s.fuel, flips };
}

let wins = 0, total = 0;
const perKind = KINDS.map(() => 0);
for (const L of LEVELS) {
  if (only.length && !only.includes(L.index)) continue;
  let line = `${String(L.index + 1).padStart(2)} ${L.name.padEnd(5, '　')} 满${String(L.fuel).padStart(4)} 线${String(L.par[0]).padStart(4)}/${String(L.par[1]).padStart(4)} `, any = false;
  KINDS.forEach((P, k) => {
    const r = play(L, P), ok = r.ev === EV.DELIVER;
    const stars = !ok ? 0 : r.used <= L.par[0] ? 3 : r.used <= L.par[1] ? 2 : 1;
    if (ok) { any = true; perKind[k]++; }
    line += `  ${P.name}:${ok ? `${'桃'.repeat(stars)}${' '.repeat((3 - stars) * 2)} 耗${String(Math.round(r.used)).padStart(4)} 斗${r.flips}` : `✗${NAMES[r.ev].padEnd(3, '　')}     斗${r.flips}`}`;
  });
  total++; if (any) wins++;
  console.log(line + (any ? '' : '   ← 三种都没送到'));
}
console.log(`即兴能送到的关卡 ${wins}/${total}；各脾气送到 ${KINDS.map((P, k) => P.name + perKind[k]).join(' ')}`);
