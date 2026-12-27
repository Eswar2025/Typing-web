/** All rules for speed, points, stars, and what is open. Nothing here touches the page. */
export const MIN_ACCURACY_FOR_POINTS = 85;
/** Share of the snippet that must be typed correctly in one run to pass a stage. */
export const PASS_SHARE = 0.5;
/** Points for each star: none, half (passed), full (mastered). */
const STAR_BONUS = [0, 10, 20];

/** Standard typing speed: 5 characters = 1 word. */
export function calculateWpm(correctChars, elapsedMs) {
  if (correctChars <= 0 || elapsedMs <= 0) return 0;
  const minutes = elapsedMs / 60000;
  return Math.max(0, Math.round(correctChars / 5 / minutes));
}

/** Accuracy percentage from 0 to 100. */
export function calculateAccuracy(correctKeystrokes, totalKeystrokes) {
  if (totalKeystrokes <= 0) return 100;
  const raw = Math.round((correctKeystrokes / totalKeystrokes) * 100);
  return Math.max(0, Math.min(100, raw));
}

/** 0 = not passed, 1 = half star (passed), 2 = full star. */
export function calculateStar({ share, reachedEnd, accuracy }) {
  if (share < PASS_SHARE) return 0;
  return reachedEnd && accuracy >= MIN_ACCURACY_FOR_POINTS ? 2 : 1;
}

export function calculateSpeedScore({ wpm, accuracy, share }) {
  if (accuracy < MIN_ACCURACY_FOR_POINTS || share < PASS_SHARE) return 0;
  return Math.max(0, Math.round(wpm * (accuracy / 100) * Math.min(1, share)));
}

/** Points of one saved stage: best speed score + star bonus. */
export function getStagePoints(saved) {
  return saved ? saved.speedScore + STAR_BONUS[saved.star] : 0;
}

// ---------- What is open ----------
export function getStageStar(progress, stageId) {
  return progress.stages[stageId]?.star ?? 0;
}

export function countPassed(chapter, progress) {
  return chapter.topics.filter((t) => getStageStar(progress, t.id) > 0).length;
}

/** A level needs every stage before it passed, and enough points. Points alone are never enough. */
export function isLevelOpen(chapters, chapter, progress) {
  const before = chapters.slice(0, chapters.indexOf(chapter));
  return (
    before.every((c) => countPassed(c, progress) === c.topics.length) &&
    (before.length === 0 || progress.totalPoints >= chapter.unlockPoints)
  );
}

/** A passed stage always stays open, so progress from before these rules is never locked away. */
export function isStageOpen(chapters, chapter, index, progress) {
  if (!chapter.topics[index]) return false;
  if (getStageStar(progress, chapter.topics[index].id) > 0) return true;
  return (
    isLevelOpen(chapters, chapter, progress) &&
    (index === 0 || getStageStar(progress, chapter.topics[index - 1].id) > 0)
  );
}

/** The first level that is still closed, or null. */
export function getNextLevel(chapters, progress) {
  return chapters.find((c) => !isLevelOpen(chapters, c, progress)) || null;
}

export function getOpenLevelIds(chapters, progress) {
  return chapters.filter((c) => isLevelOpen(chapters, c, progress)).map((c) => c.id);
}

/** '2.1' */
export function stageNumber(chapter, index) {
  return `${chapter.order}.${index + 1}`;
}

/**
 * What to do next: the first open stage that is not passed. When there is none (points are missing,
 * or everything is passed), the passed stage with the fewest points, because it can grow the most.
 */
export function getNextTarget(chapters, progress) {
  const passed = [];
  for (const chapter of chapters) {
    for (let index = 0; index < chapter.topics.length; index += 1) {
      const saved = progress.stages[chapter.topics[index].id];
      if (saved) passed.push({ chapter, index, improve: true, points: getStagePoints(saved) });
      else if (isStageOpen(chapters, chapter, index, progress)) return { chapter, index, improve: false };
    }
  }
  return passed.reduce((weakest, stage) => (stage.points < weakest.points ? stage : weakest));
}
