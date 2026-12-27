import { calculateSpeedScore, getStagePoints } from './scoring.js';

// Keep this key even though the site is now called Typoz: renaming it would lose saved progress.
const STORAGE_KEY = 'cpptype_progress_v1';
/** A copy of the old format, written once when it is converted to stars. */
const BACKUP_KEY = 'cpptype_progress_v1_backup';

/** Seconds for a timed run, or 'full' to type the snippet once with no limit. */
export const TIME_MODES = [30, 60, 120, 'full'];

const DEFAULT_TIME_MODE = 30;

function isObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function toWhole(value, max = Infinity) {
  return Number.isFinite(value) ? Math.max(0, Math.min(max, Math.round(value))) : 0;
}

/** Saved shape: { stages: { [stageId]: { star, speedScore } }, totalPoints, theme, timeMode } */
function sanitizeProgress(raw) {
  const source = isObject(raw) ? raw : {};
  const stages = {};
  for (const [stageId, saved] of Object.entries(isObject(source.stages) ? source.stages : {})) {
    if (isObject(saved) && (saved.star === 1 || saved.star === 2)) {
      stages[stageId] = { star: saved.star, speedScore: toWhole(saved.speedScore) };
    }
  }
  return {
    stages,
    // Always added up again from the stages, so the two can never disagree
    totalPoints: Object.values(stages).reduce((sum, saved) => sum + getStagePoints(saved), 0),
    theme: source.theme === 'light' ? 'light' : 'dark',
    timeMode: TIME_MODES.includes(source.timeMode) ? source.timeMode : DEFAULT_TIME_MODE,
  };
}

/** Before stars, progress was a running total plus a list of finished stages. Each becomes a half star. */
function convertOldProgress(old) {
  const best = isObject(old.bestByTopic) ? old.bestByTopic : {};
  const finished = Array.isArray(old.completedTopics) ? old.completedTopics : [];
  const stages = {};
  for (const stageId of finished) {
    if (typeof stageId !== 'string') continue;
    const wpm = toWhole(best[stageId]?.wpm);
    const accuracy = toWhole(best[stageId]?.accuracy, 100);
    stages[stageId] = { star: 1, speedScore: calculateSpeedScore({ wpm, accuracy, share: 1 }) };
  }
  return { ...old, stages };
}

export function loadProgress() {
  try {
    const serialized = window.localStorage.getItem(STORAGE_KEY);
    const raw = serialized ? JSON.parse(serialized) : null;
    if (!isObject(raw) || isObject(raw.stages)) return sanitizeProgress(raw);

    if (window.localStorage.getItem(BACKUP_KEY) === null) {
      window.localStorage.setItem(BACKUP_KEY, serialized);
    }
    return saveProgress(convertOldProgress(raw));
  } catch {
    return sanitizeProgress(null);
  }
}

export function saveProgress(progress) {
  const clean = sanitizeProgress(progress);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(clean));
  } catch {
    // Storage can be full or blocked in private mode; the site still works for this visit
  }
  return clean;
}

/** Keeps the better star and the better speed score, so a worse run never takes anything away. */
export function recordStageRun(progress, stageId, { star, speedScore }) {
  if (star === 0) return progress;
  const saved = progress.stages[stageId] ?? { star: 0, speedScore: 0 };
  const better = {
    star: Math.max(saved.star, star),
    speedScore: Math.max(saved.speedScore, speedScore),
  };
  return saveProgress({ ...progress, stages: { ...progress.stages, [stageId]: better } });
}
