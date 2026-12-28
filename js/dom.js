/** Small helpers for building DOM safely (text always goes through textContent). */
export function el(tag, className = '', text = '') {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== '') node.textContent = text;
  return node;
}

export function button(className, text, onClick) {
  const node = el('button', className, text);
  node.type = 'button';
  node.addEventListener('click', onClick);
  return node;
}

export function image(src) {
  const node = el('img');
  node.src = src;
  node.alt = '';
  node.draggable = false;
  return node;
}

export function svg(tag, attrs = {}) {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [key, value] of Object.entries(attrs)) {
    node.setAttribute(key, String(value));
  }
  return node;
}

/** A short message in a bubble next to `parent` (which must be positioned). Read out by screen readers. */
export function showHint(parent, text) {
  parent.querySelector(':scope > .hint')?.remove();
  const hint = el('span', 'hint', text);
  hint.setAttribute('role', 'status');
  parent.appendChild(hint);
  setTimeout(() => hint.remove(), 2400);
}

export function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Counts from one number to another. `show` gets each value. Returns a function that stops it. */
export function countUp(from, to, durationMs, show) {
  const startedAt = performance.now();
  let frame = null;
  const step = (now) => {
    const t = prefersReducedMotion() ? 1 : Math.min(1, Math.max(0, (now - startedAt) / durationMs));
    show(Math.round(from + (to - from) * (1 - (1 - t) ** 3)));
    if (t < 1) frame = requestAnimationFrame(step);
  };
  step(startedAt);
  return () => cancelAnimationFrame(frame);
}

/** Restarts a one-time CSS animation that is attached to `className`. */
export function replayAnimation(node, className) {
  node.classList.remove(className);
  void node.offsetWidth;
  node.classList.add(className);
}
