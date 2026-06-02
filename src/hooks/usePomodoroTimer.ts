import { useCallback, useEffect, useMemo, useState } from 'react';
import { getTodayKey } from '../lib/date';
import {
  getPhaseDurationSeconds,
  getResetTimer,
  resolveCompletedPhase,
} from '../lib/pomodoro';
import { playAlertSound } from '../lib/sound';
import { validateSettings } from '../lib/settingsValidation';
import { loadAppState, saveAppState } from '../lib/storage';
import type {
  PersistedAppState,
  PomodoroSettings,
  TimerPhase,
  TimerSnapshot,
  TodayStats,
} from '../types/pomodoro';

export function usePomodoroTimer() {
  const todayKey = useMemo(() => getTodayKey(), []);
  const [state, setState] = useState<PersistedAppState>(() =>
    loadAppState(todayKey),
  );
  const [completionDialogOpen, setCompletionDialogOpen] = useState(false);
  const [completedPhaseForDialog, setCompletedPhaseForDialog] =
    useState<TimerPhase>('focus');

  const settingsErrors = useMemo(
    () => validateSettings(state.settings),
    [state.settings],
  );

  const persistableState = useMemo<PersistedAppState>(() => state, [state]);

  useEffect(() => {
    saveAppState(persistableState);
  }, [persistableState]);

  const completeCurrentPhase = useCallback(() => {
    const completedPhase = state.timer.phase;
    const completed = resolveCompletedPhase({
      phase: completedPhase,
      completedFocusSessionsInCycle:
        state.timer.completedFocusSessionsInCycle,
      stats: state.stats,
      settings: state.settings,
    });

    setCompletedPhaseForDialog(completedPhase);

    if (state.settings.soundEnabled) {
      playAlertSound(state.settings.selectedSound);
    }

    const timer: TimerSnapshot = {
      phase: completed.nextPhase,
      remainingSeconds: completed.nextRemainingSeconds,
      isRunning: state.settings.autoStartNextPhase,
      completedFocusSessionsInCycle:
        completed.completedFocusSessionsInCycle,
    };

    setCompletionDialogOpen(!state.settings.autoStartNextPhase);

    setState({
      ...state,
      stats: completed.stats,
      timer,
    });
  }, [state]);

  useEffect(() => {
    if (!state.timer.isRunning) {
      return;
    }

    const intervalId = window.setInterval(() => {
      setState((current) => {
        if (!current.timer.isRunning) {
          return current;
        }

        if (current.timer.remainingSeconds <= 1) {
          return {
            ...current,
            timer: {
              ...current.timer,
              remainingSeconds: 0,
              isRunning: false,
            },
          };
        }

        return {
          ...current,
          timer: {
            ...current.timer,
            remainingSeconds: current.timer.remainingSeconds - 1,
          },
        };
      });
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [state.timer.isRunning]);

  useEffect(() => {
    if (state.timer.remainingSeconds === 0) {
      completeCurrentPhase();
    }
  }, [completeCurrentPhase, state.timer.remainingSeconds]);

  function start() {
    if (settingsErrors.length > 0) {
      return;
    }

    setState((current) => ({
      ...current,
      timer: {
        ...current.timer,
        isRunning: true,
      },
    }));
  }

  function pause() {
    setState((current) => ({
      ...current,
      timer: {
        ...current.timer,
        isRunning: false,
      },
    }));
  }

  function resetCurrentPhase() {
    setState((current) => {
      const reset = getResetTimer(current.timer.phase, current.settings);

      return {
        ...current,
        timer: {
          ...current.timer,
          ...reset,
          isRunning: false,
        },
      };
    });
  }

  function updateSettings(settings: PomodoroSettings) {
    setState((current) => {
      const phaseDuration = getPhaseDurationSeconds(
        current.timer.phase,
        settings,
      );

      return {
        ...current,
        settings,
        timer: {
          ...current.timer,
          remainingSeconds: current.timer.isRunning
            ? current.timer.remainingSeconds
            : phaseDuration,
        },
      };
    });
  }

  function dismissCompletionDialog() {
    setCompletionDialogOpen(false);
  }

  return {
    state,
    timer: state.timer,
    settings: state.settings,
    stats: state.stats as TodayStats,
    settingsErrors,
    completionDialogOpen,
    completedPhaseForDialog,
    start,
    pause,
    resetCurrentPhase,
    updateSettings,
    dismissCompletionDialog,
  };
}
