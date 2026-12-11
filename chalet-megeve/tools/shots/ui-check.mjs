// Controle van de interface met echte toetsen en knoppen: intro, wandelen, ruimtelijst, minimap,
// verdiepingen, doorsnede, orbit, licht, fotomodus, rondleiding, bediening, lift en de mobiele weergave.
// Gebruik: node tools/shots/ui-check.mjs [url] [outdir]
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium, devices } = require('playwright');
import fs from 'node:fs';
import path from 'node:path';

const url = process.argv[2] ?? 'http://localhost:5181/?q=laag';
const out = process.argv[3] ?? 'export/ui';
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-gpu-sandbox'] });
const report = [];

async function session(name, ctxOpts, steps) {
  const ctx = await browser.newContext(ctxOpts);
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(url, { waitUntil: 'load', timeout: 300000 });
  await page.waitForFunction(() => window.__ready === true, null, { timeout: 600000, polling: 500 });
  const frames = async (n = 4) => {
    const f0 = await page.evaluate(() => window.__api.frames());
    await page.waitForFunction((f) => window.__api.frames() >= f, f0 + n, { timeout: 300000, polling: 200 });
  };
  const snap = async (label) => {
    await frames();
    const st = await page.evaluate(() => window.__api.state());
    await page.screenshot({ path: path.join(out, `${name}-${label}.png`) });
    report.push(`${name} ${label}: nav=${st.nav} kamer=${st.lastRoom ?? '-'} rondleiding=${st.tourIndex ?? '-'} foto=${st.photo} fps=${st.fps}`);
  };
  await steps(page, snap, frames);
  if (errors.length) report.push(`${name} fouten: ${errors.slice(0, 5).join(' | ')}`);
  await ctx.close();
}

await session('desktop', { viewport: { width: 1280, height: 800 } }, async (page, snap) => {
  await snap('01-intro');
  await page.click('.cm-cta');
  await page.waitForTimeout(2500);
  await snap('02-start');
  await page.keyboard.down('w');
  await page.waitForTimeout(1800);
  await page.keyboard.up('w');
  await snap('03-wandelen');
  await page.keyboard.press('m');
  await page.waitForTimeout(800);
  await snap('04-ruimtelijst');
  await page.keyboard.press('m');
  await page.keyboard.press('2');
  await page.waitForTimeout(3500);
  await snap('05-verdieping-R1');
  await page.keyboard.press('l');
  await page.waitForTimeout(1200);
  await snap('06-licht-schemering');
  await page.keyboard.press('l');
  await page.waitForTimeout(1200);
  await snap('07-licht-nacht');
  await page.keyboard.press('l');
  await page.evaluate(() => window.__api.setNav('doorsnede'));
  await page.waitForTimeout(3500);
  await snap('08-doorsnede');
  await page.evaluate(() => window.__api.setNav('orbit'));
  await page.waitForTimeout(3500);
  await snap('09-orbit');
  await page.keyboard.press('h');
  await page.waitForTimeout(800);
  await snap('10-bediening');
  await page.keyboard.press('Escape');
  await page.keyboard.press('p');
  await page.waitForTimeout(1200);
  await snap('11-fotomodus');
  await page.keyboard.press('p');
  await page.keyboard.press('t');
  await page.waitForTimeout(4000);
  await snap('12-rondleiding');
  await page.keyboard.press('t');
  await page.evaluate(() => window.__api.goToRoom('RDC-Entrée'));
  await page.waitForTimeout(3000);
  await page.evaluate(() => window.__api.lift('R2'));
  await page.waitForTimeout(4000);
  await snap('13-lift-R2');
});

await session('mobiel', { ...devices['iPhone 13'] }, async (page, snap) => {
  await snap('01-intro');
  await page.tap('.cm-cta');
  await page.waitForTimeout(2500);
  await snap('02-start');
  const joy = await page.$('.cm-joy');
  report.push(`mobiel joystick zichtbaar: ${joy ? await joy.isVisible() : false}`);
});

console.log(report.join('\n'));
await browser.close();
