import { button, el, image, svg } from './dom.js';

function icon(className, width, height, paths) {
  const root = svg('svg', {
    class: className,
    width,
    height,
    viewBox: `0 0 ${width} ${height}`,
    fill: 'none',
    stroke: 'currentColor',
    'stroke-width': 2.6,
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
    'aria-hidden': 'true',
  });
  root.append(...paths.map((d) => svg('path', { d })));
  return root;
}

const arrowIcon = () => icon('sign__icon', 30, 22, ['M2 11h25', 'M18 2l9 9-9 9']);
const retryIcon = (className) => icon(className, 24, 24, ['M20 12a8 8 0 1 1-2.6-5.9', 'M20 2.5v5h-5']);

/**
 * The main button under the graph. Going forward it is an arrow-shaped sign with the next chest;
 * trying again it is a plain box, because it does not lead anywhere new.
 */
export function buildMainButton({ label, note, isRetry, run }) {
  const root = button(isRetry ? 'sign sign--retry' : 'sign', '', run);
  const words = el('span', 'sign__words');
  words.append(el('b', '', label));
  if (note) words.append(' ', el('small', '', note)); // the space keeps the words apart when read out
  if (!isRetry) root.appendChild(image('assets/chest-closed.webp'));
  root.append(words, isRetry ? retryIcon('sign__icon') : arrowIcon());
  return root;
}

/** The quiet 'Try again' beside it. */
export function buildRetryButton(onClick) {
  const root = button('retry', '', onClick);
  root.append(retryIcon('retry__icon'), 'Try again');
  return root;
}
