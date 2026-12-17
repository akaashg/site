/**
 * SpatialAI Homes viewer.
 *
 * On large screens the section holds still and scrolling steps through the four
 * views; the buttons jump to a step. Elsewhere the buttons just switch. Clips
 * load only when reached and play once.
 */
import { $, calm, clamp, pinned, wipe } from './lib.js';

const sec = $('#homes'), views = [...document.querySelectorAll('#homes-view > :is(img, video)')], radios = [...document.querySelectorAll('[name=homes]')];
const player = $('#player'), play = $('button', player), seek = $('input', player);
let at = 0;

/* ---- clip controls: one bar, driving whichever clip is showing */
const clip = () => (views[at].tagName === 'VIDEO' ? views[at] : null);
const paint = () => {
  const v = clip();
  player.hidden = !v;
  if (!v) return;
  const on = !v.paused && !v.ended, p = v.duration ? v.currentTime / v.duration : 0;
  player.classList.toggle('playing', on);
  play.setAttribute('aria-label', on ? 'Pause' : 'Play');
  seek.value = String(Math.round(p * 1000));
  seek.style.setProperty('--at', p * 100 + '%');
  seek.setAttribute('aria-valuetext', `${Math.round(v.currentTime)} of ${Math.round(v.duration || 0)} seconds`);
};
const tick = () => { paint(); const v = clip(); if (v && !v.paused && !v.ended) requestAnimationFrame(tick); };
views.forEach(v => {
  if (v.tagName !== 'VIDEO') return;
  v.addEventListener('playing', tick);
  for (const type of ['pause', 'ended', 'seeked', 'loadedmetadata']) v.addEventListener(type, paint);
});
play.addEventListener('click', () => { const v = clip(); if (v) v.paused || v.ended ? v.play().catch(() => {}) : v.pause(); });
seek.addEventListener('input', () => { const v = clip(); if (v?.duration) { v.currentTime = (seek.value / 1000) * v.duration; seek.style.setProperty('--at', seek.value / 10 + '%'); } });

function go(i) {
  if (i === at) return;
  wipe(views, views[i], i > at ? 'right' : 'left', 520);
  at = i; radios[i].checked = true;
  views.forEach((m, n) => {
    if (m.tagName !== 'VIDEO') return;
    if (n !== i) return m.pause();
    if (!m.src) m.src = m.dataset.src;
    m.currentTime = 0;
    if (!calm.matches) m.play().catch(() => {});
  });
  paint();
}
const span = () => [sec.getBoundingClientRect().top + scrollY - $('.head').offsetHeight, sec.offsetHeight - $('.homes__pin').offsetHeight];
radios.forEach((r, i) => r.addEventListener('change', () => {
  if (!pinned.matches) return go(i);
  const [top, len] = span();
  scrollTo({ top: top + len * (i + .12) / 4, behavior: 'instant' });
}));

/** Called on every scroll pass by home.js. */
export function stepHomes() {
  if (!pinned.matches) return radios.forEach(r => r.parentNode.style.removeProperty('--f'));
  const [top, len] = span(), p = clamp((scrollY - top) / len) * 4;
  radios.forEach((r, i) => r.parentNode.style.setProperty('--f', clamp(p - i)));
  go(Math.min(3, Math.floor(p)));
}
