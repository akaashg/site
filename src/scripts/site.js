/**
 * Every page: menu, reading progress, headings and rules that draw in, and the
 * case-study media guards.
 */
import { $, calm, clamp, seen } from './lib.js';

/* Tells the inline guard in BaseLayout that the scripts arrived. */
document.documentElement.dataset.ready = '';

/* ------------------------------------------------------------------ menu */
const head = $('.head'), nav = $('.nav'), toggle = $('.nav-toggle'), bar = $('.nav__bar');

const setOpen = open => {
  toggle.setAttribute('aria-expanded', String(open));
  toggle.textContent = open ? 'Close' : 'Menu';
  nav.classList.toggle('open', open);
};
toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') { setOpen(false); toggle.focus(); }
});
document.addEventListener('click', e => { if (!head.contains(e.target)) setOpen(false); });

/* The marker rests under the current page and follows the pointer or focus. */
const current = $('a[aria-current]', nav);
const mark = a => {
  if (a) bar.style.transform = `translateX(${a.parentNode.offsetLeft}px) scaleX(${a.offsetWidth / 100})`;
  else bar.style.transform = bar.style.transform.replace(/scaleX\(.*\)/, 'scaleX(0)');
};
nav.querySelectorAll('a').forEach(a => {
  a.addEventListener('pointerenter', () => mark(a));
  a.addEventListener('focus', () => mark(a));
  a.addEventListener('blur', () => mark(current));
});
nav.addEventListener('pointerleave', () => mark(current));
addEventListener('resize', () => mark(current));
document.fonts.ready.then(() => mark(current));

/* -------------------------------------------------------- reading progress */
let queued = false;
const read = () => {
  queued = false;
  head.style.setProperty('--read', clamp(scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)));
};
addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(read); } }, { passive: true });
read();

/* ----------------------------------------------------------- first reveals */
document.querySelectorAll('.rise').forEach(h => seen(h, 0.01, () => h.classList.add('in')));
document.querySelectorAll('.ruled > *').forEach(row => seen(row, 0, () => row.classList.add('in')));

/* ------------------------------------------------------- case-study media */

/* Case-study clips are silent loops. They carry no autoplay attribute, so
   nothing moves until this runs -- a visitor who asked for less motion gets
   the poster frame and controls instead. */
document.querySelectorAll('video[data-autoplay]').forEach(clip => {
  if (calm.matches) { clip.controls = true; return; }
  clip.muted = true;
  /* Autoplay can still be refused (data saver, low power); fall back to
     controls rather than leaving a frozen poster with no way to play. The
     promise also rejects transiently while the first frames load even though
     playback then starts, so only surface controls if it is still paused. */
  clip.play().catch(() => { if (clip.paused) clip.controls = true; });
});

/* YouTube embeds are swapped in on click rather than shipped in the markup, so
   opening a case study makes no request to YouTube and sets no third-party
   cookie. nocookie host for the same reason. */
document.querySelectorAll('button[data-youtube]').forEach(facade => {
  facade.addEventListener('click', () => {
    const id = facade.dataset.youtube;
    if (!id) return;
    const frame = document.createElement('iframe');
    frame.className = 'yt-frame';
    frame.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
    frame.title = facade.getAttribute('aria-label') ?? 'Video';
    frame.allow = 'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture';
    frame.allowFullscreen = true;
    facade.replaceWith(frame);
  }, { once: true });
});
