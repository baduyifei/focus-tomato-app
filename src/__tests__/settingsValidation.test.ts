import { describe, expect, it } from 'vitest';
import { validateSettings } from '../lib/settingsValidation';
import { defaultSettings } from '../types/pomodoro';

describe('validateSettings', () => {
  it('accepts the default settings', () => {
    expect(validateSettings(defaultSettings)).toEqual([]);
  });

  it('rejects non-positive duration values', () => {
    const errors = validateSettings({
      ...defaultSettings,
      focusMinutes: 0,
      shortBreakMinutes: -1,
    });

    expect(errors).toContain('Focus duration must be a positive integer.');
    expect(errors).toContain('Short break duration must be a positive integer.');
  });

  it('rejects decimal and non-numeric values', () => {
    const errors = validateSettings({
      ...defaultSettings,
      longBreakMinutes: 1.5,
      longBreakInterval: Number.NaN,
    });

    expect(errors).toContain('Long break duration must be a positive integer.');
    expect(errors).toContain('Long break interval must be a positive integer.');
  });
});
