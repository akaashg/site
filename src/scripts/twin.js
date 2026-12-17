/**
 * Factory Twin test bench.
 *
 * Test names, the 1.4 s failure and the 68 checks are the recorded results; the
 * code line is the real difference between cell.st and cell_buggy.st in the
 * project repository. The conveyor is a drawing of that run, not a simulation.
 */
import { $, anim, calm, clamp, seen } from './lib.js';

const list = $('#tests'), run = $('#run'), bug = $('#bug'), say = $('#twin-say'), box = $('#twin');
const marks = [...list.querySelectorAll('b')];
const show = s => $('#shots').querySelectorAll('img').forEach(i => i.classList.toggle('on', i.dataset.s === s));
const now = i => marks.forEach((m, n) => m.parentNode.classList.toggle('now', n === i));
const mark = (i, t, c = '') => { marks[i].textContent = t; marks[i].className = c; };
let timer = 0, busy = false;
/* The clause is typed in, as an engineer would have typed it. */
const type = () => anim($('.clause mark'), [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0)' }], 700, { easing: 'steps(38)' });

/* Side view of the cell: infeed, gate, gripper, outfeed. `t` is seconds into
   the run. With the bug in, the belt restarts at the pick and the next part
   is driven into the gripper at 1.4 s. */
const bs = $('#belt'), NS = 'http://www.w3.org/2000/svg', Q = 7;
const mk = (n, a) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); bs.append(e); return e; };
const inB = mk('path', { stroke: '#8D9699', 'stroke-width': 6 }), outB = mk('path', { stroke: '#8D9699', 'stroke-width': 6 });
const inT = mk('path', { stroke: 'var(--dark)', 'stroke-width': 2, 'stroke-dasharray': '4 14' }), outT = mk('path', { stroke: 'var(--dark)', 'stroke-width': 2, 'stroke-dasharray': '4 14' });
const gate = mk('path', { stroke: 'var(--accent)', 'stroke-width': 4 });
const parts = Array.from({ length: Q }, () => mk('rect', { width: 26, height: 26, fill: '#E2382C' }));
const grip = mk('path', { stroke: '#E9ECEB', 'stroke-width': 5, fill: 'none' });
let raf = 0;
function belt(t, bad) {
  const W = bs.clientWidth || 1200, G = W * .5, O = W * .5 + Math.min(120, W * .16), S = Math.min(190, W * .26), top = 40, ez = q => { q = clamp(q); return q * q * (3 - 2 * q); };
  const n = bad ? 0 : Math.floor(t / 1.5), u = bad ? Math.min(t, 1.4) : t - n * 1.5;
  let run = S * (n + ez(u / .5));
  if (bad && u > .75) run += (S - 24) * clamp((u - .75) / .65) ** 1.4;
  let gx = O, gy = 8;
  const down = ez((u - .42) / .2), up = bad ? ez((u - .8) / .5) * .3 : ez((u - .7) / .15), over = bad ? 0 : ez((u - .8) / .25), set = bad ? 0 : ez((u - 1.05) / .12), off = bad ? 0 : ez((u - 1.2) / .15), back = bad ? 0 : ez((u - 1.3) / .2);
  gx = G + (O - G) * (over - back); if (!bad && n > 0 && u < .02) gx = G;
  gy = 8 + (top - 8) * (down - up + set - off);
  parts.forEach((p, i) => {
    let x = G - (i + 1) * S + run, y = top, a = 0;
    if (i < n) x = O + (t - (i * 1.5 + 1.17)) * S * 1.3;
    else if (i === n && u > .62) { x = gx; y = Math.min(top, gy); if (!bad && u > 1.17) { x = O + (u - 1.17) * S * 1.3; y = top; } }
    if (bad && i === 1 && t > 1.4) { const f = t - 1.4, q = clamp(f / .5); x += 84 * q; y = Math.min(54, top - 130 * f + 420 * f * f); a = 194 * q; }
    p.setAttribute('transform', `translate(${x} ${y}) rotate(${a} 13 13)`);
  });
  grip.setAttribute('d', `M${gx + 13} 0V${gy - 8}M${gx - 5} ${gy + 10}V${gy - 8}H${gx + 31}V${gy + 10}`);
  inB.setAttribute('d', `M0 70H${G + 34}`); outB.setAttribute('d', `M${O - 8} 70H${W}`);
  inT.setAttribute('d', `M0 70H${G + 34}`); outT.setAttribute('d', `M${O - 8} 70H${W}`);
  inT.setAttribute('stroke-dashoffset', -run); outT.setAttribute('stroke-dashoffset', -(bad ? Math.min(t, 1.4) : t) * S * 1.3);
  gate.setAttribute('d', `M${G + 44} 26V70`);
}
function roll(t0, bad) {
  cancelAnimationFrame(raf);
  if (calm.matches) return;
  raf = requestAnimationFrame(function step(ts) {
    const t = Math.max(0, (ts - t0) / 1000), end = bad ? 2.1 : 3;
    belt(Math.min(t, end), bad);
    if (t < end) raf = requestAnimationFrame(step);
  });
}
new ResizeObserver(() => { if (!busy) belt(0, bug.checked); }).observe(bs);
seen($('#code'), 1, type);

function reset() {
  cancelAnimationFrame(raf); clearInterval(timer); busy = false; run.removeAttribute('aria-disabled'); run.textContent = 'Run the tests';
  marks.forEach((_, i) => mark(i, '')); now(-1); show('idle'); belt(0, bug.checked);
}
bug.addEventListener('change', () => {
  reset(); box.classList.toggle('bug', bug.checked); if (bug.checked) type();
  say.textContent = bug.checked ? 'The bug is in. The belt can restart while the arm is still at the gate.' : 'The bug is out. The belt runs only while the cell is feeding parts.';
});
run.addEventListener('click', () => {
  if (busy) return;
  reset(); busy = true; run.setAttribute('aria-disabled', 'true'); run.textContent = 'Running';
  const t0 = performance.now(), bad = bug.checked;
  roll(t0, bad);
  timer = setInterval(() => {
    const t = (performance.now() - t0) / 1000;
    if (bad) {
      if (t < 1.4) { now(0); return mark(0, t.toFixed(1) + ' s'); }
      clearInterval(timer); now(-1); mark(0, 'Fail at 1.4 s', 'f'); show('fail');
      say.textContent = 'Test 1 failed after 1.4 seconds: the belt didn’t stop, and a part was knocked off. Switch the bug out and run it again.';
    } else {
      const n = Math.min(10, Math.floor(t / .3));
      for (let i = 0; i < n; i++) mark(i, 'Pass', 'p');
      now(n < 10 ? n : -1);
      if (n < 10) return;
      clearInterval(timer); show('pass');
      say.textContent = 'All 10 tests and all 68 checks passed, on the same cell and the same soft PLC.';
    }
    busy = false; run.removeAttribute('aria-disabled'); run.textContent = 'Run the tests again';
  }, 50);
});
