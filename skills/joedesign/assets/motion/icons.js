// JOEDESIGN effect catalog, icon layer: 23 small answers an icon can give.
// An icon moves once, when something happens. It loops only while something is going on.
// Any icon set works: give the parts the same data-p names as in DRAWINGS. Needs icons.css and motion.js.
import { reduced, springEasing, SPRINGS } from './motion.js';

const wrap = (body) => `<svg class="ji" viewBox="0 0 24 24" aria-hidden="true">${body}</svg>`;
const rays = Array.from({ length: 8 }, (_, i) => `<path data-p="ray" pathLength="1" transform="rotate(${i * 45} 12 12)" d="M12 5V1.5"/>`).join('');
export const DRAWINGS = {
  // the state changed
  pop: '<path data-p="body" d="M12 20.5C5 15.6 2.8 12.2 2.8 8.9A4.9 4.9 0 0 1 12 6.6a4.9 4.9 0 0 1 9.2 2.3c0 3.3-2.2 6.7-9.2 11.6z"/>',
  fill: '<path d="m12 2.8 2.85 5.9 6.45.9-4.7 4.5 1.15 6.4L12 17.4l-5.75 3.1 1.15-6.4-4.7-4.5 6.45-.9z"/><path data-p="fill" d="m12 2.8 2.85 5.9 6.45.9-4.7 4.5 1.15 6.4L12 17.4l-5.75 3.1 1.15-6.4-4.7-4.5 6.45-.9z"/>',
  burst: `<path data-p="body" d="M12 5.5c.9 4.2 2.3 5.6 6.5 6.5-4.2.9-5.6 2.3-6.5 6.5-.9-4.2-2.3-5.6-6.5-6.5 4.2-.9 5.6-2.3 6.5-6.5z"/>${rays}`,
  morph: '<path data-p="top" d="M4 6h16"/><path data-p="mid" d="M4 12h16"/><path data-p="low" d="M4 18h16"/>',
  draw: '<circle cx="12" cy="12" r="9"/><path data-p="line" pathLength="1" d="m7.8 12.3 2.9 2.9 5.6-6"/>',
  toggle: '<rect x="1.5" y="6" width="21" height="12" rx="6"/><circle data-p="knob" cx="7.5" cy="12" r="3"/>',
  flip: '<g data-p="front"><rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M2.5 9.5h19M6 15h4"/></g><g data-p="back"><rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="m8 12.2 2.7 2.7 5.3-5.6"/></g>',
  'rotate-swap': '<g data-p="a"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/></g><path data-p="b" d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"/>',
  slash: '<path d="M3.5 9.5v5h3.5l5 4.5V5L7 9.5z"/><path data-p="wave" d="M15.5 9a4.5 4.5 0 0 1 0 6M18.3 6.5a8 8 0 0 1 0 11"/><path data-p="line" pathLength="1" d="m4 3.5 16 17"/>',
  // something is going on
  spin: '<g data-p="body"><path d="M20 11a8 8 0 0 0-14.3-4L3.5 9.5M4 13a8 8 0 0 0 14.3 4l2.2-2.5"/><path d="M3.5 4.5v5h5M20.5 19.5v-5h-5"/></g>',
  pulse: '<circle data-p="ring" cx="12" cy="12" r="10.5"/><rect x="9" y="3.5" width="6" height="10.5" rx="3"/><path d="M5.8 11.5a6.2 6.2 0 0 0 12.4 0M12 17.7v3"/>',
  typing: '<path d="M12 3.5a8.5 8.5 0 1 1-4 16l-4.5 1 1-4.3A8.5 8.5 0 0 1 12 3.5z"/><circle data-p="dot" cx="8.2" cy="12" r="1.1"/><circle data-p="dot" cx="12" cy="12" r="1.1"/><circle data-p="dot" cx="15.8" cy="12" r="1.1"/>',
  equalizer: '<path data-p="bar" d="M6 19V6"/><path data-p="bar" d="M12 19V6"/><path data-p="bar" d="M18 19V6"/>',
  progress: '<circle data-p="ripple" cx="12" cy="12" r="9.5"/><g data-p="body"><circle data-p="track" cx="12" cy="12" r="9.5"/><circle data-p="ring" pathLength="1" cx="12" cy="12" r="9.5" transform="rotate(-90 12 12)"/><path data-p="arrow" d="M12 7.5v8.5M8.5 12.7 12 16.2l3.5-3.5"/><path data-p="done" pathLength="1" d="m7.8 12.3 2.9 2.9 5.6-6"/></g>',
  // sent, received, arrived
  'fly-out': '<path data-p="body" d="M21 3 3 10.3l7 3.2M21 3l-7.5 18-3.5-7.5M21 3 10 13.5"/>',
  bounce: '<path data-p="arrow" d="M12 3.5v11.5M7.5 10.8 12 15.3l4.5-4.5"/><path d="M4 15v4.5h16V15"/>',
  'drop-in': '<ellipse data-p="shadow" cx="12" cy="21.5" rx="4.5" ry="1"/><path data-p="body" d="M12 20.5c-4.7-4.8-7-8.1-7-11.1a7 7 0 0 1 14 0c0 3-2.3 6.3-7 11.1zM12 12a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2z"/>',
  // look here
  shake: '<path data-p="body" d="M5.5 17.5c1.2-1.4 1.5-3 1.5-7a5 5 0 0 1 10 0c0 4 .3 5.6 1.5 7z"/><path data-p="clapper" d="M10 20.5a2.2 2.2 0 0 0 4 0"/>',
  nudge: '<path data-p="body" d="M4 12h16M13.5 5.5 20 12l-6.5 6.5"/>',
  'scroll-cue': '<rect x="7" y="2.5" width="10" height="19" rx="5"/><path data-p="dot" d="M12 7v3"/>',
  heartbeat: '<path data-p="body" d="M12 21.5a6.7 6.7 0 0 0 6.7-6.7c0-4.3-3.2-6-4.2-9.8-.3-1-.4-1.8-.4-2.5-4 1.5-5.6 5-5.2 8.3-1-.4-1.7-1.3-2-2.3-1 1.5-1.6 3.5-1.6 6.3a6.7 6.7 0 0 0 6.7 6.7z"/>',
  blink: '<g data-p="body"><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></g>',
  'squash-stretch': '<g data-p="body"><path d="M4.5 11.5h15v9.5h-15zM12 11.5V21"/><path data-p="lid" d="M3 7.5h18v4H3zM12 7.5v4M12 7.5C9 7.5 7 6.5 7 4.8S10.5 2.5 12 7.5c1.5-5 5-4.4 5-2.7S15 7.5 12 7.5z"/></g>',
};
for (const k of Object.keys(DRAWINGS)) DRAWINGS[k] = wrap(DRAWINGS[k]).replace('class="ji"', `class="ji" data-icon="${k}"`);

// what each kind waits for: a press that flips a state, a period of activity, or a single event
export const ICON_KIND = {
  pop: 'state', fill: 'state', burst: 'event', morph: 'state', draw: 'state', toggle: 'state', flip: 'state', 'rotate-swap': 'state', slash: 'state',
  spin: 'busy', pulse: 'busy', typing: 'busy', equalizer: 'busy', 'scroll-cue': 'busy', progress: 'value',
  'fly-out': 'event', bounce: 'event', 'drop-in': 'event', shake: 'event', nudge: 'event', heartbeat: 'event', blink: 'event', 'squash-stretch': 'event',
};

const T = (...frames) => frames.map(([offset, transform, more]) => ({ offset, transform, ...more }));
const soft = 'cubic-bezier(0.22, 1, 0.36, 1)', fall = 'cubic-bezier(0.55, 0, 1, 0.45)', mid = 'cubic-bezier(0.45, 0, 0.55, 1)';
const CLOSE = 170;
// part, keyframes, timing. The frame's own easing shapes the way to the next frame.
const PLAY = {
  pop: () => [['body', [{ transform: 'scale(0.6)' }, { transform: 'none' }], springEasing(SPRINGS.play)]],
  // the level itself is a transition in icons.css, so a second press turns it round; this is the surface
  fill: () => [['fill', [0, 9, -8, 5, -2, 0].map((d) => ({ '--ji-slosh': `${d}%`, easing: mid })), 820]],
  // starts when the ring has just closed
  progress: () => [
    ['body', T([0, 'none', { easing: soft }], [0.2, 'scale(0.84)', { easing: soft }], [0.52, 'scale(1.18)', { easing: mid }], [0.78, 'scale(0.97)', { easing: mid }], [1, 'none']), { duration: 460, delay: CLOSE }],
    ['ripple', [{ transform: 'scale(1)', opacity: 0.55, strokeWidth: 2.4 }, { transform: 'scale(1.65)', opacity: 0, strokeWidth: 0.2 }], { duration: 480, delay: CLOSE + 110, easing: soft }]],
  burst: () => [
    ['body', T([0, 'scale(1)', { easing: soft }], [0.25, 'scale(0.55)', { easing: soft }], [0.6, 'scale(1.18)', { easing: mid }], [1, 'scale(1)']), 560],
    ['ray', [{ strokeDasharray: '0 1', strokeDashoffset: 0, opacity: 1 }, { strokeDasharray: '0.8 1', strokeDashoffset: -0.1, opacity: 1, offset: 0.5 }, { strokeDasharray: '0 1', strokeDashoffset: -1, opacity: 1 }], { duration: 460, delay: 130, easing: soft }]],
  'fly-out': () => [['body', T([0, 'none', { opacity: 1, easing: soft }], [0.18, 'translate(-2px, 2px)', { opacity: 1, easing: fall }], [0.5, 'translate(20px, -20px)', { opacity: 0 }], [0.501, 'translate(-12px, 12px)', { opacity: 0, easing: soft }], [1, 'none', { opacity: 1 }]), 900]],
  bounce: () => [['arrow', T([0, 'translateY(0)', { easing: soft }], [0.2, 'translateY(-3px)', { easing: fall }], [0.45, 'translateY(3px)', { easing: soft }], [0.65, 'translateY(-1.5px)', { easing: mid }], [0.82, 'translateY(1px)', { easing: mid }], [1, 'translateY(0)']), 620]],
  'drop-in': () => [
    ['body', T([0, 'translateY(-16px)', { opacity: 0, easing: fall }], [0.38, 'translateY(0) scale(1, 1)', { opacity: 1, easing: soft }], [0.48, 'scale(1.15, 0.84)', { opacity: 1, easing: soft }], [0.68, 'translateY(-3px) scale(0.97, 1.04)', { opacity: 1, easing: mid }], [1, 'none', { opacity: 1 }]), 680],
    ['shadow', [{ transform: 'scale(0.2)', opacity: 0 }, { transform: 'scale(1.2)', opacity: 1, offset: 0.42 }, { transform: 'none', opacity: 1 }], 680]],
  shake: () => [
    ['body', [0, 16, -13, 9, -6, 3, 0].map((d) => ({ transform: `rotate(${d}deg)`, easing: mid })), 760],
    ['clapper', [0, 3, -3, 2, -1.5, 0.7, 0].map((d) => ({ transform: `translateX(${d}px)`, easing: mid })), { duration: 760, delay: 60 }]],
  nudge: () => [['body', T([0, 'none', { easing: soft }], [0.4, 'translateX(4px)', { easing: mid }], [1, 'none']), 420]],
  heartbeat: () => [['body', T([0, 'none', { easing: soft }], [0.14, 'scale(1.16)', { easing: mid }], [0.3, 'scale(1)', { easing: soft }], [0.44, 'scale(1.1)', { easing: mid }], [0.7, 'scale(1)'], [1, 'none']), 820]],
  blink: () => [['body', T([0, 'none', { easing: fall }], [0.4, 'scaleY(0.06)', { easing: soft }], [1, 'none']), 300]],
  'squash-stretch': () => [
    ['body', T([0, 'none', { easing: soft }], [0.2, 'scale(1.16, 0.8)', { easing: soft }], [0.42, 'translateY(-4px) scale(0.92, 1.12)', { easing: fall }], [0.62, 'scale(1.1, 0.88)', { easing: soft }], [0.8, 'scale(0.98, 1.03)', { easing: mid }], [1, 'none']), 720],
    ['lid', T([0, 'none'], [0.24, 'none', { easing: soft }], [0.44, 'translateY(-3px) rotate(-7deg)', { easing: fall }], [0.64, 'none'], [1, 'none']), 720]],
};

const running = new WeakMap();
// Play a single answer. Calling again starts it afresh, so quick presses never queue up.
export function playIcon(svg) {
  running.get(svg)?.forEach((a) => a.cancel());
  const parts = PLAY[svg.dataset.icon];
  if (!parts || reduced()) return;
  running.set(svg, parts().flatMap(([name, frames, timing]) => [...svg.querySelectorAll(`[data-p="${name}"]`)].map((e) => e.animate(frames, timing))));
}

const turning = new WeakMap();
// Turn a state or an activity on or off. The look of both ends is in icons.css.
export function setIcon(svg, on) {
  if (svg.dataset.on === String(on)) return;
  svg.dataset.on = on;
  if (on) playIcon(svg);
  if (svg.dataset.icon !== 'spin' || reduced()) return;
  const turn = 900, last = turning.get(svg);
  if (on) { last?.cancel(); turning.set(svg, svg.querySelector('[data-p="body"]').animate([{ transform: 'rotate(0)' }, { transform: 'rotate(360deg)' }], { duration: turn, iterations: Infinity })); }
  else if (last) last.effect.updateTiming({ iterations: Math.max(1, Math.ceil(last.currentTime / turn)) }); // finish the turn, never snap back
}

// 0 to 1, as often as news arrives: the ring runs after the value. At 1 it closes, pops and is ticked.
export function iconProgress(svg, value) {
  svg.style.setProperty('--ji-value', Math.min(1, Math.max(0, value)));
  const done = value >= 1, was = svg.dataset.on === 'true';
  svg.dataset.on = done;
  if (done && !was) playIcon(svg);
  else if (!done) running.get(svg)?.forEach((a) => a.cancel());
}

// Wire a button that holds one icon. State icons flip aria-pressed (give the button one constant
// name, such as "Mute"); event icons answer the press, and a nudge answers hover and focus.
export function iconButton(button, { onChange = () => {} } = {}) {
  const svg = button.querySelector('.ji'), kind = ICON_KIND[svg.dataset.icon];
  const flips = kind === 'state' || kind === 'busy';
  if (flips) button.setAttribute('aria-pressed', svg.dataset.on === 'true');
  const press = () => {
    if (!flips) { playIcon(svg); onChange(); return; }
    const on = button.getAttribute('aria-pressed') !== 'true';
    button.setAttribute('aria-pressed', on); setIcon(svg, on); onChange(on);
  };
  const look = (e) => { if (svg.dataset.icon === 'nudge' && (e.type === 'focus' ? button.matches(':focus-visible') : e.pointerType === 'mouse')) playIcon(svg); };
  button.addEventListener('click', press); button.addEventListener('pointerenter', look); button.addEventListener('focus', look);
  return () => { button.removeEventListener('click', press); button.removeEventListener('pointerenter', look); button.removeEventListener('focus', look); };
}
