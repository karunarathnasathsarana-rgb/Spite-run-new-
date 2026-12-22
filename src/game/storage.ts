import type { PersistentProgress } from './types';

const STORAGE_KEY = 'false-floor-progress-v1';

const DEFAULT_PROGRESS: PersistentProgress = {
  unlockedCount: 1,
  completedLevels: [],
  bestDeaths: {},
  bestRunDeaths: null,
  bestRunTime: null,
  pointUnlockedCount: 1,
  completedPoints: [],
  pointBestDeaths: {},
  pointBestRunDeaths: null,
  pointBestRunTime: null,
  muted: false,
};

function sanitizeCompleted(raw: unknown, maxLen: number): number[] {
  if (!Array.isArray(raw)) return [];
  return Array.from(
    new Set(
      raw.filter((n): n is number => typeof n === 'number' && Number.isInteger(n) && n >= 0 && n < maxLen)
    )
  ).sort((a, b) => a - b);
}

function sanitizeBestDeaths(raw: unknown, maxLen: number): Record<number, number> {
  const bestDeaths: Record<number, number> = {};
  if (raw && typeof raw === 'object') {
    for (const [k, v] of Object.entries(raw)) {
      const idx = Number(k);
      if (Number.isInteger(idx) && idx >= 0 && idx < maxLen && typeof v === 'number' && v >= 0) {
        bestDeaths[idx] = Math.floor(v);
      }
    }
  }
  return bestDeaths;
}

export function loadProgress(totalClassicLevels: number, totalPoints = 10): PersistentProgress {
  if (typeof window === 'undefined') return { ...DEFAULT_PROGRESS };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PROGRESS };
    const parsed = JSON.parse(raw) as Partial<PersistentProgress>;

    return {
      unlockedCount: Math.min(
        totalClassicLevels,
        Math.max(1, typeof parsed.unlockedCount === 'number' ? Math.floor(parsed.unlockedCount) : 1)
      ),
      completedLevels: sanitizeCompleted(parsed.completedLevels, totalClassicLevels),
      bestDeaths: sanitizeBestDeaths(parsed.bestDeaths, totalClassicLevels),
      bestRunDeaths:
        typeof parsed.bestRunDeaths === 'number' && parsed.bestRunDeaths >= 0
          ? Math.floor(parsed.bestRunDeaths)
          : null,
      bestRunTime:
        typeof parsed.bestRunTime === 'number' && parsed.bestRunTime >= 0 ? parsed.bestRunTime : null,

      pointUnlockedCount: Math.min(
        totalPoints,
        Math.max(1, typeof parsed.pointUnlockedCount === 'number' ? Math.floor(parsed.pointUnlockedCount) : 1)
      ),
      completedPoints: sanitizeCompleted(parsed.completedPoints, totalPoints),
      pointBestDeaths: sanitizeBestDeaths(parsed.pointBestDeaths, totalPoints),
      pointBestRunDeaths:
        typeof parsed.pointBestRunDeaths === 'number' && parsed.pointBestRunDeaths >= 0
          ? Math.floor(parsed.pointBestRunDeaths)
          : null,
      pointBestRunTime:
        typeof parsed.pointBestRunTime === 'number' && parsed.pointBestRunTime >= 0
          ? parsed.pointBestRunTime
          : null,

      muted: Boolean(parsed.muted),
    };
  } catch {
    return { ...DEFAULT_PROGRESS };
  }
}

export function saveProgress(progress: PersistentProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota or private mode failures
  }
}
