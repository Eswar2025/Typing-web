import { button, el, image, replayAnimation, showHint, svg } from './dom.js';
import { createHeaderStatus } from './headerView.js';
import { appendHighlighted } from './highlight.js';
import {
  countPassed,
  getNextLevel,
  getNextTarget,
  getStageStar,
  isStageOpen,
  stageNumber,
} from './scoring.js';
import { createStarRow } from './starsView.js';

const PREVIEW_LINES = 5;
const CHEST_TO_BOX = 16;

/**
 * Path sizes in pixels. `bends` are the chest x positions, uneven on purpose so the path looks
 * like a trail and not a zigzag. The line, chests and boxes all use the same numbers.
 */
const LAYOUTS = {
  tall: { width: 800, bends: [265, 550, 300, 570, 255, 535], row: 116, chest: 104, box: 196 },
  short: { width: 760, bends: [250, 520, 285, 540, 240, 505], row: 96, chest: 80, box: 178 },
  medium: { width: 610, bends: [236, 360, 250, 376, 234, 354], row: 96, chest: 80, box: 178 },
  narrow: { width: 320, bends: [44, 104], row: 104, chest: 80, box: 164, boxesRight: true },
};

function pickLayout() {
  const { innerWidth: width, innerHeight: height } = window;
  if (width < 680) return LAYOUTS.narrow;
  if (width < 1320) return LAYOUTS.medium;
  return width >= 1400 && height >= 800 ? LAYOUTS.tall : LAYOUTS.short;
}

/** The stage a click on a level opens: first one not passed, then first one not mastered. */
function pickStage(chapters, chapter, progress) {
  const open = chapter.topics.map((_, i) => i).filter((i) => isStageOpen(chapters, chapter, i, progress));
  const starOf = (i) => getStageStar(progress, chapter.topics[i].id);
  return open.find((i) => starOf(i) === 0) ?? open.find((i) => starOf(i) < 2) ?? open[0];
}

function getLevelState(chapters, chapter, progress, nextLevel) {
  if (countPassed(chapter, progress) === chapter.topics.length) return 'done';
  if (chapter.topics.some((_, i) => isStageOpen(chapters, chapter, i, progress))) return 'open';
  return chapter === nextLevel ? 'next' : 'locked';
}

/** Why a level is closed, in a few words. */
function explainLock(chapters, chapter, progress, nextLevel) {
  if (chapter !== nextLevel) return `Open Level ${nextLevel.order} first`;
  const previous = chapters[chapters.indexOf(chapter) - 1];
  if (countPassed(previous, progress) < previous.topics.length) {
    return `Pass all ${previous.topics.length} stages of Level ${previous.order} first`;
  }
  return `${chapter.unlockPoints - progress.totalPoints} more points needed`;
}

function buildTopBar({ progress, onToggleTheme }) {
  const top = el('header', 'top');
  const status = createHeaderStatus({ progress, onToggleTheme });
  top.append(el('div', 'brand', 'TYPOZ'), el('p', 'top__tagline', 'C++ typing practice'), status.root);
  return top;
}

/** The first lines of the snippet that the main button opens. Decorative, so hidden from readers. */
function buildCodeCard(chapter, topic) {
  const card = el('div', 'code-card');
  card.setAttribute('aria-hidden', 'true');
  const pre = el('pre', 'code-card__code');
  const lines = topic.code.split('\n').slice(0, PREVIEW_LINES);
  lines.forEach((text, index) => {
    const line = el('div', 'code-card__line');
    line.dataset.line = String(index + 1);
    appendHighlighted(line, text);
    if (index === lines.length - 1) line.appendChild(el('span', 'code-card__caret'));
    pre.appendChild(line);
  });
  card.append(el('p', 'editor-bar', chapter.fileName), pre);
  return card;
}

function buildGoal(label, have, need) {
  const row = el('div', 'goal-row');
  const bar = el('div', 'progress');
  bar.setAttribute('aria-hidden', 'true');
  const fill = el('div', 'progress__fill');
  fill.style.width = `${Math.min(100, Math.round((have / need) * 100))}%`;
  bar.appendChild(fill);
  row.append(el('span', '', label), bar, el('span', 'goal-row__count', `${have} / ${need}`));
  return row;
}

/** Both conditions for the next level, so it is always clear what is missing. */
function buildGoals({ chapters, progress, nextLevel }) {
  const goals = el('section', 'goals');
  if (nextLevel) {
    const previous = chapters[chapters.indexOf(nextLevel) - 1];
    goals.append(
      el('h2', 'goals__title', `To open Level ${nextLevel.order}`),
      buildGoal('Stages', countPassed(previous, progress), previous.topics.length),
      buildGoal('Points', progress.totalPoints, nextLevel.unlockPoints)
    );
  } else {
    const stages = chapters.flatMap((c) => c.topics);
    const mastered = stages.filter((t) => getStageStar(progress, t.id) === 2).length;
    goals.append(el('h2', 'goals__title', 'All levels open'), buildGoal('Full stars', mastered, stages.length));
  }
  return goals;
}

function buildPanel(shared) {
  const { progress, target, onOpenChapter } = shared;
  const { chapter, index, improve } = target;
  const panel = el('section', 'panel');

  const title = el('h1', 'headline', 'Learn C++ ');
  title.appendChild(el('span', '', 'by typing it'));

  const verb = countPassed(chapter, progress) === 0 ? 'Start' : 'Continue';
  const label = improve ? `Improve ${stageNumber(chapter, index)}` : `${verb} Level ${chapter.order}`;
  const start = button('btn btn--primary panel__start', label, () => onOpenChapter(chapter.id, index));

  panel.append(title, buildCodeCard(chapter, chapter.topics[index]), start, buildGoals(shared));
  return panel;
}

function buildLevel(chapter, state, { chapters, progress, nextLevel, isCurrent, isNew, onOpenChapter }) {
  const playable = state === 'done' || state === 'open';
  const node = button(`level level--${state}`, '', () => {
    if (playable) {
      onOpenChapter(chapter.id, pickStage(chapters, chapter, progress));
      return;
    }
    replayAnimation(node, 'is-refused');
    showHint(node, explainLock(chapters, chapter, progress, nextLevel));
  });
  if (isCurrent) node.classList.add('level--current');
  if (isNew) node.classList.add('level--new');

  const chest = el('span', 'level__chest');
  chest.appendChild(image(`assets/chest-${state === 'done' ? 'open' : 'closed'}.webp`));

  let spoken = `${countPassed(chapter, progress)} of ${chapter.topics.length} stages passed`;
  if (!playable) {
    spoken = `locked. ${explainLock(chapters, chapter, progress, nextLevel)}`;
    node.setAttribute('aria-disabled', 'true');
  }

  const box = el('span', 'level__box');
  const row = el('span', 'level__row', `Level ${chapter.order}`);
  row.appendChild(createStarRow(chapter, progress));
  box.append(row, el('span', 'level__name', chapter.shortName));

  node.setAttribute('aria-label', `Level ${chapter.order}: ${chapter.title}, ${spoken}`);
  node.append(chest, box);
  return node;
}

function buildTrail({ chapters, progress, nextLevel, target, newLevelIds, layout, onOpenChapter }) {
  const { width, bends, row, chest, box, boxesRight } = layout;
  const height = chapters.length * row;
  const trail = el('ol', 'trail');
  trail.setAttribute('aria-label', 'Levels');
  trail.style.width = `${width}px`;
  trail.style.height = `${height}px`;
  trail.style.setProperty('--chest', `${chest}px`);
  trail.style.setProperty('--box', `${box}px`);
  trail.style.setProperty('--gap', `${CHEST_TO_BOX}px`);

  const lines = svg('svg', {
    class: 'trail__svg',
    width,
    height,
    viewBox: `0 0 ${width} ${height}`,
    'aria-hidden': 'true',
  });
  const lineHolder = el('li');
  lineHolder.setAttribute('role', 'presentation');
  lineHolder.appendChild(lines);
  trail.appendChild(lineHolder);

  const pointFor = (index) => ({ x: bends[index % bends.length], y: (index + 0.5) * row });

  chapters.forEach((chapter, index) => {
    const state = getLevelState(chapters, chapter, progress, nextLevel);
    const isNew = newLevelIds.includes(chapter.id);
    const { x, y } = pointFor(index);

    if (index > 0) {
      // Leaves the last chest downwards, sweeps sideways, and enters this one from above
      const from = pointFor(index - 1);
      const pull = row * 1.05;
      const kind = state === 'done' ? 'open' : state;
      const line = svg('path', {
        class: `trail-line trail-line--${kind}${isNew ? ' trail-line--new' : ''}`,
        d: `M ${from.x} ${from.y} C ${from.x} ${from.y + pull}, ${x} ${y - pull}, ${x} ${y}`,
      });
      if (kind === 'open') line.setAttribute('pathLength', '1');
      line.style.setProperty('--i', index - 1);
      lines.appendChild(line);
    }

    const node = buildLevel(chapter, state, {
      chapters,
      progress,
      nextLevel,
      isCurrent: chapter === target.chapter,
      isNew,
      onOpenChapter,
    });
    node.style.top = `${y - chest / 2}px`;
    if (!boxesRight && index % 2 === 0) {
      node.classList.add('level--left');
      node.style.right = `${width - x - chest / 2}px`;
    } else {
      node.style.left = `${x - chest / 2}px`;
    }
    const item = el('li');
    item.appendChild(node);
    trail.appendChild(item);
  });

  return trail;
}

export function renderMapView(
  container,
  { chapters, getProgress, newLevelIds = [], onOpenChapter, onToggleTheme }
) {
  let layout = null;

  function draw(animateNewLevels) {
    layout = pickLayout();
    const progress = getProgress();
    const shared = {
      chapters,
      progress,
      nextLevel: getNextLevel(chapters, progress),
      target: getNextTarget(chapters, progress),
      onOpenChapter,
    };

    const body = el('main', 'quest__body');
    body.append(
      buildPanel(shared),
      buildTrail({ ...shared, newLevelIds: animateNewLevels ? newLevelIds : [], layout })
    );
    const quest = el('div', 'quest');
    quest.append(buildTopBar({ progress, onToggleTheme }), body);
    container.replaceChildren(quest);
  }

  function handleResize() {
    if (pickLayout() !== layout) draw(false);
  }

  draw(true);
  window.scrollTo(0, 0);
  window.addEventListener('resize', handleResize);
  return () => window.removeEventListener('resize', handleResize);
}
