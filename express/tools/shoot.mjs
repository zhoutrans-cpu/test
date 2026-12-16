// 截图看画面：node tools/shoot.mjs [场景...]
//   场景：title aim fly bill book phone land mid sheet（不写就全拍）
import { createRequire } from 'node:module';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { mkdirSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const url = pathToFileURL(fileURLToPath(new URL('../dist/index.html', import.meta.url))).href;
const want = process.argv.slice(2);
const on = (k) => !want.length || want.includes(k);
const OUT = fileURLToPath(new URL('../shots/', import.meta.url)); // 不管从哪个目录运行，都存到 express/shots/
mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ proxy: process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY } : undefined });
const errs = [];
async function open(w, h, extra = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, ...extra });
  const page = await ctx.newPage();
  page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  page.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message));
  await page.goto(url); await page.waitForFunction(() => !!window.__game);
  await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(900);
  return page;
}
const go = (page, i) => page.evaluate((i) => window.__game.startLevel(i), i);
/** 在第 i 单按参考路线的拉法拖住不放（frac<1 则只拉一部分）。 */
async function dragRef(page, i, cx, cy, frac = 1) {
  const d = await page.evaluate((i) => window.__game.dragFor(...window.__game.LEVELS[i].sol.dv), i);
  await page.mouse.move(cx, cy); await page.mouse.down(); await page.mouse.move(cx + d[0] * frac, cy + d[1] * frac, { steps: 6 }); await page.waitForTimeout(120);
}

if (on('title')) { const p = await open(1280, 720); await p.waitForTimeout(2500); await p.screenshot({ path: OUT + 'title.png' }); await p.close(); }
if (on('aim')) {
  const p = await open(1280, 720); await go(p, 1); await p.waitForTimeout(3200);
  await dragRef(p, 1, 700, 420); await p.screenshot({ path: OUT + 'aim.png' }); await p.close();
}
if (on('fly')) {
  const p = await open(1280, 720); await go(p, 9); await p.waitForTimeout(3000);
  await dragRef(p, 9, 640, 400); await p.mouse.up(); await p.keyboard.down('Space'); await p.waitForTimeout(1500); await p.keyboard.up('Space');
  await p.mouse.move(700, 300); await p.mouse.down(); await p.mouse.move(760, 330, { steps: 4 }); await p.waitForTimeout(150);
  await p.screenshot({ path: OUT + 'fly.png' }); await p.close();
}
if (on('bill')) {
  const p = await open(1280, 720); await go(p, 2); await p.waitForTimeout(500);
  await p.evaluate(() => window.__game.play(window.__game.LEVELS[2].sol)); await p.waitForTimeout(3200);
  await p.screenshot({ path: OUT + 'bill.png' }); await p.close();
}
if (on('book')) {
  const p = await open(1280, 720);
  await p.evaluate(() => { const g = window.__game; for (let i = 0; i < 7; i++) g.save.stars[g.LEVELS[i].id] = 1 + (i * 2) % 3; });
  await p.click('#openBook'); await p.waitForTimeout(400); await p.screenshot({ path: OUT + 'book.png' }); await p.close();
}
if (on('phone')) {
  const p = await open(390, 844, { deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  await p.waitForTimeout(1500); await p.screenshot({ path: OUT + 'phone-title.png' });
  await go(p, 4); await p.waitForTimeout(3200); await p.screenshot({ path: OUT + 'phone-play.png' });
  await p.evaluate(() => window.__game.play(window.__game.LEVELS[4].sol)); await p.waitForTimeout(3200); await p.screenshot({ path: OUT + 'phone-bill.png' });
  await p.close();
}
if (on('land')) { // 手机横屏：矮屏幕
  const p = await open(844, 390, { deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  await p.waitForTimeout(1200); await p.screenshot({ path: OUT + 'land-title.png' });
  await go(p, 11); await p.waitForTimeout(3200); await p.screenshot({ path: OUT + 'land-play.png' });
  await p.evaluate(() => window.__game.play(window.__game.LEVELS[11].sol)); await p.waitForTimeout(3200); await p.screenshot({ path: OUT + 'land-bill.png' });
  await p.evaluate(() => document.getElementById('toBook').click()); await p.waitForTimeout(500); await p.screenshot({ path: OUT + 'land-book.png' });
  await p.close();
}
if (on('mid')) { // 中等宽度：平板、小窗口、小手机横屏
  for (const [w, h, tag] of [[1024, 768, 'tab'], [667, 375, 'se'], [768, 1024, 'tabp']]) {
    const p = await open(w, h, { deviceScaleFactor: 1 });
    await p.waitForTimeout(900); await p.screenshot({ path: OUT + `${tag}-title.png` });
    await go(p, 16); await p.waitForTimeout(3200); await p.screenshot({ path: OUT + `${tag}-play.png` });
    await p.evaluate(() => window.__game.play(window.__game.LEVELS[16].sol)); await p.waitForTimeout(3200); await p.screenshot({ path: OUT + `${tag}-bill.png` });
    await p.close();
  }
}
if (on('sheet')) { // 二十单各拍一张，带上参考路线
  const p = await open(960, 540);
  for (let i = 0; i < 20; i++) {
    await go(p, i); await p.waitForTimeout(2900);
    await p.evaluate(() => document.getElementById('bHint').click()); await p.waitForTimeout(200);
    await p.screenshot({ path: OUT + `L${String(i + 1).padStart(2, '0')}.png` });
  }
  await p.close();
  // 拼成几张联系表
  const { writeFileSync } = await import('node:fs');
  for (let k = 0; k < 20; k += 6) {
    const cells = []; for (let i = k; i < Math.min(20, k + 6); i++) cells.push(`<img src="L${String(i + 1).padStart(2, '0')}.png" style="width:100%;display:block">`);
    writeFileSync(OUT + '_sheet.html', `<body style="margin:0;background:#222;display:grid;grid-template-columns:repeat(2,1fr);gap:4px">${cells.join('')}</body>`);
    const q = await (await browser.newContext({ viewport: { width: 1924, height: 1628 } })).newPage();
    await q.goto(pathToFileURL(OUT + '_sheet.html').href); await q.waitForTimeout(300);
    await q.screenshot({ path: OUT + `sheet${k / 6}.png` }); await q.close();
  }
}
console.log([...new Set(errs)].join('\n') || 'no console errors');
await browser.close();
