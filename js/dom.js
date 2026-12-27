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

/** Restarts a one-time CSS animation that is attached to `className`. */
export function replayAnimation(node, className) {
  node.classList.remove(className);
  void node.offsetWidth;
  node.classList.add(className);
}
