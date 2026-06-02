import { describe, expect, it } from 'vitest';
import {
  getPhaseDurationSeconds,
  getResetTimer,
  resolveCompletedPhase,
} from '../lib/pomodoro';
import { defaultSettings } from '../types/pomodoro';

describe('pomodoro logic', () => {
  it('returns phase durations in seconds', () => {
    expect(getPhaseDurationSeconds('focus', defaultSettings)).toBe(1500);
    expect(getPhaseDurationSeconds('shortBreak', defaultSettings)).toBe(300);
    expect(getPhaseDurationSeconds('longBreak', defaultSettings)).toBe(900);
  });

  it('resets only the current phase duration', () => {
    expect(getResetTimer('shortBreak', defaultSettings)).toEqual({
      phase: 'shortBreak',
      remainingSeconds: 300,
    });
  });

  it('counts a completed focus session and chooses a short break before the interval', () => {
    const result = resolveCompletedPhase({
      phase: 'focus',
      completedFocusSessionsInCycle: 2,
      stats: {
        dateKey: '2026-06-01',
        completedFocusSessions: 5,
        totalFocusMinutes: 125,
      },
      settings: defaultSettings,
    });

    expect(result.nextPhase).toBe('shortBreak');
    expect(result.nextRemainingSeconds).toBe(300);
    expect(result.completedFocusSessionsInCycle).toBe(3);
    expect(result.stats).toEqual({
      dateKey: '2026-06-01',
      completedFocusSessions: 6,
      totalFocusMinutes: 150,
    });
  });

  it('chooses a long break when the focus interval is reached', () => {
    const result = resolveCompletedPhase({
      phase: 'focus',
      completedFocusSessionsInCycle: 3,
      stats: {
        dateKey: '2026-06-01',
        completedFocusSessions: 3,
        totalFocusMinutes: 75,
      },
      settings: defaultSettings,
    });

    expect(result.nextPhase).toBe('longBreak');
    expect(result.nextRemainingSeconds).toBe(900);
    expect(result.completedFocusSessionsInCycle).toBe(0);
    expect(result.stats.completedFocusSessions).toBe(4);
    expect(result.stats.totalFocusMinutes).toBe(100);
  });

  it('returns to focus after a break without changing focus stats', () => {
    const stats = {
      dateKey: '2026-06-01',
      completedFocusSessions: 2,
      totalFocusMinutes: 50,
    };

    const result = resolveCompletedPhase({
      phase: 'longBreak',
      completedFocusSessionsInCycle: 0,
      stats,
      settings: defaultSettings,
    });

    expect(result.nextPhase).toBe('focus');
    expect(result.nextRemainingSeconds).toBe(1500);
    expect(result.completedFocusSessionsInCycle).toBe(0);
    expect(result.stats).toEqual(stats);
  });
});
