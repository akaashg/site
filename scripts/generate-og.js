/**
 * Generates the 1200x630 social share card at public/images/og-default.png.
 *
 * LinkedIn, X, Slack, and WhatsApp do not render SVG og:image files — they show
 * no preview at all. This produces the raster card those crawlers need: the
 * home-page hero, with the headline on its corner of the Factory Twin capture.
 *
 * The text is set by the installed Chrome so it uses the site's own typeface;
 * set CHROME_PATH if it lives somewhere else.
 *
 * Run: npm run generate:og
 */
import fs from 'fs/promises';
import path from 'path';
import puppeteer from 'puppeteer-core';
import sharp from 'sharp';

const root = process.cwd();
const OUT = path.join(root, 'public', 'images', 'og-default.png');
const dataUrl = async (file, type) => `data:${type};base64,${(await fs.readFile(path.join(root, file))).toString('base64')}`;

const font = await dataUrl('node_modules/@fontsource-variable/overpass/files/overpass-latin-wght-normal.woff2', 'font/woff2');
const photo = await dataUrl('public/images/projects/factory-digital-twin-shot-1-1600.webp', 'image/webp');

const html = `<!doctype html><style>
  @font-face { font-family: O; src: url(${font}); font-weight: 100 900; }
  * { margin: 0; box-sizing: border-box; }
  body { width: 1200px; height: 630px; overflow: hidden; background: url(${photo}) 46% 100% / cover; font-family: O; color: #0e1b2b; }
  div { width: 700px; padding: 46px 40px 38px 56px; background: #e3eaf1; border: solid #58a6ff; border-width: 0 14px 14px 0; }
  h1 { font-size: 66px; font-weight: 800; line-height: 1; letter-spacing: -0.025em; }
  p { margin-top: 20px; font-size: 27px; font-weight: 600; line-height: 1.35; }
</style><div><h1>I build real&#8209;time systems end to end.</h1><p>Akaash Garg, full-stack systems architect</p></div>`;

const candidates = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
].filter(Boolean);
let executablePath;
for (const file of candidates) {
  if (await fs.access(file).then(() => true, () => false)) {
    executablePath = file;
    break;
  }
}
if (!executablePath) throw new Error('Chrome not found. Set CHROME_PATH.');

const browser = await puppeteer.launch({ executablePath, headless: true });
try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1200, height: 630 });
  await page.setContent(html, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready.then(() => true));
  const shot = await page.screenshot({ type: 'png' });
  await sharp(shot).png({ palette: true, quality: 90, effort: 10 }).toFile(OUT);
} finally {
  await browser.close();
}
console.log(`Wrote ${OUT} (${((await fs.stat(OUT)).size / 1024).toFixed(1)} KB)`);
