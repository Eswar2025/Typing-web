import { createThemeToggleButton } from './mapView.js';
import {
  MIN_ACCURACY_FOR_POINTS,
  calculateAccuracy,
  calculatePoints,
  calculateWpm,
  getNewlyUnlockedChapters,
} from './scoring.js';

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

export function renderArenaView(
  container,
  { chapters, chapter, topicIndex, progress, onBackToMap, onSelectTopic, onCompleteRun, onToggleTheme }
) {
  container.replaceChildren();

  const topic = chapter.topics[topicIndex] || chapter.topics[0];
  const code = topic.code;

  // Typing state
  let cursor = 0;
  let startTime = null;
  let totalKeystrokes = 0;
  let correctKeystrokes = 0;
  let finished = false;
  let timerId = null;
  const charStates = new Array(code.length).fill('untyped');
  const autoIndented = new Array(code.length).fill(false);
  const keycapTimeouts = new Map();

  // Build shell
  const shell = document.createElement('div');
  shell.className = 'shell-arena flex-1 flex flex-col justify-between gap-2.5';

  // Top Navbar
  const header = document.createElement('header');
  header.className = 'flex flex-wrap items-center justify-between gap-2.5';

  const backBtn = document.createElement('button');
  backBtn.type = 'button';
  backBtn.className = 'btn-secondary';
  backBtn.textContent = '← Chapters';
  backBtn.addEventListener('click', () => onBackToMap());

  // Center: Interactive Topic Switcher Pill Tabs
  const topicNav = document.createElement('nav');
  topicNav.setAttribute('aria-label', `${chapter.title} topics`);
  const topicTabList = document.createElement('div');
  topicTabList.className = 'pill-tabs';
  topicTabList.setAttribute('role', 'tablist');

  chapter.topics.forEach((t, idx) => {
    const tab = document.createElement('button');
    tab.type = 'button';
    tab.setAttribute('role', 'tab');
    const isActive = idx === topicIndex;
    const isDone = progress.completedTopics.includes(t.id);
    tab.setAttribute('aria-selected', String(isActive));
    tab.className = `pill-tab ${isActive ? 'pill-tab--active' : ''}`;
    tab.textContent = isDone && !isActive ? `✓ ${t.label}` : t.label;
    tab.addEventListener('click', () => {
      if (idx === topicIndex) {
        resetRun();
      } else {
        onSelectTopic(chapter.id, idx);
      }
    });
    topicTabList.appendChild(tab);
  });
  topicNav.appendChild(topicTabList);

  // Right: Live Metrics + Theme Toggle
  const rightBar = document.createElement('div');
  rightBar.className = 'inline-flex items-center gap-2.5';

  const metricsEl = document.createElement('div');
  metricsEl.className = 'inline-flex items-center gap-1.5 font-mono text-xs text-muted tabular-nums';
  metricsEl.setAttribute('aria-live', 'polite');

  const wpmEl = document.createElement('span');
  wpmEl.textContent = '0 WPM';
  const sep1 = document.createElement('span');
  sep1.setAttribute('aria-hidden', 'true');
  sep1.textContent = '·';
  const accEl = document.createElement('span');
  accEl.textContent = '100%';
  const sep2 = document.createElement('span');
  sep2.setAttribute('aria-hidden', 'true');
  sep2.textContent = '·';
  const ptsEl = document.createElement('span');
  ptsEl.className = 'text-primary font-semibold';
  ptsEl.textContent = `${progress.totalPoints} pts`;

  metricsEl.append(wpmEl, sep1, accEl, sep2, ptsEl);

  const themeBtn = createThemeToggleButton(progress.theme, () => {
    const nextTheme = onToggleTheme();
    progress = { ...progress, theme: nextTheme };
    typingBox.focus();
    return nextTheme;
  });

  rightBar.append(metricsEl, themeBtn);
  header.append(backBtn, topicNav, rightBar);

  // Mobile physical-keyboard notice
  const mobileNotice = document.createElement('div');
  mobileNotice.className = 'mobile-kb-notice';
  mobileNotice.textContent = 'Best practiced on a physical keyboard';

  // Main typing column (Strictly: Brief -> Code Box -> Compact Keyboard -> 1-line hint)
  const main = document.createElement('main');
  main.className = 'flex-1 flex flex-col items-center justify-center gap-2.5';

  // Concept Brief Bar
  const briefBar = document.createElement('section');
  briefBar.className = 'brief-bar';
  const briefTitle = document.createElement('strong');
  briefTitle.className = 'font-semibold text-text';
  briefTitle.textContent = `${chapter.trailName} · ${topic.label}: `;
  const briefCopy = document.createElement('span');
  briefCopy.className = 'text-muted';
  briefCopy.textContent = topic.brief;
  briefBar.append(briefTitle, briefCopy);

  // C++ Code Typing Box (safe DOM creation via .textContent — never raw HTML)
  const typingBox = document.createElement('section');
  typingBox.className = 'typing-box';
  typingBox.tabIndex = 0;
  typingBox.setAttribute('aria-label', 'C++ code typing box');

  const codePre = document.createElement('pre');
  codePre.className = 'code-display';

  const charSpans = [];
  for (let i = 0; i < code.length; i += 1) {
    const ch = code[i];
    const span = document.createElement('span');
    span.className = ch === '\n' ? 'char char--newline char--untyped' : 'char char--untyped';
    span.textContent = ch;
    codePre.appendChild(span);
    charSpans.push(span);
  }

  typingBox.appendChild(codePre);
  typingBox.addEventListener('click', () => typingBox.focus());

  // Compact C++ Mini Keyboard (Bottom ONLY — no chapter cards below it)
  const kbSection = document.createElement('section');
  kbSection.className = 'mini-keyboard pt-1';
  kbSection.setAttribute('aria-label', 'Compact C++ mini keyboard');

  const keycapMap = new Map();
  for (const row of KEYBOARD_ROWS) {
    const rowEl = document.createElement('div');
    rowEl.className = 'kb-row';
    for (const def of row) {
      const cap = document.createElement('div');
      cap.className = [
        'keycap',
        def.symbol ? 'keycap--symbol' : '',
        def.wide ? `keycap--${def.wide}` : '',
      ]
        .filter(Boolean)
        .join(' ');
      cap.textContent = def.label;
      keycapMap.set(def.key, cap);
      rowEl.appendChild(cap);
    }
    kbSection.appendChild(rowEl);
  }

  // 1-line shortcut hint
  const hint = document.createElement('p');
  hint.className = 'm-0 font-mono text-xs text-muted text-center';
  hint.textContent = 'Esc to restart · Enter auto-indents · Backspace to fix';

  main.append(briefBar, typingBox, kbSection, hint);
  shell.append(header, mobileNotice, main);
  container.appendChild(shell);

  // Results Modal container (created on completion)
  let modalEl = null;

  function flashKeycap(keyId) {
    if (!keyId || !keycapMap.has(keyId)) return;
    const cap = keycapMap.get(keyId);
    cap.classList.add('keycap--active');
    if (keycapTimeouts.has(keyId)) {
      clearTimeout(keycapTimeouts.get(keyId));
    }
    const id = window.setTimeout(() => {
      cap.classList.remove('keycap--active');
      keycapTimeouts.delete(keyId);
    }, 110);
    keycapTimeouts.set(keyId, id);
  }

  function updateSpanClass(index) {
    if (index < 0 || index >= charSpans.length) return;
    const span = charSpans[index];
    const isNewline = code[index] === '\n';
    const state = charStates[index];
    const isCurrent = !finished && index === cursor;

    let cls = 'char';
    if (isNewline) cls += ' char--newline';
    if (isCurrent) {
      cls += ' char--current';
    } else if (state === 'correct') {
      cls += ' char--correct';
    } else if (state === 'error') {
      cls += ' char--error';
    } else {
      cls += ' char--untyped';
    }
    span.className = cls;
  }

  function countCorrectChars() {
    let count = 0;
    for (let i = 0; i < cursor; i += 1) {
      if (charStates[i] === 'correct') count += 1;
    }
    return count;
  }

  function refreshMetrics() {
    const elapsedMs = startTime ? Date.now() - startTime : 0;
    const wpm = calculateWpm(countCorrectChars(), elapsedMs);
    const acc = calculateAccuracy(correctKeystrokes, totalKeystrokes);
    wpmEl.textContent = `${wpm} WPM`;
    accEl.textContent = `${acc}%`;
    return { wpm, acc };
  }

  function stopTimer() {
    if (timerId !== null) {
      window.clearInterval(timerId);
      timerId = null;
    }
  }

  function closeModal() {
    if (modalEl) {
      modalEl.remove();
      modalEl = null;
    }
  }

  function resetRun() {
    stopTimer();
    closeModal();
    cursor = 0;
    startTime = null;
    totalKeystrokes = 0;
    correctKeystrokes = 0;
    finished = false;
    charStates.fill('untyped');
    autoIndented.fill(false);
    for (let i = 0; i < charSpans.length; i += 1) {
      updateSpanClass(i);
    }
    wpmEl.textContent = '0 WPM';
    accEl.textContent = '100%';
    typingBox.focus();
  }

  function showResultsModal({ wpm, accuracy, points, newlyUnlocked }) {
    closeModal();

    const backdrop = document.createElement('div');
    backdrop.className = 'modal-backdrop';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    backdrop.setAttribute('aria-label', 'Snippet results');

    const card = document.createElement('div');
    card.className = 'modal-card';

    const title = document.createElement('h2');
    title.className = 'heading-card m-0';
    title.textContent = `Snippet Complete — ${topic.label}`;

    // Metrics grid
    const statsRow = document.createElement('div');
    statsRow.className = 'grid grid-cols-3 gap-2.5';

    const makeStat = (label, value, colorVar) => {
      const box = document.createElement('div');
      box.className = 'rounded-[8px] bg-surface-low border border-border p-3 flex flex-col gap-0.5';
      const lbl = document.createElement('span');
      lbl.className = 'text-xs text-muted';
      lbl.textContent = label;
      const val = document.createElement('span');
      val.className = 'font-mono text-lg font-semibold tabular-nums';
      val.style.color = colorVar;
      val.textContent = value;
      box.append(lbl, val);
      return box;
    };

    const passed = accuracy >= MIN_ACCURACY_FOR_POINTS;
    statsRow.append(
      makeStat('Speed', `${wpm} WPM`, 'var(--text)'),
      makeStat('Accuracy', `${accuracy}%`, passed ? 'var(--success)' : 'var(--error)'),
      makeStat('Points', passed ? `+${points} pts` : '0 pts', passed ? 'var(--success)' : 'var(--error)')
    );

    card.append(title, statsRow);

    if (!passed) {
      const warn = document.createElement('div');
      warn.className = 'rounded-[8px] px-3 py-2 text-xs font-medium';
      warn.style.backgroundColor = 'var(--error-bg)';
      warn.style.color = 'var(--error)';
      warn.textContent = `Accuracy below ${MIN_ACCURACY_FOR_POINTS}% · 0 pts earned. Retry carefully to earn points!`;
      card.appendChild(warn);
    }

    if (newlyUnlocked.length > 0) {
      const banner = document.createElement('div');
      banner.className = 'unlock-banner';
      const names = newlyUnlocked.map((ch) => `${ch.trailName} — ${ch.title}`).join(', ');
      banner.textContent = `New Chapter Unlocked! ${names}`;
      card.appendChild(banner);
    }

    // Actions
    const actions = document.createElement('div');
    actions.className = 'flex flex-wrap items-center justify-end gap-2 pt-1';

    const retryBtn = document.createElement('button');
    retryBtn.type = 'button';
    retryBtn.className = 'btn-secondary';
    retryBtn.textContent = 'Retry';
    retryBtn.addEventListener('click', () => resetRun());

    const mapBtn = document.createElement('button');
    mapBtn.type = 'button';
    mapBtn.className = 'btn-secondary';
    mapBtn.textContent = 'Chapter Map';
    mapBtn.addEventListener('click', () => onBackToMap());

    actions.append(retryBtn, mapBtn);

    const hasNextTopic = topicIndex + 1 < chapter.topics.length;
    if (hasNextTopic) {
      const nextBtn = document.createElement('button');
      nextBtn.type = 'button';
      nextBtn.className = 'btn-primary';
      nextBtn.textContent = 'Next Topic →';
      nextBtn.addEventListener('click', () => onSelectTopic(chapter.id, topicIndex + 1));
      actions.appendChild(nextBtn);
    }

    card.appendChild(actions);
    backdrop.appendChild(card);
    container.appendChild(backdrop);
    modalEl = backdrop;
  }

  function finishRun() {
    finished = true;
    stopTimer();
    const { wpm, acc } = refreshMetrics();
    const points = calculatePoints(wpm, acc);
    const prevPoints = progress.totalPoints;
    const updatedProgress = onCompleteRun(topic.id, { wpm, accuracy: acc, points });
    progress = updatedProgress;
    ptsEl.textContent = `${updatedProgress.totalPoints} pts`;

    const newlyUnlocked = getNewlyUnlockedChapters(chapters, prevPoints, updatedProgress.totalPoints);
    showResultsModal({ wpm, accuracy: acc, points, newlyUnlocked });
  }

  function startTimerIfNeeded() {
    if (startTime !== null) return;
    startTime = Date.now();
    timerId = window.setInterval(refreshMetrics, 500);
  }

  function handleKeyDown(e) {
    // Allow browser shortcuts (Ctrl/Cmd/Alt combinations)
    if (e.ctrlKey || e.metaKey || e.altKey) return;

    if (e.key === 'Escape') {
      e.preventDefault();
      resetRun();
      return;
    }

    // Do not hijack Space/Enter when focus is on a navbar button
    const activeTag = document.activeElement ? document.activeElement.tagName : '';
    if (activeTag === 'BUTTON' && (e.key === 'Enter' || e.key === ' ')) {
      return;
    }

    // Highlight mini keyboard keycaps live
    if (e.shiftKey || e.key === 'Shift') {
      flashKeycap('shift');
    }
    const kbKey = normalizeKeyForKeyboard(e.key);
    if (kbKey) {
      flashKeycap(kbKey);
    }

    if (finished) return;

    // Ignore non-typing modifier/navigation keys
    if (e.key === 'Shift' || e.key === 'CapsLock' || e.key === 'Tab') {
      if (e.key === 'Tab') e.preventDefault();
      return;
    }

    if (e.key === 'Backspace') {
      e.preventDefault();
      if (cursor > 0) {
        const prevCursor = cursor;
        cursor -= 1;
        if (autoIndented[cursor]) {
          while (cursor > 0 && autoIndented[cursor]) {
            charStates[cursor] = 'untyped';
            autoIndented[cursor] = false;
            updateSpanClass(cursor);
            cursor -= 1;
          }
        }
        charStates[cursor] = 'untyped';
        autoIndented[cursor] = false;
        updateSpanClass(prevCursor);
        updateSpanClass(cursor);
        refreshMetrics();
      }
      return;
    }

    if (e.key === 'Enter') {
      e.preventDefault();
      startTimerIfNeeded();
      totalKeystrokes += 1;

      const expected = code[cursor];
      if (expected === '\n') {
        charStates[cursor] = 'correct';
        correctKeystrokes += 1;
        updateSpanClass(cursor);
        cursor += 1;

        // Smart Enter auto-indent: advance past leading spaces on the next line
        while (cursor < code.length && code[cursor] === ' ') {
          charStates[cursor] = 'correct';
          autoIndented[cursor] = true;
          updateSpanClass(cursor);
          cursor += 1;
        }
      } else {
        charStates[cursor] = 'error';
        updateSpanClass(cursor);
        cursor += 1;
      }

      if (cursor >= code.length) {
        finishRun();
      } else {
        updateSpanClass(cursor);
        refreshMetrics();
      }
      return;
    }

    // Printable single character
    if (e.key.length === 1) {
      e.preventDefault();
      startTimerIfNeeded();
      totalKeystrokes += 1;

      const expected = code[cursor];
      if (e.key === expected) {
        charStates[cursor] = 'correct';
        correctKeystrokes += 1;
      } else {
        charStates[cursor] = 'error';
      }

      updateSpanClass(cursor);
      cursor += 1;

      if (cursor >= code.length) {
        finishRun();
      } else {
        updateSpanClass(cursor);
        refreshMetrics();
      }
    }
  }

  // Initialize caret at character 0 & focus typing box
  updateSpanClass(0);
  window.addEventListener('keydown', handleKeyDown);
  window.requestAnimationFrame(() => typingBox.focus());

  return function cleanup() {
    stopTimer();
    closeModal();
    window.removeEventListener('keydown', handleKeyDown);
    for (const id of keycapTimeouts.values()) {
      clearTimeout(id);
    }
    keycapTimeouts.clear();
  };
}
