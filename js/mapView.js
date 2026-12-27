import { getNextMilestone, isChapterUnlocked } from './scoring.js';

function createSvgElement(tag, attrs = {}) {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [key, value] of Object.entries(attrs)) {
    el.setAttribute(key, String(value));
  }
  return el;
}

function createLockIcon() {
  const svg = createSvgElement('svg', {
    width: 14,
    height: 14,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    'stroke-width': 2,
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
    'aria-hidden': 'true',
  });
  svg.appendChild(createSvgElement('rect', { x: 5, y: 11, width: 14, height: 10, rx: 2 }));
  svg.appendChild(createSvgElement('path', { d: 'M8 11V7a4 4 0 0 1 8 0v4' }));
  return svg;
}

function createCompassIcon() {
  const svg = createSvgElement('svg', {
    width: 20,
    height: 20,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    'stroke-width': 2,
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
    'aria-hidden': 'true',
  });
  svg.appendChild(createSvgElement('circle', { cx: 12, cy: 12, r: 9 }));
  svg.appendChild(
    createSvgElement('polygon', {
      points: '16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76',
    })
  );
  return svg;
}

export function createThemeIcon(theme) {
  const svg = createSvgElement('svg', {
    width: 16,
    height: 16,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    'stroke-width': 2,
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
    'aria-hidden': 'true',
  });

  if (theme === 'dark') {
    // Sun icon — clicking switches to Light (Catppuccin Latte)
    svg.appendChild(createSvgElement('circle', { cx: 12, cy: 12, r: 4 }));
    svg.appendChild(createSvgElement('path', { d: 'M12 2v2' }));
    svg.appendChild(createSvgElement('path', { d: 'M12 20v2' }));
    svg.appendChild(createSvgElement('path', { d: 'm4.93 4.93 1.41 1.41' }));
    svg.appendChild(createSvgElement('path', { d: 'm17.66 17.66 1.41 1.41' }));
    svg.appendChild(createSvgElement('path', { d: 'M2 12h2' }));
    svg.appendChild(createSvgElement('path', { d: 'M20 12h2' }));
    svg.appendChild(createSvgElement('path', { d: 'm6.34 17.66-1.41 1.41' }));
    svg.appendChild(createSvgElement('path', { d: 'm19.07 4.93-1.41 1.41' }));
  } else {
    // Moon icon — clicking switches to Dark (Tokyo Night Storm)
    svg.appendChild(
      createSvgElement('path', {
        d: 'M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z',
      })
    );
  }
  return svg;
}

export function createThemeToggleButton(currentTheme, onToggleTheme) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'theme-toggle-btn';

  function syncButton(theme) {
    btn.replaceChildren(createThemeIcon(theme));
    const label = theme === 'dark' ? 'Switch to Catppuccin Latte (Light)' : 'Switch to Tokyo Night Storm (Dark)';
    btn.setAttribute('aria-label', label);
    btn.title = label;
  }

  syncButton(currentTheme);
  btn.addEventListener('click', () => {
    const nextTheme = onToggleTheme();
    syncButton(nextTheme);
  });

  return btn;
}

function buildTrailSvg(chapters, totalPoints, nextMilestoneId) {
  const svg = createSvgElement('svg', {
    class: 'map-svg hidden lg:block',
    viewBox: '0 0 960 560',
    preserveAspectRatio: 'none',
    'aria-hidden': 'true',
  });

  const defs = createSvgElement('defs');
  const pattern = createSvgElement('pattern', {
    id: 'cpptype-map-dots',
    x: 0,
    y: 0,
    width: 24,
    height: 24,
    patternUnits: 'userSpaceOnUse',
  });
  pattern.appendChild(
    createSvgElement('circle', {
      cx: 2,
      cy: 2,
      r: 1,
      fill: 'var(--border)',
      opacity: 0.45,
    })
  );
  defs.appendChild(pattern);
  svg.appendChild(defs);
  svg.appendChild(createSvgElement('rect', { width: 960, height: 560, fill: 'url(#cpptype-map-dots)' }));

  const segments = [
    { targetChapter: chapters[1], d: 'M 295 140 C 325 110, 340 170, 370 140' },
    { targetChapter: chapters[2], d: 'M 605 140 C 635 170, 650 110, 680 140' },
    { targetChapter: chapters[3], d: 'M 810 255 C 835 280, 785 295, 810 320' },
    { targetChapter: chapters[4], d: 'M 680 420 C 650 390, 635 450, 605 420' },
  ];

  for (const seg of segments) {
    if (!seg.targetChapter) continue;
    const unlocked = isChapterUnlocked(seg.targetChapter, totalPoints);
    const isFrontier = seg.targetChapter.id === nextMilestoneId;

    const stroke = unlocked
      ? 'var(--primary)'
      : isFrontier
        ? 'var(--accent)'
        : 'var(--border)';

    const attrs = {
      d: seg.d,
      fill: 'none',
      stroke,
      'stroke-width': 3.5,
      'stroke-linecap': 'round',
    };
    if (!unlocked) {
      attrs['stroke-dasharray'] = '6 6';
    }
    svg.appendChild(createSvgElement('path', attrs));
  }

  return svg;
}

function buildChapterCard(chapter, progress, nextMilestoneId, onOpenChapter, useTrailSlot) {
  const unlocked = isChapterUnlocked(chapter, progress.totalPoints);
  const isFrontier = !unlocked && chapter.id === nextMilestoneId;

  const card = document.createElement('article');
  card.className = [
    'chapter-card',
    useTrailSlot ? `trail-slot-${chapter.order}` : '',
    unlocked
      ? 'chapter-card--unlocked'
      : isFrontier
        ? 'chapter-card--frontier'
        : 'chapter-card--locked',
  ]
    .filter(Boolean)
    .join(' ');

  if (!unlocked) {
    card.setAttribute('aria-disabled', 'true');
  } else {
    card.addEventListener('click', (e) => {
      if (e.target.closest('button')) return;
      onOpenChapter(chapter.id, 0);
    });
  }

  // Top meta row: trailName + status pill
  const topRow = document.createElement('div');
  topRow.className = 'flex items-center justify-between gap-2';

  const trailTag = document.createElement('span');
  trailTag.className = 'font-mono text-xs font-medium text-muted';
  trailTag.textContent = chapter.trailName;

  const statusBadge = document.createElement('span');
  statusBadge.className = 'inline-flex items-center gap-1 font-mono text-xs font-medium tabular-nums';

  if (unlocked) {
    const doneCount = chapter.topics.filter((t) => progress.completedTopics.includes(t.id)).length;
    statusBadge.style.color = doneCount === chapter.topics.length ? 'var(--success)' : 'var(--primary)';
    statusBadge.textContent = `${doneCount}/${chapter.topics.length} done`;
  } else if (isFrontier) {
    statusBadge.style.color = 'var(--accent)';
    statusBadge.appendChild(createLockIcon());
    const away = Math.max(0, chapter.unlockPoints - progress.totalPoints);
    const label = document.createElement('span');
    label.textContent = `${away} pts away`;
    statusBadge.appendChild(label);
  } else {
    statusBadge.style.color = 'var(--muted)';
    statusBadge.appendChild(createLockIcon());
    const label = document.createElement('span');
    label.textContent = `${chapter.unlockPoints} pts`;
    statusBadge.appendChild(label);
  }

  topRow.append(trailTag, statusBadge);

  // Title
  const titleEl = document.createElement('h2');
  titleEl.className = 'heading-card m-0';
  titleEl.textContent = chapter.title;

  // Topics list (clickable pills on unlocked cards)
  const topicsWrap = document.createElement('div');
  topicsWrap.className = 'flex flex-wrap gap-1.5';
  chapter.topics.forEach((topic, idx) => {
    const isDone = progress.completedTopics.includes(topic.id);
    if (unlocked) {
      const chipBtn = document.createElement('button');
      chipBtn.type = 'button';
      chipBtn.className = `topic-chip topic-chip--interactive ${isDone ? 'topic-chip--done' : ''}`;
      chipBtn.textContent = isDone ? `✓ ${topic.label}` : topic.label;
      chipBtn.addEventListener('click', () => onOpenChapter(chapter.id, idx));
      topicsWrap.appendChild(chipBtn);
    } else {
      const chip = document.createElement('span');
      chip.className = `topic-chip ${isDone ? 'topic-chip--done' : ''}`;
      chip.textContent = isDone ? `✓ ${topic.label}` : topic.label;
      topicsWrap.appendChild(chip);
    }
  });

  // Footer CTA / locked info
  const footer = document.createElement('div');
  footer.className = 'pt-1 flex items-center justify-between gap-2';

  if (unlocked) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn-primary w-full';
    btn.textContent = 'Practice →';
    btn.addEventListener('click', () => onOpenChapter(chapter.id, 0));
    footer.appendChild(btn);
  } else {
    const lockNote = document.createElement('span');
    lockNote.className = 'font-mono text-xs text-muted';
    lockNote.textContent = isFrontier
      ? `Unlock at ${chapter.unlockPoints} pts`
      : `Locked · ${chapter.unlockPoints} pts required`;
    footer.appendChild(lockNote);
  }

  const headerBlock = document.createElement('div');
  headerBlock.className = 'flex flex-col gap-2';
  headerBlock.append(topRow, titleEl, topicsWrap);

  card.append(headerBlock, footer);
  return card;
}

function buildLegendCard() {
  const legend = document.createElement('aside');
  legend.className =
    'trail-slot-legend rounded-[10px] bg-surface border border-border p-3.5 flex flex-col justify-center gap-2.5';

  const heading = document.createElement('div');
  heading.className = 'font-mono text-xs font-semibold text-muted uppercase tracking-wider';
  heading.textContent = 'Trail Legend';

  const items = [
    { color: 'var(--primary)', dashed: false, text: 'Unlocked chapter — ready to practice' },
    { color: 'var(--accent)', dashed: true, text: 'Next milestone — earn points to unlock' },
    { color: 'var(--border)', dashed: true, text: 'Uncharted — locked further down the trail' },
  ];

  const list = document.createElement('div');
  list.className = 'flex flex-col gap-2';

  for (const item of items) {
    const row = document.createElement('div');
    row.className = 'flex items-center gap-2.5 text-xs text-muted';

    const line = document.createElement('span');
    line.style.display = 'inline-block';
    line.style.width = '22px';
    line.style.borderTop = `2px ${item.dashed ? 'dashed' : 'solid'} ${item.color}`;
    line.style.flexShrink = '0';

    const label = document.createElement('span');
    label.textContent = item.text;

    row.append(line, label);
    list.appendChild(row);
  }

  legend.append(heading, list);
  return legend;
}

export function renderMapView(
  container,
  { chapters, progress, activeFilter = 'all', onChangeFilter, onOpenChapter, onToggleTheme }
) {
  container.replaceChildren();

  const unlockedChapters = chapters.filter((c) => isChapterUnlocked(c, progress.totalPoints));
  const lockedChapters = chapters.filter((c) => !isChapterUnlocked(c, progress.totalPoints));

  const shell = document.createElement('div');
  shell.className = 'shell-map flex flex-col gap-4';

  // Top Navbar
  const header = document.createElement('header');
  header.className = 'flex items-center justify-between gap-4';

  const brand = document.createElement('div');
  brand.className = 'inline-flex items-center gap-2';
  const iconWrap = document.createElement('span');
  iconWrap.style.color = 'var(--accent)';
  iconWrap.appendChild(createCompassIcon());
  const brandName = document.createElement('span');
  brandName.className = 'font-mono text-base font-semibold text-text tracking-tight';
  brandName.textContent = 'CppType';
  brand.append(iconWrap, brandName);

  const rightControls = document.createElement('div');
  rightControls.className = 'inline-flex items-center gap-2';

  const ptsBadge = document.createElement('div');
  ptsBadge.className =
    'inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface border border-border font-mono text-xs font-semibold text-primary tabular-nums';
  ptsBadge.setAttribute('role', 'status');
  ptsBadge.textContent = `${progress.totalPoints} pts`;

  const themeBtn = createThemeToggleButton(progress.theme, onToggleTheme);
  rightControls.append(ptsBadge, themeBtn);

  header.append(brand, rightControls);

  // Mobile physical-keyboard notice
  const mobileNotice = document.createElement('div');
  mobileNotice.className = 'mobile-kb-notice';
  mobileNotice.textContent = 'Best practiced on a physical keyboard';

  // Header row: Title + Filter Pill Tabs
  const intro = document.createElement('section');
  intro.className = 'flex flex-col gap-3';

  const headingRow = document.createElement('div');
  headingRow.className = 'flex flex-wrap items-end justify-between gap-3';

  const titleWrap = document.createElement('div');
  titleWrap.className = 'flex flex-col gap-1';

  const h1 = document.createElement('h1');
  h1.className = 'heading-page m-0';
  h1.textContent = 'C++ & DSA Expedition Map';

  const subtitle = document.createElement('p');
  subtitle.className = 'm-0 text-sm text-muted';
  subtitle.textContent =
    progress.totalPoints === 0
      ? 'Start at Base Camp to earn your first points and unlock the next C++ chapter.'
      : 'Pick an unlocked chapter or topic pill to practice real C++ syntax.';

  titleWrap.append(h1, subtitle);

  // Filter Tabs
  const filterNav = document.createElement('nav');
  filterNav.setAttribute('aria-label', 'Chapter filter');
  const tabList = document.createElement('div');
  tabList.className = 'pill-tabs';
  tabList.setAttribute('role', 'tablist');

  const filterDefs = [
    { id: 'all', label: `Full Trail (${chapters.length})` },
    { id: 'unlocked', label: `Unlocked (${unlockedChapters.length})` },
    { id: 'locked', label: `Uncharted (${lockedChapters.length})` },
  ];

  for (const f of filterDefs) {
    const tab = document.createElement('button');
    tab.type = 'button';
    tab.setAttribute('role', 'tab');
    const selected = activeFilter === f.id;
    tab.setAttribute('aria-selected', String(selected));
    tab.className = `pill-tab ${selected ? 'pill-tab--active' : ''}`;
    tab.textContent = f.label;
    tab.addEventListener('click', () => {
      if (f.id !== activeFilter) onChangeFilter(f.id);
    });
    tabList.appendChild(tab);
  }
  filterNav.appendChild(tabList);
  headingRow.append(titleWrap, filterNav);

  // Compact Progress Strip
  const nextMilestone = getNextMilestone(chapters, progress.totalPoints);
  const progressStrip = document.createElement('div');
  progressStrip.className =
    'rounded-[10px] bg-surface border border-border px-4 py-3 flex flex-col gap-2';

  const progressRow = document.createElement('div');
  progressRow.className = 'flex flex-wrap items-center justify-between gap-2 text-xs';

  const milestoneText = document.createElement('span');
  milestoneText.className = 'text-text font-medium';

  const milestoneNumbers = document.createElement('span');
  milestoneNumbers.className = 'font-mono text-muted tabular-nums';

  const barTrack = document.createElement('div');
  barTrack.className = 'w-full h-1.5 rounded-full bg-surface-low overflow-hidden';
  barTrack.setAttribute('role', 'progressbar');
  barTrack.setAttribute('aria-valuemin', '0');

  const barFill = document.createElement('div');
  barFill.className = 'h-full rounded-full';

  if (nextMilestone) {
    milestoneText.textContent = `Next milestone: Ch ${nextMilestone.order} — ${nextMilestone.trailName.split('·')[1].trim()}`;
    milestoneNumbers.textContent = `${progress.totalPoints} / ${nextMilestone.unlockPoints} pts`;
    const pct = Math.min(100, Math.round((progress.totalPoints / nextMilestone.unlockPoints) * 100));
    barTrack.setAttribute('aria-valuemax', String(nextMilestone.unlockPoints));
    barTrack.setAttribute('aria-valuenow', String(progress.totalPoints));
    barFill.style.width = `${pct}%`;
    barFill.style.backgroundColor = 'var(--primary)';
  } else {
    milestoneText.textContent = 'Expedition complete — all 5 C++ chapters unlocked!';
    milestoneNumbers.textContent = `${progress.totalPoints} pts`;
    barTrack.setAttribute('aria-valuemax', '100');
    barTrack.setAttribute('aria-valuenow', '100');
    barFill.style.width = '100%';
    barFill.style.backgroundColor = 'var(--success)';
  }

  barTrack.appendChild(barFill);
  progressRow.append(milestoneText, milestoneNumbers);
  progressStrip.append(progressRow, barTrack);

  intro.append(headingRow, progressStrip);

  // S-Curve Treasure Trail Map Canvas (or Filtered View)
  const mapCanvas = document.createElement('section');
  mapCanvas.className = 'map-canvas';
  mapCanvas.setAttribute('aria-label', 'Chapter Map');

  const nextMilestoneId = nextMilestone ? nextMilestone.id : null;
  const visibleChapters =
    activeFilter === 'unlocked'
      ? unlockedChapters
      : activeFilter === 'locked'
        ? lockedChapters
        : chapters;

  if (activeFilter === 'all') {
    mapCanvas.appendChild(buildTrailSvg(chapters, progress.totalPoints, nextMilestoneId));
    const grid = document.createElement('div');
    grid.className = 'trail-grid';
    for (const chapter of visibleChapters) {
      grid.appendChild(buildChapterCard(chapter, progress, nextMilestoneId, onOpenChapter, true));
    }
    grid.appendChild(buildLegendCard());
    mapCanvas.appendChild(grid);
  } else if (visibleChapters.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'm-0 py-8 text-center text-sm text-muted';
    empty.textContent =
      activeFilter === 'locked'
        ? 'No uncharted chapters left — you have unlocked the entire trail!'
        : 'No unlocked chapters yet.';
    mapCanvas.appendChild(empty);
  } else {
    const grid = document.createElement('div');
    grid.className = 'trail-grid--filtered';
    for (const chapter of visibleChapters) {
      grid.appendChild(buildChapterCard(chapter, progress, nextMilestoneId, onOpenChapter, false));
    }
    mapCanvas.appendChild(grid);
  }

  shell.append(header, mobileNotice, intro, mapCanvas);
  container.appendChild(shell);

  return () => {};
}
