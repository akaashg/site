/**
 * Home page: loads the demos and drives the scroll scenes. One listener, at
 * most one pass per frame, and only transforms change.
 */
import { $, calm, clamp, pinned } from './lib.js';
import './arena.js';
import './twin.js';
import './tenancy.js';
import { stepHomes } from './homes.js';

const push = $('.push'), hero = $('.hero'), close = $('.close');
let queued = false;

function pass() {
  queued = false;
  if (pinned.matches) hero.style.setProperty('--p', clamp(scrollY / (push.offsetHeight - hero.offsetHeight)));
  stepHomes();
  if (!calm.matches) close.style.setProperty('--lay', clamp((innerHeight - close.getBoundingClientRect().top) / Math.min(innerHeight * 0.8, close.offsetHeight)));
}
const ask = () => { if (!queued) { queued = true; requestAnimationFrame(pass); } };

addEventListener('scroll', ask, { passive: true });
addEventListener('resize', ask);
pass();
