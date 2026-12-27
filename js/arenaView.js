import { button, el, image, replayAnimation, showHint } from './dom.js';
import { buildExplanation } from './explainView.js';
import { buildSpeedSeries, createSpeedGraph } from './graphView.js';
import { createHeaderStatus } from './headerView.js';
import { findKeywordChars } from './highlight.js';
import {
  MIN_ACCURACY_FOR_POINTS,
  PASS_SHARE,
  calculateAccuracy,
  calculateSpeedScore,
  calculateStar,
  calculateWpm,
  getNextLevel,
  getNextTarget,
  getOpenLevelIds,
  getStagePoints,
  getStageStar,
  isStageOpen,
  stageNumber,
} from './scoring.js';
import { createStar, createStarRow, describeStar } from './starsView.js';
import { TIME_MODES } from './storage.js';

const TICK_MS = 100;
const WPM_REFRESH_MS = 500;
const MIN_VISIBLE_LINES = 11;
const LONG_SNIPPET_LINES = 12;
const LINES_AHEAD = 4;

const KEYBOARD_ROWS = [
  [
    { key: 'q', label: 'Q' },
    { key: 'w', label: 'W' },
    { key: 'e', label: 'E' },
    { key: 'r', label: 'R' },
    { key: 't', label: 'T' },
    { key: 'y', label: 'Y' },
    { key: 'u', label: 'U' },
    { key: 'i', label: 'I' },
    { key: 'o', label: 'O' },
    { key: 'p', label: 'P' },
    { key: '[', label: '[', symbol: true },
    { key: ']', label: ']', symbol: true },
  ],
  [
    { key: 'a', label: 'A' },
    { key: 's', label: 'S' },
    { key: 'd', label: 'D' },
    { key: 'f', label: 'F' },
    { key: 'g', label: 'G' },
    { key: 'h', label: 'H' },
    { key: 'j', label: 'J' },
    { key: 'k', label: 'K' },
    { key: 'l', label: 'L' },
    { key: ';', label: ';', symbol: true },
    { key: "'", label: "'", symbol: true },
  ],
  [
    { key: 'z', label: 'Z' },
    { key: 'x', label: 'X' },
    { key: 'c', label: 'C' },
    { key: 'v', label: 'V' },
    { key: 'b', label: 'B' },
    { key: 'n', label: 'N' },
    { key: 'm', label: 'M' },
    { key: ',', label: ',', symbol: true },
    { key: '.', label: '.', symbol: true },
    { key: '/', label: '/', symbol: true },
  ],
  [
    { key: 'shift', label: 'Shift', symbol: true, wide: 'shift' },
    { key: ' ', label: 'Space', symbol: true, wide: 'space' },
    { key: 'enter', label: 'Enter ↵', symbol: true, wide: 'enter' },
  ],
];

const SHIFTED_SYMBOL_MAP = {
  '{': '[',
  '}': ']',
  ':': ';',
  '"': "'",
  '<': ',',
  '>': '.',
  '?': '/',
};

function normalizeKeyForKeyboard(eventKey) {
  if (eventKey === 'Enter') return 'enter';
  if (eventKey === 'Shift') return 'shift';
  if (eventKey === ' ') return ' ';
  if (SHIFTED_SYMBOL_MAP[eventKey]) return SHIFTED_SYMBOL_MAP[eventKey];
  if (eventKey.length === 1) return eventKey.toLowerCase();
  return null;
}

/** One true/false per character: is it part of the spaces at the start of a line? */
function findIndentChars(code) {
  const flags = new Array(code.length).fill(false);
  for (const match of code.matchAll(/^ +/gm)) {
    flags.fill(true, match.index, match.index + match[0].length);
  }
  return flags;
}

/** The line (from 1) on which half of the snippet has been typed. */
function findPassLine(code, indentChars) {
  const needed = indentChars.filter((isIndent) => !isIndent).length * PASS_SHARE;
  let line = 1;
  let typed = 0;
  for (let i = 0; i < code.length; i += 1) {
    if (!indentChars[i]) typed += 1;
    if (typed >= needed) return line;
    if (code[i] === '\n') line += 1;
  }
  return line;
}

function buildStat(name, label) {
  const root = el('div', `stat stat--${name}`);
  const value = el('span', 'stat__value');
  root.append(value, el('span', 'stat__label', label));
  return { root, value };
}

export function renderArenaView(
  container,
  { chapters, chapter, topicIndex, progress, onBackToMap, onOpenStage, onChangeTimeMode, onCompleteRun, onToggleTheme }
) {
  const topic = chapter.topics[topicIndex];
  const topicKeywords = findKeywordChars(topic.code);
  const topicIndents = findIndentChars(topic.code);
  const topicSize = topicIndents.filter((isIndent) => !isIndent).length;
  const passLine = findPassLine(topic.code, topicIndents);

  // Typing state. In timed runs `code` grows by one more copy of the snippet as you go.
  let timeMode = progress.timeMode;
  let code = '';
  let charSpans = [];
  let charStates = [];
  let autoIndented = [];
  let keywordChars = [];
  let indentChars = [];
  let keyLog = [];
  let activeLine = null;
  let lastCopyStart = 0;
  let cursor = 0;
  let caretTop = null;
  let startTime = null;
  let lastWpmAt = 0;
  let totalKeystrokes = 0;
  let correctKeystrokes = 0;
  let finished = false;
  let timerId = null;
  let graph = null;
  const keycapTimeouts = new Map();

  // ---------- Layout ----------
  const shell = el('div', 'arena');

  const top = el('header', 'top');
  const steps = el('nav', 'steps');
  steps.setAttribute('aria-label', `Stages of Level ${chapter.order}`);

  function drawSteps() {
    const levelName = el('p', 'steps__level', `Level ${chapter.order}`);
    levelName.appendChild(el('span', '', chapter.shortName));
    const list = el('ol', 'steps__list');
    chapter.topics.forEach((t, index) => {
      const star = getStageStar(progress, t.id);
      const open = isStageOpen(chapters, chapter, index, progress);
      const item = el('li', `step step--${star > 0 ? 'passed' : open ? 'open' : 'locked'}`);
      const step = button('step__button', '', () => {
        if (index === topicIndex) resetRun();
        else if (open) onOpenStage(chapter.id, index);
        else {
          replayAnimation(item, 'is-refused');
          showHint(item, `Pass ${stageNumber(chapter, index - 1)} first`);
        }
      });
      const ring = el('span', 'step__star');
      ring.appendChild(createStar(star));
      const label = el('span', 'step__label', `${stageNumber(chapter, index)} ${t.label}`);
      step.append(ring, label);
      step.setAttribute('aria-label', `${label.textContent}, ${open ? describeStar(star) : 'locked'}`);
      if (index === topicIndex) step.setAttribute('aria-current', 'step');
      if (!open) step.setAttribute('aria-disabled', 'true');
      item.appendChild(step);
      list.appendChild(item);
    });
    steps.replaceChildren(levelName, list);
  }
  drawSteps();

  const timeGroup = el('div', 'times');
  timeGroup.setAttribute('role', 'group');
  timeGroup.setAttribute('aria-label', 'Time limit');
  function chooseTime(mode) {
    timeMode = mode;
    onChangeTimeMode(mode);
    syncTimeButtons();
    resetRun();
  }
  const timeButtons = TIME_MODES.map((mode) => {
    const btn = button('time', mode === 'full' ? 'Full' : `${mode}s`, () => chooseTime(mode));
    btn.title = mode === 'full' ? 'Type the whole snippet, no time limit' : `Type for ${mode} seconds`;
    timeGroup.appendChild(btn);
    return btn;
  });
  const status = createHeaderStatus({
    progress,
    onToggleTheme: () => {
      const theme = onToggleTheme();
      // Back to the code, so the next Space or Enter types instead of pressing the button again
      if (!finished) typingBox.focus({ preventScroll: true });
      return theme;
    },
  });
  top.append(button('back', '← Map', () => onBackToMap()), steps, status.root);

  const mainEl = el('main', 'arena__main');
  const mobileNotice = el('p', 'mobile-notice', 'Best practiced on a physical keyboard');
  const brief = el('p', 'arena__brief', topic.brief);

  const lineCount = topic.code.split('\n').length;
  const stage = el('section', lineCount > LONG_SNIPPET_LINES ? 'stage stage--long' : 'stage');
  stage.style.setProperty('--lines', Math.max(MIN_VISIBLE_LINES, lineCount));
  const typingBox = el('div', 'typing-box');
  typingBox.tabIndex = 0;
  typingBox.setAttribute('role', 'group');
  typingBox.setAttribute('aria-label', 'C++ code typing box');
  typingBox.addEventListener('click', () => typingBox.focus());
  const editorBar = el('div', 'editor-bar');
  editorBar.append(el('span', '', chapter.fileName), timeGroup);
  const timeTrack = el('div', 'time-track');
  const timeBar = el('div', 'time-bar');
  timeTrack.appendChild(timeBar);
  const scroller = el('div', 'code-scroll');
  const codePre = el('pre', 'code');
  const caret = el('span', 'caret');
  scroller.appendChild(codePre);
  typingBox.append(editorBar, timeTrack, scroller);

  const stats = el('div', 'stats');
  const timeStat = buildStat('time', 'seconds');
  const wpmStat = buildStat('wpm', 'wpm');
  const accStat = buildStat('acc', 'accuracy');
  stats.append(timeStat.root, wpmStat.root, accStat.root);
  stage.append(typingBox, stats);

  const keyboard = el('section', 'keyboard');
  keyboard.setAttribute('aria-hidden', 'true');
  const keycapMap = new Map();
  for (const row of KEYBOARD_ROWS) {
    const rowEl = el('div', 'kb-row');
    for (const def of row) {
      const classes = ['keycap'];
      if (def.symbol) classes.push('keycap--symbol');
      if (def.wide) classes.push('keycap--wide', `keycap--${def.wide}`);
      const cap = el('div', classes.join(' '), def.label);
      keycapMap.set(def.key, cap);
      rowEl.appendChild(cap);
    }
    keyboard.appendChild(rowEl);
  }

  const typingParts = [mobileNotice, brief, stage, keyboard, el('p', 'arena__hint', 'Esc to restart')];
  mainEl.append(...typingParts);
  shell.append(top, mainEl);
  container.replaceChildren(shell);
  window.scrollTo(0, 0);

  let resultsEl = null;

  // ---------- Code text and caret ----------
  function addLine(number, isRepeat = false) {
    const line = el('div', isRepeat ? 'code-line code-line--repeat' : 'code-line');
    line.dataset.line = String(number);
    codePre.appendChild(line);
    return line;
  }

  /** Marks where the stage is passed, and where it ends. */
  function addGoal(line, star) {
    const goal = el('span', 'goal');
    goal.title = star === 1 ? 'Type this far to pass' : 'End of the snippet';
    goal.appendChild(createStar(star));
    line.appendChild(goal);
  }

  function addChar(line, ch, { isKeyword = false, isIndent = false } = {}) {
    const span = el('span', ch === '\n' ? 'char char--newline' : 'char', ch === '\n' ? '' : ch);
    line.appendChild(span);
    charSpans.push(span);
    charStates.push('untyped');
    autoIndented.push(false);
    keywordChars.push(isKeyword);
    indentChars.push(isIndent);
    code += ch;
  }

  function appendCopy() {
    const isRepeat = code.length > 0;
    if (isRepeat) addChar(codePre.querySelector('.code-line:last-of-type'), '\n');
    lastCopyStart = code.length;

    let lineNumber = 1;
    let line = addLine(lineNumber, isRepeat);
    for (let i = 0; i < topic.code.length; i += 1) {
      addChar(line, topic.code[i], { isKeyword: topicKeywords[i], isIndent: topicIndents[i] });
      if (topic.code[i] === '\n') {
        lineNumber += 1;
        line = addLine(lineNumber);
        if (!isRepeat && lineNumber === passLine) addGoal(line, 1);
        if (!isRepeat && lineNumber === lineCount) addGoal(line, 2);
      }
    }
  }

  function buildCode() {
    code = '';
    charSpans = [];
    charStates = [];
    autoIndented = [];
    keywordChars = [];
    indentChars = [];
    codePre.replaceChildren(caret);
    appendCopy();
    if (timeMode !== 'full') appendCopy();
  }

  function updateSpanClass(index) {
    const span = charSpans[index];
    if (!span) return;
    let cls = code[index] === '\n' ? 'char char--newline' : 'char';
    if (keywordChars[index]) cls += ' char--kw';
    if (!finished && index === cursor) cls += ' char--current';
    else if (charStates[index] !== 'untyped') cls += ` char--${charStates[index]}`;
    span.className = cls;
  }

  function placeCaret() {
    const span = charSpans[cursor];
    if (!span) return;
    const { offsetLeft: x, offsetTop: y, offsetHeight: height } = span;

    // Glide along a line, but jump straight to a new line instead of sweeping across the code
    const sameLine = caretTop !== null && Math.abs(caretTop - y) < height / 2;
    caret.classList.toggle('caret--jump', !sameLine);
    caretTop = y;
    caret.style.height = `${height}px`;
    caret.style.transform = `translate(${x}px, ${y}px)`;

    if (span.parentElement !== activeLine) {
      activeLine?.classList.remove('is-active');
      activeLine = span.parentElement;
      activeLine.classList.add('is-active');
    }

    // Keep a few lines visible below the caret, and the caret itself in view sideways
    const roomBelow = height * LINES_AHEAD;
    let targetTop = scroller.scrollTop;
    if (y + roomBelow > targetTop + scroller.clientHeight) targetTop = y + roomBelow - scroller.clientHeight;
    if (y < targetTop) targetTop = y;
    let targetLeft = scroller.scrollLeft;
    if (x + 60 > targetLeft + scroller.clientWidth) targetLeft = x + 120 - scroller.clientWidth;
    if (x < targetLeft + 20) targetLeft = Math.max(0, x - 60);
    if (targetTop !== scroller.scrollTop || targetLeft !== scroller.scrollLeft) {
      scroller.scrollTo({ top: targetTop, left: targetLeft, behavior: sameLine ? 'auto' : 'smooth' });
    }
  }

  // ---------- Timer and numbers ----------
  function syncTimeButtons() {
    TIME_MODES.forEach((mode, i) => {
      timeButtons[i].setAttribute('aria-pressed', String(mode === timeMode));
    });
  }

  function getElapsedMs() {
    if (startTime === null) return 0;
    const elapsed = performance.now() - startTime;
    return timeMode === 'full' ? elapsed : Math.min(elapsed, timeMode * 1000);
  }

  /** Spaces at the start of a line are filled in by Enter, so they never count. */
  function countCorrectChars(end = cursor) {
    let count = 0;
    for (let i = 0; i < Math.min(end, cursor); i += 1) {
      if (charStates[i] === 'correct' && !indentChars[i]) count += 1;
    }
    return count;
  }

  /** Share of the snippet typed correctly, from 0 to 1. Repeated copies do not count. */
  function getShare() {
    return countCorrectChars(topic.code.length) / topicSize;
  }

  function showTime() {
    const elapsedMs = getElapsedMs();
    if (timeMode === 'full') {
      timeStat.value.textContent = String(Math.floor(elapsedMs / 1000));
      timeBar.style.transform = `scaleX(${cursor / code.length})`;
      timeStat.root.classList.remove('stat--ending');
      return;
    }
    const leftMs = timeMode * 1000 - elapsedMs;
    timeStat.value.textContent = String(Math.ceil(leftMs / 1000));
    timeBar.style.transform = `scaleX(${leftMs / (timeMode * 1000)})`;
    timeStat.root.classList.toggle('stat--ending', leftMs <= 5000);
  }

  function showAccuracy() {
    accStat.value.textContent = `${calculateAccuracy(correctKeystrokes, totalKeystrokes)}%`;
  }

  function tick() {
    const elapsedMs = getElapsedMs();
    showTime();
    // The first second is too short for a meaningful speed
    if (elapsedMs >= 1000 && elapsedMs - lastWpmAt >= WPM_REFRESH_MS) {
      lastWpmAt = elapsedMs;
      wpmStat.value.textContent = String(calculateWpm(countCorrectChars(), elapsedMs));
    }
    if (timeMode !== 'full' && elapsedMs >= timeMode * 1000) finishRun();
  }

  function startTimerIfNeeded() {
    if (startTime !== null) return;
    startTime = performance.now();
    timerId = window.setInterval(tick, TICK_MS);
  }

  function stopTimer() {
    window.clearInterval(timerId);
    timerId = null;
  }

  // ---------- Run lifecycle ----------
  function showTypingParts(visible) {
    for (const part of typingParts) part.hidden = !visible;
  }

  function resetRun() {
    stopTimer();
    closeResults();
    showTypingParts(true);
    shell.classList.remove('is-typing');
    cursor = 0;
    caretTop = null;
    startTime = null;
    lastWpmAt = 0;
    totalKeystrokes = 0;
    correctKeystrokes = 0;
    finished = false;
    keyLog = [];
    typingBox.classList.remove('is-passed');
    buildCode();
    updateSpanClass(0);
    scroller.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    placeCaret();
    showTime();
    showAccuracy();
    wpmStat.value.textContent = '0';
    typingBox.focus({ preventScroll: true });
  }

  function finishRun() {
    const elapsedMs = getElapsedMs();
    finished = true;
    stopTimer();
    shell.classList.remove('is-typing');

    const wpm = calculateWpm(countCorrectChars(), elapsedMs);
    const accuracy = calculateAccuracy(correctKeystrokes, totalKeystrokes);
    const share = getShare();
    const star = calculateStar({ share, reachedEnd: cursor >= topic.code.length, accuracy });
    const speedScore = calculateSpeedScore({ wpm, accuracy, share });

    const before = progress;
    progress = onCompleteRun(topic.id, { star, speedScore });
    status.countTo(progress.totalPoints);
    drawSteps();
    showResults({ wpm, accuracy, share, star, elapsedMs, before });
  }

  function closeResults() {
    if (!resultsEl) return;
    graph?.cleanup();
    graph = null;
    resultsEl.remove();
    resultsEl = null;
    shell.classList.remove('arena--results');
  }

  /** One line that says what this run was worth, and what is still missing. */
  function buildVerdict({ accuracy, share, star, before }) {
    const gained = progress.totalPoints - before.totalPoints;
    const saved = progress.stages[topic.id];
    if (star === 0) {
      const typed = `You typed ${Math.floor(share * 100)}%.`;
      return el(
        'p',
        'results__points results__points--fail',
        saved ? `${typed} Your star and points stay.` : `${typed} Reach ${PASS_SHARE * 100}% to pass.`
      );
    }
    const verdict = el(
      'p',
      'results__points',
      gained > 0 ? `+${gained} points` : `Best: ${getStagePoints(saved)} points`
    );
    if (accuracy < MIN_ACCURACY_FOR_POINTS) {
      verdict.appendChild(el('small', '', `Speed points need ${MIN_ACCURACY_FOR_POINTS}% accuracy`));
    } else if (star === 1 && saved.star === 1) {
      verdict.appendChild(el('small', '', 'Type the whole snippet for a full star'));
    }
    return verdict;
  }

  /** The best next step: a label and what it does. */
  function pickMainAction({ share, star }) {
    if (star === 0) {
      return share < PASS_SHARE && timeMode !== 'full'
        ? { label: 'Try again in Full', run: () => chooseTime('full') }
        : { label: 'Try again', run: () => resetRun(), isRetry: true };
    }
    if (isStageOpen(chapters, chapter, topicIndex + 1, progress)) {
      return { label: 'Next stage', run: () => onOpenStage(chapter.id, topicIndex + 1) };
    }
    const nextChapter = chapters[chapters.indexOf(chapter) + 1];
    if (nextChapter && isStageOpen(chapters, nextChapter, 0, progress)) {
      return { label: 'Next level', run: () => onOpenStage(nextChapter.id, 0) };
    }
    const target = getNextTarget(chapters, progress);
    const verb = target.improve ? 'Improve' : 'Continue';
    return {
      label: `${verb} ${stageNumber(target.chapter, target.index)}`,
      run: () => onOpenStage(target.chapter.id, target.index),
    };
  }

  function showResults(run) {
    const { wpm, accuracy, share, star, elapsedMs, before } = run;
    const mistakes = totalKeystrokes - correctKeystrokes;
    resultsEl = el('section', 'results');
    resultsEl.tabIndex = -1;
    resultsEl.setAttribute('aria-label', 'Results');

    const heading = el('div', 'results__heading');
    const stars = createStarRow(chapter, progress);
    stars.classList.add('stars--large');
    if (getStageStar(progress, topic.id) > getStageStar(before, topic.id)) {
      stars.children[topicIndex].classList.add('is-earned');
    }
    heading.append(el('h1', '', `${stageNumber(chapter, topicIndex)} · ${topic.label}`), stars);

    const numbers = el('div', 'results__numbers');
    for (const [name, label, value] of [
      ['speed', 'wpm', String(wpm)],
      ['accuracy', 'accuracy', `${accuracy}%`],
    ]) {
      const stat = buildStat(name, label);
      stat.value.textContent = value;
      if (name === 'accuracy') {
        stat.value.style.color = accuracy >= MIN_ACCURACY_FOR_POINTS ? 'var(--success)' : 'var(--warning)';
      }
      numbers.appendChild(stat.root);
    }
    const chart = el('div', 'results__chart');
    const series = buildSpeedSeries(keyLog, elapsedMs);
    if (series.length > 0) {
      graph = createSpeedGraph(series);
      chart.append(numbers, graph.root);
    } else {
      chart.append(numbers, el('p', 'results__note', 'Too short for a speed graph.'));
    }

    const summary = el('div', 'results__summary');
    summary.append(
      buildVerdict(run),
      el(
        'p',
        'results__facts',
        `${Math.floor(share * 100)}% typed  ·  ${mistakes} mistake${mistakes === 1 ? '' : 's'}  ·  ` +
          `${Math.round(elapsedMs / 1000)} seconds`
      )
    );
    resultsEl.append(heading, chart, summary);

    const openBefore = getOpenLevelIds(chapters, before);
    const unlocked = chapters.filter(
      (c) => !openBefore.includes(c.id) && getOpenLevelIds(chapters, progress).includes(c.id)
    );
    const nextLevel = getNextLevel(chapters, progress);
    if (unlocked.length > 0) {
      const banner = el('div', 'results__unlock');
      const names = unlocked.map((c) => `Level ${c.order}`).join(' and ');
      banner.append(image('assets/chest-open.webp'), el('span', '', `${names} unlocked`));
      resultsEl.appendChild(banner);
    } else if (star > 0 && nextLevel && getNextTarget(chapters, progress).improve) {
      const missing = nextLevel.unlockPoints - progress.totalPoints;
      resultsEl.appendChild(el('p', 'results__note', `${missing} more points to open Level ${nextLevel.order}`));
    }

    const actions = el('div', 'results__actions');
    const main = pickMainAction(run);
    actions.appendChild(button('btn btn--primary', main.label, main.run));
    if (!main.isRetry) actions.appendChild(button('btn', 'Try again', () => resetRun()));
    actions.appendChild(button('btn', 'Map', () => onBackToMap()));
    const explanation = buildExplanation(topic, chapter.fileName);
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    actions.appendChild(
      button('results__more', 'See explanation ↓', () =>
        explanation.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' })
      )
    );
    resultsEl.append(actions, explanation);

    showTypingParts(false);
    shell.classList.add('arena--results');
    mainEl.appendChild(resultsEl);
    window.scrollTo(0, 0);
    // Focus the panel, not a button, so keys still being typed cannot press anything
    resultsEl.focus({ preventScroll: true });
  }

  // ---------- Keyboard ----------
  function flashKeycap(keyId) {
    const cap = keycapMap.get(keyId);
    if (!cap) return;
    cap.classList.add('keycap--active');
    clearTimeout(keycapTimeouts.get(keyId));
    keycapTimeouts.set(
      keyId,
      setTimeout(() => {
        cap.classList.remove('keycap--active');
        keycapTimeouts.delete(keyId);
      }, 110)
    );
  }

  /** Remembers every key for the speed graph. `ok` is null for Backspace. */
  function logKey(ok) {
    keyLog.push({ ms: getElapsedMs(), correct: countCorrectChars(), ok });
  }

  function afterCursorMoved() {
    typingBox.classList.toggle('is-passed', getShare() >= PASS_SHARE);
    if (cursor >= code.length) {
      finishRun();
      return;
    }
    if (timeMode !== 'full' && cursor >= lastCopyStart) appendCopy();
    updateSpanClass(cursor);
    placeCaret();
    showAccuracy();
  }

  function handleBackspace() {
    if (cursor === 0) return;
    const previousCursor = cursor;
    cursor -= 1;
    while (cursor > 0 && autoIndented[cursor]) {
      charStates[cursor] = 'untyped';
      autoIndented[cursor] = false;
      updateSpanClass(cursor);
      cursor -= 1;
    }
    charStates[cursor] = 'untyped';
    updateSpanClass(previousCursor);
    logKey(null);
    afterCursorMoved();
  }

  function handleCharacter(typed) {
    startTimerIfNeeded();
    shell.classList.add('is-typing');
    totalKeystrokes += 1;

    const correct = typed === code[cursor];
    if (correct) correctKeystrokes += 1;
    charStates[cursor] = correct ? 'correct' : 'error';
    cursor += 1;
    updateSpanClass(cursor - 1);

    // Smart Enter: skip the leading spaces of the next line
    if (correct && typed === '\n') {
      while (cursor < code.length && code[cursor] === ' ') {
        charStates[cursor] = 'correct';
        autoIndented[cursor] = true;
        cursor += 1;
        updateSpanClass(cursor - 1);
      }
    }
    logKey(correct);
    afterCursorMoved();
  }

  function handleKeyDown(e) {
    // Allow browser shortcuts (Ctrl/Cmd/Alt combinations)
    if (e.ctrlKey || e.metaKey || e.altKey) return;

    if (e.key === 'Escape') {
      e.preventDefault();
      resetRun();
      return;
    }

    // Space/Enter on a focused button should press that button
    const onButton = document.activeElement?.tagName === 'BUTTON';
    if (onButton && (e.key === 'Enter' || e.key === ' ')) return;

    if (finished) {
      if (e.key === ' ') e.preventDefault(); // no page jump from a late space
      return;
    }

    if (e.shiftKey) flashKeycap('shift');
    const kbKey = normalizeKeyForKeyboard(e.key);
    if (kbKey) flashKeycap(kbKey);

    if (e.key === 'Tab') {
      // Block Tab only during a run, so keyboard users can reach the buttons before it (or after Esc)
      if (startTime !== null) e.preventDefault();
    } else if (e.key === 'Backspace') {
      e.preventDefault();
      handleBackspace();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      handleCharacter('\n');
    } else if (e.key.length === 1) {
      e.preventDefault();
      handleCharacter(e.key);
    }
  }

  function handleMouseMove() {
    shell.classList.remove('is-typing');
  }

  // Fonts and window size both move the characters, so put the caret back in place
  const resizeObserver = new ResizeObserver(() => {
    if (finished) return;
    caretTop = null;
    placeCaret();
  });
  resizeObserver.observe(codePre);
  resizeObserver.observe(scroller);

  window.addEventListener('keydown', handleKeyDown);
  window.addEventListener('mousemove', handleMouseMove);
  syncTimeButtons();
  resetRun();

  return function cleanup() {
    stopTimer();
    graph?.cleanup();
    resizeObserver.disconnect();
    window.removeEventListener('keydown', handleKeyDown);
    window.removeEventListener('mousemove', handleMouseMove);
    for (const id of keycapTimeouts.values()) clearTimeout(id);
  };
}
