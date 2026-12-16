// 自动测试：在真浏览器里把二十单的参考路线各跑一遍，再用真实的鼠标拖拽送一单。
//   node tools/test.mjs
import { createRequire } from 'node:module';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { LEVELS } from '../src/levels.js';
import { compile, fly, EV } from '../src/physics.js';
const { chromium } = createRequire(import.meta.url)('playwright');
const url = pathToFileURL(fileURLToPath(new URL('../dist/index.html', import.meta.url))).href;
const browser = await chromium.launch({ proxy: process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY } : undefined });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
const errs = [];
page.on('console', (m) => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
page.on('pageerror', (e) => errs.push('PAGEERROR: ' + e.message + '\n' + e.stack));
await page.goto(url);
await page.waitForFunction(() => !!window.__game);
let bad = 0;
const fail = (m) => { bad++; console.log('  ✗ ' + m); };

// 一、二十单的参考路线：浏览器里的结果要和 Node 里算的一模一样
for (const L of LEVELS) {
  const want = fly(compile(L), L.sol);
  const got = await page.evaluate((i) => { const g = window.__game; g.startLevel(i); return g.play(g.LEVELS[i].sol); }, L.index);
  const stars = want.used <= L.par[0] ? 3 : want.used <= L.par[1] ? 2 : 1;
  const ok = want.ev === EV.DELIVER && got.mode === 'won' && Math.abs(got.used - want.used) < 1e-6 && got.stars === 3 && stars === 3;
  console.log(`${ok ? '✓' : '✗'} ${String(L.index + 1).padStart(2)} ${L.name}  耗${got.used.toFixed(1)} / 三桃线${L.par[0]} / 满${L.fuel}  ${got.t.toFixed(1)}s  筋斗${got.flips}  ${got.mode}`);
  if (!ok) fail(`第${L.index + 1}单 浏览器 ${JSON.stringify(got)} ≠ Node ${want.ev} ${want.used}`);
}

// 二、真的用鼠标拖一次：头一单，按参考力度反向拉
await page.evaluate(() => { localStorage.clear(); });
await page.reload(); await page.waitForFunction(() => !!window.__game);
await page.click('#start');
await page.waitForTimeout(400);
const d = await page.evaluate(() => { const g = window.__game; return { drag: g.dragFor(...g.LEVELS[0].sol.dv), mode: g.G.mode, screen: g.G.screen }; });
if (d.screen !== 'play' || d.mode !== 'aim') fail('点了开始派送，没进到瞄准状态：' + JSON.stringify(d));
await page.mouse.move(640, 400); await page.mouse.down();
await page.mouse.move(640 + d.drag[0] / 2, 400 + d.drag[1] / 2, { steps: 4 });
await page.mouse.move(640 + d.drag[0], 400 + d.drag[1], { steps: 4 });
await page.waitForTimeout(120);
const aim = await page.evaluate(() => { const a = window.__game.G.aim; return a && { ok: a.ok, ev: a.pv && a.pv.ev, cost: a.cost, ghost: a.ghost }; });
if (!aim || !aim.ok || aim.ghost) fail('拖拽时没有出现瞄准线：' + JSON.stringify(aim)); else console.log(`✓ 拖拽瞄准：预览结局 ${aim.ev}（2=送达），耗 ${aim.cost.toFixed(0)}`);
await page.mouse.up();
const flying = await page.evaluate(() => window.__game.G.mode);
if (flying !== 'fly') fail('松手后没有起飞：' + flying);
// 飞行中按住再松开（不拖动）应当只是暂停一下，不扣仙气
await page.waitForTimeout(500);
const f0 = await page.evaluate(() => window.__game.G.s.fuel);
await page.mouse.down(); await page.waitForTimeout(150);
const held = await page.evaluate(() => ({ mode: window.__game.G.mode, still: document.body.classList.contains('still') }));
await page.mouse.up();
const f1 = await page.evaluate(() => ({ fuel: window.__game.G.s.fuel, mode: window.__game.G.mode }));
if (held.mode !== 'plan' || !held.still) fail('飞行中按住没有停住时间：' + JSON.stringify(held));
if (f1.mode !== 'fly' || f0 - f1.fuel > 12) fail('原地松手不该扣仙气：' + (f0 - f1.fuel));
else console.log('✓ 飞行中按住即停，原地松手不扣仙气');
await page.keyboard.down('Space');
await page.waitForFunction(() => window.__game.G.mode === 'won' || window.__game.G.mode === 'aim' || window.__game.G.mode === 'dead', null, { timeout: 15000 });
await page.keyboard.up('Space');
await page.waitForSelector('#bill:not([hidden])', { timeout: 4000 }).catch(() => fail('没有弹出签收运单'));
await page.waitForTimeout(1600);
const bill = await page.evaluate(() => ({ used: document.getElementById('bUsed').textContent, peaches: document.querySelectorAll('#bPeaches .peach.in:not(.off)').length, stamp: document.getElementById('bStamp').classList.contains('in'), saved: JSON.parse(localStorage.getItem('jindouyun-express-v1') || '{}') }));
console.log(`${bill.peaches >= 1 && bill.stamp ? '✓' : '✗'} 鼠标送达头一单：耗 ${bill.used}，蟠桃 ${bill.peaches}，盖章 ${bill.stamp}，存档 ${JSON.stringify(bill.saved.stars)}`);
if (!(bill.peaches >= 1 && bill.stamp && bill.saved.stars && bill.saved.stars.first >= 1)) fail('签收运单不对');
// 下一单、运单簿、失败后自动重来
await page.click('#next'); await page.waitForTimeout(200);
const l2 = await page.evaluate(() => ({ li: window.__game.G.li, mode: window.__game.G.mode }));
if (l2.li !== 1 || l2.mode !== 'aim') fail('下一单没进到第二单：' + JSON.stringify(l2));
await page.mouse.move(700, 360); await page.mouse.down(); await page.mouse.move(520, 360, { steps: 5 }); await page.mouse.up(); // 直着撞五行山
await page.waitForFunction(() => window.__game.G.mode === 'dead', null, { timeout: 15000 }).catch(() => fail('直射五行山居然没撞上'));
const msg = await page.evaluate(() => document.getElementById('toast').textContent);
await page.waitForFunction(() => window.__game.G.mode === 'aim', null, { timeout: 3000 }).catch(() => fail('失败后没有自动回到驿站'));
console.log(`✓ 撞山提示「${msg}」，随后自动回到驿站`);
await page.click('#bBook'); await page.waitForTimeout(150);
const book = await page.evaluate(() => ({ n: document.querySelectorAll('.stub').length, open: document.querySelectorAll('.stub:not(:disabled)').length }));
console.log(`${book.n === 20 ? '✓' : '✗'} 运单簿 ${book.n} 张，已开放 ${book.open} 张`);
if (book.n !== 20 || book.open !== 3) fail('运单簿解锁数不对：' + JSON.stringify(book));

// 三、真鼠标半路翻一个筋斗：时间停住，扣的仙气等于这一拉的力度
await page.click('#closeBook'); await page.evaluate(() => window.__game.startLevel(0)); await page.waitForTimeout(300);
{
  const dr = await page.evaluate(() => window.__game.dragFor(...window.__game.LEVELS[0].sol.dv));
  await page.mouse.move(640, 400); await page.mouse.down(); await page.mouse.move(640 + dr[0], 400 + dr[1], { steps: 5 }); await page.mouse.up();
  await page.waitForTimeout(400);
  await page.mouse.move(600, 300); await page.mouse.down(); await page.mouse.move(600, 360, { steps: 4 }); // 往下拉 → 往上发力
  await page.waitForTimeout(100);
  const mid = await page.evaluate(() => { const g = window.__game.G, a = g.aim; return { mode: g.mode, ok: !!(a && a.ok), cost: a && a.cost, dvy: a && a.dvy, fuel: g.s.fuel, n: g.s.n }; });
  await page.waitForTimeout(250);
  const n2 = await page.evaluate(() => window.__game.G.s.n);
  await page.mouse.up();
  const aft = await page.evaluate(() => { const g = window.__game.G; return { mode: g.mode, fuel: g.s.fuel, flips: g.flips, burns: g.rec.burns.length }; });
  const spent = mid.fuel - aft.fuel;
  if (mid.mode !== 'plan' || !mid.ok || n2 !== mid.n) fail('半路按住拖动时时间没停住：' + JSON.stringify({ mid, n2 }));
  else if (aft.flips !== 1 || aft.burns !== 1 || !(mid.dvy < 0) || Math.abs(spent - mid.cost) > 4) fail('筋斗的结算不对：' + JSON.stringify({ mid, aft, spent }));
  else console.log(`✓ 真鼠标翻筋斗：时间停住，扣仙气 ${spent.toFixed(0)}（这一拉的力度 ${mid.cost.toFixed(0)}）`);
}

// 三点五、指路是个开关：打开后重来也还在，再点一次收起；改窗口大小星图跟着转向
{
  await page.evaluate(() => window.__game.startLevel(3)); await page.waitForTimeout(200);
  await page.click('#bHint'); await page.waitForTimeout(500);
  const h1 = await page.evaluate(() => { const h = window.__game.G.hint; return h && { n: h.path.length, marks: h.marks.length, a: h.a, pressed: document.getElementById('bHint').getAttribute('aria-pressed') }; });
  await page.keyboard.press('r'); await page.waitForTimeout(200);
  const h2 = await page.evaluate(() => !!window.__game.G.hint);
  await page.click('#bHint'); await page.waitForTimeout(700);
  const h3 = await page.evaluate(() => window.__game.G.hint);
  if (!h1 || h1.n < 100 || h1.marks !== 2 || h1.pressed !== 'true' || h1.a < 0.9 || !h2 || h3 !== null) fail('指路开关不对：' + JSON.stringify({ h1, h2, h3 }));
  else console.log('✓ 指路：打开后重来仍在，再点一次收起');
  const seen = [];
  for (const [w, h] of [[500, 800], [844, 390], [1280, 720]]) {
    await page.setViewportSize({ width: w, height: h }); await page.waitForTimeout(300);
    seen.push(await page.evaluate(() => { const g = window.__game, c = document.getElementById('cv'); return { rot: g.R.view.rot, fits: c.width >= innerWidth && c.height >= innerHeight, mode: g.G.mode }; }));
  }
  if (!seen[0].rot || seen[1].rot || seen[2].rot || seen.some((v) => !v.fits || v.mode !== 'aim')) fail('改窗口大小后不对：' + JSON.stringify(seen));
  else console.log('✓ 改窗口大小：竖屏转向、横屏转回，仍在瞄准状态');
}

// 四、手机竖屏：星图转九十度，用触屏拖一次头一单
{
  const phone = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  const pp = await phone.newPage();
  pp.on('console', (m) => { if (m.type() === 'error') errs.push('phone console: ' + m.text()); });
  pp.on('pageerror', (e) => errs.push('PHONE PAGEERROR: ' + e.message + '\n' + e.stack));
  await pp.goto(url); await pp.waitForFunction(() => !!window.__game);
  await pp.tap('#start'); await pp.waitForTimeout(500);
  const info = await pp.evaluate(() => { const g = window.__game; return { rot: g.R.view.rot, drag: g.dragFor(...g.LEVELS[0].sol.dv), mode: g.G.mode, audio: g.audio() }; });
  const cdp = await phone.newCDPSession(pp);
  const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }] });
  await touch('touchStart', 195, 520);
  for (let k = 1; k <= 6; k++) await touch('touchMove', 195 + (info.drag[0] * k) / 6, 520 + (info.drag[1] * k) / 6);
  await pp.waitForTimeout(150);
  const pa = await pp.evaluate(() => { const a = window.__game.G.aim; return a && { ok: a.ok, ev: a.pv && a.pv.ev, ghost: a.ghost }; });
  await touch('touchEnd', 0, 0);
  await pp.waitForFunction(() => window.__game.G.mode !== 'fly', null, { timeout: 20000 }).catch(() => {});
  const pm = await pp.evaluate(() => ({ mode: window.__game.G.mode, hudH: document.getElementById('hud').offsetHeight, over: document.documentElement.scrollWidth > innerWidth }));
  if (!info.rot) fail('竖屏时星图没有转向');
  if (!pa || !pa.ok || pa.ghost || pa.ev !== 2 || pm.mode !== 'won') fail('触屏拖拽没送到：' + JSON.stringify({ info, pa, pm }));
  else console.log(`✓ 手机竖屏（星图已转向）触屏拖拽送达；抬头高 ${pm.hudH}px，声音 ${info.audio}`);
  if (pm.hudH > 110 || pm.over) fail('手机上的抬头排版不对：' + JSON.stringify(pm));
  await phone.close();
}

console.log(errs.length ? '控制台报错：\n' + [...new Set(errs)].join('\n') : '控制台没有报错');
if (errs.length) bad++;
await browser.close();
console.log(bad ? `\n${bad} 项没过` : '\n全部通过');
process.exit(bad ? 1 : 0);
