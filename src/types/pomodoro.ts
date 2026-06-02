export type TimerPhase = 'focus' | 'shortBreak' | 'longBreak';

export type ViewKey = 'timer' | 'stats' | 'settings';

export type SoundKey = 'softBell' | 'digitalChime' | 'woodBlock';

export interface PomodoroSettings {
  focusMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  longBreakInterval: number;
  autoStartNextPhase: boolean;
  soundEnabled: boolean;
  selectedSound: SoundKey;
}

export interface TodayStats {
  dateKey: string;
  completedFocusSessions: number;
  totalFocusMinutes: number;
}

export interface TimerSnapshot {
  phase: TimerPhase;
  remainingSeconds: number;
  isRunning: boolean;
  completedFocusSessionsInCycle: number;
}

export interface PersistedAppState {
  version: 1;
  settings: PomodoroSettings;
  stats: TodayStats;
  timer: TimerSnapshot;
}

export const defaultSettings: PomodoroSettings = {
  focusMinutes: 25,
  shortBreakMinutes: 5,
  longBreakMinutes: 15,
  longBreakInterval: 4,
  autoStartNextPhase: false,
  soundEnabled: true,
  selectedSound: 'softBell',
};

export const soundOptions: Array<{ key: SoundKey; label: string }> = [
  { key: 'softBell', label: 'Soft Bell' },
  { key: 'digitalChime', label: 'Digital Chime' },
  { key: 'woodBlock', label: 'Wood Block' },
];

declare global {
  interface Window {
    webkitAudioContext: typeof AudioContext;
  }
}
