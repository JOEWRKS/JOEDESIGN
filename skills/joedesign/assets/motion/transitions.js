// JOEDESIGN effect catalog, screen changes: nine ways one screen gives way to the next.
// Choosing: references/effect-catalog.md. Needs motion.js, motion.css and transitions.css.
import { reduced } from './motion.js';

export const SCREEN_CHANGES = ['fade', 'dissolve', 'slide', 'push', 'zoom', 'wipe', 'reveal', 'flip', 'cube'];

let run = 0, clear = () => {}, spot = null; // spot: where the last reveal opened, inside its stage

// changeScreen('push', () => showNext()) : change() swaps the content and may be async.
// stage: the element that is the screen (the whole page if left out). back: true plays it the other way,
// so going back looks like going back. at: where 'reveal' opens from, an element or { x, y }.
// Focus, title and address are the page's own work, inside change().
export async function changeScreen(name, change, { stage = document.documentElement, back = false, at } = {}) {
  if (!SCREEN_CHANGES.includes(name)) throw new Error(`changeScreen: no '${name}'. One of ${SCREEN_CHANGES.join(', ')}`);
  if (reduced() || !document.startViewTransition) { await change(); return; }
  const mine = ++run, root = document.documentElement;
  clear();
  const r = stage === root ? { left: 0, top: 0, width: innerWidth, height: innerHeight } : stage.getBoundingClientRect();
  const b = at?.getBoundingClientRect?.(), press = b ? (b.width ? { x: b.left + b.width / 2, y: b.top + b.height / 2 } : null) : at;
  // the pressed thing is often hidden on the way back: close where it opened
  const { x, y } = press ? { x: press.x - r.left, y: press.y - r.top } : (back && spot?.stage === stage && spot) || { x: r.width / 2, y: r.height / 2 };
  if (name === 'reveal' && !back) spot = { stage, x, y };
  const values = { '--jt-x': `${x}px`, '--jt-y': `${y}px`, '--jt-w': `${r.width}px`,
    '--jt-r': `${Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y))}px` };
  for (const [k, v] of Object.entries(values)) root.style.setProperty(k, v);
  root.dataset.jt = name; root.toggleAttribute('data-jt-back', back);
  stage.style.viewTransitionName = 'jt-stage';
  clear = () => {
    clear = () => {};
    for (const k of Object.keys(values)) root.style.removeProperty(k);
    delete root.dataset.jt; root.removeAttribute('data-jt-back'); stage.style.viewTransitionName = '';
  };
  const vt = document.startViewTransition(change);
  for (const p of [vt.ready, vt.updateCallbackDone]) p.catch(() => {}); // a newer change skipped this one; errors come from finished
  try { await vt.finished; } finally { if (mine === run) clear(); }
}
