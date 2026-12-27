import { el, svg } from './dom.js';
import { getStageStar } from './scoring.js';

const STAR_WORDS = ['not passed', 'passed', 'mastered'];

/** Corner points of a five-pointed star in a 24 × 24 box, clockwise from the top. */
const CORNERS = Array.from({ length: 10 }, (_, i) => {
  const radius = i % 2 === 0 ? 10.5 : 4.6;
  const angle = (Math.PI / 5) * i - Math.PI / 2;
  return [12 + radius * Math.cos(angle), 12.8 + radius * Math.sin(angle)];
});

function toPath(corners) {
  return `M${corners.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join('L')}Z`;
}

const WHOLE = toPath(CORNERS);
// From the bottom middle, up the left side, back to the top
const LEFT_HALF = toPath([CORNERS[0], ...CORNERS.slice(5)]);

/** One star: 0 = outline, 1 = half filled, 2 = full. Size follows the font size. */
export function createStar(value) {
  const star = svg('svg', { class: `star star--${value}`, viewBox: '0 0 24 24', 'aria-hidden': 'true' });
  if (value > 0) star.appendChild(svg('path', { class: 'star__fill', d: value === 2 ? WHOLE : LEFT_HALF }));
  star.appendChild(svg('path', { class: 'star__line', d: WHOLE }));
  return star;
}

/** The three stars of a level, in stage order. */
export function createStarRow(chapter, progress) {
  const row = el('span', 'stars');
  row.append(...chapter.topics.map((t) => createStar(getStageStar(progress, t.id))));
  return row;
}

export function describeStar(value) {
  return STAR_WORDS[value];
}
