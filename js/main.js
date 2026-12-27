import { CHAPTERS } from './chapters.js';
import { renderArenaView } from './arenaView.js';
import { renderMapView } from './mapView.js';
import { isChapterUnlocked } from './scoring.js';
import { loadProgress, recordTopicRun, saveProgress } from './storage.js';

const appRoot = document.getElementById('app');

let progress = loadProgress();
let activeFilter = 'all';
let activeCleanup = null;

function applyTheme(theme) {
  if (theme === 'light') {
    document.documentElement.setAttribute('data-theme', 'light');
  } else {
    document.documentElement.removeAttribute('data-theme');
  }
}

function toggleTheme() {
  const nextTheme = progress.theme === 'dark' ? 'light' : 'dark';
  progress = saveProgress({ ...progress, theme: nextTheme });
  applyTheme(nextTheme);
  return nextTheme;
}

function mountView(cleanupFn) {
  if (typeof activeCleanup === 'function') {
    activeCleanup();
  }
  activeCleanup = cleanupFn;
}

function showMap() {
  mountView(
    renderMapView(appRoot, {
      chapters: CHAPTERS,
      progress,
      activeFilter,
      onChangeFilter: (nextFilter) => {
        activeFilter = nextFilter;
        showMap();
      },
      onOpenChapter: (chapterId, topicIndex = 0) => showArena(chapterId, topicIndex),
      onToggleTheme: toggleTheme,
    })
  );
}

function showArena(chapterId, topicIndex = 0) {
  const chapter = CHAPTERS.find((c) => c.id === chapterId);
  if (!chapter || !isChapterUnlocked(chapter, progress.totalPoints)) {
    showMap();
    return;
  }

  const safeTopicIndex =
    topicIndex >= 0 && topicIndex < chapter.topics.length ? topicIndex : 0;

  mountView(
    renderArenaView(appRoot, {
      chapters: CHAPTERS,
      chapter,
      topicIndex: safeTopicIndex,
      progress,
      onBackToMap: () => showMap(),
      onSelectTopic: (nextChapterId, nextTopicIndex) => showArena(nextChapterId, nextTopicIndex),
      onCompleteRun: (topicId, stats) => {
        progress = recordTopicRun(progress, topicId, stats);
        return progress;
      },
      onToggleTheme: toggleTheme,
    })
  );
}

// Boot
applyTheme(progress.theme);
showMap();
