/**
 * Arena calibration demo.
 *
 * Units are centimetres on the mat. `g` is where this headset believes the mat
 * is: an offset (x, y) and a heading error (a). Zero means calibrated.
 */
import { $, anim, calm, seen } from './lib.js';

const svg = $('#mat'), NS = 'http://www.w3.org/2000/svg';
const L = 1220, W = 720, narrow = matchMedia('(max-width: 640px)');
const START = narrow.matches ? { x: -44, y: -62, a: -14 } : { x: 168, y: -89, a: -24 };
const seats = [-390, -130, 130, 390].flatMap(x => [[x, -235], [x, 235]]);
const g = calm.matches ? { ...START } : { x: 0, y: 0, a: 0 };
let locked = false, raf = 0, walk = 0, els;

const el = (n, at, parent) => { const e = document.createElementNS(NS, n); for (const k in at) e.setAttribute(k, at[k]); parent.append(e); return e; };
const deg = r => r * 180 / Math.PI;
const norm = a => ((a + 180) % 360 + 360) % 360 - 180;

function build() {
  const tall = narrow.matches, k = tall ? 1.75 : 1, up = tall ? -90 : 0;
  svg.replaceChildren();
  svg.setAttribute('viewBox', tall ? '-460 -720 920 1440' : '-690 -490 1490 950');
  const root = el('g', { transform: `rotate(${tall ? 90 : 0})` }, svg);
  const label = (x, y, s, at, p) => { const t = el('text', { x, y, transform: `rotate(${up} ${x} ${y})`, ...at }, p); t.textContent = s; return t; };

  // the printed mat
  el('rect', { x: -L / 2, y: -W / 2, width: L, height: W, fill: 'var(--dark-2)' }, root);
  el('rect', { class: 'border', x: -L / 2, y: -W / 2, width: L, height: W, fill: 'none', stroke: 'var(--accent)', 'stroke-width': 14 }, root);
  for (const [x, y] of seats) {
    el('rect', { x: x - 62, y: y - 62, width: 124, height: 124, fill: 'none', stroke: '#E9ECEB', 'stroke-width': 6 }, root);
    const d = Math.hypot(x, y), ux = -x / d, uy = -y / d, m = 62 / Math.max(Math.abs(ux), Math.abs(uy));
    el('line', { x1: x + ux * m, y1: y + uy * m, x2: x + ux * (m + 44), y2: y + uy * (m + 44), stroke: '#E9ECEB', 'stroke-width': 6 }, root);
  }
  el('circle', { r: 34, fill: 'none', stroke: '#E9ECEB', 'stroke-width': 6 }, root);
  el('path', { d: 'M-56 0H56M0-56V56', stroke: '#E9ECEB', 'stroke-width': 6 }, root);

  const ties = el('g', { class: 'ghost-only', stroke: 'var(--ghost)', 'stroke-width': 3, 'stroke-opacity': .65 }, root);
  const men = el('g', {}, root);
  const people = seats.map((_, i) => {
    const p = el('g', {}, men);
    el('circle', { r: 36, fill: '#fff' }, p);
    label(0, 4, i + 1, { 'font-size': 40, fill: 'var(--ink)' }, p);
    return p;
  });
  const lines = seats.map(() => el('line', {}, ties));

  // what this headset believes
  const ghost = el('g', {}, root);
  el('rect', { class: 'ghost-only', x: -L / 2, y: -W / 2, width: L, height: W, fill: 'none', stroke: 'var(--ghost)', 'stroke-width': 6, 'stroke-dasharray': '26 16' }, ghost);
  const seen = seats.map(() => el('circle', { r: 46, fill: 'none', stroke: 'var(--ghost)', 'stroke-width': 6 }, ghost));

  const grab = (x, y, r, aria, path) => {
    const b = el('g', { class: 'grab ghost-only', tabindex: 0, role: 'button', 'aria-label': aria, transform: `translate(${x} ${y})` }, ghost);
    el('circle', { r: r * 1.35, fill: 'transparent' }, b);
    el('circle', { class: 'ring', r: r + 14, fill: 'none', stroke: '#fff', 'stroke-width': 6 }, b);
    el('circle', { class: 'disc', r, fill: 'var(--ghost)' }, b);
    el('path', { d: path, transform: `scale(${r / 58})`, fill: 'none', stroke: 'var(--ink)', 'stroke-width': 8, 'stroke-linecap': 'square', 'stroke-linejoin': 'miter' }, b);
    return b;
  };
  const move = grab(0, 0, 58 * k, 'Headset outline. Use the arrow keys to move it, and the bracket keys to turn it.',
    'M0-34V34M-34 0H34M-11-25 0-36 11-25M-11 25 0 36 11 25M-25-11-36 0-25 11M25-11 36 0 25 11');
  const turn = grab(L / 2, 0, 44 * k, 'Turn handle. Use the left and right arrow keys to turn the outline.',
    'M-26 14A30 30 0 1 1 26 14M12 15H28V-1');
  const pulse = el('circle', { r: 60, fill: 'none', stroke: 'var(--ghost)', 'stroke-width': 10, opacity: 0, style: 'transform-box:fill-box;transform-origin:center' }, root);
  els = { root, people, lines, ghost, seen, move, turn, pulse };
  drag(move, (p, o) => { g.x = o.g.x + p.x - o.p.x; g.y = o.g.y + p.y - o.p.y; });
  drag(turn, (p, o) => { g.a = norm(o.g.a + deg(Math.atan2(p.y - g.y, p.x - g.x) - Math.atan2(o.p.y - g.y, o.p.x - g.x))); });
  for (const b of [move, turn]) b.addEventListener('keydown', e => keys(e, b === turn, tall));
  draw();
}

const at = e => new DOMPoint(e.clientX, e.clientY).matrixTransform(els.root.getScreenCTM().inverse());
function drag(node, apply) {
  let o = null;
  node.addEventListener('pointerdown', e => {
    if (locked || e.button) return;
    cancelAnimationFrame(raf); node.setPointerCapture(e.pointerId);
    o = { p: at(e), g: { ...g } };
  });
  node.addEventListener('pointermove', e => { if (!o || locked) return; apply(at(e), o); settle(); });
  const end = () => { o = null; };
  node.addEventListener('pointerup', end); node.addEventListener('pointercancel', end);
}
function keys(e, turning, tall) {
  if (locked) return;
  const s = e.shiftKey ? 40 : 12;
  let m = { ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, -s], ArrowDown: [0, s] }[e.key];
  if (e.key === '[' || (turning && m && (m[0] || m[1]) < 0)) g.a = norm(g.a - 2);
  else if (e.key === ']' || (turning && m)) g.a = norm(g.a + 2);
  else if (m) { if (tall) m = [m[1], -m[0]]; g.x += m[0]; g.y += m[1]; }
  else return;
  e.preventDefault(); settle();
}
function settle() {
  g.x = Math.max(-260, Math.min(260, g.x)); g.y = Math.max(-200, Math.min(200, g.y));
  if (Math.hypot(g.x, g.y) < 26 && Math.abs(g.a) < 4) return glide({ x: 0, y: 0, a: 0 }, 200, lock);
  draw();
}
function glide(to, ms, done) {
  cancelAnimationFrame(raf);
  const from = { ...g }, t0 = performance.now();
  if (calm.matches) ms = 0;
  if (done === lock) locked = true;
  (function step(t) {
    const q = ms ? Math.min(1, Math.max(0, (t - t0) / ms)) : 1, e = 1 - (1 - q) ** 3;
    for (const n of ['x', 'y', 'a']) g[n] = from[n] + (to[n] - from[n]) * e;
    draw();
    if (q < 1) raf = requestAnimationFrame(step); else done && done();
  })(t0);
}
/* Once calibrated, the players walk one lap for five seconds and stop. */
function stroll() {
  if (calm.matches) return;
  const t0 = performance.now();
  raf = requestAnimationFrame(function step(t) {
    walk = Math.max(0, Math.min(1, (t - t0) / 4800)); draw();
    if (walk < 1) raf = requestAnimationFrame(step); else { walk = 0; draw(); }
  });
}
const place = i => {
  const [x, y] = seats[i], u = walk * walk * (3 - 2 * walk) * Math.PI * 2, d = i % 2 ? 1 : -1;
  const rx = 95 + (i % 3) * 22, ry = 70 + (i % 4) * 14;
  return [x + Math.sin(u) * rx * d, y - Math.sign(y) * (1 - Math.cos(u)) * ry / 1.2];
};
function draw() {
  const r = g.a * Math.PI / 180, c = Math.cos(r), s = Math.sin(r);
  els.ghost.setAttribute('transform', `translate(${g.x} ${g.y}) rotate(${g.a})`);
  seats.forEach((_, i) => {
    const [x, y] = place(i), gx = g.x + x * c - y * s, gy = g.y + x * s + y * c;
    els.people[i].setAttribute('transform', `translate(${x} ${y})`);
    els.seen[i].setAttribute('cx', x); els.seen[i].setAttribute('cy', y);
    const l = els.lines[i]; l.setAttribute('x1', x); l.setAttribute('y1', y); l.setAttribute('x2', gx); l.setAttribute('y2', gy);
  });
  $('#off-d').textContent = (Math.hypot(g.x, g.y) / 100).toFixed(2) + ' m';
  $('#off-a').textContent = Math.round(Math.abs(g.a)) + '°';
}
const turns = [$('#turn-l'), $('#turn-r')];
function lock() {
  svg.classList.add('locked');
  for (const b of [els.move, els.turn]) b.setAttribute('tabindex', -1);
  turns.forEach(b => { b.style.visibility = 'hidden'; });
  $('#arena-say').textContent = 'Locked. Every headset now shares the mat’s centre, so the network only carries where people move.';
  $('#solve').textContent = 'Knock it out again';
  $('#solve').classList.remove('btn--accent');
  anim(els.pulse, [{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(11)', opacity: 0 }], 900);
  stroll();
}
function unlock() {
  walk = 0; locked = false; svg.classList.remove('locked');
  for (const b of [els.move, els.turn]) b.setAttribute('tabindex', 0);
  turns.forEach(b => { b.style.visibility = ''; });
  $('#arena-say').textContent = 'This headset draws all eight players where nobody is standing.';
  $('#solve').textContent = 'Line it up for me';
  $('#solve').classList.add('btn--accent');
  glide(START, 500);
}
$('#solve').addEventListener('click', () => {
  if (svg.classList.contains('locked')) unlock(); else if (!locked) glide({ x: 0, y: 0, a: 0 }, 900, lock);
});
turns.forEach((b, i) => b.addEventListener('click', () => { if (!locked) { g.a = norm(g.a + (i ? 4 : -4)); settle(); } }));
narrow.addEventListener('change', build);
build();
/* On arrival the tape is laid, the players take their squares, and only then
   does this headset's idea of the room drift away from the real one. */
if (!calm.matches) seen(svg, .45, () => {
  const tape = $('.border', svg);
  tape.setAttribute('pathLength', 1);
  const a = anim(tape, [{ strokeDasharray: '0 1' }, { strokeDasharray: '1 0' }], 900, { easing: 'ease-in-out' });
  a.finished.then(() => tape.removeAttribute('pathLength')).catch(() => {});
  els.people.forEach((p, i) => [...p.children].forEach(c => {
    c.style.transformBox = 'fill-box'; c.style.transformOrigin = 'center';
    c.animate([{ scale: 0 }, { scale: 1 }], { duration: 360, delay: 350 + i * 60, easing: 'cubic-bezier(.3,1.5,.5,1)', fill: 'backwards' });
  }));
  setTimeout(() => { if (!locked && !g.x && !g.y && !g.a) glide(START, 1300); }, 1050);
});
