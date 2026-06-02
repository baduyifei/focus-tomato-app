import type { PomodoroSettings } from '../types/pomodoro';

function isPositiveInteger(value: number): boolean {
  return Number.isInteger(value) && value > 0;
}

export function validateSettings(settings: PomodoroSettings): string[] {
  const errors: string[] = [];

  if (!isPositiveInteger(settings.focusMinutes)) {
    errors.push('Focus duration must be a positive integer.');
  }

  if (!isPositiveInteger(settings.shortBreakMinutes)) {
    errors.push('Short break duration must be a positive integer.');
  }

  if (!isPositiveInteger(settings.longBreakMinutes)) {
    errors.push('Long break duration must be a positive integer.');
  }

  if (!isPositiveInteger(settings.longBreakInterval)) {
    errors.push('Long break interval must be a positive integer.');
  }

  return errors;
}
