/**
 * Generates system diagrams for projects that have no publishable screenshots
 * (client work under NDA, delisted titles, pre-release platforms).
 *
 * These are deliberately schematic -- never mock gameplay or mock UI -- and
 * carry no text, so the caption on the page does the explaining and nothing is
 * baked into a picture. Colours match src/styles/global.css.
 *
 * Run: npm run generate:cards
 */
import fs from 'fs/promises';
import path from 'path';
import sharp from 'sharp';

const W = 1600;
const H = 900;
const CX = W / 2;
const CY = H / 2;
const OUT_DIR = path.resolve(process.cwd(), 'public', 'images', 'projects');

const DARK = '#10223a';
const DARK2 = '#1b3453';
const ACCENT = '#58a6ff';
const PALE = '#e3eaf1';
const WHITE = '#ffffff';

const box = (x, y, w, h, extra = '') =>
  `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" ${extra}/>`;
const line = (x1, y1, x2, y2, extra = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${extra}/>`;

/* Free-roam arena: the mat as printed, 12.2 x 7.2 m, with eight squares whose
   sight lines point at the centre marker. Same plan as the home-page demo. */
function arena() {
  const w = 1220;
  const h = 720;
  let out = box(CX, CY, w, h, `fill="${DARK2}" stroke="${ACCENT}" stroke-width="16"`);
  [-390, -130, 130, 390].forEach((x) =>
    [-235, 235].forEach((y) => {
      const d = Math.hypot(x, y);
      const ux = -x / d;
      const uy = -y / d;
      const m = 62 / Math.max(Math.abs(ux), Math.abs(uy));
      out += box(CX + x, CY + y, 124, 124, `fill="none" stroke="${PALE}" stroke-width="6"`);
      out += line(CX + x + ux * m, CY + y + uy * m, CX + x + ux * (m + 44), CY + y + uy * (m + 44), `stroke="${PALE}" stroke-width="6"`);
      out += `<circle cx="${CX + x}" cy="${CY + y}" r="34" fill="${WHITE}"/>`;
    }),
  );
  out += `<circle cx="${CX}" cy="${CY}" r="34" fill="none" stroke="${PALE}" stroke-width="6"/>`;
  out += line(CX - 56, CY, CX + 56, CY, `stroke="${PALE}" stroke-width="6"`) + line(CX, CY - 56, CX, CY + 56, `stroke="${PALE}" stroke-width="6"`);
  return out;
}

/* Property Explorer: three tenants, each behind its own wall, feeding one API
   that drives the device fleet. */
function gallery() {
  let out = '';
  [-240, 0, 240].forEach((dy) => {
    const x = 330;
    const y = CY + dy;
    out += line(x, y, CX, y, `stroke="${PALE}" stroke-width="5"`);
    out += box(x, y, 300, 170, `fill="${DARK2}" stroke="${PALE}" stroke-width="6"`);
    [-36, 0, 36].forEach((ly, i) => {
      out += `<rect x="${x - 110}" y="${y + ly - 7}" width="${[220, 160, 190][i]}" height="14" fill="${PALE}" opacity="0.55"/>`;
    });
  });
  [-300, -180, -60, 60, 180, 300].forEach((dy) => {
    out += line(CX, CY + dy, 1270, CY + dy, `stroke="${ACCENT}" stroke-width="5"`);
    out += box(1270, CY + dy, 150, 84, `fill="${DARK}" stroke="${ACCENT}" stroke-width="6"`);
  });
  out += box(CX, CY, 130, 690, `fill="${ACCENT}"`);
  return out;
}

/* xrapp.dev: the organisation is the tenant; people, courses and attempts hang
   off it as separate records. */
function tenant() {
  let out = box(CX, 200, 520, 130, `fill="${ACCENT}"`);
  out += line(CX, 265, CX, 370, `stroke="${PALE}" stroke-width="5"`) + line(360, 370, 1240, 370, `stroke="${PALE}" stroke-width="5"`);
  [360, 800, 1240].forEach((x, col) => {
    out += line(x, 370, x, 430, `stroke="${PALE}" stroke-width="5"`);
    for (let i = 0; i < 3; i += 1) {
      out += box(x, 480 + i * 130, 320, 96, `fill="${DARK2}" stroke="${PALE}" stroke-width="6"`);
      out += `<rect x="${x - 120}" y="${473 + i * 130}" width="${[[170, 220, 140], [220, 150, 190], [130, 200, 170]][col][i]}" height="14" fill="${PALE}" opacity="0.55"/>`;
    }
  });
  return out;
}

/* Big Cash Poker VR: six seats that only display; one backend that decides. */
function table() {
  let out = `<ellipse cx="${CX}" cy="${CY}" rx="520" ry="270" fill="${DARK2}" stroke="${PALE}" stroke-width="6"/>`;
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2;
    const x = Math.round(CX + Math.cos(a) * 520);
    const y = Math.round(CY + Math.sin(a) * 270);
    out += line(CX, CY, x, y, `stroke="${ACCENT}" stroke-width="5"`);
    out += box(x, y, 130, 84, `fill="${DARK}" stroke="${ACCENT}" stroke-width="6"`);
  }
  return out + box(CX, CY, 240, 150, `fill="${ACCENT}"`);
}

const CARDS = [
  { slug: 'free-roam-vr-arena', draw: arena },
  { slug: 'property-explorer', draw: gallery },
  { slug: 'xrapp-dev', draw: tenant },
  { slug: 'big-cash-poker-vr', draw: table },
];

async function run() {
  await fs.mkdir(OUT_DIR, { recursive: true });
  /* Pass slugs to regenerate only those: node scripts/generate-project-cards.js property-explorer */
  const only = process.argv.slice(2);
  const selected = CARDS.filter((c) => !only.length || only.includes(c.slug));
  for (const card of selected) {
    const svg = Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="${DARK}"/>${card.draw()}</svg>`,
    );
    for (const width of [800, 1600]) {
      const base = path.join(OUT_DIR, `${card.slug}-card-${width}`);
      await sharp(svg).resize({ width }).webp({ quality: 88 }).toFile(`${base}.webp`);
      await sharp(svg).resize({ width }).avif({ quality: 60 }).toFile(`${base}.avif`);
    }
    console.log(`  ok ${card.slug}-card`);
  }
  console.log(`\n${selected.length} diagrams written to ${OUT_DIR}`);
}

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
