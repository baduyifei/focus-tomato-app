import type { PersistedAppState } from '../types/pomodoro';
import { defaultSettings } from '../types/pomodoro';
import { getPhaseDurationSeconds } from './pomodoro';

export const STORAGE_KEY = 'focus-tomato:v1';

export function createDefaultState(todayKey: string): PersistedAppState {
  return {
    version: 1,
    settings: defaultSettings,
    stats: {
      dateKey: todayKey,
      completedFocusSessions: 0,
      totalFocusMinutes: 0,
    },
    timer: {
      phase: 'focus',
      remainingSeconds: getPhaseDurationSeconds('focus', defaultSettings),
      isRunning: false,
      completedFocusSessionsInCycle: 0,
    },
  };
}

function isPersistedAppState(value: unknown): value is PersistedAppState {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const state = value as PersistedAppState;

  return (
    state.version === 1 &&
    Boolean(state.settings) &&
    Boolean(state.stats) &&
    Boolean(state.timer) &&
    typeof state.timer.remainingSeconds === 'number' &&
    typeof state.timer.isRunning === 'boolean'
  );
}

export function loadAppState(todayKey: string): PersistedAppState {
  const fallback = createDefaultState(todayKey);
  const stored = localStorage.getItem(STORAGE_KEY);

  if (!stored) {
    return fallback;
  }

  try {
    const parsed = JSON.parse(stored) as unknown;

    if (!isPersistedAppState(parsed)) {
      return fallback;
    }

    if (parsed.stats.dateKey !== todayKey) {
      return {
        ...parsed,
        stats: fallback.stats,
      };
    }

    return parsed;
  } catch {
    return fallback;
  }
}

export function saveAppState(state: PersistedAppState): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}
