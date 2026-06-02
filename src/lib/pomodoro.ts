import type {
  PomodoroSettings,
  TimerPhase,
  TodayStats,
} from '../types/pomodoro';

interface CompletionInput {
  phase: TimerPhase;
  completedFocusSessionsInCycle: number;
  stats: TodayStats;
  settings: PomodoroSettings;
}

interface CompletionResult {
  nextPhase: TimerPhase;
  nextRemainingSeconds: number;
  completedFocusSessionsInCycle: number;
  stats: TodayStats;
}

export function getPhaseDurationSeconds(
  phase: TimerPhase,
  settings: PomodoroSettings,
): number {
  if (phase === 'focus') {
    return settings.focusMinutes * 60;
  }

  if (phase === 'shortBreak') {
    return settings.shortBreakMinutes * 60;
  }

  return settings.longBreakMinutes * 60;
}

export function getResetTimer(
  phase: TimerPhase,
  settings: PomodoroSettings,
): { phase: TimerPhase; remainingSeconds: number } {
  return {
    phase,
    remainingSeconds: getPhaseDurationSeconds(phase, settings),
  };
}

export function resolveCompletedPhase(input: CompletionInput): CompletionResult {
  const { phase, completedFocusSessionsInCycle, settings, stats } = input;

  if (phase !== 'focus') {
    return {
      nextPhase: 'focus',
      nextRemainingSeconds: getPhaseDurationSeconds('focus', settings),
      completedFocusSessionsInCycle,
      stats,
    };
  }

  const nextCompletedInCycle = completedFocusSessionsInCycle + 1;
  const shouldLongBreak = nextCompletedInCycle >= settings.longBreakInterval;
  const nextPhase: TimerPhase = shouldLongBreak ? 'longBreak' : 'shortBreak';

  return {
    nextPhase,
    nextRemainingSeconds: getPhaseDurationSeconds(nextPhase, settings),
    completedFocusSessionsInCycle: shouldLongBreak ? 0 : nextCompletedInCycle,
    stats: {
      ...stats,
      completedFocusSessions: stats.completedFocusSessions + 1,
      totalFocusMinutes: stats.totalFocusMinutes + settings.focusMinutes,
    },
  };
}
