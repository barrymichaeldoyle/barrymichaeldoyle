// Captures every element with an id in cards.html, using the Chrome that is
// installed on this machine: README cards to out/<id>.png and social banners
// to ../social/<id>.png. Pass ids to capture only those.
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright-core';

const here = new URL('.', import.meta.url);
const only = process.argv.slice(2);

const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage({ viewport: { width: 1920, height: 1200 } });
await page.goto(new URL('cards.html', here).href, { waitUntil: 'networkidle' });
// Use the same outlines and colours as the portfolio (Node 22.18+).
if (!only.length || only.includes('hero')) {
  const { something } = await import('../../barrymichaeldoyle-web/src/screens/Home/letters.ts');
  await page.locator('#hero .tiles').evaluate((tiles, letters) => {
    tiles.innerHTML = letters.map(({ ground, ink, outline, letter }) => {
      const glyph = outline
        ? `<path d="${outline}" />`
        : `<text x="40" y="74" text-anchor="middle">${letter}</text>`;
      return `<svg viewBox="0 0 80 100" style="background:${ground}" fill="${ink}">${glyph}</svg>`;
    }).join('');
  }, something);
}
await page.evaluate(() => document.fonts.ready);
await mkdir(new URL('out/', here), { recursive: true });
await mkdir(new URL('../social/', here), { recursive: true });

for (const el of await page.locator('body > [id]').all()) {
  const id = await el.getAttribute('id');
  if (only.length && !only.includes(id)) continue;
  await el.screenshot({
    path: new URL(id.endsWith('-banner') ? `../social/${id}.png` : `out/${id}.png`, here).pathname,
    // Keeps the rounded corners clear, for GitHub's light and dark themes.
    omitBackground: true,
  });
  console.log(id);
}
await browser.close();
