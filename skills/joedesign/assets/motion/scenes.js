// JOEDESIGN effect catalog, scene layer: seven showpieces that let the visitor drive something.
// Pick at most one for a page. The pictures are yours; these only move them. Needs scenes.css and motion.js.
import { SPRINGS, clamp, css, ms, onceVisible, reduced, scrub, spring } from './motion.js';

const nothing = () => {};
const on = (target, type, fn) => { target.addEventListener(type, fn); return () => target.removeEventListener(type, fn); };
const all = (offs) => () => offs.forEach((f) => f());
const smooth = (t) => t * t * (3 - 2 * t);
// Every [data-at="from to"] inside gets --k, its own 0-1 part of the whole. CSS decides what that means.
const spread = (root) => {
  const parts = [...root.querySelectorAll('[data-at]')].map((e) => [e, ...e.dataset.at.split(' ').map(Number)]);
  return (p) => { root.style.setProperty('--t', p.toFixed(4)); parts.forEach(([e, a, b]) => e.style.setProperty('--k', clamp((p - a) / Math.max(0.001, b - a)).toFixed(4))); };
};

// One place, and the scroll is its clock. .jm-pin > .jm-stage > .jm-scene with [data-at] parts.
export function timeScene(pin, { onTime = nothing, rest = 1 } = {}) {
  const set = spread(pin), go = (p) => { set(p); onTime(p); };
  if (reduced()) { go(rest); return nothing; }
  return scrub(pin, go, 'pin');
}

// The small thing you chose flies up into the round glass; the last one slides out of view.
// .jm-look holds [data-see] buttons with a small picture each, and .jm-lens > one view per button.
export function lensSwap(root, { onPick = nothing } = {}) {
  const lens = root.querySelector('.jm-lens'), views = [...lens.children], buttons = [...root.querySelectorAll('[data-see]')];
  let now = -1, land = nothing;
  const pick = (i) => {
    if (i === now || !views[i]) return;
    land(); const was = now; now = i;
    buttons.forEach((b, n) => b.setAttribute('aria-pressed', n === i));
    const settle = () => views.forEach((v, n) => { v.style.visibility = n === i ? '' : 'hidden'; v.inert = n !== i; });
    onPick(i, buttons[i]);
    if (was < 0 || reduced()) { settle(); return; }
    settle(); views[i].style.visibility = 'hidden'; views[was].style.visibility = '';
    const small = (buttons[i].querySelector('svg, img, canvas') ?? buttons[i]).getBoundingClientRect(), frame = lens.getBoundingClientRect(), at = root.getBoundingClientRect();
    const big = { left: frame.left + lens.clientLeft, top: frame.top + lens.clientTop, width: lens.clientWidth, height: lens.clientHeight }; // inside any rim
    const ghost = Object.assign(document.createElement('div'), { className: 'jm-lens-ghost' });
    ghost.setAttribute('aria-hidden', 'true'); ghost.inert = true;
    const copy = views[i].cloneNode(true); copy.style.visibility = ''; copy.removeAttribute('id'); ghost.append(copy);
    Object.assign(ghost.style, { left: `${big.left - at.left}px`, top: `${big.top - at.top}px`, width: `${big.width}px`, height: `${big.height}px` });
    root.append(ghost);
    const dx = small.left + small.width / 2 - big.left - big.width / 2, dy = small.top + small.height / 2 - big.top - big.height / 2;
    const timing = { duration: ms('--dur-scene') * 1.25, easing: css('--ease-travel') };
    const fly = ghost.animate([{ transform: `translate(${dx}px, ${dy}px) scale(${Math.min(small.width, small.height) / big.width})` }, { transform: 'none' }], timing);
    const leave = views[was].animate([{ transform: 'none' }, { transform: `translateX(${i > was ? -100 : 100}%)` }], timing);
    land = () => { land = nothing; fly.cancel(); leave.cancel(); ghost.remove(); settle(); };
    fly.finished.then(() => land(), nothing);
  };
  const off = on(root, 'click', (e) => { const i = buttons.indexOf(e.target.closest('[data-see]')); if (i >= 0) pick(i); });
  pick(Math.max(0, buttons.findIndex((b) => b.getAttribute('aria-pressed') === 'true')));
  return { pick, stop() { land(); off(); } };
}

// Round parts of the lettering are wheels: the line rolls in on them, and a push sends it off and back.
// Mark round inline-block parts with data-wheel. They turn exactly as far as they travel.
export function wheelSign(line, { from = -0.6, push = 1700 } = {}) {
  if (reduced()) return { push: nothing, stop: nothing };
  const wheels = [...line.querySelectorAll('[data-wheel]')];
  let radius = [];
  const measure = () => { radius = wheels.map((w) => w.offsetWidth / 2 || 1); };
  const s = spring({ stiffness: 34, damping: 9.5, precision: 0.2, onUpdate: (x) => { line.style.transform = `translateX(${x}px)`; wheels.forEach((w, i) => { w.style.transform = `rotate(${x / radius[i]}rad)`; }); } });
  measure(); s.set(from * innerWidth);
  const offs = [onceVisible(line.parentElement, () => s.to(0), 0.2), on(window, 'resize', measure)];
  return { push: (way = 1) => s.to(0, way * push), stop() { s.stop(); all(offs)(); line.style.transform = ''; wheels.forEach((w) => { w.style.transform = ''; }); } };
}

// A process in the visitor's hand: the slider is the work, and the view goes to where the work is.
// .jm-demo > .jm-demo-view > picture with [data-at] parts, and input[type=range].
// views: [{ at: 0, x: 0.5, y: 0.5, zoom: 1, say: '…' }, …], x and y inside the picture.
export function scrubDemo(root, views, { duration = 5200, onStep = nothing } = {}) {
  const range = root.querySelector('input[type="range"]'), picture = root.querySelector('.jm-demo-view').firstElementChild, set = spread(root);
  let p = 0, step = -1, frame = 0;
  range.min = 0; range.max = 1000; range.step = 5;
  const show = (next) => {
    p = clamp(next); set(p); range.value = Math.round(p * 1000);
    const i = views.findLastIndex((v) => v.at <= p + 0.001), a = views[Math.max(0, i)], b = views[Math.min(views.length - 1, i + 1)];
    const t = b === a ? 0 : smooth(clamp((p - a.at) / (b.at - a.at))), mix = (k) => a[k] + (b[k] - a[k]) * t, zoom = reduced() ? 1 : mix('zoom');
    const shift = (c) => clamp(0.5 - c * zoom, 1 - zoom, 0) * 100; // never past the picture's edge
    picture.style.transform = `translate(${shift(mix('x'))}%, ${shift(mix('y'))}%) scale(${zoom})`;
    if (i !== step) { step = i; range.setAttribute('aria-valuetext', a.say); onStep(i, a); }
  };
  const halt = () => { cancelAnimationFrame(frame); frame = 0; root.classList.remove('is-playing'); };
  const play = () => {
    halt(); if (reduced()) { show(1); return; }
    let last = performance.now(); if (p >= 1) show(0);
    root.classList.add('is-playing');
    const tick = (now) => { show(p + (now - last) / duration); last = now; if (p < 1) frame = requestAnimationFrame(tick); else halt(); };
    frame = requestAnimationFrame(tick);
  };
  const offs = [on(range, 'input', () => { halt(); show(range.value / 1000); }), on(range, 'pointerdown', halt)];
  show(0);
  return { play, halt, show, stop() { halt(); all(offs)(); picture.style.transform = ''; } };
}

// Before and after in the same frame; the edge follows the pointer. .jm-wipe > before, after, input[type=range]
export function compareWipe(box, { start = 50 } = {}) {
  const range = box.querySelector('input[type="range"]');
  let id = null, peek = nothing;
  const set = (v) => { const n = clamp(v, 0, 100); range.value = n; box.style.setProperty('--jm-cut', `${n}%`); };
  const at = (e) => { const r = box.getBoundingClientRect(); set(((e.clientX - r.left) / r.width) * 100); };
  const s = spring({ ...SPRINGS.heavy, value: start, onUpdate: set });
  const touch = () => { peek(); s.stop(); };
  const offs = [
    on(box, 'pointerdown', (e) => { if (e.button) return; touch(); id = e.pointerId; box.setPointerCapture(id); range.focus({ preventScroll: true, focusVisible: false }); if (e.pointerType === 'mouse') { e.preventDefault(); at(e); } }),
    on(box, 'pointermove', (e) => { if (e.pointerId === id) at(e); }),
    on(box, 'pointerup', (e) => { if (e.pointerId === id) { if (e.pointerType !== 'mouse') at(e); id = null; } }), on(box, 'pointercancel', () => { id = null; }),
    on(range, 'input', () => { touch(); set(+range.value); }),
  ];
  set(start);
  if (!reduced()) peek = onceVisible(box, () => s.to(start, -170), 0.6); // one small lean shows that it moves
  return () => { peek(); s.stop(); all(offs)(); };
}

// Something rides a drawn line as the page scrolls: it tilts with the slope and its wheels turn with the ground covered.
// svg: path[data-road], g[data-rider] drawn with its ground point at 0,0, g[data-roll="radius"], [data-mark="0.4"].
export function ridePath(svg, { base = 40, range = 'cross', area = svg } = {}) {
  const road = svg.querySelector('[data-road]'), rider = svg.querySelector('[data-rider]'), wheels = [...rider.querySelectorAll('[data-roll]')], marks = [...svg.querySelectorAll('[data-mark]')];
  const length = road.getTotalLength();
  const go = (p) => {
    const d = base / 2 + p * (length - base), a = road.getPointAtLength(d - base / 2), b = road.getPointAtLength(d + base / 2);
    rider.setAttribute('transform', `translate(${((a.x + b.x) / 2).toFixed(2)} ${((a.y + b.y) / 2).toFixed(2)}) rotate(${((Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI).toFixed(2)})`);
    wheels.forEach((w) => { w.style.transform = `rotate(${(d / +w.dataset.roll).toFixed(3)}rad)`; });
    marks.forEach((m) => m.classList.toggle('is-passed', p >= +m.dataset.mark));
    svg.style.setProperty('--t', p.toFixed(4));
  };
  if (reduced()) { go(1); return nothing; }
  return scrub(area, (p) => go(range === 'cross' ? clamp((p - 0.18) / 0.64) : p), range);
}

// Lettering that breaks up between stations and clears on one. It moves only while the dial does.
// title: a plain-text element. range: input[type=range]. stations: an array of words.
export function tuner(range, title, stations, { bands = 16, reach = 0.5, onTune = nothing } = {}) {
  const last = stations.length - 1, real = document.createElement('span'), noise = document.createElement('span');
  const strips = Array.from({ length: bands }, (_, i) => { const s = document.createElement('span'); s.style.clipPath = `inset(${(i / bands) * 100}% -100vw ${100 - ((i + 1) / bands) * 100 - 0.4}% -100vw)`; return s; });
  const original = title.textContent, dice = (n) => { const v = Math.sin(n * 127.1) * 43758.5453; return (v - Math.floor(v)) * 2 - 1; };
  let shown = -1, goal = clamp(Math.round(+range.getAttribute('value') || 0), 0, last), held = false;
  range.min = 0; range.max = last; range.step = 'any';
  noise.className = 'jm-static'; noise.setAttribute('aria-hidden', 'true'); noise.append(...strips);
  title.classList.add('jm-tuned'); title.replaceChildren(real, noise);
  const draw = (x) => {
    const i = clamp(Math.round(x), 0, last), away = reduced() ? 0 : clamp((Math.abs(x - i) - 0.03) * 2.4);
    if (i !== shown) { shown = i; real.textContent = stations[i]; strips.forEach((s) => { s.textContent = stations[i]; }); range.setAttribute('aria-valuetext', stations[i]); onTune(i); }
    title.classList.toggle('is-lost', away > 0);
    if (away) { const beat = Math.floor(x * 26), size = parseFloat(getComputedStyle(title).fontSize); strips.forEach((s, n) => { s.style.transform = `translateX(${(dice(n * 7.3 + beat) * away * away * size * reach * 2).toFixed(1)}px)`; s.style.opacity = away > 0.45 && dice(n * 3.1 + beat * 1.7) > 1.7 - away * 1.5 ? 0 : 1; }); }
  };
  const s = spring({ ...SPRINGS.settle, value: goal, precision: 0.002, onUpdate: (x) => { range.value = x; draw(x); } });
  const tune = (i) => { goal = clamp(i, 0, last); s.to(goal); };
  const offs = [
    on(range, 'pointerdown', () => { held = true; s.stop(); }),
    on(range, 'input', () => { const x = +range.value; s.set(x); if (!held) tune(Math.round(x)); }),
    on(range, 'change', () => { held = false; tune(Math.round(+range.value)); }),
    on(range, 'pointercancel', () => { held = false; tune(Math.round(+range.value)); }),
    on(range, 'keydown', (e) => { const to = { ArrowRight: goal + 1, ArrowUp: goal + 1, ArrowLeft: goal - 1, ArrowDown: goal - 1, Home: 0, End: last }[e.key]; if (to !== undefined) { e.preventDefault(); tune(to); } }),
  ];
  range.value = goal; draw(goal);
  return { tune, stop() { s.stop(); all(offs)(); title.classList.remove('jm-tuned', 'is-lost'); title.textContent = original; } };
}
