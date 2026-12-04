// Browser smoke test (Playwright + Chrome). Usage: node tools/smoke.mjs [chapters] [screenshotDir]
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {dirname, join, extname, normalize} from 'node:path';
import {chromium} from 'playwright';

const dist = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const chapters = (process.argv[2] || '5,6,7,8').split(',').map(Number);
const shots = process.argv[3];
const types = {'.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.pdf': 'application/pdf', '.txt': 'text/plain', '.json': 'application/json'};
const server = createServer(async (req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p.endsWith('/')) p += 'index.html';
  const f = normalize(join(dist, p));
  if (!f.startsWith(dist)) { res.writeHead(403).end(); return; }
  try { const b = await readFile(f); res.writeHead(200, {'content-type': types[extname(f)] || 'application/octet-stream'}).end(b); }
  catch { res.writeHead(404).end('not found'); }
}).listen(0);
const base = `http://127.0.0.1:${server.address().port}/`;
const browser = await chromium.launch({executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox']});
const fails = []; const note = m => console.log('  ' + m); const check = (c, m) => { if (!c) fails.push(m); note((c ? 'ok   ' : 'FAIL ') + m); };

async function page(viewport) {
  const ctx = await browser.newContext({viewport});
  const pg = await ctx.newPage();
  pg.errors = [];
  pg.on('pageerror', e => pg.errors.push(e.message));
  pg.on('console', m => { if (m.type() === 'error') pg.errors.push(m.text()); });
  pg.on('response', r => { if (r.status() >= 400) pg.errors.push(r.status() + ' ' + r.url()); });
  return pg;
}

// 1. Main site + legacy progress migration
{
  const pg = await page({width: 1280, height: 900});
  await pg.goto(base);
  await pg.evaluate(() => localStorage.setItem('mechanics-atlas-v6-ch5-attempts', JSON.stringify({'original-friction-1': {wrong: 1, correct: 0, log: [{answer: 'true', correct: false, time: 't', summary: 's'}], answer: 'true', lastCorrect: false, summary: 's'}})));
  await pg.goto(base + '#5'); await pg.waitForSelector('.workshop-card');
  check(await pg.locator('a[href^="workshop/?ch=5"]').count() > 0, 'main site chapter 5 links to workshop');
  await pg.goto(base + 'chapter5/index.html#mistakes'); await pg.waitForURL(/workshop\/\?ch=5#mistakes/);
  await pg.waitForSelector('[data-retry]');
  check(await pg.locator('[data-retry="original-friction-1"]').count() === 1, 'old /chapter5 link redirects; legacy Chapter 5 progress migrated');
  check(await pg.evaluate(() => localStorage.getItem('mechanics-atlas-v6-ch5-attempts') !== null), 'legacy storage key left intact');
  check(!pg.errors.length, 'no script errors on main site/redirect ' + pg.errors.join(' | '));
}

// 2. Each chapter
for (const ch of chapters) {
  console.log('Chapter ' + ch);
  const pg = await page({width: 1280, height: 900});
  await pg.goto(base + `workshop/?ch=${ch}#lessons`);
  await pg.waitForSelector('#app section.panel');
  const lessonCount = await pg.evaluate(c => DATA.lessons.find(l => l[0] === c)[3].length, ch);
  check(await pg.locator('#app section.panel').count() === lessonCount, `${lessonCount} lesson sections render`);
  check((await pg.textContent('#title')).includes(String(ch)), 'chapter title');
  // Turkish toggle
  await pg.click('#lang'); check((await pg.textContent('#title')).startsWith('Bölüm'), 'Turkish toggle'); await pg.click('#lang');
  // Practice: every original graded correct through the real UI
  const ids = await pg.evaluate(c => DATA.practice.filter(p => p.chapter === c).map(p => p.id), ch);
  let accepted = 0;
  for (let i = 0; i < ids.length; i++) {
    await pg.evaluate(() => document.querySelector('[data-tab="practice"]').click());
    const q = await pg.evaluate(i => { for (let k = 0; k < i; k++) document.querySelector('#next').click(); return document.querySelector('#app h2').textContent; }, i);
    const p = await pg.evaluate(t => DATA.practice.find(p => p.prompt === t), q);
    if (typeof p.answer === 'boolean') await pg.click(`[data-answer="${p.answer}"]`);
    else { await pg.fill('#ans', String(Number(p.answer.toPrecision(6)))); await pg.click('#check'); }
    if (await pg.locator('#app .good').count()) accepted++;
  }
  check(accepted === ids.length, `all ${ids.length} originals accepted through the UI (${accepted})`);
  // Wrong answer goes to mistakes
  await pg.evaluate(() => document.querySelector('[data-tab="practice"]').click());
  const first = await pg.evaluate(() => DATA.practice.find(p => p.prompt === document.querySelector('#app h2').textContent));
  if (typeof first.answer === 'boolean') await pg.click(`[data-answer="${!first.answer}"]`); else { await pg.fill('#ans', String(first.answer + 1000)); await pg.click('#check'); }
  check(await pg.locator('#app .bad').count() > 0, 'wrong answer flagged');
  await pg.evaluate(() => document.querySelector('[data-tab="mistakes"]').click());
  check(await pg.locator(`[data-retry="${first.id}"]`).count() === 1, 'wrong answer listed in My Mistakes');
  // Midterm: every exam entry for this chapter shows its original figures
  await pg.evaluate(() => document.querySelector('[data-tab="midterm"]').click());
  const exams = await pg.$$eval('#examPick option', o => o.map(x => x.value));
  let figsOk = 0, broken = [];
  for (const id of exams) {
    await pg.selectOption('#examPick', id);
    await pg.evaluate(() => document.querySelectorAll('#app img.source').forEach(i => i.loading = 'eager'));
    await pg.waitForFunction(() => [...document.querySelectorAll('#app img.source')].every(i => i.complete));
    await pg.evaluate(() => document.querySelectorAll('details.scan').forEach(d => d.open = true));
    await pg.evaluate(() => document.querySelectorAll('#app img.source').forEach(i => i.loading = 'eager'));
    await pg.waitForFunction(() => [...document.querySelectorAll('#app img.source')].every(i => i.complete));
    const imgs = await pg.$$eval('#app img.source', a => a.map(i => [i.getAttribute('src'), i.naturalWidth]));
    if (imgs.length && imgs.every(([, w]) => w > 0)) figsOk++; else broken.push(id + ':' + JSON.stringify(imgs));
  }
  check(exams.length > 0 && figsOk === exams.length, `${exams.length} past questions all show original figures inline ${broken.join(' ')}`);
  // Conceptual exam page T/F
  const cp = exams.find(id => /-q1$/.test(id));
  if (cp) { await pg.selectOption('#examPick', cp); const n = await pg.locator('.tf').count(); if (n) { await pg.click('.tf [data-tf="true"]'); } check(n > 0 && await pg.locator('.tf .result span').count() === 1, `conceptual exam page ${cp}: ${n} T/F items gradable`); }
  // Zoom
  await pg.click('[data-zoom]'); check(await pg.isVisible('#zoomer'), 'figure enlarges'); await pg.click('#zoomClose');
  // Persistence after reload
  const before = await pg.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('mechanics-atlas-v6-attempts'))).length);
  await pg.reload(); await pg.waitForSelector('#app');
  check(before > 0 && before === await pg.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('mechanics-atlas-v6-attempts'))).length), `progress persists after reload (${before} records)`);
  check(!pg.errors.length, 'no script errors ' + pg.errors.join(' | '));

  // Mobile layout
  const m = await page({width: 390, height: 844});
  for (const t of ['lessons', 'practice', 'midterm', 'mixed', 'mistakes']) {
    await m.goto(base + `workshop/?ch=${ch}&v=${t}#${t}`); await m.waitForFunction(t => document.querySelector(`[data-tab="${t}"]`)?.getAttribute('aria-pressed') === 'true', t); await m.waitForSelector('#app > *');
    const over = await m.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    check(over <= 1, `mobile ${t}: no horizontal overflow (${over}px)`);
    if (shots && (t === 'midterm' || t === 'lessons')) await m.screenshot({path: `${shots}/ch${ch}-${t}-mobile.png`});
  }
  check(!m.errors.length, 'mobile: no script errors ' + m.errors.join(' | '));
}
await browser.close(); server.close();
console.log(fails.length ? `${fails.length} FAILED` : 'ALL PASSED');
process.exitCode = fails.length ? 1 : 0;
