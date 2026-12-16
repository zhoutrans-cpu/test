// 二十张运单。坐标系 1600×900，y 向下；质量 m 的单位是 1e6（μ = m×1e6）。
// 评级线和参考路线不手填：由 tools/solve.mjs 跑出来写进 solved.js。
import { SOLVED } from './solved.js';

const TAU = Math.PI * 2;
const rnd = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

const planet = (name, x, y, r, m, style, o = {}) => ({ kind: 'planet', name, x, y, r, mu: m * 1e6, style, ...o });
const target = (name, x, y, r, m, style, o = {}) => planet(name, x, y, r, m, style, { target: true, ...o });
const moon = (name, around, orbit, period, phase, r, m, style, o = {}) => ({ kind: 'moon', name, around, orbit, period, phase, r, mu: m * 1e6, style, ...o });
const hole = (name, x, y, m, r = 28) => ({ kind: 'hole', name, x, y, r, mu: m * 1e6, style: 'hole' });
const rock = (x, y, r = 14) => ({ kind: 'rock', x, y, r });
const wind = (x, y, w, h, ax, ay, name = '') => ({ kind: 'wind', x, y, w, h, ax, ay, name });
const gate = (ax, ay, bx, by) => ({ kind: 'gate', a: [ax, ay], b: [bx, by] });
const pick = (name, glyph, x, y) => ({ kind: 'pick', name, glyph, x, y });

/** 一排乱石，从 (x0,y0) 到 (x1,y1)。 */
function wall(x0, y0, x1, y1, r = 14, seed = 1) {
  const R = rnd(seed * 977 + 13), len = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.round(len / (r * 1.75)));
  const out = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n, rr = r * (0.82 + R() * 0.36);
    out.push(rock(Math.round(x0 + (x1 - x0) * u + (R() - 0.5) * r * 0.5), Math.round(y0 + (y1 - y0) * u + (R() - 0.5) * r * 0.5), Math.round(rr)));
  }
  return out;
}
/** 一圈（或一段弧）不动的乱石，角度用度。 */
function arc(cx, cy, R0, a0, a1, r = 14, seed = 1) {
  const R = rnd(seed * 613 + 7), span = ((a1 - a0) * Math.PI) / 180, n = Math.max(1, Math.round((Math.abs(span) * R0) / (r * 1.8)));
  const out = [], full = Math.abs(a1 - a0) >= 360;
  for (let i = 0; i < (full ? n : n + 1); i++) {
    const a = (a0 * Math.PI) / 180 + (span * i) / n;
    out.push(rock(Math.round(cx + Math.cos(a) * R0), Math.round(cy + Math.sin(a) * R0), Math.round(r * (0.85 + R() * 0.3))));
  }
  return out;
}
/** 绕着某颗星转的一段石环（留个缺口）。 */
function spin(around, R0, a0, a1, period, r = 13) {
  const span = ((a1 - a0) * Math.PI) / 180, n = Math.max(1, Math.round((Math.abs(span) * R0) / (r * 1.9)));
  const out = [];
  for (let i = 0; i <= n; i++) out.push({ kind: 'rock', around, orbit: R0, period, phase: (a0 * Math.PI) / 180 + (span * i) / n, r });
  return out;
}

export const CHAPTERS = [
  { no: '第一程', name: '出山' },
  { no: '第二程', name: '过河' },
  { no: '第三程', name: '闯关' },
  { no: '第四程', name: '取经' },
];

export const DEFS = [
  // ───────── 第一程 · 出山 ─────────
  {
    id: 'first', name: '头一单', from: '花果山驿', to: '傲来国', item: '蟠桃一筐',
    note: '按住屏幕往后拉，像拉弹弓。松手，云就出去了。',
    start: [230, 500], preview: 1300,
    items: [target('傲来国', 1270, 400, 54, 2.2, 'jade')],
  },
  {
    id: 'detour', name: '绕山', from: '傲来国', to: '高老庄', item: '喜帖一封',
    note: '直着走要撞五行山。往旁边偏一点，让它把你拽回来。',
    start: [200, 450], preview: 760,
    items: [planet('五行山', 800, 450, 66, 5.5, 'ink'), target('高老庄', 1400, 450, 46, 1.6, 'earth')],
  },
  {
    id: 'twins', name: '过门', from: '高老庄', to: '观音院', item: '袈裟一领',
    note: '拉得越满越费仙气，飞得越久也越费。剩下的过了刻痕，才有蟠桃。',
    start: [190, 560],
    items: [planet('黄风岭', 800, 215, 60, 4.5, 'sand'), planet('黑风山', 800, 705, 60, 4.5, 'ink'), target('观音院', 1410, 330, 44, 1.5, 'jade')],
  },
  {
    id: 'flip', name: '翻个筋斗', from: '观音院', to: '流沙河', item: '避水珠',
    note: '飞到半路再按住屏幕：时间停住，再拉一次，就是一个筋斗。',
    start: [200, 720],
    items: [...wall(760, 400, 760, 1080, 15, 4), target('流沙河', 1300, 640, 50, 1.8, 'ice')],
  },
  {
    id: 'weave', name: '左右逢源', from: '流沙河', to: '宝象国', item: '家书一封',
    note: '先让白虎岭拽一把，再让波月洞拽回来。',
    start: [170, 190],
    items: [planet('白虎岭', 610, 400, 58, 5, 'bone'), planet('波月洞', 1050, 500, 58, 5, 'ink'), target('宝象国', 1440, 740, 44, 1.5, 'earth')],
  },
  // ───────── 第二程 · 过河 ─────────
  {
    id: 'dog', name: '天狗挡道', from: '宝象国', to: '平顶山', item: '紫金葫芦',
    note: '月亮不等人。预览线尽头的虚影，是你飞到时它的位置。',
    start: [300, 450], preview: 900,
    items: [target('平顶山', 1240, 450, 46, 2.4, 'earth', { id: 't' }), moon('天狗', 't', 112, 16, 1.18, 28, 0.25, 'moon')],
  },
  {
    id: 'reef', name: '乱石滩', from: '平顶山', to: '乌鸡国', item: '白玉圭',
    note: '石头没有引力，可碰一下就碎。缺口后面那颗星会帮你拐弯。',
    start: [180, 460],
    items: [...wall(700, -60, 850, 370, 15, 7), ...wall(885, 480, 1000, 960, 15, 8), planet('号山', 1090, 610, 52, 4, 'ink'), target('乌鸡国', 1430, 520, 44, 1.5, 'rose')],
  },
  {
    id: 'moon', name: '月宫急件', from: '乌鸡国', to: '广寒宫', item: '桂花酒一坛',
    note: '收件的在月亮上，月亮在转。瞄它将要到的地方。',
    start: [200, 660], preview: 800,
    items: [planet('太阴星', 1050, 430, 78, 8, 'ice', { id: 'g', ring: true }), moon('广寒宫', 'g', 235, 10, 2.2, 28, 0.5, 'moon', { target: true })],
  },
  {
    id: 'fruit', name: '人参果', from: '五庄观', to: '车迟国', depot: '广寒宫', item: '人参果两枚',
    note: '先穿过取件圈，把果子带上，再去送。空着手到可不算。',
    start: [200, 740],
    items: [pick('五庄观', '果', 700, 250), planet('万寿山', 820, 520, 62, 5.5, 'jade'), target('车迟国', 1400, 690, 46, 1.6, 'earth')],
  },
  {
    id: 'uturn', name: '回头是岸', from: '车迟国', to: '陈家庄', item: '童男童女的年画',
    note: '拉轻一点。飞得慢，通天河自己会把你甩回来。',
    start: [520, 210],
    items: [...wall(-60, 455, 980, 455, 15, 10), planet('通天河', 1260, 455, 62, 7, 'ice'), target('陈家庄', 520, 700, 46, 1.4, 'earth')],
  },
  // ───────── 第三程 · 闯关 ─────────
  {
    id: 'fire', name: '火焰山', from: '陈家庄', to: '翠云山', item: '借扇的拜帖',
    note: '火焰山不拽人，它往外推。朝它飞过去，让它把你弹上来。',
    start: [200, 330],
    items: [...wall(820, -180, 820, 470, 15, 11), planet('火焰山', 980, 770, 66, -5, 'fire'), target('翠云山', 1400, 260, 46, 1.6, 'jade')],
  },
  {
    id: 'fan', name: '芭蕉扇', from: '翠云山', to: '祭赛国', item: '芭蕉扇（已用过）',
    note: '罗刹女在练扇子。进了风里，路是歪的，出发前就把它算进去。',
    start: [180, 300],
    items: [wind(520, -160, 300, 1220, 0, -150, '扇风'), wind(980, -160, 260, 1220, 0, 170, '回风'), ...wall(900, -180, 900, 330, 15, 12), ...wall(900, 560, 900, 1080, 15, 14), target('祭赛国', 1430, 600, 46, 1.6, 'sand')],
  },
  {
    id: 'hole', name: '黑风洞', from: '祭赛国', to: '朱紫国', item: '乌金丹',
    note: '黑风洞什么都吞，别离太近。可擦着它走，一个急弯不花一点仙气。',
    start: [200, 250],
    items: [hole('黑风洞', 900, 380, 16, 30), ...wall(240, 520, 640, 520, 15, 13), target('朱紫国', 700, 790, 46, 1.6, 'rose')],
  },
  {
    id: 'cymbal', name: '金铙', from: '朱紫国', to: '小雷音寺', item: '降魔杵',
    note: '黄眉怪的金铙转个不停，只留一道缝。看预览线尽头的虚影，调快慢，让缝正好转到面前。',
    start: [300, 450], preview: 860,
    items: [target('小雷音寺', 1180, 450, 48, 2.2, 'gold', { id: 't' }), ...spin('t', 150, 50, 330, 9)],
  },
  {
    id: 'lions', name: '狮驼岭', from: '小雷音寺', to: '狮驼城', item: '劝降书',
    note: '三个魔头，三股力气。绕过青狮，再从白象和大鹏中间钻过去。',
    start: [180, 450],
    items: [planet('青狮', 700, 450, 54, 5, 'jade'), planet('白象', 1010, 215, 50, 4.5, 'bone'), planet('大鹏', 1010, 685, 50, 4.5, 'gold'), target('狮驼城', 1400, 450, 40, 1.2, 'ink')],
  },
  // ───────── 第四程 · 取经 ─────────
  {
    id: 'pit', name: '无底洞', from: '狮驼城', to: '陷空山', item: '照妖镜',
    note: '陷空山叫石头围死了。钻进这头的洞，从那头出来，方向和快慢都不变。',
    start: [200, 640],
    items: [target('陷空山', 1270, 330, 44, 1.6, 'ink'), ...arc(1270, 330, 140, 0, 360, 14, 16), gate(640, 300, 1180, 330), planet('镇海寺', 420, 250, 46, 3, 'sand')],
  },
  {
    id: 'both', name: '两头跑', from: '金平府', to: '玉华州', depot: '陷空山', item: '金箍棒的图样、九齿钉耙的图样',
    note: '两样都得取。绕着豹头山兜一圈，顺路。',
    start: [240, 450],
    items: [pick('金平府', '棒', 760, 180), pick('青龙山', '耙', 760, 720), planet('豹头山', 990, 450, 58, 7, 'bone'), target('玉华州', 330, 800, 46, 1.6, 'earth')],
  },
  {
    id: 'river', name: '通天河', from: '玉华州', to: '灵感庙', item: '老鼋的口信',
    note: '河水往下冲。逆着它多瞄一点，过了河再翻筋斗也不迟。',
    start: [180, 700],
    items: [wind(560, -160, 400, 1220, 0, 130, '通天河水'), rock(690, 430, 18), rock(830, 330, 16), rock(900, 560, 17), planet('老鼋', 760, 800, 46, 4, 'jade'), target('灵感庙', 1400, 250, 46, 1.6, 'ice')],
  },
  {
    id: 'chain', name: '连环洞', from: '灵感庙', to: '天竺国', item: '通关文牒',
    note: '两对洞，一对接一对。进洞的方向，就是出洞的方向。',
    start: [200, 200],
    items: [gate(500, 700, 1100, 200), gate(1350, 650, 790, 470), target('天竺国', 900, 660, 44, 1.6, 'rose'), ...arc(880, 560, 190, 0, 360, 14, 19)],
  },
  {
    id: 'sutra', name: '取真经', from: '灵山', to: '长安', depot: '天竺国', item: '真经五千零四十八卷',
    note: '最后一单。绕到灵山背后取经，再一路送回长安。',
    start: [240, 720],
    items: [...wall(300, 455, 1000, 455, 15, 20), planet('灵山', 1290, 455, 60, 7, 'gold', { id: 'l' }), pick('雷音寺', '经', 1440, 455), moon('韦陀', 'l', 250, 9, 0.5, 20, 0.2, 'moon'), target('长安', 300, 210, 50, 1.6, 'tang')],
  },
];

/** 运行时用的关卡：定义 + 求解器算出的评级线与参考路线。 */
export const LEVELS = DEFS.map((d, i) => {
  const s = SOLVED[d.id] || {};
  const fuel = d.fuel || s.fuel || 1000;
  return { ...d, fuel, index: i, chapter: Math.floor(i / 5), par: s.par || [Math.round(fuel * 0.5), Math.round(fuel * 0.66)], sol: s.sol || null };
});
