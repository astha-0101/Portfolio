// usage: node scripts/shot.cjs <url> <out.png> [w] [h] [extraWaitMs] [scrollY]
const { chromium } = require('playwright');
(async () => {
  const [url, out, w = 1280, h = 720, wait = 1500, scrollY = 0] = process.argv.slice(2);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1 });
  p.on('console', m => { const t = m.text(); if (!/GPU stall|vite|Download the React/.test(t)) console.log('[console]', m.type(), t.slice(0, 300)); });
  p.on('pageerror', e => console.log('[pageerror]', e.message.slice(0, 500)));
  await p.goto(url, { waitUntil: 'load' });
  try { await p.waitForFunction('window.__introDone', null, { timeout: 120000 }); } catch (e) { console.log('timeout waiting __introDone'); }
  if (+scrollY) { await p.evaluate((y) => window.scrollTo(0, y), +scrollY); }
  await p.waitForTimeout(+wait);
  await p.screenshot({ path: out });
  await b.close();
})();
