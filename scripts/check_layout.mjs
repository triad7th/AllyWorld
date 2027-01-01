#!/usr/bin/env node
// Opens every page of dist/ at phone widths, then desktop, and fails on sideways
// scrolling, a wrapped header or a broken image. Pictures of the main pages go to
// the folder given: node scripts/check_layout.mjs [pictures folder]
// Needs Google Chrome and Node 22 or later; installs nothing.
import { spawn } from 'node:child_process';
import { globSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const dist = resolve(import.meta.dirname, '../dist');
const pictures = process.argv[2];
const WIDTHS = [390, 320, 1280];
const PICTURED = ['index.html', 'alexfighters/index.html', 'allystation/index.html', 'support/index.html'];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const LOOK = `(async () => {
  while (document.readyState !== 'complete' || location.href === 'about:blank') await new Promise((r) => setTimeout(r, 20));
  const images = [...document.images];
  images.forEach((i) => (i.loading = 'eager'));
  await Promise.all(images.map((i) => i.decode().catch(() => 0)));
  const nav = [...document.querySelectorAll('.header-inner nav a')].map((a) => a.getClientRects()[0].top);
  return { url: location.href, wide: document.documentElement.scrollWidth,
    wrapped: new Set(nav).size > 1 || document.querySelector('.site-header').offsetHeight > 95,
    broken: images.filter((i) => !i.naturalWidth).map((i) => i.getAttribute('src')) };
})()`;


const pages = globSync('**/*.html', { cwd: dist }).sort();
if (!pages.length) { console.error('FAIL: no pages in dist; run scripts/build.py first'); process.exit(1); }
if (pictures) mkdirSync(pictures, { recursive: true });
const problems = [];

// One Chrome for each width: a tab that is not in front is paused by Chrome.
async function check(width) {
  const profile = mkdtempSync(join(tmpdir(), 'allyworld-layout-'));
  const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--hide-scrollbars', '--no-first-run', 'about:blank'], { stdio: 'ignore' });
  const closed = new Promise((r) => chrome.once('exit', r));
  let at = 'Chrome starting';
  const late = new Promise((_, fail) => setTimeout(() => fail(new Error('timed out')), 45_000).unref());
  try { await Promise.race([look(), late]); } catch (e) { problems.push(`${at} at ${width}px: ${e.message}`); }
  chrome.kill();
  await closed;
  rmSync(profile, { recursive: true, force: true, maxRetries: 5 });

  async function look() {
    let tab;
    while (!tab) {
      await sleep(100);
      try {
        const port = readFileSync(join(profile, 'DevToolsActivePort'), 'utf8').split('\n')[0];
        tab = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === 'page');
      } catch {}
    }
    const socket = new WebSocket(tab.webSocketDebuggerUrl);
    await new Promise((r) => (socket.onopen = r));
    const waiting = new Map();
    let id = 0;
    socket.onmessage = (e) => { const m = JSON.parse(e.data); waiting.get(m.id)?.(m); waiting.delete(m.id); };
    const send = (method, params = {}) => new Promise((done, fail) => {
      waiting.set(++id, (m) => (m.error ? fail(new Error(m.error.message)) : done(m.result)));
      socket.send(JSON.stringify({ id, method, params }));
    });
    // The pages are looked at, not the network: no analytics request leaves from here.
    await send('Network.enable');
    await send('Network.setBlockedURLs', { urls: ['https://*'] });
    await send('Emulation.setDeviceMetricsOverride', { width, height: 844, deviceScaleFactor: width < 1000 ? 2 : 1, mobile: width < 1000 });
    for (const page of pages) {
      at = page;
      const url = pathToFileURL(join(dist, page)).href;
      await send('Page.navigate', { url });
      // A look that starts on the page being left is thrown away with it.
      let seen;
      for (let i = 0; i < 20 && seen?.url !== url; i++) {
        const answer = await send('Runtime.evaluate', { expression: LOOK, awaitPromise: true, returnByValue: true }).catch(() => null);
        seen = answer?.result?.value;
        if (seen?.url !== url) await sleep(50);
      }
      const where = `${page} at ${width}px`;
      if (seen?.url !== url) { problems.push(`${where}: did not load`); continue; }
      // Not innerWidth: a phone's grows with the page.
      if (seen.wide > width) problems.push(`${where}: ${seen.wide}px wide`);
      if (seen.wrapped) problems.push(`${where}: header wraps`);
      for (const src of seen.broken) problems.push(`${where}: broken image ${src}`);
      if (pictures && PICTURED.includes(page)) {
        const { data } = await send('Page.captureScreenshot', { format: 'png' });
        writeFileSync(join(pictures, `${page.replace(/\/?index\.html$/, '') || 'home'}-${width}.png`), Buffer.from(data, 'base64'));
      }
    }
  }
}

await Promise.all(WIDTHS.map(check));
if (problems.length) { console.error(`FAIL:\n${problems.join('\n')}`); process.exit(1); }
console.log(`PASS: ${WIDTHS.length * pages.length} views (${pages.length} pages at ${WIDTHS.join(', ')}px).`);
process.exit(0);
