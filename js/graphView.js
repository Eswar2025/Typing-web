import { el, svg } from './dom.js';
import { calculateWpm } from './scoring.js';

const MAX_POINTS = 60;
const MIN_SECONDS = 3;
/** "Speed at that moment" looks back this many seconds, so it does not jump wildly. */
const MOMENT_SECONDS = 3;
const MARGIN = { top: 14, right: 16, bottom: 30, left: 44 };
const MISTAKE_RADIUS = 4.5;

/**
 * Turns the key log of a run into at most 60 points.
 * Log entry: { ms, correct: correct characters so far, ok: true | false | null for Backspace }
 * Point: { seconds, average, moment, mistakes }
 */
export function buildSpeedSeries(log, durationMs) {
  const total = durationMs / 1000;
  if (total < MIN_SECONDS) return [];

  const step = Math.ceil(total / MAX_POINTS);
  const times = [];
  for (let t = step; t < total - step / 2; t += step) times.push(t);
  times.push(total);

  let previousMs = -1; // the first key is at 0 ms and must count too
  return times.map((seconds, i) => {
    const isLast = i === times.length - 1;
    const upTo = isLast ? log : log.filter((entry) => entry.ms <= seconds * 1000);
    const windowStart = Math.max(0, seconds - MOMENT_SECONDS);
    const windowMs = windowStart > 0 ? windowStart * 1000 : -1;
    const recent = upTo.filter((entry) => entry.ok && entry.ms > windowMs).length;
    const mistakes = upTo.filter((entry) => entry.ok === false && entry.ms > previousMs).length;
    previousMs = seconds * 1000;
    return {
      seconds,
      average: calculateWpm(upTo.length > 0 ? upTo[upTo.length - 1].correct : 0, seconds * 1000),
      moment: calculateWpm(recent, (seconds - windowStart) * 1000),
      mistakes,
    };
  });
}

/** Round steps for an axis: 1, 2, 5, 10, 20, 50 ... */
function pickStep(max, count) {
  const rough = max / count;
  const power = 10 ** Math.floor(Math.log10(rough));
  return Math.max(1, [1, 2, 5, 10].find((n) => n * power >= rough) * power);
}

function toLine(points) {
  return `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}`;
}

function describe(series) {
  const mistakes = series.reduce((sum, p) => sum + p.mistakes, 0);
  const fastest = series.reduce((best, p) => (p.moment > best.moment ? p : best));
  return (
    `Speed graph. Average ${series[series.length - 1].average} words per minute, ` +
    `fastest ${fastest.moment} at second ${Math.round(fastest.seconds)}, ${mistakes} mistake${mistakes === 1 ? '' : 's'}.`
  );
}

function buildLegend() {
  const legend = el('p', 'graph__legend');
  for (const [kind, text] of [
    ['average', 'average'],
    ['moment', 'at that moment'],
    ['mistake', 'mistake'],
  ]) {
    const item = el('span', '');
    const mark = svg('svg', { width: 22, height: 12, 'aria-hidden': 'true' });
    mark.appendChild(
      kind === 'mistake'
        ? svg('circle', { class: 'graph__mistake', cx: 16, cy: 6, r: MISTAKE_RADIUS })
        : svg('path', { class: `graph__${kind}`, d: 'M1 6h20' })
    );
    item.append(mark, text);
    legend.appendChild(item);
  }
  return legend;
}

/** Returns { root, drawIn, cleanup }. `drawIn` animates the line once. The graph follows its box's size. */
export function createSpeedGraph(series) {
  const root = el('div', 'graph');
  const plot = el('div', 'graph__plot');
  plot.tabIndex = 0;
  plot.setAttribute('role', 'img');
  plot.setAttribute('aria-label', describe(series));
  const tooltip = el('div', 'graph__tooltip');
  tooltip.setAttribute('role', 'status');
  tooltip.hidden = true;
  root.append(plot, buildLegend());

  const total = series[series.length - 1].seconds;
  const highest = Math.max(10, ...series.map((p) => Math.max(p.average, p.moment)));
  const yStep = pickStep(highest, 4);
  const yMax = Math.ceil(highest / yStep) * yStep;

  let positions = [];
  let guide = null;
  let selected = -1;

  function draw() {
    const { clientWidth: width, clientHeight: height } = plot;
    if (width === 0) return;
    const bottom = height - MARGIN.bottom;
    const toX = (seconds) => MARGIN.left + (seconds / total) * (width - MARGIN.left - MARGIN.right);
    const toY = (wpm) => bottom - (wpm / yMax) * (bottom - MARGIN.top);
    positions = series.map((p) => ({ x: toX(p.seconds), y: toY(p.average) }));

    const chart = svg('svg', { width, height, 'aria-hidden': 'true' });
    const fade = svg('linearGradient', { id: 'graph-fade', x1: 0, y1: 0, x2: 0, y2: 1 });
    fade.append(
      svg('stop', { class: 'graph__fade-top', offset: 0 }),
      svg('stop', { class: 'graph__fade-bottom', offset: 1 })
    );
    chart.appendChild(fade);
    for (let wpm = 0; wpm <= yMax; wpm += yStep) {
      const label = svg('text', { x: MARGIN.left - 10, y: toY(wpm) + 5, 'text-anchor': 'end' });
      label.textContent = String(wpm);
      chart.append(
        svg('line', { class: 'graph__grid', x1: MARGIN.left, x2: width - MARGIN.right, y1: toY(wpm), y2: toY(wpm) }),
        label
      );
    }
    const xStep = pickStep(total, width < 500 ? 4 : 8);
    for (let seconds = xStep; seconds <= total; seconds += xStep) {
      const label = svg('text', { x: toX(seconds), y: height - 8, 'text-anchor': 'middle' });
      label.textContent = `${seconds}s`;
      chart.appendChild(label);
    }

    const average = positions.map(({ x, y }) => [x, y]);
    const area = [[positions[0].x, bottom], ...average, [positions[positions.length - 1].x, bottom]];
    guide = svg('line', { class: 'graph__guide', y1: MARGIN.top, y2: bottom, visibility: 'hidden' });
    chart.append(
      svg('path', { class: 'graph__area', d: `${toLine(area)}Z`, fill: 'url(#graph-fade)' }),
      svg('path', { class: 'graph__moment', d: toLine(series.map((p) => [toX(p.seconds), toY(p.moment)])) }),
      svg('path', { class: 'graph__average', d: toLine(average), pathLength: 1 }),
      guide
    );
    series.forEach((p, i) => {
      if (p.mistakes === 0) return;
      const { x, y } = positions[i];
      chart.appendChild(svg('circle', { class: 'graph__mistake', cx: x, cy: y, r: MISTAKE_RADIUS }));
    });
    plot.replaceChildren(chart, tooltip);
    if (selected >= 0) select(selected);
  }

  function select(index) {
    selected = index;
    tooltip.hidden = index < 0;
    guide.setAttribute('visibility', index < 0 ? 'hidden' : 'visible');
    if (index < 0) return;
    const p = series[index];
    const { x } = positions[index];
    guide.setAttribute('x1', x);
    guide.setAttribute('x2', x);
    tooltip.replaceChildren(
      el('strong', '', `${Number(p.seconds.toFixed(1))}s`),
      el('span', '', `average ${p.average} wpm`),
      el('span', '', `at that moment ${p.moment} wpm`),
      el('span', '', `${p.mistakes} mistake${p.mistakes === 1 ? '' : 's'}`)
    );
    // Stay inside the graph: flip to the left of the guide on the right half
    const onRight = x > plot.clientWidth / 2;
    tooltip.style.left = onRight ? '' : `${x + 14}px`;
    tooltip.style.right = onRight ? `${plot.clientWidth - x + 14}px` : '';
  }

  plot.addEventListener('pointermove', (e) => {
    const x = e.clientX - plot.getBoundingClientRect().left;
    let nearest = 0;
    positions.forEach((p, i) => {
      if (Math.abs(p.x - x) < Math.abs(positions[nearest].x - x)) nearest = i;
    });
    select(nearest);
  });
  plot.addEventListener('pointerleave', () => select(-1));
  plot.addEventListener('blur', () => select(-1));
  plot.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    const next = selected < 0 ? 0 : selected + (e.key === 'ArrowRight' ? 1 : -1);
    select(Math.max(0, Math.min(series.length - 1, next)));
  });

  const observer = new ResizeObserver(() => draw());
  observer.observe(plot);
  let settle = null;

  return {
    root,
    drawIn() {
      root.classList.add('is-new');
      // Only once, not again after every resize
      settle = setTimeout(() => root.classList.remove('is-new'), 1200);
    },
    cleanup() {
      observer.disconnect();
      clearTimeout(settle);
    },
  };
}
