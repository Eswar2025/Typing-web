import { el } from './dom.js';
import { appendHighlighted } from './highlight.js';

function buildBlock(title, content) {
  const block = el('div', 'explain__block');
  block.append(el('h3', '', title), content);
  return block;
}

/** What the snippet does, how it works, and the same code with a comment beside each line. */
export function buildExplanation(stage, fileName) {
  const { does, how, when, speed } = stage.explain;
  const root = el('section', 'explain');
  root.setAttribute('aria-label', 'Explanation');

  const steps = el('ol', 'explain__steps');
  steps.append(...how.map((step) => el('li', '', step)));
  const usage = el('div', '');
  usage.append(buildBlock('When to use it', el('p', '', when)));
  if (speed) usage.append(buildBlock('How fast it is', el('p', '', speed)));
  const columns = el('div', 'explain__columns');
  columns.append(buildBlock('How it works', steps), usage);

  const lines = stage.code.split('\n');
  const pre = el('pre', 'code-card__code explain__code');
  pre.tabIndex = 0; // lets keyboard users scroll it sideways on small screens
  pre.style.setProperty('--columns', Math.max(...lines.map((line) => line.length)));
  lines.forEach((text, index) => {
    const line = el('div', 'code-card__line');
    line.dataset.line = String(index + 1);
    const code = el('span', 'explain__line');
    appendHighlighted(code, text);
    line.appendChild(code);
    if (stage.notes[index]) line.appendChild(el('span', 'explain__note', `// ${stage.notes[index]}`));
    pre.appendChild(line);
  });
  const card = el('div', 'code-card');
  card.append(el('p', 'editor-bar', fileName), pre);

  root.append(el('h2', 'explain__title', 'What this code does'), el('p', 'explain__does', does), columns, card);
  return root;
}
