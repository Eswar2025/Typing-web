const STORAGE_KEY = 'cpptype_progress_v1';

export function createDefaultProgress() {
  return {
    totalPoints: 0,
    completedTopics: [],
    bestByTopic: {},
    theme: 'dark',
  };
}

function sanitizeProgress(raw) {
  const fallback = createDefaultProgress();
  if (!raw || typeof raw !== 'object') return fallback;

  const totalPoints =
    typeof raw.totalPoints === 'number' && Number.isFinite(raw.totalPoints) && raw.totalPoints >= 0
      ? Math.round(raw.totalPoints)
      : 0;

  const completedTopics = Array.isArray(raw.completedTopics)
    ? raw.completedTopics.filter((id) => typeof id === 'string')
    : [];

  const bestByTopic = {};
  if (raw.bestByTopic && typeof raw.bestByTopic === 'object' && !Array.isArray(raw.bestByTopic)) {
    for (const [topicId, stats] of Object.entries(raw.bestByTopic)) {
      if (
        stats &&
        typeof stats === 'object' &&
        typeof stats.wpm === 'number' &&
        typeof stats.accuracy === 'number'
      ) {
        bestByTopic[topicId] = {
          wpm: Math.max(0, Math.round(stats.wpm)),
          accuracy: Math.max(0, Math.min(100, Math.round(stats.accuracy))),
        };
      }
    }
  }

  const theme = raw.theme === 'light' ? 'light' : 'dark';

  return { totalPoints, completedTopics, bestByTopic, theme };
}

export function loadProgress() {
  try {
    const serialized = window.localStorage.getItem(STORAGE_KEY);
    if (!serialized) return createDefaultProgress();
    return sanitizeProgress(JSON.parse(serialized));
  } catch {
    return createDefaultProgress();
  }
}

export function saveProgress(progress) {
  const clean = sanitizeProgress(progress);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(clean));
  } catch {
    // Ignore quota or privacy-mode storage failures gracefully
  }
  return clean;
}

export function recordTopicRun(progress, topicId, { wpm, accuracy, points }) {
  const safePoints = Math.max(0, Math.round(points));
  const nextCompleted = progress.completedTopics.includes(topicId)
    ? [...progress.completedTopics]
    : safePoints > 0
      ? [...progress.completedTopics, topicId]
      : [...progress.completedTopics];

  const prevBest = progress.bestByTopic[topicId];
  const nextBest =
    !prevBest || wpm > prevBest.wpm || (wpm === prevBest.wpm && accuracy > prevBest.accuracy)
      ? { wpm: Math.max(0, Math.round(wpm)), accuracy: Math.max(0, Math.min(100, Math.round(accuracy))) }
      : prevBest;

  return saveProgress({
    ...progress,
    totalPoints: progress.totalPoints + safePoints,
    completedTopics: nextCompleted,
    bestByTopic: {
      ...progress.bestByTopic,
      [topicId]: nextBest,
    },
  });
}
