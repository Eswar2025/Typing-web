import { button, el, svg } from './dom.js';

const COUNT_UP_MS = 900;

function createThemeIcon(theme) {
  const icon = svg('svg', {
    width: 22,
    height: 22,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    'stroke-width': 2,
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
    'aria-hidden': 'true',
  });
  if (theme === 'dark') {
    icon.append(
      svg('circle', { cx: 12, cy: 12, r: 4 }),
      svg('path', {
        d: 'M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
      })
    );
  } else {
    icon.appendChild(svg('path', { d: 'M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z' }));
  }
  return icon;
}

/**
 * The right side of the top bar, shared by the map and the typing page:
 * total points, then the light/dark button.
 */
export function createHeaderStatus({ progress, onToggleTheme }) {
  const root = el('div', 'top__status');
  const points = el('p', 'points');
  const value = el('strong', '', String(progress.totalPoints));
  points.append(value, ' points');

  let shown = progress.totalPoints;
  let frame = null;

  function countTo(total) {
    cancelAnimationFrame(frame);
    const from = shown;
    const startedAt = performance.now();
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const step = (now) => {
      const t = reducedMotion ? 1 : Math.min(1, Math.max(0, (now - startedAt) / COUNT_UP_MS));
      shown = Math.round(from + (total - from) * (1 - (1 - t) ** 3));
      value.textContent = String(shown);
      if (t < 1) frame = requestAnimationFrame(step);
    };
    step(startedAt);
  }

  const themeButton = button('theme-button', '', () => syncThemeButton(onToggleTheme()));
  function syncThemeButton(theme) {
    const label = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
    themeButton.replaceChildren(createThemeIcon(theme));
    themeButton.setAttribute('aria-label', label);
    themeButton.title = label;
  }
  syncThemeButton(progress.theme);

  root.append(points, themeButton);
  return { root, countTo };
}
