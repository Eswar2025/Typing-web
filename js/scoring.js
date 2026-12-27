export const MIN_ACCURACY_FOR_POINTS = 85;

/**
 * Compute WPM using standard 5 characters = 1 word.
 */
export function calculateWpm(correctChars, elapsedMs) {
  if (correctChars <= 0 || elapsedMs <= 0) return 0;
  const minutes = elapsedMs / 60000;
  return Math.max(0, Math.round(correctChars / 5 / minutes));
}

/**
 * Compute accuracy percentage clamped to [0, 100].
 */
export function calculateAccuracy(correctKeystrokes, totalKeystrokes) {
  if (totalKeystrokes <= 0) return 100;
  const raw = Math.round((correctKeystrokes / totalKeystrokes) * 100);
  return Math.max(0, Math.min(100, raw));
}

/**
 * Pure scoring formula:
 * accuracy >= 85 ? Math.max(0, Math.round(wpm * (accuracy / 100))) : 0
 */
export function calculatePoints(wpm, accuracy) {
  if (accuracy < MIN_ACCURACY_FOR_POINTS) return 0;
  return Math.max(0, Math.round(wpm * (accuracy / 100)));
}

export function isChapterUnlocked(chapter, totalPoints) {
  return totalPoints >= chapter.unlockPoints;
}

export function getNextMilestone(chapters, totalPoints) {
  return chapters.find((chapter) => totalPoints < chapter.unlockPoints) || null;
}

export function getNewlyUnlockedChapters(chapters, previousPoints, nextPoints) {
  return chapters.filter(
    (chapter) => previousPoints < chapter.unlockPoints && nextPoints >= chapter.unlockPoints
  );
}
