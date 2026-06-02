import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  createDefaultState,
  loadAppState,
  saveAppState,
  STORAGE_KEY,
} from '../lib/storage';
import { defaultSettings } from '../types/pomodoro';

describe('storage', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.useRealTimers();
  });

  it('creates a default app state for today', () => {
    const state = createDefaultState('2026-06-01');

    expect(state).toEqual({
      version: 1,
      settings: defaultSettings,
      stats: {
        dateKey: '2026-06-01',
        completedFocusSessions: 0,
        totalFocusMinutes: 0,
      },
      timer: {
        phase: 'focus',
        remainingSeconds: 1500,
        isRunning: false,
        completedFocusSessionsInCycle: 0,
      },
    });
  });

  it('saves and loads app state', () => {
    const state = createDefaultState('2026-06-01');
    const changed = {
      ...state,
      stats: {
        dateKey: '2026-06-01',
        completedFocusSessions: 2,
        totalFocusMinutes: 50,
      },
    };

    saveAppState(changed);

    expect(loadAppState('2026-06-01')).toEqual(changed);
  });

  it('falls back to defaults when stored data is invalid', () => {
    localStorage.setItem(STORAGE_KEY, 'not-json');

    expect(loadAppState('2026-06-01')).toEqual(createDefaultState('2026-06-01'));
  });

  it('resets stats when the saved date is not today but keeps settings', () => {
    const state = createDefaultState('2026-05-31');
    saveAppState({
      ...state,
      settings: {
        ...defaultSettings,
        focusMinutes: 40,
      },
      stats: {
        dateKey: '2026-05-31',
        completedFocusSessions: 8,
        totalFocusMinutes: 200,
      },
    });

    const loaded = loadAppState('2026-06-01');

    expect(loaded.settings.focusMinutes).toBe(40);
    expect(loaded.stats).toEqual({
      dateKey: '2026-06-01',
      completedFocusSessions: 0,
      totalFocusMinutes: 0,
    });
  });
});
