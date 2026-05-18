#!/usr/bin/env node
// Capture a public URL into a folder the agent can use to rebuild it.
// Usage: node capture.mjs <URL> <OUT_DIR>

import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import { createWriteStream, existsSync } from 'node:fs';
import { dirname, join, extname, basename } from 'node:path';
import { pipeline } from 'node:stream/promises';
import { Readable } from 'node:stream';
import { URL } from 'node:url';

const [, , target, outArg] = process.argv;
if (!target || !outArg) {
  console.error('Usage: node capture.mjs <URL> <OUT_DIR>');
  process.exit(1);
}
const OUT = outArg.endsWith('/') ? outArg.slice(0, -1) : outArg;

await mkdir(OUT, { recursive: true });
await mkdir(join(OUT, 'assets'), { recursive: true });

const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  deviceScaleFactor: 2,
  userAgent:
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36',
});
const page = await context.newPage();

const network = [];
const consoleLines = [];
page.on('console', (msg) => consoleLines.push(`[${msg.type()}] ${msg.text()}`));

const downloads = new Map(); // url -> local path

function localPathFor(u, contentType) {
  try {
    const url = new URL(u);
    let p = url.pathname;
    if (p === '/' || !p) p = '/index';
    if (!extname(p)) {
      const ext =
        (contentType || '').includes('css') ? '.css'
        : (contentType || '').includes('javascript') ? '.js'
        : (contentType || '').includes('json') ? '.json'
        : (contentType || '').includes('svg') ? '.svg'
        : (contentType || '').includes('png') ? '.png'
        : (contentType || '').includes('jpeg') ? '.jpg'
        : (contentType || '').includes('webp') ? '.webp'
        : (contentType || '').includes('woff2') ? '.woff2'
        : (contentType || '').includes('woff') ? '.woff'
        : (contentType || '').includes('html') ? '.html'
        : '';
      p = p + ext;
    }
    const safe = (url.host + p).replace(/[?#].*$/, '').replace(/[^a-zA-Z0-9._/-]/g, '_');
    return join('assets', safe);
  } catch {
    return join('assets', 'misc', Math.random().toString(36).slice(2));
  }
}

page.on('response', async (res) => {
  const req = res.request();
  const url = req.url();
  if (!/^https?:/.test(url)) return;
  const ct = res.headers()['content-type'] || '';
  const type = req.resourceType();
  network.push({
    url,
    status: res.status(),
    type,
    contentType: ct,
  });
  // download static-ish assets
  if (['image', 'font', 'stylesheet', 'script', 'media'].includes(type) && res.status() < 400) {
    try {
      const buf = await res.body();
      const rel = localPathFor(url, ct);
      const abs = join(OUT, rel);
      await mkdir(dirname(abs), { recursive: true });
      if (!existsSync(abs)) await writeFile(abs, buf);
      downloads.set(url, rel);
    } catch {}
  }
});

const rawHtmlResp = await page.goto(target, { waitUntil: 'domcontentloaded', timeout: 60_000 });
const raw = rawHtmlResp ? await rawHtmlResp.text() : '';
await writeFile(join(OUT, 'raw.html'), raw);

await page.waitForLoadState('networkidle', { timeout: 30_000 }).catch(() => {});
await page.evaluate(() => new Promise((r) => setTimeout(r, 1200)));

// scroll to bottom in steps to fire lazy-loaded content and scroll animations
const scrollSteps = await page.evaluate(async () => {
  const seen = [];
  const total = document.documentElement.scrollHeight;
  const step = Math.max(300, Math.floor(window.innerHeight * 0.8));
  for (let y = 0; y < total; y += step) {
    window.scrollTo(0, y);
    await new Promise((r) => setTimeout(r, 250));
    seen.push(y);
  }
  window.scrollTo(0, 0);
  await new Promise((r) => setTimeout(r, 400));
  return seen;
});

await page.waitForLoadState('networkidle', { timeout: 15_000 }).catch(() => {});

const rendered = await page.content();
await writeFile(join(OUT, 'rendered.html'), rendered);

await page.screenshot({ path: join(OUT, 'viewport.png') });
await page.screenshot({ path: join(OUT, 'full.png'), fullPage: true });

// computed styles for visible elements (cap size)
const dom = await page.evaluate(() => {
  const props = [
    'display','position','top','left','right','bottom','width','height',
    'margin-top','margin-right','margin-bottom','margin-left',
    'padding-top','padding-right','padding-bottom','padding-left',
    'font-family','font-size','font-weight','font-style','line-height','letter-spacing','text-align','text-transform','color',
    'background-color','background-image','background-size','background-position','background-repeat',
    'border-radius','border-top-width','border-right-width','border-bottom-width','border-left-width','border-color','border-style',
    'box-shadow','opacity','transform','transition','animation',
    'flex-direction','justify-content','align-items','gap','grid-template-columns','grid-template-rows',
    'z-index','overflow','cursor',
  ];
  const out = [];
  const all = document.querySelectorAll('body *');
  let i = 0;
  for (const el of all) {
    if (out.length >= 1500) break;
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) continue;
    const cs = getComputedStyle(el);
    const styles = {};
    for (const p of props) styles[p] = cs.getPropertyValue(p);
    out.push({
      i: i++,
      tag: el.tagName.toLowerCase(),
      id: el.id || null,
      classes: el.className && typeof el.className === 'string' ? el.className : null,
      text: (el.childNodes.length === 1 && el.firstChild.nodeType === 3) ? el.textContent.trim().slice(0, 200) : null,
      role: el.getAttribute('role'),
      href: el.getAttribute('href'),
      src: el.getAttribute('src'),
      alt: el.getAttribute('alt'),
      rect: { x: r.x, y: r.y + window.scrollY, w: r.width, h: r.height },
      styles,
    });
  }
  return out;
});
await writeFile(join(OUT, 'dom.json'), JSON.stringify(dom, null, 2));

// capture hover states for interactive elements
const interactiveSelector = 'a, button, [role="button"], [onclick], summary, label, input, .btn, [class*="hover"]';
const interactiveHandles = await page.$$(interactiveSelector);
const interactions = [];
for (const h of interactiveHandles.slice(0, 40)) {
  try {
    const before = await h.evaluate((el) => {
      const cs = getComputedStyle(el);
      return {
        color: cs.color,
        backgroundColor: cs.backgroundColor,
        transform: cs.transform,
        opacity: cs.opacity,
        boxShadow: cs.boxShadow,
        borderColor: cs.borderColor,
      };
    });
    await h.hover({ trial: false, timeout: 500 }).catch(() => {});
    await page.waitForTimeout(250);
    const after = await h.evaluate((el) => {
      const cs = getComputedStyle(el);
      return {
        color: cs.color,
        backgroundColor: cs.backgroundColor,
        transform: cs.transform,
        opacity: cs.opacity,
        boxShadow: cs.boxShadow,
        borderColor: cs.borderColor,
        transition: cs.transition,
      };
    });
    const meta = await h.evaluate((el) => ({
      tag: el.tagName.toLowerCase(),
      text: el.textContent ? el.textContent.trim().slice(0, 80) : null,
      classes: typeof el.className === 'string' ? el.className : null,
      href: el.getAttribute('href'),
    }));
    interactions.push({ meta, before, after });
  } catch {}
}
await writeFile(join(OUT, 'interactions.json'), JSON.stringify(interactions, null, 2));

// detect CSS animations and transitions
const animations = await page.evaluate(() => {
  const out = [];
  for (const el of document.querySelectorAll('body *')) {
    const cs = getComputedStyle(el);
    const ani = cs.animationName;
    const tr = cs.transitionProperty;
    if ((ani && ani !== 'none') || (tr && tr !== 'none' && tr !== 'all 0s ease 0s')) {
      out.push({
        tag: el.tagName.toLowerCase(),
        classes: typeof el.className === 'string' ? el.className : null,
        animationName: ani,
        animationDuration: cs.animationDuration,
        animationTimingFunction: cs.animationTimingFunction,
        animationDelay: cs.animationDelay,
        animationIterationCount: cs.animationIterationCount,
        transitionProperty: tr,
        transitionDuration: cs.transitionDuration,
        transitionTimingFunction: cs.transitionTimingFunction,
      });
    }
    if (out.length >= 400) break;
  }
  return out;
});
await writeFile(join(OUT, 'animations.json'), JSON.stringify(animations, null, 2));

// dump @font-face rules
const fontFaces = await page.evaluate(() => {
  const out = [];
  for (const ss of document.styleSheets) {
    let rules;
    try { rules = ss.cssRules; } catch { continue; }
    if (!rules) continue;
    for (const r of rules) {
      if (r.type === CSSRule.FONT_FACE_RULE) out.push(r.cssText);
    }
  }
  return out;
});
await writeFile(join(OUT, 'fonts.css'), fontFaces.join('\n\n'));

await writeFile(join(OUT, 'network.json'), JSON.stringify(network, null, 2));
await writeFile(join(OUT, 'console.log'), consoleLines.join('\n'));
await writeFile(
  join(OUT, 'downloads.json'),
  JSON.stringify(Object.fromEntries(downloads), null, 2),
);

await browser.close();
console.log(`Captured ${target} → ${OUT}`);
console.log(`  rendered.html, dom.json, full.png, viewport.png`);
console.log(`  ${downloads.size} assets, ${network.length} requests, ${interactions.length} interactions`);
