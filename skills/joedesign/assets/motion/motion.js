// JOEDESIGN effect catalog. No dependencies. Copy only the functions a page uses.
// Choosing, values and limits: references/effect-catalog.md
// Every function returns a stop function (or a controller with stop) and, under
// prefers-reduced-motion, leaves the content in its final readable state.

export const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const finePointer = () => matchMedia('(hover: hover) and (pointer: fine)').matches;
export const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const lerp = (a, b, t) => a + (b - a) * t;
export const css = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
export const ms = (name) => { const v = css(name); return parseFloat(v) * (/[^m]s$/.test(v) ? 1000 : 1); };
const nothing = () => {};

// ---------------------------------------------------------------- springs

export const SPRINGS = {
  snap: { stiffness: 420, damping: 38 },   // menus, toggles, small panels: no visible bounce
  settle: { stiffness: 210, damping: 27 }, // cards and sheets: one faint overshoot
  heavy: { stiffness: 110, damping: 21 },  // large pictures and full panels: slow, solid
  play: { stiffness: 320, damping: 15 },   // small light objects only: visible bounce
};

// A value that can be redirected at any moment and keeps its velocity.
export function spring({ value = 0, velocity = 0, stiffness = 210, damping = 27, precision = 0.05, onUpdate = nothing, onRest = nothing } = {}) {
  let x = value, v = velocity, target = value, frame = 0, last = 0;
  const tick = (now) => {
    const dt = clamp((now - last) / 1000, 0, 0.05);
    last = now;
    const steps = Math.max(1, Math.ceil(dt / 0.004)), h = dt / steps;
    for (let i = 0; i < steps; i++) { v += (-stiffness * (x - target) - damping * v) * h; x += v * h; }
    if (Math.abs(x - target) < precision && Math.abs(v) < precision * 20) {
      x = target; v = 0; frame = 0; onUpdate(x); onRest(x); return;
    }
    onUpdate(x);
    frame = requestAnimationFrame(tick);
  };
  const stop = () => { cancelAnimationFrame(frame); frame = 0; };
  return {
    get value() { return x; },
    get velocity() { return v; },
    to(next, startVelocity = v) {
      target = next; v = startVelocity;
      if (reduced()) { stop(); x = next; v = 0; onUpdate(x); onRest(x); return; }
      if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); }
    },
    set(next) { stop(); x = target = next; v = 0; onUpdate(x); },
    stop,
  };
}

// The same spring as a CSS easing, for transitions that need no redirecting.
// springEasing(SPRINGS.settle) -> { easing: 'linear(…)', duration: ms }
export function springEasing({ stiffness = 210, damping = 27 } = {}) {
  let x = 0, v = 0, t = 0;
  const h = 0.001, path = [0];
  while (t < 3) {
    v += (stiffness * (1 - x) - damping * v) * h; x += v * h; t += h; path.push(x);
    if (Math.abs(1 - x) < 0.001 && Math.abs(v) < 0.01) break;
  }
  const points = 32, out = [];
  for (let i = 0; i <= points; i++) out.push(+path[Math.round((i / points) * (path.length - 1))].toFixed(4));
  out[points] = 1;
  return { easing: `linear(${out.join(', ')})`, duration: Math.round(t * 1000) };
}

// ---------------------------------------------------------------- scroll

const watchers = new Set();
let queued = false;
const flush = () => { queued = false; watchers.forEach((w) => w()); };
const queue = () => { if (!queued) { queued = true; requestAnimationFrame(flush); } };
function watch(fn) {
  if (!watchers.size) { addEventListener('scroll', queue, { passive: true }); addEventListener('resize', queue); }
  watchers.add(fn); queue();
  return () => {
    watchers.delete(fn);
    if (!watchers.size) { removeEventListener('scroll', queue); removeEventListener('resize', queue); }
  };
}

// Scroll position IS the progress: stopping the scroll stops the motion.
// cross: enters at the bottom to leaves at the top. pin: a tall wrapper's pinned length.
// read: top reaches 80% of the screen to bottom reaches 45%.
export function scrub(el, onProgress, range = 'cross') {
  return watch(() => {
    const r = el.getBoundingClientRect(), H = innerHeight;
    const p = range === 'pin' ? -r.top / Math.max(1, r.height - H)
      : range === 'read' ? (H * 0.8 - r.top) / (r.height + H * 0.35)
      : (H - r.top) / (H + r.height);
    onProgress(clamp(p), el);
  });
}

// Scroll only starts it; it then plays by time, once.
export function onceVisible(el, play, amount = 0.35) {
  const io = new IntersectionObserver((entries) => {
    if (entries.some((e) => e.isIntersecting)) { io.disconnect(); play(el); }
  }, { threshold: Math.min(amount, 0.99) });
  io.observe(el);
  return () => io.disconnect();
}

// ---------------------------------------------------------------- transitions

const named = new Set();
const clearNames = () => { named.forEach((e) => { e.style.viewTransitionName = ''; e.style.viewTransitionClass = ''; }); named.clear(); };
const nameAll = (els, kind) => els.forEach((e, i) => {
  if (!e) return;
  e.style.viewTransitionName = `jm-${i}`; e.style.viewTransitionClass = `jm jm-${kind}`; named.add(e);
});
let morphRun = 0;

// The same object continues across a view change. from[i] becomes to()[i].
// kind 'same': one picture at two sizes. 'open' / 'close': a small surface becomes a
// large one with other content, so the words keep their size instead of stretching.
export async function morph(change, { from = [], to = () => [], kind = 'same' } = {}) {
  if (reduced() || !document.startViewTransition) { await change(); return; }
  const run = ++morphRun;
  clearNames(); nameAll(from, kind);
  const vt = document.startViewTransition(async () => { clearNames(); await change(); nameAll(to(), kind); });
  vt.ready.catch(nothing); // a newer morph skipped this one
  try { await vt.finished; } finally { if (run === morphRun) clearNames(); }
}

// A card or button grows into a <dialog> and folds back into the same place.
export function expandDialog(trigger, dialog) {
  const open = () => morph(() => dialog.showModal(), { from: [trigger], to: () => [dialog], kind: 'open' });
  const close = () => morph(() => dialog.close(), { from: [dialog], to: () => [trigger], kind: 'close' });
  const onCancel = (e) => { e.preventDefault(); close(); };
  const onClick = (e) => { if (e.target === dialog || e.target.closest('[data-close]')) close(); };
  trigger.addEventListener('click', open);
  dialog.addEventListener('cancel', onCancel);
  dialog.addEventListener('click', onClick);
  return () => { trigger.removeEventListener('click', open); dialog.removeEventListener('cancel', onCancel); dialog.removeEventListener('click', onClick); };
}

// Filter, sort or switch layout: each item travels to its new place.
// Calling again mid-flight continues from where the items are now.
const flights = new WeakMap();
export function rearrange(items, change, { springOf = SPRINGS.settle, resize = false } = {}) {
  items = [...items];
  const shown = (e) => e.getClientRects().length > 0;
  const before = new Map(items.filter(shown).map((e) => [e, e.getBoundingClientRect()]));
  items.forEach((e) => flights.get(e)?.cancel());
  change();
  if (reduced()) return;
  const timing = springEasing(springOf);
  items.filter(shown).forEach((e) => {
    const a = before.get(e), b = e.getBoundingClientRect();
    let frames;
    if (!a) frames = [{ opacity: 0, transform: 'scale(0.94)' }, { opacity: 1, transform: 'none' }];
    else {
      const dx = a.left - b.left, dy = a.top - b.top;
      const sx = resize ? a.width / b.width : 1, sy = resize ? a.height / b.height : 1;
      if (Math.abs(dx) + Math.abs(dy) < 0.5 && Math.abs(sx - 1) + Math.abs(sy - 1) < 0.005) return;
      frames = [{ transformOrigin: '0 0', transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})` }, { transformOrigin: '0 0', transform: 'none' }];
    }
    flights.set(e, e.animate(frames, timing));
  });
}

// ---------------------------------------------------------------- reveals

// Each printed line rises out of its own edge. Plain-text elements only; the
// original text node is put back when it ends, so selection and wrapping are untouched.
export function lineMask(el, { stagger = 70, duration = ms('--dur-show') } = {}) {
  if (reduced() || el.children.length) return nothing;
  const text = el.textContent;
  let live = [], done = false;
  const restore = () => { if (done) return; done = true; live.forEach((a) => a.cancel()); el.textContent = text; el.style.visibility = ''; removeEventListener('resize', restore); };
  el.style.visibility = 'hidden';
  const play = async () => {
    await document.fonts.ready;
    if (done) return;
    const words = text.trim().split(/\s+/).map((w) => Object.assign(document.createElement('span'), { textContent: w }));
    el.replaceChildren(...words.flatMap((w) => [w, ' ']));
    const lineHeight = Math.min(...words.map((w) => w.getClientRects()[0].height));
    if (words.some((w) => w.getClientRects().length > 1 || w.offsetHeight > lineHeight * 1.5)) { restore(); return; } // a word itself wraps
    const lines = [];
    words.forEach((w) => { const l = lines.at(-1); if (l && Math.abs(l.top - w.offsetTop) < 4) l.words.push(w.textContent); else lines.push({ top: w.offsetTop, words: [w.textContent] }); });
    el.replaceChildren(...lines.flatMap((l) => {
      const mask = Object.assign(document.createElement('span'), { className: 'jm-line' });
      mask.append(Object.assign(document.createElement('span'), { textContent: l.words.join(' ') }));
      return [mask, ' '];
    }));
    el.style.visibility = '';
    addEventListener('resize', restore, { once: true });
    live = [...el.querySelectorAll('.jm-line > span')].map((s, i) => s.animate(
      [{ transform: 'translateY(115%)' }, { transform: 'none' }],
      { duration, delay: i * stagger, easing: css('--ease-arrive-sharp'), fill: 'backwards' }));
    Promise.all(live.map((a) => a.finished)).then(restore, nothing);
  };
  const unwatch = onceVisible(el, play);
  return () => { unwatch(); restore(); };
}

// <figure class="jm-offset"><span class="jm-frame"><img></span></figure>
export function offsetMask(el, { from = 'bottom', lag = 160, duration = ms('--dur-show') } = {}) {
  const frame = el.querySelector('.jm-frame'), inner = frame.firstElementChild;
  if (reduced()) return nothing;
  const shut = { bottom: 'inset(100% 0 0 0)', top: 'inset(0 0 100% 0)', left: 'inset(0 100% 0 0)', right: 'inset(0 0 0 100%)' }[from];
  frame.style.clipPath = shut;
  const open = () => { frame.style.clipPath = ''; };
  const unwatch = onceVisible(el, () => {
    open();
    const easing = css('--ease-travel-dramatic'), frames = [{ clipPath: shut }, { clipPath: 'inset(0)' }];
    frame.animate(frames, { duration, easing });
    inner.animate(frames, { duration, easing, delay: lag, fill: 'backwards' });
  });
  return () => { unwatch(); open(); };
}

// The passage is readable from the start; what has been read takes full ink.
export function readingHighlight(el) {
  if (reduced() || el.children.length) return nothing;
  const text = el.textContent;
  const words = text.trim().split(/\s+/).map((w) => Object.assign(document.createElement('span'), { className: 'jm-word', textContent: w }));
  el.replaceChildren(...words.flatMap((w) => [w, ' ']));
  const off = scrub(el, (p) => { const n = Math.round(p * words.length); words.forEach((w, i) => w.classList.toggle('is-read', i < n)); }, 'read');
  return () => { off(); el.textContent = text; };
}

// The picture drifts inside a frame that itself scrolls normally.
export function frameParallax(frame, { drift = 0.16 } = {}) {
  const inner = frame.firstElementChild;
  if (reduced()) return nothing;
  const off = scrub(frame, (p) => { inner.style.transform = `translateY(${(p - 0.5) * drift * 100}%) scale(${1 + drift})`; });
  return () => { off(); inner.style.transform = ''; };
}

// Sections pile up; the covered one steps back.
export function deck(list, { back = 0.06 } = {}) {
  if (reduced()) return nothing;
  const cards = [...list.children];
  const off = watch(() => {
    const tops = cards.map((c) => c.getBoundingClientRect().top);
    cards.forEach((c, i) => {
      if (i === cards.length - 1) return;
      const p = clamp(1 - (tops[i + 1] - tops[i]) / Math.max(1, c.offsetHeight));
      c.style.transform = `scale(${1 - back * p})`;
    });
  });
  return () => { off(); cards.forEach((c) => { c.style.transform = ''; }); };
}

// The border between two scenes bends and climbs. .jm-pin > .jm-stage > two .jm-scene
export function seam(pin, { bow = 0.22 } = {}) {
  const next = pin.querySelectorAll('.jm-scene')[1];
  if (reduced()) return nothing;
  const off = scrub(pin, (p) => {
    const q = clamp((p - 0.15) / 0.7), points = [];
    const edge = 1 - q, bend = bow * Math.sin(Math.PI * q);
    for (let i = 0; i <= 24; i++) { const x = i / 24; points.push(`${(x * 100).toFixed(2)}% ${((edge - bend * Math.sin(Math.PI * x)) * 100).toFixed(2)}%`); }
    next.style.clipPath = `polygon(${points.join(', ')}, 100% 100%, 0% 100%)`;
    next.inert = q < 0.5;
  }, 'pin');
  return () => { off(); next.style.clipPath = ''; next.inert = false; };
}

// One letter stays put while the sentence grows past the screen into the next scene.
// Mark the letter with data-pivot="x y" (0-1 inside its box) and put that point on a thick solid
// stroke: a point in a gap never fills the screen with the letter's colour.
export function pivotZoom(pin, { scale = 80 } = {}) {
  const [first, next] = pin.querySelectorAll('.jm-scene');
  const letter = first.querySelector('[data-pivot]'), line = letter.closest('[data-pivot-line]');
  const [px = 0.5, py = 0.5] = letter.dataset.pivot.split(' ').filter(Boolean).map(Number);
  if (reduced()) return nothing;
  const off = scrub(pin, (p) => {
    const q = clamp(p / 0.74);
    line.style.transform = 'none';
    const a = line.getBoundingClientRect(), b = letter.getBoundingClientRect();
    line.style.transformOrigin = `${b.left - a.left + b.width * px}px ${b.top - a.top + b.height * py}px`;
    line.style.transform = `scale(${Math.pow(scale, q * q)})`;
    const shown = clamp((p - 0.72) / 0.12);
    next.style.opacity = shown; next.inert = shown < 0.5;
  }, 'pin');
  return () => { off(); line.style.transform = ''; next.style.opacity = ''; next.inert = false; };
}

// ---------------------------------------------------------------- pointer

// The name of what is under the pointer travels with it. [data-cursor="Open"]
export function contextCursor(area, bubble) {
  if (!finePointer()) return nothing;
  let tx = 0, ty = 0, x = 0, y = 0, frame = 0;
  bubble.classList.add('jm-cursor'); bubble.setAttribute('aria-hidden', 'true');
  const tick = () => {
    const k = reduced() ? 1 : 0.22;
    x = lerp(x, tx, k); y = lerp(y, ty, k);
    bubble.style.transform = `translate(${x + 14}px, ${y + 14}px)`;
    frame = Math.abs(tx - x) + Math.abs(ty - y) > 0.1 ? requestAnimationFrame(tick) : 0;
  };
  const move = (e) => {
    const target = e.target.closest('[data-cursor]');
    const wasOn = bubble.classList.contains('is-on');
    bubble.classList.toggle('is-on', !!target);
    if (target) bubble.textContent = target.dataset.cursor;
    tx = Math.min(e.clientX, innerWidth - bubble.offsetWidth - 24); ty = Math.min(e.clientY, innerHeight - bubble.offsetHeight - 24);
    if (!wasOn) { x = tx; y = ty; }
    if (!frame) frame = requestAnimationFrame(tick);
  };
  const leave = () => bubble.classList.remove('is-on');
  area.addEventListener('pointermove', move); area.addEventListener('pointerleave', leave);
  return () => { cancelAnimationFrame(frame); area.removeEventListener('pointermove', move); area.removeEventListener('pointerleave', leave); leave(); };
}

// A word in running text opens its picture. <button data-preview="id"> + #id.jm-preview
export function inlinePreview(text) {
  let open = null, pinned = false;
  const box = (b) => document.getElementById(b.dataset.preview);
  const hide = () => { if (!open) return; box(open).classList.remove('is-on'); open.setAttribute('aria-expanded', 'false'); open = null; pinned = false; };
  const place = () => { // the page may scroll under it, e.g. when Tab brings the word into view
    if (!open) return;
    const p = box(open), r = open.getBoundingClientRect(), w = p.offsetWidth, h = p.offsetHeight;
    if (r.bottom < 0 || r.top > innerHeight) { hide(); return; }
    p.style.left = `${clamp(r.left + r.width / 2 - w / 2, 12, innerWidth - w - 12)}px`;
    p.style.top = `${r.top - h - 12 > 8 ? r.top - h - 12 : r.bottom + 12}px`;
  };
  const show = (b) => {
    if (open === b) return;
    hide(); open = b; b.setAttribute('aria-expanded', 'true');
    place(); box(b).classList.add('is-on');
  };
  const on = (type, fn, target = text) => { target.addEventListener(type, fn); return () => target.removeEventListener(type, fn); };
  const word = (e) => e.target.closest('[data-preview]');
  const offs = [
    on('pointerover', (e) => { if (e.pointerType === 'mouse' && word(e) && !pinned) show(word(e)); }),
    on('pointerout', (e) => { if (e.pointerType === 'mouse' && word(e) && !pinned) hide(); }),
    on('focusin', (e) => { if (word(e)?.matches(':focus-visible')) show(word(e)); }),
    on('focusout', hide),
    on('click', (e) => { const b = word(e); if (!b) return; if (open === b && pinned) hide(); else { show(b); pinned = true; } }),
    on('keydown', (e) => { if (e.key === 'Escape') hide(); }, document),
    on('scroll', place, window), on('resize', place, window),
  ];
  text.querySelectorAll('[data-preview]').forEach((b) => b.setAttribute('aria-expanded', 'false'));
  return () => { hide(); offs.forEach((f) => f()); };
}

// The row in focus takes room from its neighbours. Rows hold a button or link.
export function focusRows(list) {
  const rows = [...list.children];
  const open = (row) => { if (!row) return; rows.forEach((r) => { const on = r === row; r.classList.toggle('is-open', on); r.querySelector('button')?.setAttribute('aria-expanded', on); }); };
  const pick = (e) => open(rows.find((r) => r.contains(e.target)));
  let timer;
  const hover = (e) => { if (e.pointerType !== 'mouse') return; clearTimeout(timer); timer = setTimeout(() => pick(e), 60); }; // passing over does not open
  list.addEventListener('pointerover', hover); list.addEventListener('focusin', pick); list.addEventListener('click', pick);
  open(rows.find((r) => r.classList.contains('is-open')) ?? rows[0]);
  return () => { clearTimeout(timer); list.removeEventListener('pointerover', hover); list.removeEventListener('focusin', pick); list.removeEventListener('click', pick); };
}

// Things that belong together answer together. [data-group="kiln"]
export function linkedGroups(area) {
  area.classList.add('jm-linked');
  const all = [...area.querySelectorAll('[data-group]')];
  const set = (g) => { area.classList.toggle('is-active', !!g); all.forEach((e) => e.classList.toggle('is-on', e.dataset.group === g)); };
  const over = (e) => set(e.target.closest('[data-group]')?.dataset.group), out = () => set(null);
  area.addEventListener('pointerover', over); area.addEventListener('pointerleave', out);
  area.addEventListener('focusin', over); area.addEventListener('focusout', out);
  return () => { out(); area.removeEventListener('pointerover', over); area.removeEventListener('pointerleave', out); area.removeEventListener('focusin', over); area.removeEventListener('focusout', out); };
}

// The face of one important button leans toward the pointer; the button does not move.
export function magnetic(button, { reach = 10 } = {}) {
  if (reduced() || !finePointer()) return nothing;
  const face = button.firstElementChild;
  let x = 0, y = 0;
  const draw = () => { face.style.transform = `translate(${x}px, ${y}px)`; };
  const sx = spring({ ...SPRINGS.settle, onUpdate: (v) => { x = v; draw(); } }), sy = spring({ ...SPRINGS.settle, onUpdate: (v) => { y = v; draw(); } });
  const move = (e) => { const r = button.getBoundingClientRect(); sx.to(((e.clientX - r.left) / r.width - 0.5) * 2 * reach); sy.to(((e.clientY - r.top) / r.height - 0.5) * 2 * reach); };
  const leave = () => { sx.to(0); sy.to(0); };
  button.addEventListener('pointermove', move); button.addEventListener('pointerleave', leave);
  return () => { sx.stop(); sy.stop(); face.style.transform = ''; button.removeEventListener('pointermove', move); button.removeEventListener('pointerleave', leave); };
}

// ---------------------------------------------------------------- drag

export const resist = (over, size) => (over * size * 0.55) / (size + 0.55 * Math.abs(over)); // follows less the further it goes

// Moves are heard on the window: a fast flick leaves a thin handle before its first move arrives.
export function dragging(el, { axis, start = nothing, move, end }) {
  let id = null, from = 0, moved = false, trail = [];
  const at = (e) => (axis === 'x' ? e.clientX : e.clientY);
  const down = (e) => { if (e.button || id !== null) return; id = e.pointerId; from = at(e); moved = false; trail = [[e.timeStamp, from]]; follow(true); start(); };
  const go = (e) => {
    if (e.pointerId !== id) return;
    const d = at(e) - from;
    if (!moved && Math.abs(d) < 6) return;
    if (!moved) { moved = true; el.setPointerCapture(id); el.classList.add('is-dragging'); }
    trail.push([e.timeStamp, at(e)]); while (trail.length > 2 && e.timeStamp - trail[0][0] > 100) trail.shift();
    move(d);
  };
  const up = (e) => {
    if (e.pointerId !== id) return;
    id = null; follow(false); el.classList.remove('is-dragging');
    setTimeout(() => { moved = false; }); // the click that follows a drag is swallowed, later ones are not
    const [t0, p0] = trail[0], [, p1] = trail.at(-1), dt = (e.timeStamp - t0) / 1000;
    end(e.type === 'pointercancel' || dt <= 0 ? 0 : (p1 - p0) / dt, moved);
  };
  const click = (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } };
  const native = (e) => e.preventDefault();
  const held = [['pointermove', go], ['pointerup', up], ['pointercancel', up]];
  const follow = (yes) => held.forEach(([n, f]) => (yes ? addEventListener(n, f) : removeEventListener(n, f)));
  const events = [['pointerdown', down], ['dragstart', native]];
  events.forEach(([n, f]) => el.addEventListener(n, f)); el.addEventListener('click', click, true);
  return () => { follow(false); events.forEach(([n, f]) => el.removeEventListener(n, f)); el.removeEventListener('click', click, true); };
}

// Throwable row: direct tracking, resistance past the ends, release keeps the speed.
// .jm-drag > .jm-track > items. Give it previous/next buttons as well.
export function dragRow(view, { onIndex = nothing } = {}) {
  const track = view.querySelector('.jm-track'), items = [...track.children];
  let index = 0, base = 0;
  const s = spring({ ...SPRINGS.settle, onUpdate: (x) => { track.style.transform = `translateX(${x}px)`; } });
  const min = () => Math.min(0, view.clientWidth - track.scrollWidth);
  const stopAt = (i) => Math.max(min(), -(items[i].offsetLeft - items[0].offsetLeft));
  const go = (i, v) => { index = clamp(i, 0, items.length - 1); s.to(stopAt(index), v); onIndex(index, items.length); };
  const off = dragging(view, {
    axis: 'x',
    start: () => { s.stop(); base = s.value; },
    move: (d) => { const x = base + d, lo = min(); s.set(x > 0 ? resist(x, view.clientWidth) : x < lo ? lo + resist(x - lo, view.clientWidth) : x); },
    end: (v) => {
      const landing = s.value + v * 0.18; // where the throw would come to rest
      let best = 0; items.forEach((_, i) => { if (Math.abs(stopAt(i) - landing) < Math.abs(stopAt(best) - landing)) best = i; });
      go(best, v);
    },
  });
  const shown = (e) => { const i = items.findIndex((n) => n.contains(e.target)); view.scrollLeft = 0; if (i >= 0 && e.target.matches(':focus-visible')) go(i); };
  const resize = () => s.set(stopAt(index));
  view.addEventListener('focusin', shown); addEventListener('resize', resize);
  onIndex(0, items.length);
  return { next: () => go(index + 1), previous: () => go(index - 1), stop() { s.stop(); off(); view.removeEventListener('focusin', shown); removeEventListener('resize', resize); track.style.transform = ''; } };
}

// .jm-underlay > .jm-under + .jm-front(with .jm-handle button). Drag or press.
export function underlay(root, { onChange = nothing } = {}) {
  const front = root.querySelector('.jm-front'), under = root.querySelector('.jm-under'), handle = root.querySelector('.jm-handle');
  let open = false, base = 0;
  const s = spring({ ...SPRINGS.settle, onUpdate: (y) => { front.style.transform = `translateY(${y}px)`; } });
  const depth = () => under.offsetHeight;
  const set = (next, v) => { open = next; under.inert = !open; handle.setAttribute('aria-expanded', open); s.to(open ? -depth() : 0, v); onChange(open); };
  const off = dragging(handle, {
    axis: 'y',
    start: () => { s.stop(); base = s.value; },
    move: (d) => { const y = base + d, lo = -depth(); s.set(y > 0 ? resist(y, 200) : y < lo ? lo + resist(y - lo, 200) : y); },
    end: (v, moved) => { if (moved) set(Math.abs(v) > 300 ? v < 0 : s.value < -depth() / 2, v); else s.to(open ? -depth() : 0); },
  });
  const press = () => set(!open);
  handle.addEventListener('click', press); set(false);
  return { toggle: press, stop() { s.stop(); off(); handle.removeEventListener('click', press); front.style.transform = ''; under.inert = false; } };
}

// ---------------------------------------------------------------- feedback

// One button carries idle, busy, done and failed; its width follows the words.
// labels: { busy, done, failed }. The task is a function that returns a promise.
export function stateButton(button, task, labels) {
  const idle = button.textContent;
  let busy = false, timer;
  const say = (text) => {
    const w0 = button.offsetWidth;
    button.textContent = text;
    if (reduced()) return;
    button.getAnimations().forEach((a) => a.cancel());
    const w1 = button.offsetWidth;
    button.animate([{ width: `${w0}px` }, { width: `${w1}px` }], springEasing(SPRINGS.snap));
  };
  const status = document.createElement('span');
  status.setAttribute('role', 'status'); status.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)';
  button.after(status); button.classList.add('jm-state');
  const press = async () => {
    if (busy) return;
    busy = true; clearTimeout(timer); button.setAttribute('aria-disabled', 'true'); button.dataset.state = 'busy'; say(labels.busy);
    let state = 'done';
    try { await task(); } catch { state = 'failed'; }
    busy = false; button.removeAttribute('aria-disabled'); button.dataset.state = state; say(labels[state]); status.textContent = labels[state];
    timer = setTimeout(() => { delete button.dataset.state; say(idle); status.textContent = ''; }, 2200);
  };
  button.addEventListener('click', press);
  return () => { clearTimeout(timer); button.removeEventListener('click', press); button.textContent = idle; delete button.dataset.state; status.remove(); };
}

// A changed value rolls in the direction it changed. rollText(el, '3', 1)
export function rollText(el, next, direction = 1) {
  if (el.dataset.value === undefined) el.dataset.value = el.textContent;
  if (el.dataset.value === String(next)) return;
  const previous = el.dataset.value;
  el.dataset.value = next;
  if (reduced()) { el.textContent = next; return; }
  el.classList.add('jm-roll');
  const make = (t) => Object.assign(document.createElement('span'), { textContent: t });
  const out = make(previous), into = make(next);
  out.setAttribute('aria-hidden', 'true');
  el.replaceChildren(out, into);
  const timing = { duration: ms('--dur-panel'), easing: css('--ease-arrive') };
  out.animate([{ transform: 'none' }, { transform: `translateY(${-100 * direction}%)` }], { ...timing, fill: 'forwards' });
  into.animate([{ transform: `translateY(${100 * direction}%)` }, { transform: 'none' }], timing).finished.then(() => { if (into.isConnected) el.textContent = next; }, nothing);
}

// The bar gives way while reading on and returns on the first real move back.
export function scrollNav(nav, { threshold = 48 } = {}) {
  let last = scrollY, run = 0;
  const set = (compact) => nav.classList.toggle('is-compact', compact);
  const off = watch(() => {
    const d = scrollY - last; last = scrollY;
    run = Math.sign(d) === Math.sign(run) ? run + d : d;
    if (scrollY < 80 || nav.contains(document.activeElement)) set(false);
    else if (run > threshold) set(true);
    else if (run < -threshold) set(false);
  });
  const focus = () => set(false);
  nav.addEventListener('focusin', focus);
  return () => { off(); nav.removeEventListener('focusin', focus); set(false); };
}
