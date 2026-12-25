// JOEDESIGN effect catalog, component layer: how ordinary controls answer.
// Press, switch, checkbox and radio are CSS only (components.css). Needs motion.js.
import { SPRINGS, clamp, css, dragging, ms, rearrange, reduced, resist, spring, springEasing } from './motion.js';

const nothing = () => {};
const on = (target, type, fn, options) => { target.addEventListener(type, fn, options); return () => target.removeEventListener(type, fn, options); };
const all = (offs) => () => offs.forEach((f) => f());
let ids = 0;
const idOf = (el) => (el.id ||= `jc-${++ids}`);
const finished = (el) => Promise.allSettled(el.getAnimations().map((a) => a.finished));

// The mark under the tabs stretches toward the new tab, then its tail catches up.
// .jc-tabs[role=tablist] > button[role=tab][aria-controls]
export function tabs(list, { onChange = nothing } = {}) {
  const items = [...list.querySelectorAll('[role="tab"]')], panel = (t) => document.getElementById(t.getAttribute('aria-controls'));
  let now = Math.max(0, items.findIndex((t) => t.getAttribute('aria-selected') === 'true'));
  const mark = () => { const t = items[now]; list.style.setProperty('--jc-l', `${t.offsetLeft}px`); list.style.setProperty('--jc-r', `${list.scrollWidth - t.offsetLeft - t.offsetWidth}px`); };
  const set = (i, first) => {
    const way = Math.sign(i - now); now = i;
    list.dataset.way = way < 0 ? 'back' : 'on';
    items.forEach((t, n) => { t.setAttribute('aria-selected', n === i); t.tabIndex = n === i ? 0 : -1; panel(t).hidden = n !== i; });
    mark();
    if (first || !way) return;
    if (!reduced()) panel(items[i]).animate([{ opacity: 0, transform: `translateX(${way * 16}px)` }, { opacity: 1, transform: 'none' }], { duration: ms('--dur-panel'), easing: css('--ease-arrive') });
    onChange(i);
  };
  const key = (e) => {
    const last = items.length - 1, to = { ArrowRight: now === last ? 0 : now + 1, ArrowLeft: now === 0 ? last : now - 1, Home: 0, End: last }[e.key];
    if (to === undefined) return;
    e.preventDefault(); set(to); items[to].focus();
  };
  const offs = [on(list, 'click', (e) => { const i = items.indexOf(e.target.closest('[role="tab"]')); if (i >= 0) set(i); }), on(list, 'keydown', key)];
  const size = new ResizeObserver(mark); size.observe(list); items.forEach((t) => size.observe(t));
  set(now, true); requestAnimationFrame(() => list.classList.add('is-ready')); // no slide on first paint
  return all([...offs, () => size.disconnect()]);
}

// Opens to the height of its content, without measuring. button[aria-expanded] + .jc-fold > div
export function accordion(list, { single = false } = {}) {
  const heads = [...list.querySelectorAll('button[aria-expanded]')];
  const fold = (b) => (b.closest('h2, h3, h4, h5, h6') ?? b).nextElementSibling;
  const set = (b, open) => { b.setAttribute('aria-expanded', open); fold(b).classList.toggle('is-open', open); fold(b).inert = !open; };
  heads.forEach((b) => { b.setAttribute('aria-controls', idOf(fold(b))); set(b, b.getAttribute('aria-expanded') === 'true'); });
  return on(list, 'click', (e) => {
    const b = e.target.closest('button[aria-expanded]'); if (!heads.includes(b)) return;
    const open = b.getAttribute('aria-expanded') !== 'true';
    if (open && single) heads.forEach((h) => h !== b && set(h, false));
    set(b, open);
  });
}

// Puts a floating box beside its anchor, in the top layer, and flips it when there is no room.
function place(anchor, box, { gap = 8, above = false, centre = false } = {}) {
  const r = anchor.getBoundingClientRect(), w = box.offsetWidth, h = box.offsetHeight, W = document.documentElement.clientWidth;
  const up = above ? r.top - h - gap > 8 : r.bottom + gap + h > innerHeight && r.top - h - gap > 8;
  const x = clamp(centre ? r.left + r.width / 2 - w / 2 : r.left + w > W - 8 ? r.right - w : r.left, 8, Math.max(8, W - w - 8));
  const y = up ? r.top - h - gap : r.bottom + gap;
  box.style.setProperty('--jc-x', `${x}px`); box.style.setProperty('--jc-y', `${y}px`);
  box.style.transformOrigin = `${clamp(r.left + r.width / 2 - x, 0, w)}px ${up ? '100%' : '0%'}`; // grows out of what opened it
}

// button + .jc-menu[role=menu] > button[role=menuitem]
export function menu(button, box, { onPick = nothing } = {}) {
  const items = [...box.querySelectorAll('[role="menuitem"]')];
  let open = false;
  box.popover = 'manual'; button.setAttribute('aria-haspopup', 'menu'); button.setAttribute('aria-expanded', 'false'); button.setAttribute('aria-controls', idOf(box));
  items.forEach((i) => { i.tabIndex = -1; });
  const show = (focus) => {
    if (!open) { open = true; if (!box.matches(':popover-open')) box.showPopover(); place(button, box); box.offsetWidth; box.classList.add('is-open'); button.setAttribute('aria-expanded', 'true'); }
    (focus ?? items[0]).focus({ preventScroll: true });
  };
  const hide = async (back = true) => {
    if (!open) return;
    open = false; box.classList.remove('is-open'); button.setAttribute('aria-expanded', 'false');
    if (back) button.focus({ preventScroll: true });
    await finished(box); if (!open && box.matches(':popover-open')) box.hidePopover();
  };
  const step = (e) => {
    const i = items.indexOf(document.activeElement), n = items.length;
    const to = { ArrowDown: (i + 1) % n, ArrowUp: (i - 1 + n) % n, Home: 0, End: n - 1 }[e.key];
    if (to !== undefined) { e.preventDefault(); items[to].focus(); } else if (e.key === 'Escape') { e.preventDefault(); hide(); } else if (e.key === 'Tab') hide(false);
  };
  const follow = () => { if (open) place(button, box); };
  return all([
    on(button, 'click', () => (open ? hide() : show())),
    on(button, 'keydown', (e) => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); show(e.key === 'ArrowUp' ? items.at(-1) : items[0]); } }),
    on(box, 'keydown', step),
    on(box, 'click', (e) => { const i = items.indexOf(e.target.closest('[role="menuitem"]')); if (i >= 0) { hide(); onPick(i, items[i]); } }),
    on(document, 'pointerdown', (e) => { if (open && !box.contains(e.target) && !button.contains(e.target)) hide(false); }),
    on(window, 'scroll', follow, { passive: true, capture: true }), on(window, 'resize', follow),
    () => { if (box.matches(':popover-open')) box.hidePopover(); },
  ]);
}

// The first tip waits; while one is open its neighbours answer at once and the same bubble moves over.
// Any control with data-tip="…" inside the area. A tip only repeats or adds; touch never sees it.
export function tooltips(area, { delay = 450 } = {}) {
  const tip = Object.assign(document.createElement('div'), { className: 'jc-tip', popover: 'manual' });
  tip.setAttribute('role', 'tooltip'); area.append(tip);
  let owner = null, timer;
  const show = (el) => {
    const warm = !!owner;
    if (owner) owner.removeAttribute('aria-describedby');
    owner = el; tip.textContent = el.dataset.tip; el.setAttribute('aria-describedby', idOf(tip));
    if (!tip.matches(':popover-open')) tip.showPopover();
    tip.classList.toggle('is-warm', warm); place(el, tip, { above: true, centre: true }); tip.offsetWidth; tip.classList.add('is-open');
  };
  const hide = async () => {
    clearTimeout(timer); if (!owner) return;
    owner.removeAttribute('aria-describedby'); owner = null; tip.classList.remove('is-open');
    await finished(tip); if (!owner && tip.matches(':popover-open')) tip.hidePopover();
  };
  const over = (e) => {
    if (e.pointerType !== 'mouse') return;
    if (tip.contains(e.target)) { clearTimeout(timer); return; } // the tip itself may be pointed at
    const el = e.target.closest('[data-tip]'); if (!el || el === owner) { if (el) clearTimeout(timer); return; }
    clearTimeout(timer); timer = setTimeout(() => show(el), owner ? 0 : delay);
  };
  const out = (e) => { if (e.pointerType === 'mouse') { clearTimeout(timer); timer = setTimeout(hide, 140); } };
  return all([
    on(area, 'pointerover', over), on(area, 'pointerout', out), on(area, 'pointerdown', hide),
    on(area, 'focusin', (e) => { const el = e.target.closest('[data-tip]'); if (el?.matches(':focus-visible')) show(el); }), on(area, 'focusout', hide),
    on(document, 'keydown', (e) => { if (e.key === 'Escape') hide(); }), on(window, 'scroll', () => owner && place(owner, tip, { above: true, centre: true }), { passive: true }),
    () => { clearTimeout(timer); owner?.removeAttribute('aria-describedby'); tip.remove(); },
  ]);
}

// Comes up from the edge, follows the finger, and closes on a throw. dialog.jc-sheet > button.jc-grip + content
export function sheet(dialog, { onClose = nothing } = {}) {
  const grip = dialog.querySelector('.jc-grip');
  let base = 0, closing = false;
  const s = spring({
    ...SPRINGS.snap,
    onUpdate: (y) => { dialog.style.transform = `translateY(${y}px)`; dialog.style.setProperty('--jc-shown', clamp(1 - y / Math.max(1, dialog.offsetHeight))); },
    onRest: () => { if (closing) { closing = false; dialog.close(); onClose(); } },
  });
  const open = () => { if (!dialog.open) { dialog.showModal(); s.set(dialog.offsetHeight); } closing = false; s.to(0); };
  const close = (v) => { if (dialog.open) { closing = true; s.to(dialog.offsetHeight, v); } };
  const offs = [
    dragging(grip, {
      axis: 'y',
      start: () => { s.stop(); base = s.value; },
      move: (d) => { const y = base + d; s.set(y < 0 ? resist(y, 160) : y); },
      end: (v, moved) => { if (moved && (v > 500 || (v > -200 && s.value > dialog.offsetHeight * 0.4))) close(v); else s.to(closing ? dialog.offsetHeight : 0, v); },
    }),
    on(grip, 'click', () => close()), on(dialog, 'cancel', (e) => { e.preventDefault(); close(); }),
    on(dialog, 'click', (e) => { if (e.target.closest('[data-close]')) close(); else if (e.target === dialog && e.clientY < dialog.getBoundingClientRect().top) close(); }),
  ];
  return { open, close: () => close(), stop() { s.stop(); all(offs)(); dialog.style.transform = ''; } };
}

// Messages stack; a new one lifts the others. region: an element with role="status", present from the start.
export function toaster(region, { time = 4500, most = 3 } = {}) {
  const live = new Map(); // element -> timer
  const drop = (el, way = 0) => {
    if (!live.has(el)) return;
    clearTimeout(live.get(el)); live.delete(el); el.inert = true;
    const away = () => { rearrange([...live.keys()], () => el.remove(), { springOf: SPRINGS.snap }); };
    if (reduced()) { away(); return; }
    const from = getComputedStyle(el).transform;
    el.animate([{ transform: from, opacity: 1 }, { transform: way ? `translateX(${way * 120}%)` : 'translateY(12px)', opacity: 0 }], { duration: ms('--dur-state'), easing: css('--ease-leave'), fill: 'forwards' }).finished.then(away, nothing);
  };
  const wait = (el) => { clearTimeout(live.get(el)); live.set(el, setTimeout(() => drop(el), el.querySelector('button') ? time * 2 : time)); };
  const hold = () => live.forEach((t) => clearTimeout(t)), go = () => [...live.keys()].forEach(wait);
  const offs = [on(region, 'pointerenter', hold), on(region, 'pointerleave', go), on(region, 'focusin', hold), on(region, 'focusout', go)];
  return {
    show(text, { action, onAction = nothing } = {}) {
      const el = Object.assign(document.createElement('div'), { className: 'jc-toast' });
      el.append(Object.assign(document.createElement('span'), { textContent: text }));
      if (action) { const b = Object.assign(document.createElement('button'), { type: 'button', textContent: action }); b.onclick = () => { onAction(); drop(el); }; el.append(b); }
      rearrange([...live.keys()], () => region.append(el), { springOf: SPRINGS.snap });
      if (!reduced()) el.animate([{ transform: 'translateY(100%)', opacity: 0 }, { transform: 'none', opacity: 1 }], springEasing(SPRINGS.settle));
      let x = 0;
      dragging(el, { axis: 'x', move: (d) => { x = d; el.style.transform = `translateX(${d}px)`; }, end: (v, moved) => {
        if (!moved) return;
        if (Math.abs(v) > 500 || Math.abs(x) > el.offsetWidth * 0.4) { drop(el, Math.sign(Math.abs(v) > 500 ? v : x)); return; }
        const back = el.style.transform; el.style.transform = '';
        if (!reduced()) el.animate([{ transform: back }, { transform: 'none' }], springEasing(SPRINGS.settle));
      } });
      live.set(el, 0); wait(el);
      const extra = [...live.keys()]; if (extra.length > most) drop(extra[0]);
      return () => drop(el);
    },
    stop() { all(offs)(); live.forEach((t) => clearTimeout(t)); live.clear(); region.replaceChildren(); },
  };
}

// The line grows from where the field was pressed. An error unfolds and nudges the field once.
// .jc-field > label + .jc-box > input, then .jc-fold.jc-error > div > p
export function field(root) {
  const box = root.querySelector('.jc-box'), input = box.querySelector('input, textarea, select'), fold = root.querySelector('.jc-error'), text = fold.querySelector('p');
  text.setAttribute('role', 'alert');
  const error = (message) => {
    fold.classList.toggle('is-open', !!message);
    if (!message) { input.removeAttribute('aria-invalid'); input.removeAttribute('aria-describedby'); text.textContent = ''; return; }
    text.textContent = message; input.setAttribute('aria-invalid', 'true'); input.setAttribute('aria-describedby', idOf(text));
    if (!reduced()) box.animate([0, -7, 6, -4, 2, 0].map((x) => ({ transform: `translateX(${x}px)` })), { duration: 340, easing: 'ease-out' });
  };
  const offs = [
    on(box, 'pointerdown', (e) => { const r = box.getBoundingClientRect(); box.style.setProperty('--jc-from', `${e.clientX - r.left}px`); }),
    on(input, 'blur', () => box.style.removeProperty('--jc-from')),
    on(input, 'input', () => { if (input.getAttribute('aria-invalid')) error(null); }), // typing is never scolded
  ];
  return { error, stop: all(offs) };
}

const loads = new WeakMap();
// Placeholder only when the wait is long enough to notice, and never just a flash. The real content
// takes its place without a jump. load() resolves to nodes; waiting() makes the placeholder.
export async function loadInto(box, load, { waiting, delay = 160, least = 420, stagger = 40 } = {}) {
  const run = {}; loads.set(box, run);
  const mine = () => loads.get(box) === run;
  let since = 0;
  const swap = (nodes) => {
    const h0 = box.offsetHeight; box.replaceChildren(...nodes); const h1 = box.offsetHeight;
    if (!reduced() && Math.abs(h0 - h1) > 1) box.animate([{ height: `${h0}px`, overflow: 'clip' }, { height: `${h1}px`, overflow: 'clip' }], { duration: ms('--dur-panel'), easing: css('--ease-arrive') });
  };
  const timer = setTimeout(() => { if (mine()) { since = performance.now(); swap([waiting()].flat()); } }, delay);
  box.setAttribute('aria-busy', 'true');
  try {
    const nodes = [await load()].flat();
    clearTimeout(timer);
    if (since) await new Promise((r) => setTimeout(r, Math.max(0, least - (performance.now() - since))));
    if (!mine()) return false; // a newer request owns the box
    swap(nodes);
    if (!reduced()) nodes.slice(0, 8).forEach((n, i) => n.animate?.([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: ms('--dur-panel'), delay: i * stagger, easing: css('--ease-arrive'), fill: 'backwards' }));
    return true;
  } finally { clearTimeout(timer); if (mine()) box.removeAttribute('aria-busy'); }
}

const shut = (item) => {
  const gap = parseFloat(getComputedStyle(item.parentElement).rowGap) || 0;
  return { height: '0px', minHeight: '0px', paddingBlock: '0px', borderBlockWidth: '0px', marginBlock: `0px ${-gap}px`, opacity: 0, overflow: 'clip' };
};
const room = (item) => { const c = getComputedStyle(item); return { height: c.height, minHeight: '0px', paddingBlock: `${c.paddingTop} ${c.paddingBottom}`, borderBlockWidth: `${c.borderTopWidth} ${c.borderBottomWidth}`, marginBlock: `${c.marginTop} ${c.marginBottom}`, opacity: 1, overflow: 'clip' }; };

// The list makes room, so the eye sees where the new row went.
export function addItem(list, item, before = null) {
  list.insertBefore(item, before);
  if (!reduced()) item.animate([shut(item), room(item)], { duration: ms('--dur-panel'), easing: css('--ease-arrive') });
  return item;
}

// The row closes and its neighbours take the room. Focus goes to the next row, never to the top of the page.
export async function removeItem(item) {
  if (item.contains(document.activeElement)) {
    const near = item.nextElementSibling ?? item.previousElementSibling, list = item.parentElement;
    const to = near?.querySelector('button, a[href], input'); if (to) to.focus(); else { list.tabIndex = -1; list.focus(); }
  }
  item.inert = true;
  if (!reduced()) await item.animate([room(item), shut(item)], { duration: ms('--dur-panel') * 0.75, easing: css('--ease-travel'), fill: 'forwards' }).finished.catch(nothing);
  item.remove();
}
