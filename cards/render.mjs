// Captures every element with an id in cards.html to out/<id>.png, using the
// Chrome that is installed on this machine. Pass ids to capture only those.
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright-core';

const here = new URL('.', import.meta.url);
const only = process.argv.slice(2);

const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage({ viewport: { width: 1920, height: 1200 } });
await page.goto(new URL('cards.html', here).href, { waitUntil: 'networkidle' });
await page.evaluate(() => document.fonts.ready);
await mkdir(new URL('out/', here), { recursive: true });

for (const el of await page.locator('body > [id]').all()) {
  const id = await el.getAttribute('id');
  if (only.length && !only.includes(id)) continue;
  await el.screenshot({
    path: new URL(`out/${id}.png`, here).pathname,
    // Keeps the rounded corners clear, for GitHub's light and dark themes.
    omitBackground: true,
  });
  console.log(id);
}
await browser.close();
