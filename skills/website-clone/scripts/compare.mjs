#!/usr/bin/env node
// Side-by-side fidelity check: open the local clone and the original at 1440px,
// screenshot both, save them next to each other for the agent (or user) to eyeball.
// Usage: node compare.mjs <ORIGINAL_URL> <LOCAL_URL> <OUT_DIR>

import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';

const [, , original, local, outArg] = process.argv;
if (!original || !local || !outArg) {
  console.error('Usage: node compare.mjs <ORIGINAL_URL> <LOCAL_URL> <OUT_DIR>');
  process.exit(1);
}
await mkdir(outArg, { recursive: true });

const browser = await chromium.launch();
async function shoot(url, name) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  await page.goto(url, { waitUntil: 'networkidle', timeout: 60_000 }).catch(() => {});
  await page.waitForTimeout(1000);
  await page.screenshot({ path: join(outArg, `${name}.png`), fullPage: true });
  await ctx.close();
}
await shoot(original, 'original');
await shoot(local, 'clone');
await browser.close();
console.log(`Wrote ${outArg}/original.png and ${outArg}/clone.png — diff them visually.`);
