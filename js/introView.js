import { el, image } from './dom.js';

const HOLD_UNTIL_MS = 1600;
const DISSOLVE_MS = 1200;
const SKIP_MS = 200;
const IMAGE_TIMEOUT_MS = 1500;
const MODIFIER_KEYS = ['Shift', 'Control', 'Alt', 'Meta'];

/**
 * Plays the opening over the already-rendered map, then calls onDone once.
 * Any key or click skips it. The map stays inert until it ends.
 */
export function playIntro(appRoot, onDone) {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const intro = el('div', 'intro');
  const hero = image('assets/hero-pirate.webp');
  hero.className = 'intro__image';
  const words = el('div', 'intro__words');
  const name = el('div', 'intro__name', 'TYP');
  name.appendChild(el('span', '', 'OZ'));
  words.append(
    name,
    el('p', 'intro__tagline', 'C++ typing practice'),
    el('p', 'intro__hint', 'Press any key')
  );
  intro.append(hero, words);
  document.body.appendChild(intro);
  appRoot.inert = true;

  let timer = null;
  let leaving = false;

  function finish() {
    window.removeEventListener('keydown', handleKey, true);
    intro.remove();
    appRoot.inert = false;
    onDone();
  }

  function leave(durationMs) {
    if (leaving) return;
    leaving = true;
    clearTimeout(timer);
    intro.classList.add('is-out');
    timer = setTimeout(finish, durationMs);
  }

  function skip() {
    intro.classList.add('is-skipped');
    if (leaving) {
      clearTimeout(timer);
      timer = setTimeout(finish, SKIP_MS);
    } else {
      leave(SKIP_MS);
    }
  }

  function handleKey(e) {
    // Let browser shortcuts such as Ctrl+R through
    if (e.ctrlKey || e.metaKey || e.altKey || MODIFIER_KEYS.includes(e.key)) return;
    e.preventDefault();
    e.stopPropagation();
    if (!e.repeat) skip();
  }

  window.addEventListener('keydown', handleKey, true);
  intro.addEventListener('click', skip);

  const timeout = new Promise((_, reject) => {
    setTimeout(() => reject(new Error('hero image too slow')), IMAGE_TIMEOUT_MS);
  });

  Promise.race([hero.decode(), timeout]).then(
    () => {
      if (leaving) return;
      intro.classList.add('is-in');
      timer = setTimeout(
        () => leave(reducedMotion ? 0 : DISSOLVE_MS),
        reducedMotion ? 1000 : HOLD_UNTIL_MS
      );
    },
    () => leave(SKIP_MS)
  );
}
