/** Small helpers shared by the page scripts. No dependencies. */
export const $ = (s, r = document) => r.querySelector(s);

export const calm = matchMedia('(prefers-reduced-motion: reduce)');
export const pinned = matchMedia('(min-width:901px) and (min-height:640px) and (prefers-reduced-motion:no-preference)');
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const anim = (el, frames, ms, extra) => calm.matches ? null : el.animate(frames, { duration: ms, easing: 'cubic-bezier(.2,.8,.2,1)', ...extra });
/* Run once, the first time an element is properly on screen. */
export const seen = (el, share, fn) => {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.disconnect(); fn(); } }), { threshold: share });
  io.observe(el);
};
/* Swap a stacked picture with a wipe; `dir` is the side the new one enters from. */
export const wipe = (all, next, dir, ms = 420) => {
  const prev = all.find(x => x.classList.contains('on'));
  if (prev === next) return;
  all.forEach(x => x.classList.remove('was'));
  prev?.classList.replace('on', 'was'); next.classList.add('on');
  const from = { right: 'inset(0 0 0 100%)', left: 'inset(0 100% 0 0)', down: 'inset(100% 0 0 0)', up: 'inset(0 0 100% 0)' }[dir];
  const a = anim(next, [{ clipPath: from }, { clipPath: 'inset(0)' }], ms);
  if (a) a.finished.then(() => prev?.classList.remove('was')).catch(() => {}); else prev?.classList.remove('was');
};
