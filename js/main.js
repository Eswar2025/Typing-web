import { CHAPTERS } from './chapters.js';
import { renderArenaView } from './arenaView.js';
import { playIntro } from './introView.js';
import { renderMapView } from './mapView.js';
import { getOpenLevelIds, isStageOpen } from './scoring.js';
import { loadProgress, recordStageRun, saveProgress } from './storage.js';

const TRAIL_DRAW_MS = 1600;

const appRoot = document.getElementById('app');

let progress = loadProgress();
let openOnLastMap = getOpenLevelIds(CHAPTERS, progress);
let activeCleanup = null;

function mountView(render) {
  if (typeof activeCleanup === 'function') activeCleanup();
  activeCleanup = render();
}

function applyTheme(theme) {
  if (theme === 'light') document.documentElement.dataset.theme = 'light';
  else delete document.documentElement.dataset.theme;
}

function toggleTheme() {
  const theme = progress.theme === 'light' ? 'dark' : 'light';
  progress = saveProgress({ ...progress, theme });
  applyTheme(theme);
  return theme;
}

function showMap() {
  const openNow = getOpenLevelIds(CHAPTERS, progress);
  const newLevelIds = openNow.filter((id) => !openOnLastMap.includes(id));
  openOnLastMap = openNow;

  mountView(() =>
    renderMapView(appRoot, {
      chapters: CHAPTERS,
      getProgress: () => progress,
      newLevelIds,
      onOpenChapter: showArena,
      onToggleTheme: toggleTheme,
    })
  );
}

function showArena(chapterId, topicIndex = 0) {
  const chapter = CHAPTERS.find((c) => c.id === chapterId);
  if (!chapter || !isStageOpen(CHAPTERS, chapter, topicIndex, progress)) {
    showMap();
    return;
  }

  appRoot.classList.remove('trail-draw');
  mountView(() =>
    renderArenaView(appRoot, {
      chapters: CHAPTERS,
      chapter,
      topicIndex,
      progress,
      onBackToMap: showMap,
      onOpenStage: showArena,
      onChangeTimeMode: (timeMode) => {
        progress = saveProgress({ ...progress, timeMode });
      },
      onCompleteRun: (stageId, run) => {
        progress = recordStageRun(progress, stageId, run);
        return progress;
      },
      onToggleTheme: toggleTheme,
    })
  );
}

// Boot
applyTheme(progress.theme);
appRoot.classList.add('trail-wait');
showMap();
playIntro(appRoot, () => {
  appRoot.classList.replace('trail-wait', 'trail-draw');
  setTimeout(() => appRoot.classList.remove('trail-draw'), TRAIL_DRAW_MS);
});
