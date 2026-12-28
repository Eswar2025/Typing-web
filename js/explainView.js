import { el } from './dom.js';
import { appendHighlighted } from './highlight.js';

/** Characters between the code and its comment. */
const GAP = 2;
/** With less room than this for the code, every comment goes under its line (phones). */
const MIN_COMMENT_COLUMN = 20;
/** One character of IBM Plex Mono is 0.6 times as wide as its font size. */
const CHAR_WIDTH = 0.6;
/** Snippets above these limits get more than half of the page. */
const LONG_LINES = 12;
const LONG_WIDTH = 67;

function buildBlock(title, content) {
  const block = el('section', 'explain');
  block.append(el('h2', 'explain__title', title), content);
  return block;
}

/** 'How it works', as numbered steps. */
export function buildSteps(stage) {
  const steps = el('ol', 'explain__steps');
  steps.append(...stage.explain.how.map((step) => el('li', '', step)));
  return buildBlock('How it works', steps);
}

/** 'When to use it', and the speed when it matters. */
export function buildUsage(stage) {
  const { when, speed } = stage.explain;
  const usage = el('div', 'explain__usage');
  usage.append(buildBlock('When to use it', el('p', '', when)));
  if (speed) usage.append(buildBlock('How fast it is', el('p', '', speed)));
  return usage;
}

/**
 * Lines up the comments as far right as they fit. If a long code line leaves no room,
 * its comment goes on the next line, so comments are never cut off.
 */
function placeComments(pre, stage) {
  const lines = stage.code.split('\n');
  const noteLengths = stage.notes.map((note) => (note ? note.length + 3 : 0)); // 3 for '// '
  const style = getComputedStyle(pre);
  const codeLeft = pre.querySelector('.explain__line').getBoundingClientRect().left;
  const left = codeLeft - pre.getBoundingClientRect().left + pre.scrollLeft;
  const room = pre.clientWidth - left - parseFloat(style.paddingRight);
  const fit = Math.floor(room / (parseFloat(style.fontSize) * CHAR_WIDTH));

  const widest = Math.max(...lines.map((line) => line.length));
  const column = Math.min(widest, fit - GAP - Math.max(...noteLengths));
  const allBelow = column < MIN_COMMENT_COLUMN && column < widest;
  pre.style.setProperty('--column', allBelow ? 0 : column + GAP);

  pre.querySelectorAll('.explain__note').forEach((note) => {
    const index = Number(note.parentElement.dataset.line) - 1;
    const start = Math.max(lines[index].length, column) + GAP;
    const below = allBelow || start + noteLengths[index] > fit;
    note.classList.toggle('explain__note--below', below);
    // On phones the comment starts under the first letter of its line
    note.style.setProperty('--indent', allBelow ? lines[index].search(/\S/) : column + GAP);
  });
}

/** What the code does, and the code itself with a comment beside each line. */
export function buildCommentedCode(stage, fileName) {
  const pre = el('pre', 'code-card__code explain__code');
  pre.tabIndex = 0; // lets keyboard users scroll it sideways on small screens
  stage.code.split('\n').forEach((text, index) => {
    const line = el('div', 'code-card__line');
    line.dataset.line = String(index + 1);
    const code = el('span', 'explain__line');
    appendHighlighted(code, text);
    line.appendChild(code);
    if (stage.notes[index]) line.appendChild(el('span', 'explain__note', `// ${stage.notes[index]}`));
    pre.appendChild(line);
  });
  // Runs once when the code is shown, then whenever its width changes
  new ResizeObserver(() => placeComments(pre, stage)).observe(pre);

  const card = el('div', 'code-card');
  card.append(el('p', 'editor-bar', fileName), pre);
  return buildBlock(stage.explain.does.replace(/\.$/, ''), card);
}

/** Long snippets need a little more than half of the page. */
export function isLongSnippet(stage) {
  const lines = stage.code.split('\n');
  const widest = Math.max(...lines.map((line) => line.length));
  const longestNote = Math.max(...stage.notes.map((note) => (note ? note.length + 3 : 0)));
  return lines.length > LONG_LINES || widest + GAP + longestNote > LONG_WIDTH;
}
