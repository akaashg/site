/**
 * Project list: one highlight slides between rows, the preview enters from the
 * side the pointer came from, and a row opens in place.
 */
import { $, calm, wipe } from './lib.js';

const items = [...document.querySelectorAll('.item')], tiles = [...document.querySelectorAll('.peek .tile')];
let open = -1;
let shown = -1;
const bar = $('.idx__bar');
/* The preview enters from the side the pointer came from; one blue bar
   slides between rows rather than each row lighting up. */
const peek = i => { if (i !== shown) { wipe(tiles, tiles[i], i > shown ? 'down' : 'up', 340); shown = i; } };
const slide = i => {
  if (i < 0) { bar.style.opacity = 0; return; }
  const b = $('button', items[i]), y = items[i].offsetTop + items[i].clientTop;
  if (bar.style.opacity !== '1') { bar.style.transition = 'opacity .15s'; bar.offsetWidth; }
  bar.style.transform = `translateY(${y}px)`; bar.style.height = b.offsetHeight + 'px'; bar.style.opacity = 1;
  requestAnimationFrame(() => { bar.style.transition = ''; });
};
const toggle = i => {
  open = open === i ? -1 : i;
  items.forEach((it, n) => { it.classList.toggle('open', n === open); $('button', it).setAttribute('aria-expanded', String(n === open)); });
  peek(i); slide(-1);
};
items.forEach((it, i) => {
  const b = $('button', it);
  b.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') { peek(i); slide(i); } });
  b.addEventListener('focus', () => { peek(i); if (b.matches(':focus-visible')) slide(i); });
  b.addEventListener('blur', () => slide(-1));
  b.addEventListener('click', () => toggle(i));
});
$('.idx__list').addEventListener('pointerleave', () => { slide(-1); if (open >= 0) peek(open); });
peek(0);

const all = $('.idx__all');
/* Removing the button is what reveals the rest (see .item--rest). */
const showAll = () => all?.remove();
all?.addEventListener('click', () => {
  const next = items.find(it => it.classList.contains('item--rest'));
  showAll();
  $('button', next).focus({ preventScroll: true });
});

document.querySelectorAll('[data-open]').forEach(a => a.addEventListener('click', e => {
  e.preventDefault();
  const i = items.findIndex(it => it.id === 'p-' + a.dataset.open);
  if (items[i].classList.contains('item--rest')) showAll();
  if (open !== i) toggle(i);
  const b = $('button', items[i]); b.focus({ preventScroll: true });
  setTimeout(() => items[i].scrollIntoView({ block: 'center', behavior: calm.matches ? 'auto' : 'smooth' }), 300);
}));
