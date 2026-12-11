// Rondleidingsvideo: rendert beeld per beeld met vaste tijdstap (?vid=1) en zet ze met ffmpeg om naar MP4.
// Gebruik: node tools/shots/video.mjs [url] [uit.mp4] [fps]
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const url = process.argv[2] ?? 'http://localhost:5181/?shot=1&vid=1&q=laag';
const out = process.argv[3] ?? 'export/rondleiding.mp4';
const FPS = +(process.argv[4] ?? 20);
const W = +(process.env.W ?? 1280), H = +(process.env.H ?? 720);
const HOLD = +(process.env.HOLD ?? 4.5);
const MAXF = +(process.env.MAXF ?? 1e9);
const dir = process.env.FRAMES ?? path.join(path.dirname(out), 'frames');
fs.rmSync(dir, { recursive: true, force: true });
fs.mkdirSync(dir, { recursive: true });

const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-gpu-sandbox'] });
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
await page.goto(url, { waitUntil: 'load', timeout: 300000 });
await page.waitForFunction(() => window.__ready === true, null, { timeout: 600000, polling: 500 });
await page.evaluate(async () => { await window.__api.mode('schemering'); });
let n = 0;
const t0 = Date.now();
const shoot = async (k) => {
  for (let i = 0; i < k && n < MAXF; i++) {
    await page.evaluate((dt) => window.__api.step(dt), 1 / FPS);
    await page.screenshot({ path: path.join(dir, String(n).padStart(5, '0') + '.jpg'), type: 'jpeg', quality: 90 });
    n++;
    if (n % 50 === 0) console.log('beeld', n, ((Date.now() - t0) / n / 1000).toFixed(1), 's per beeld');
  }
};
// 1. buiten: langzaam rond het chalet in de schemering
await page.evaluate(() => { window.__api.view([-21, 8.5, 22], [0, 4, 0], 45); window.__api.orbit(true, 1.2); });
await page.evaluate(() => window.__api.step(1 / 30, 6));
await shoot(Math.round(FPS * 7));
await page.evaluate(() => window.__api.orbit(false));
// 2. rondleiding langs de kamers
const rooms = await page.evaluate((h) => { window.__api.tour(true, h); return window.__api.tourInfo(); }, HOLD);
console.log('rondleiding', rooms.length, 'kamers');
for (let guard = 0; guard < FPS * (HOLD + 4) * (rooms.length + 1) && n < MAXF; guard++) {
  const st = await page.evaluate(() => window.__api.state());
  if (st.tourIndex === null && guard > FPS) break;
  await shoot(1);
}
await browser.close();
console.log('beelden', n, 'naar', out);
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(dir, '%05d.jpg'), '-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out]);
console.log('klaar', out, (fs.statSync(out).size / 1e6).toFixed(1), 'MB');
