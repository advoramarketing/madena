// Routetest: elke trap op en af, door elke deur, met de echte wandelbesturing (botsing en vloerhoogte).
// Gebruik: node tools/route-test.mjs [url]
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const url = process.argv[2] ?? 'http://localhost:5181/?shot=1&q=laag';
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 320, height: 200 } });
await page.goto(url, { waitUntil: 'load', timeout: 300000 });
await page.waitForFunction(() => window.__ready === true, null, { timeout: 600000, polling: 500 });
const stairs = await page.evaluate(() => window.__api.testStairs());
const doors = await page.evaluate(() => window.__api.testDoors());
for (const s of stairs) console.log(`trap ${s.id.padEnd(18)} ${s.dir.padEnd(3)} eind ${s.end.toFixed(2)} doel ${s.want.toFixed(2)} ${s.ok ? 'OK' : 'FOUT'}`);
const bad = doors.filter((d) => !d.ok);
console.log(`deuren: ${doors.length - bad.length}/${doors.length} doorgankelijk`);
for (const d of bad) console.log('  niet door', d.id, d.code ?? '', (d.zones ?? []).join(' / '), '|', d.why ?? '');
await browser.close();
