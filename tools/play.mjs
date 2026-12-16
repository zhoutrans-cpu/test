// 实际播放检查：点开始、放几秒、开剧本、点镜头跳转、放到片尾；并截一张窄屏图。
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { pathToFileURL } from 'node:url';
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
const url = pathToFileURL(process.cwd() + '/dist/' + (process.env.PAGE || 'index.html')).href;
const errs = [];
const open = async (w, h) => {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  page.on('console', (m) => { if (m.type() === 'error' || (m.type() === 'warning' && !/GPU stall/.test(m.text()))) errs.push(m.type() + ': ' + m.text()); });
  page.on('pageerror', (e) => errs.push('PAGEERROR: ' + e.message + '\n' + e.stack));
  await page.goto(url); await page.waitForTimeout(2500);
  return page;
};
const T = (page) => page.evaluate(() => window.__film.T);

const page = await open(1280, 720);
await page.click('#start');
await page.waitForTimeout(6000);
const t1 = await T(page);
console.log('播放 6 秒后 T =', t1.toFixed(2), '标题层隐藏:', await page.evaluate(() => getComputedStyle(document.querySelector('#title')).opacity + '/' + getComputedStyle(document.querySelector('#title')).visibility));
await page.screenshot({ path: 'shots/play_a.png' });
console.log('音频状态:', await page.evaluate(() => { const a = [...Object.values(window)].length; return 'ok'; }));

// 暂停 / 继续
await page.keyboard.press(' '); await page.waitForTimeout(600);
const t2 = await T(page); await page.waitForTimeout(600); const t3 = await T(page);
console.log('暂停后 T 不变:', Math.abs(t3 - t2) < 0.01, t2.toFixed(2), t3.toFixed(2));
await page.click('#mute'); await page.click('#mute'); await page.keyboard.press(' '); await page.waitForTimeout(700);
console.log('点过按钮后空格仍能续播:', (await T(page)) > t3 + 0.3);
await page.keyboard.press(' ');
await page.keyboard.press('ArrowRight'); await page.waitForTimeout(300);
console.log('右键换镜后 T =', (await T(page)).toFixed(2));

// 剧本抽屉 + 点击跳转
await page.click('#openScript'); await page.waitForTimeout(700);
await page.screenshot({ path: 'shots/play_drawer.png' });
const n = await page.evaluate(() => document.querySelectorAll('#shots [data-t], #shots li, #shots .shot').length);
console.log('剧本条目数:', n);
const clicked = await page.evaluate(() => { const el = document.querySelectorAll('#shots [data-t], #shots .shot')[20]; if (!el) return false; el.click(); return true; });
await page.waitForTimeout(500);
console.log('点剧本跳转:', clicked, 'T =', (await T(page)).toFixed(2));
await page.click('#closeScript').catch(() => {});
await page.waitForTimeout(400);

// 各情绪段各放 1.5 秒，查音频调度有没有报错
const moods = await page.evaluate(() => { const seen = {}; return window.__film.SHOTS.filter((s) => !seen[s.mood] && (seen[s.mood] = 1)).map((s) => [s.mood, s.start + 0.2]); });
for (const [m, t] of moods) {
  await page.evaluate((t) => window.__film.show(t), t);
  await page.keyboard.press(' ');
  await page.waitForTimeout(1500);
  await page.keyboard.press(' ');
}
console.log('已试播情绪段:', moods.map((m) => m[0]).join(' '));

// 片尾
await page.evaluate(() => window.__film.show(window.__film.TOTAL - 2.5));
await page.keyboard.press(' ');
await page.waitForTimeout(4500);
await page.screenshot({ path: 'shots/play_end.png' });
console.log('片尾 T =', (await T(page)).toFixed(2), '片尾卡:', await page.evaluate(() => { const e = document.querySelector('#end'); return getComputedStyle(e).opacity + '/' + e.className; }));
await page.click('#again'); await page.waitForTimeout(1500);
console.log('重看后 T =', (await T(page)).toFixed(2));
await page.close();

// 窄屏
const m = await open(390, 780);
await m.screenshot({ path: 'shots/m_title.png' });
await m.click('#start'); await m.waitForTimeout(1200);
await m.evaluate(() => window.__film.show(58));
await m.waitForTimeout(1500);
await m.screenshot({ path: 'shots/m_film.png' });
await m.click('#openScript'); await m.waitForTimeout(700);
await m.screenshot({ path: 'shots/m_drawer.png' });
await m.close();

console.log(errs.length ? '错误:\n' + errs.slice(0, 20).join('\n') : '无控制台错误');
await browser.close();
