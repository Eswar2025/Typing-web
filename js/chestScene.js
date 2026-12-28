import { el, image } from './dom.js';

/** When things happen, in ms: the chest opens, starts to fly, and lands in the band. */
const TIMES = {
  full: { open: 500, fly: 1800, land: 2500 },
  short: { open: 0, fly: 600, land: 1200 },
};
/** Too early for a click or key to skip: people are often still typing when time runs out. */
const SKIP_AFTER_MS = 800;
const CHEST_SIZE = 290;
const TITLE_GROWTH = 2.6;
const SPARKS = 24;

function buildSparks() {
  const sparks = el('div', 'scene__sparks');
  for (let i = 0; i < SPARKS; i += 1) {
    const spark = el('i');
    const angle = i * 2.4;
    const distance = 170 + ((i * 67) % 190);
    spark.style.setProperty('--x', `${Math.round(Math.cos(angle) * distance * 1.3)}px`);
    spark.style.setProperty('--y', `${Math.round(Math.sin(angle) * distance * 0.75)}px`);
    spark.style.setProperty('--size', `${3 + (i % 4)}px`);
    sparks.appendChild(spark);
  }
  return sparks;
}

/** The transform that shows `node` centered at (x, y) and `scale` times its normal size. */
function placeAt(node, x, y, scale) {
  const box = node.getBoundingClientRect();
  const dx = x - (box.left + box.width / 2);
  const dy = y - (box.top + box.height / 2);
  return (grow = 1) => `translate(${dx}px, ${dy}px) scale(${scale * grow})`;
}

/**
 * Shows the opened chest alone, then lets it fly to its place in the result band.
 * The chest and title that fly are the band's own, so nothing jumps when they land.
 * `kind` is 'full' or 'short'. `onLand` runs once, also when the scene is skipped or stopped.
 * Returns { skip, stop }.
 */
export function playChestScene({ shell, chest, title, note, kind, onLand }) {
  const { open, fly, land } = TIMES[kind];
  const at = (ms) => ms / land;
  const startedAt = performance.now();
  const { clientWidth: width, clientHeight: height } = document.documentElement; // without the scrollbar
  const size = Math.min(CHEST_SIZE, height * 0.42, width * 0.7);
  const chestY = height * 0.4;
  const titleScale = Math.min(TITLE_GROWTH, (width - 40) / title.offsetWidth);
  const titleHeight = title.offsetHeight * titleScale;
  const titleY = chestY + size / 2 + 8 + titleHeight / 2;

  const scene = el('div', 'scene');
  scene.setAttribute('aria-hidden', 'true');
  scene.style.setProperty('--size', `${size}px`);
  scene.style.setProperty('--chest-y', `${chestY}px`);
  scene.style.setProperty('--note-y', `${titleY + titleHeight / 2 + 8}px`);
  scene.style.setProperty('--open', `${open}ms`);
  scene.append(el('div', 'scene__light'), buildSparks());
  if (kind === 'full') {
    const closed = image('assets/chest-closed.webp');
    closed.className = 'scene__closed';
    scene.append(closed, el('p', 'scene__note', note));
  }
  shell.appendChild(scene);
  shell.dataset.scene = 'chest';

  const chestAt = placeAt(chest, width / 2, chestY, size / chest.offsetWidth);
  const titleAt = placeAt(title, width / 2, titleY, titleScale);
  const flight = 'cubic-bezier(0.5, 0, 0.15, 1)';
  const animations = [
    chest.animate(
      [
        { offset: 0, opacity: 0, transform: chestAt(0.86) },
        { offset: at(open), opacity: 0, transform: chestAt(0.86) },
        { offset: at(open), opacity: 1, transform: chestAt(0.86), easing: 'ease-out' },
        { offset: at(open + 180), opacity: 1, transform: chestAt(1.08), easing: 'ease-in-out' },
        { offset: at(open + 340), opacity: 1, transform: chestAt() },
        { offset: at(fly), opacity: 1, transform: chestAt(), easing: flight },
        { offset: 1, opacity: 1, transform: 'none' },
      ],
      land
    ),
    title.animate(
      [
        { offset: 0, opacity: 0, transform: titleAt(0.9) },
        { offset: at(open + 80), opacity: 0, transform: titleAt(0.9), easing: 'ease-out' },
        { offset: at(open + 300), opacity: 1, transform: titleAt() },
        { offset: at(fly), opacity: 1, transform: titleAt(), easing: flight },
        { offset: 1, opacity: 1, transform: 'none' },
      ],
      land
    ),
  ];

  let done = false;
  function finish() {
    if (done) return;
    done = true;
    clearTimeout(flyTimer);
    clearTimeout(landTimer);
    window.removeEventListener('click', skip);
    window.removeEventListener('resize', finish);
    for (const animation of animations) animation.cancel();
    scene.remove();
    delete shell.dataset.scene;
    onLand();
  }

  /** Returns true if the scene was skipped. */
  function skip() {
    if (performance.now() - startedAt < SKIP_AFTER_MS) return false;
    finish();
    return true;
  }

  const flyTimer = setTimeout(() => {
    shell.dataset.scene = 'flying';
  }, fly);
  const landTimer = setTimeout(finish, land);
  window.addEventListener('click', skip);
  window.addEventListener('resize', finish);

  return { skip, stop: finish };
}
