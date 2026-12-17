/**
 * Property Explorer: the same query, asked by different tenants.
 */
import { $, anim, calm, seen } from './lib.js';

const rows = $('#rows');
const pick = v => {
  anim($('.scan'), [{ transform: 'translateY(0)', opacity: 1 }, { transform: `translateY(${rows.offsetHeight}px)`, opacity: 1 }], 460, { easing: 'linear' });
  let n = 0;
  rows.querySelectorAll('[data-o]').forEach(li => { const s = li.dataset.o === v; n += s; li.classList.toggle('see', s); li.setAttribute('aria-hidden', String(!s)); });
  $('#px-say').textContent = n ? `${n} of 8 rows returned` : '0 of 8 rows returned. With no organisation set, the API sees nothing.';
};
document.querySelectorAll('[name=who]').forEach(r => r.addEventListener('change', () => pick(r.value)));
/* The page arrives with Agency A's rows showing; clear them so the query can run. */
if (calm.matches) pick('A');
else {
  rows.querySelectorAll('.see').forEach(li => li.classList.remove('see'));
  seen(rows, .5, () => pick($('[name=who]:checked').value));
}
