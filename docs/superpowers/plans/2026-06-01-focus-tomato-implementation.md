# Focus Tomato Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build and deploy Focus Tomato, a React + TypeScript + Vite Pomodoro app with settings, local persistence, today's stats, unit tests, GitHub workflow, and Vercel deployment.

**Architecture:** The app is a single-page React application with state managed through `useState` and `useEffect`. Pure timer, validation, date, sound, and storage rules live in `src/lib`, while UI stays in focused components under `src/components`; `usePomodoroTimer` connects React state, timer ticking, persistence, and phase transitions.

**Tech Stack:** React, TypeScript, Vite, Tailwind CSS, Vitest, localStorage, GitHub, Vercel.

---

## Scope Check

This plan implements the approved design spec in `docs/superpowers/specs/2026-06-01-focus-tomato-design.md` and its Chinese translation in `docs/superpowers/specs/2026-06-01-focus-tomato-design-zh.md`.

The spec is one coherent frontend app. It does not need to be split into separate subsystem plans.

## File Map

- `.gitignore`: ignore dependencies, build output, coverage, and macOS metadata.
- `package.json`: npm scripts and dependencies.
- `index.html`: Vite entry document.
- `tsconfig.json`, `tsconfig.node.json`: TypeScript configuration.
- `vite.config.ts`: Vite + Vitest configuration.
- `tailwind.config.ts`, `postcss.config.js`: Tailwind configuration.
- `src/main.tsx`: React entry point.
- `src/App.tsx`: top-level application composition.
- `src/index.css`: Tailwind directives and base app styling.
- `src/types/pomodoro.ts`: shared types and constants.
- `src/lib/date.ts`: date key helpers for today's stats.
- `src/lib/settingsValidation.ts`: positive integer settings validation.
- `src/lib/pomodoro.ts`: pure Pomodoro transition rules.
- `src/lib/storage.ts`: localStorage serialization, fallback, and date reset.
- `src/lib/sound.ts`: generated alert tones through Web Audio.
- `src/hooks/useLocalStorageState.ts`: localStorage-backed React state helper.
- `src/hooks/usePomodoroTimer.ts`: timer state, ticking, phase completion, settings, stats, persistence.
- `src/components/AppShell.tsx`: responsive desktop/mobile application shell.
- `src/components/SidebarNav.tsx`: navigation between Timer, Stats, and Settings views.
- `src/components/TimerDisplay.tsx`: large timer and phase display.
- `src/components/TimerControls.tsx`: start, pause, and reset buttons.
- `src/components/CompletionDialog.tsx`: phase completion confirmation dialog.
- `src/components/StatCard.tsx`: reusable stats card.
- `src/components/SettingsForm.tsx`: settings editor and validation display.
- `src/__tests__/settingsValidation.test.ts`: settings validation tests.
- `src/__tests__/pomodoro.test.ts`: timer transition tests.
- `src/__tests__/storage.test.ts`: storage tests.
- `README.md`: project purpose, stack, commands, tests, and deployment URL.

## Task 1: Project Tooling and Empty App Shell

**Files:**

- Create: `.gitignore`
- Create: `package.json`
- Create: `index.html`
- Create: `tsconfig.json`
- Create: `tsconfig.node.json`
- Create: `vite.config.ts`
- Create: `tailwind.config.ts`
- Create: `postcss.config.js`
- Create: `src/main.tsx`
- Create: `src/App.tsx`
- Create: `src/index.css`

- [ ] **Step 1: Create `.gitignore`**

Replace `.gitignore` with:

```gitignore
node_modules/
dist/
coverage/
.DS_Store
*.local
.env
.env.*
```

- [ ] **Step 2: Create `package.json`**

Replace `package.json` with:

```json
{
  "name": "focus-tomato-app",
  "private": true,
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview",
    "test": "vitest run",
    "test:watch": "vitest"
  },
  "dependencies": {
    "react": "^19.0.0",
    "react-dom": "^19.0.0"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^4.3.4",
    "@types/react": "^19.0.8",
    "@types/react-dom": "^19.0.3",
    "autoprefixer": "^10.4.20",
    "jsdom": "^26.0.0",
    "postcss": "^8.5.1",
    "tailwindcss": "^3.4.17",
    "typescript": "~5.7.2",
    "vite": "^6.1.0",
    "vitest": "^3.0.5"
  }
}
```

- [ ] **Step 3: Install dependencies**

Run:

```bash
npm install
```

Expected: npm creates `package-lock.json` and installs dependencies without errors.

- [ ] **Step 4: Create Vite and TypeScript configuration**

Replace `index.html` with:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Focus Tomato</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

Replace `tsconfig.json` with:

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["DOM", "DOM.Iterable", "ES2020"],
    "allowJs": false,
    "skipLibCheck": true,
    "esModuleInterop": true,
    "allowSyntheticDefaultImports": true,
    "strict": true,
    "forceConsistentCasingInFileNames": true,
    "module": "ESNext",
    "moduleResolution": "Node",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx"
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

Replace `tsconfig.node.json` with:

```json
{
  "compilerOptions": {
    "composite": true,
    "module": "ESNext",
    "moduleResolution": "Node",
    "allowSyntheticDefaultImports": true,
    "strict": true
  },
  "include": ["vite.config.ts", "tailwind.config.ts"]
}
```

Replace `vite.config.ts` with:

```ts
/// <reference types="vitest" />

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    passWithNoTests: true,
  },
});
```

- [ ] **Step 5: Create Tailwind configuration**

Replace `tailwind.config.ts` with:

```ts
import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#1f2933',
        mist: '#f6f7f9',
        line: '#d9dee7',
        tomato: '#d84a3a',
        leaf: '#2f7d62',
      },
      boxShadow: {
        soft: '0 18px 50px rgba(31, 41, 51, 0.08)',
      },
    },
  },
  plugins: [],
};

export default config;
```

Replace `postcss.config.js` with:

```js
export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};
```

- [ ] **Step 6: Create the minimal React entry**

Replace `src/main.tsx` with:

```tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
```

Replace `src/App.tsx` with:

```tsx
export default function App() {
  return (
    <main className="min-h-screen bg-mist text-ink">
      <div className="mx-auto flex min-h-screen max-w-6xl items-center justify-center px-6">
        <h1 className="text-3xl font-semibold">Focus Tomato</h1>
      </div>
    </main>
  );
}
```

Replace `src/index.css` with:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  color: #1f2933;
  background: #f6f7f9;
  font-family:
    Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI",
    sans-serif;
}

body {
  margin: 0;
  min-width: 320px;
}

button,
input,
select {
  font: inherit;
}
```

- [ ] **Step 7: Verify tooling**

Run:

```bash
npm run build
npm run test
```

Expected: `npm run build` succeeds. `npm run test` exits successfully with no test files or reports zero tests depending on Vitest version.

- [ ] **Step 8: Commit tooling setup**

Run:

```bash
git add .gitignore package.json package-lock.json index.html tsconfig.json tsconfig.node.json vite.config.ts tailwind.config.ts postcss.config.js src/main.tsx src/App.tsx src/index.css
git commit -m "chore: set up React Vite app"
```

## Task 2: Shared Types, Defaults, Date Helpers, and Settings Validation

**Files:**

- Create: `src/types/pomodoro.ts`
- Create: `src/lib/date.ts`
- Create: `src/lib/settingsValidation.ts`
- Create: `src/__tests__/settingsValidation.test.ts`

- [ ] **Step 1: Write failing validation tests**

Replace `src/__tests__/settingsValidation.test.ts` with:

```ts
import { describe, expect, it } from 'vitest';
import { defaultSettings } from '../types/pomodoro';
import { validateSettings } from '../lib/settingsValidation';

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
```

- [ ] **Step 2: Run validation test and confirm it fails**

Run:

```bash
npm run test -- src/__tests__/settingsValidation.test.ts
```

Expected: FAIL because `../types/pomodoro` and `../lib/settingsValidation` do not exist.

- [ ] **Step 3: Add shared types and defaults**

Replace `src/types/pomodoro.ts` with:

```ts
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
```

- [ ] **Step 4: Add date helpers**

Replace `src/lib/date.ts` with:

```ts
export function getTodayKey(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
```

- [ ] **Step 5: Add settings validation**

Replace `src/lib/settingsValidation.ts` with:

```ts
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
```

- [ ] **Step 6: Run validation test and confirm it passes**

Run:

```bash
npm run test -- src/__tests__/settingsValidation.test.ts
```

Expected: PASS.

- [ ] **Step 7: Commit types and validation**

Run:

```bash
git add src/types/pomodoro.ts src/lib/date.ts src/lib/settingsValidation.ts src/__tests__/settingsValidation.test.ts
git commit -m "feat: add pomodoro types and settings validation"
```

## Task 3: Pure Pomodoro Transition Logic

**Files:**

- Create: `src/lib/pomodoro.ts`
- Create: `src/__tests__/pomodoro.test.ts`

- [ ] **Step 1: Write failing Pomodoro logic tests**

Replace `src/__tests__/pomodoro.test.ts` with:

```ts
import { describe, expect, it } from 'vitest';
import { defaultSettings } from '../types/pomodoro';
import {
  getPhaseDurationSeconds,
  getResetTimer,
  resolveCompletedPhase,
} from '../lib/pomodoro';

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
```

- [ ] **Step 2: Run Pomodoro test and confirm it fails**

Run:

```bash
npm run test -- src/__tests__/pomodoro.test.ts
```

Expected: FAIL because `src/lib/pomodoro.ts` does not exist.

- [ ] **Step 3: Implement pure Pomodoro logic**

Replace `src/lib/pomodoro.ts` with:

```ts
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
  const shouldLongBreak =
    nextCompletedInCycle >= settings.longBreakInterval;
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
```

- [ ] **Step 4: Run Pomodoro test and confirm it passes**

Run:

```bash
npm run test -- src/__tests__/pomodoro.test.ts
```

Expected: PASS.

- [ ] **Step 5: Run all tests**

Run:

```bash
npm run test
```

Expected: PASS.

- [ ] **Step 6: Commit Pomodoro logic**

Run:

```bash
git add src/lib/pomodoro.ts src/__tests__/pomodoro.test.ts
git commit -m "feat: add pomodoro transition logic"
```

## Task 4: localStorage Persistence

**Files:**

- Create: `src/lib/storage.ts`
- Create: `src/__tests__/storage.test.ts`

- [ ] **Step 1: Write failing storage tests**

Replace `src/__tests__/storage.test.ts` with:

```ts
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { defaultSettings } from '../types/pomodoro';
import {
  createDefaultState,
  loadAppState,
  saveAppState,
  STORAGE_KEY,
} from '../lib/storage';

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
```

- [ ] **Step 2: Run storage test and confirm it fails**

Run:

```bash
npm run test -- src/__tests__/storage.test.ts
```

Expected: FAIL because `src/lib/storage.ts` does not exist.

- [ ] **Step 3: Implement storage**

Replace `src/lib/storage.ts` with:

```ts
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
```

- [ ] **Step 4: Run storage test and confirm it passes**

Run:

```bash
npm run test -- src/__tests__/storage.test.ts
```

Expected: PASS.

- [ ] **Step 5: Run all tests**

Run:

```bash
npm run test
```

Expected: PASS.

- [ ] **Step 6: Commit storage**

Run:

```bash
git add src/lib/storage.ts src/__tests__/storage.test.ts
git commit -m "feat: add local storage persistence"
```

## Task 5: Timer Hook and Local State Persistence

**Files:**

- Create: `src/hooks/useLocalStorageState.ts`
- Create: `src/hooks/usePomodoroTimer.ts`

- [ ] **Step 1: Add localStorage-backed state helper**

Replace `src/hooks/useLocalStorageState.ts` with:

```ts
import { useEffect, useState, type Dispatch, type SetStateAction } from 'react';

export function useLocalStorageState<T>(
  key: string,
  createInitialValue: () => T,
  serialize: (value: T) => string,
  deserialize: (value: string) => T,
): [T, Dispatch<SetStateAction<T>>] {
  const [value, setValue] = useState<T>(() => {
    const stored = localStorage.getItem(key);

    if (!stored) {
      return createInitialValue();
    }

    try {
      return deserialize(stored);
    } catch {
      return createInitialValue();
    }
  });

  useEffect(() => {
    localStorage.setItem(key, serialize(value));
  }, [key, serialize, value]);

  return [value, setValue];
}
```

- [ ] **Step 2: Add timer hook**

Replace `src/hooks/usePomodoroTimer.ts` with:

```ts
import { useCallback, useEffect, useMemo, useState } from 'react';
import { getTodayKey } from '../lib/date';
import {
  getPhaseDurationSeconds,
  getResetTimer,
  resolveCompletedPhase,
} from '../lib/pomodoro';
import { loadAppState, saveAppState } from '../lib/storage';
import { validateSettings } from '../lib/settingsValidation';
import type {
  PersistedAppState,
  PomodoroSettings,
  TimerSnapshot,
  TodayStats,
} from '../types/pomodoro';

export function usePomodoroTimer() {
  const todayKey = useMemo(() => getTodayKey(), []);
  const [state, setState] = useState<PersistedAppState>(() =>
    loadAppState(todayKey),
  );
  const [completionDialogOpen, setCompletionDialogOpen] = useState(false);

  const settingsErrors = useMemo(
    () => validateSettings(state.settings),
    [state.settings],
  );

  const persistableState = useMemo<PersistedAppState>(
    () => state,
    [state],
  );

  useEffect(() => {
    saveAppState(persistableState);
  }, [persistableState]);

  const completeCurrentPhase = useCallback(() => {
    const completed = resolveCompletedPhase({
      phase: state.timer.phase,
      completedFocusSessionsInCycle:
        state.timer.completedFocusSessionsInCycle,
      stats: state.stats,
      settings: state.settings,
    });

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
    start,
    pause,
    resetCurrentPhase,
    updateSettings,
    dismissCompletionDialog,
  };
}
```

- [ ] **Step 3: Run type check through build**

Run:

```bash
npm run build
```

Expected: PASS.

- [ ] **Step 4: Commit timer hook**

Run:

```bash
git add src/hooks/useLocalStorageState.ts src/hooks/usePomodoroTimer.ts
git commit -m "feat: add pomodoro timer hook"
```

## Task 6: Responsive Application UI

**Files:**

- Create: `src/components/AppShell.tsx`
- Create: `src/components/SidebarNav.tsx`
- Create: `src/components/TimerDisplay.tsx`
- Create: `src/components/TimerControls.tsx`
- Create: `src/components/StatCard.tsx`
- Create: `src/components/SettingsForm.tsx`
- Modify: `src/App.tsx`

- [ ] **Step 1: Add app shell and navigation**

Replace `src/components/AppShell.tsx` with:

```tsx
import type { ReactNode } from 'react';
import type { ViewKey } from '../types/pomodoro';
import { SidebarNav } from './SidebarNav';

interface AppShellProps {
  activeView: ViewKey;
  onViewChange: (view: ViewKey) => void;
  children: ReactNode;
}

export function AppShell({ activeView, onViewChange, children }: AppShellProps) {
  return (
    <main className="min-h-screen bg-mist text-ink">
      <div className="mx-auto flex min-h-screen w-full max-w-6xl flex-col px-4 py-4 sm:px-6 lg:flex-row lg:gap-6 lg:py-8">
        <SidebarNav activeView={activeView} onViewChange={onViewChange} />
        <section className="min-h-[calc(100vh-7rem)] flex-1 rounded-lg border border-line bg-white/90 p-5 shadow-soft sm:p-7 lg:min-h-[calc(100vh-4rem)]">
          {children}
        </section>
      </div>
    </main>
  );
}
```

Replace `src/components/SidebarNav.tsx` with:

```tsx
import type { ViewKey } from '../types/pomodoro';

const navItems: Array<{ key: ViewKey; label: string }> = [
  { key: 'timer', label: 'Timer' },
  { key: 'stats', label: 'Stats' },
  { key: 'settings', label: 'Settings' },
];

interface SidebarNavProps {
  activeView: ViewKey;
  onViewChange: (view: ViewKey) => void;
}

export function SidebarNav({ activeView, onViewChange }: SidebarNavProps) {
  return (
    <aside className="mb-4 flex shrink-0 flex-col gap-4 lg:mb-0 lg:w-56">
      <div className="px-1">
        <p className="text-sm font-medium text-slate-500">Focus Tomato</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-normal">Pomodoro Desk</h1>
      </div>
      <nav className="grid grid-cols-3 gap-2 lg:grid-cols-1">
        {navItems.map((item) => {
          const isActive = activeView === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => onViewChange(item.key)}
              className={[
                'rounded-md border px-3 py-2 text-sm font-medium transition',
                isActive
                  ? 'border-ink bg-ink text-white'
                  : 'border-line bg-white text-slate-600 hover:border-slate-400',
              ].join(' ')}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
```

- [ ] **Step 2: Add timer display and controls**

Replace `src/components/TimerDisplay.tsx` with:

```tsx
import type { TimerPhase } from '../types/pomodoro';

const phaseLabels: Record<TimerPhase, string> = {
  focus: 'Focus',
  shortBreak: 'Short Break',
  longBreak: 'Long Break',
};

function formatTime(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

interface TimerDisplayProps {
  phase: TimerPhase;
  remainingSeconds: number;
  isRunning: boolean;
}

export function TimerDisplay({
  phase,
  remainingSeconds,
  isRunning,
}: TimerDisplayProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-line bg-mist px-6 py-10 text-center">
      <p className="text-sm font-medium uppercase tracking-[0.18em] text-slate-500">
        {phaseLabels[phase]}
      </p>
      <p className="mt-5 text-7xl font-semibold tabular-nums tracking-normal text-ink sm:text-8xl">
        {formatTime(remainingSeconds)}
      </p>
      <p className="mt-5 text-sm text-slate-500">
        {isRunning ? 'Running' : 'Ready'}
      </p>
    </div>
  );
}
```

Replace `src/components/TimerControls.tsx` with:

```tsx
interface TimerControlsProps {
  isRunning: boolean;
  onStart: () => void;
  onPause: () => void;
  onReset: () => void;
}

export function TimerControls({
  isRunning,
  onStart,
  onPause,
  onReset,
}: TimerControlsProps) {
  return (
    <div className="mt-5 flex flex-col gap-3 sm:flex-row">
      <button
        type="button"
        onClick={isRunning ? onPause : onStart}
        className="rounded-md bg-tomato px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700"
      >
        {isRunning ? 'Pause' : 'Start'}
      </button>
      <button
        type="button"
        onClick={onReset}
        className="rounded-md border border-line bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-400"
      >
        Reset
      </button>
    </div>
  );
}
```

- [ ] **Step 3: Add stats and settings components**

Replace `src/components/StatCard.tsx` with:

```tsx
interface StatCardProps {
  label: string;
  value: string;
}

export function StatCard({ label, value }: StatCardProps) {
  return (
    <div className="rounded-lg border border-line bg-mist p-5">
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <p className="mt-3 text-4xl font-semibold tracking-normal">{value}</p>
    </div>
  );
}
```

Replace `src/components/SettingsForm.tsx` with:

```tsx
import type { PomodoroSettings, SoundKey } from '../types/pomodoro';
import { soundOptions } from '../types/pomodoro';

interface SettingsFormProps {
  settings: PomodoroSettings;
  errors: string[];
  onChange: (settings: PomodoroSettings) => void;
}

function toPositiveNumber(value: string): number {
  return Number(value);
}

export function SettingsForm({ settings, errors, onChange }: SettingsFormProps) {
  function updateNumber(key: keyof Pick<PomodoroSettings, 'focusMinutes' | 'shortBreakMinutes' | 'longBreakMinutes' | 'longBreakInterval'>, value: string) {
    onChange({
      ...settings,
      [key]: toPositiveNumber(value),
    });
  }

  return (
    <form className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-2">
          <span className="text-sm font-medium text-slate-600">Focus minutes</span>
          <input
            type="number"
            min="1"
            value={settings.focusMinutes}
            onChange={(event) => updateNumber('focusMinutes', event.target.value)}
            className="w-full rounded-md border border-line px-3 py-2"
          />
        </label>
        <label className="space-y-2">
          <span className="text-sm font-medium text-slate-600">Short break minutes</span>
          <input
            type="number"
            min="1"
            value={settings.shortBreakMinutes}
            onChange={(event) => updateNumber('shortBreakMinutes', event.target.value)}
            className="w-full rounded-md border border-line px-3 py-2"
          />
        </label>
        <label className="space-y-2">
          <span className="text-sm font-medium text-slate-600">Long break minutes</span>
          <input
            type="number"
            min="1"
            value={settings.longBreakMinutes}
            onChange={(event) => updateNumber('longBreakMinutes', event.target.value)}
            className="w-full rounded-md border border-line px-3 py-2"
          />
        </label>
        <label className="space-y-2">
          <span className="text-sm font-medium text-slate-600">Long break interval</span>
          <input
            type="number"
            min="1"
            value={settings.longBreakInterval}
            onChange={(event) => updateNumber('longBreakInterval', event.target.value)}
            className="w-full rounded-md border border-line px-3 py-2"
          />
        </label>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex items-center gap-3 rounded-md border border-line px-3 py-3">
          <input
            type="checkbox"
            checked={settings.autoStartNextPhase}
            onChange={(event) =>
              onChange({ ...settings, autoStartNextPhase: event.target.checked })
            }
          />
          <span className="text-sm font-medium text-slate-700">Auto-start next phase</span>
        </label>
        <label className="flex items-center gap-3 rounded-md border border-line px-3 py-3">
          <input
            type="checkbox"
            checked={settings.soundEnabled}
            onChange={(event) =>
              onChange({ ...settings, soundEnabled: event.target.checked })
            }
          />
          <span className="text-sm font-medium text-slate-700">Sound enabled</span>
        </label>
      </div>
      <label className="block space-y-2">
        <span className="text-sm font-medium text-slate-600">Alert sound</span>
        <select
          value={settings.selectedSound}
          onChange={(event) =>
            onChange({ ...settings, selectedSound: event.target.value as SoundKey })
          }
          className="w-full rounded-md border border-line px-3 py-2"
        >
          {soundOptions.map((sound) => (
            <option key={sound.key} value={sound.key}>
              {sound.label}
            </option>
          ))}
        </select>
      </label>
      {errors.length > 0 ? (
        <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {errors.map((error) => (
            <p key={error}>{error}</p>
          ))}
        </div>
      ) : null}
    </form>
  );
}
```

- [ ] **Step 4: Wire views in `App.tsx`**

Replace `src/App.tsx` with:

```tsx
import { useState } from 'react';
import { AppShell } from './components/AppShell';
import { SettingsForm } from './components/SettingsForm';
import { StatCard } from './components/StatCard';
import { TimerControls } from './components/TimerControls';
import { TimerDisplay } from './components/TimerDisplay';
import { usePomodoroTimer } from './hooks/usePomodoroTimer';
import type { ViewKey } from './types/pomodoro';

export default function App() {
  const [activeView, setActiveView] = useState<ViewKey>('timer');
  const pomodoro = usePomodoroTimer();

  return (
    <AppShell activeView={activeView} onViewChange={setActiveView}>
      {activeView === 'timer' ? (
        <section>
          <div className="mb-6">
            <h2 className="text-2xl font-semibold">Timer</h2>
            <p className="mt-1 text-sm text-slate-500">Focus, rest, and keep today simple.</p>
          </div>
          <TimerDisplay
            phase={pomodoro.timer.phase}
            remainingSeconds={pomodoro.timer.remainingSeconds}
            isRunning={pomodoro.timer.isRunning}
          />
          <TimerControls
            isRunning={pomodoro.timer.isRunning}
            onStart={pomodoro.start}
            onPause={pomodoro.pause}
            onReset={pomodoro.resetCurrentPhase}
          />
        </section>
      ) : null}

      {activeView === 'stats' ? (
        <section>
          <div className="mb-6">
            <h2 className="text-2xl font-semibold">Today</h2>
            <p className="mt-1 text-sm text-slate-500">Only today's focus is tracked.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <StatCard
              label="Completed focus sessions"
              value={String(pomodoro.stats.completedFocusSessions)}
            />
            <StatCard
              label="Focus minutes"
              value={String(pomodoro.stats.totalFocusMinutes)}
            />
          </div>
        </section>
      ) : null}

      {activeView === 'settings' ? (
        <section>
          <div className="mb-6">
            <h2 className="text-2xl font-semibold">Settings</h2>
            <p className="mt-1 text-sm text-slate-500">Defaults are 25, 5, and 15 minutes.</p>
          </div>
          <SettingsForm
            settings={pomodoro.settings}
            errors={pomodoro.settingsErrors}
            onChange={pomodoro.updateSettings}
          />
        </section>
      ) : null}
    </AppShell>
  );
}
```

- [ ] **Step 5: Build the UI**

Run:

```bash
npm run build
```

Expected: PASS.

- [ ] **Step 6: Commit responsive UI**

Run:

```bash
git add src/components/AppShell.tsx src/components/SidebarNav.tsx src/components/TimerDisplay.tsx src/components/TimerControls.tsx src/components/StatCard.tsx src/components/SettingsForm.tsx src/App.tsx
git commit -m "feat: add responsive pomodoro interface"
```

## Task 7: Completion Dialog and Alert Sounds

**Files:**

- Create: `src/components/CompletionDialog.tsx`
- Create: `src/lib/sound.ts`
- Modify: `src/hooks/usePomodoroTimer.ts`
- Modify: `src/App.tsx`

- [ ] **Step 1: Add generated alert sounds**

Replace `src/lib/sound.ts` with:

```ts
import type { SoundKey } from '../types/pomodoro';

const soundFrequencies: Record<SoundKey, number[]> = {
  softBell: [660, 880],
  digitalChime: [523, 659, 784],
  woodBlock: [330, 247],
};

export function playAlertSound(sound: SoundKey): void {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  const context = new AudioContextClass();
  const frequencies = soundFrequencies[sound];
  const now = context.currentTime;

  frequencies.forEach((frequency, index) => {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const start = now + index * 0.14;
    const stop = start + 0.12;

    oscillator.type = 'sine';
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.001, start);
    gain.gain.exponentialRampToValueAtTime(0.18, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, stop);

    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(start);
    oscillator.stop(stop);
  });
}
```

- [ ] **Step 2: Add browser type support for Web Audio**

Append this declaration to `src/types/pomodoro.ts`:

```ts
declare global {
  interface Window {
    webkitAudioContext: typeof AudioContext;
  }
}
```

- [ ] **Step 3: Add completion dialog component**

Replace `src/components/CompletionDialog.tsx` with:

```tsx
import type { TimerPhase } from '../types/pomodoro';

const messages: Record<TimerPhase, string> = {
  focus: 'Focus complete',
  shortBreak: 'Break complete',
  longBreak: 'Long break complete',
};

interface CompletionDialogProps {
  open: boolean;
  completedPhase: TimerPhase;
  onConfirm: () => void;
}

export function CompletionDialog({
  open,
  completedPhase,
  onConfirm,
}: CompletionDialogProps) {
  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/30 px-4">
      <div className="w-full max-w-sm rounded-lg border border-line bg-white p-6 shadow-soft">
        <h2 className="text-xl font-semibold">{messages[completedPhase]}</h2>
        <p className="mt-2 text-sm text-slate-500">The next phase is ready.</p>
        <button
          type="button"
          onClick={onConfirm}
          className="mt-6 w-full rounded-md bg-ink px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-700"
        >
          Confirm
        </button>
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Track completed phase and play sound in the hook**

Modify `src/hooks/usePomodoroTimer.ts` so the imports include `TimerPhase` and `playAlertSound`:

```ts
import { playAlertSound } from '../lib/sound';
import type {
  PersistedAppState,
  PomodoroSettings,
  TimerPhase,
  TimerSnapshot,
  TodayStats,
} from '../types/pomodoro';
```

Add this state after `completionDialogOpen`:

```ts
const [completedPhaseForDialog, setCompletedPhaseForDialog] =
  useState<TimerPhase>('focus');
```

Replace the first lines inside `completeCurrentPhase`:

```ts
const completed = resolveCompletedPhase({
  phase: state.timer.phase,
  completedFocusSessionsInCycle:
    state.timer.completedFocusSessionsInCycle,
  stats: state.stats,
  settings: state.settings,
});
```

with:

```ts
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
```

Add `completedPhaseForDialog` to the returned object:

```ts
completedPhaseForDialog,
```

- [ ] **Step 5: Render the completion dialog**

Modify `src/App.tsx` so imports include:

```tsx
import { CompletionDialog } from './components/CompletionDialog';
```

Render the dialog inside `AppShell`, after the view sections:

```tsx
<CompletionDialog
  open={pomodoro.completionDialogOpen}
  completedPhase={pomodoro.completedPhaseForDialog}
  onConfirm={pomodoro.dismissCompletionDialog}
/>
```

- [ ] **Step 6: Build after dialog and sound integration**

Run:

```bash
npm run build
```

Expected: PASS.

- [ ] **Step 7: Commit dialog and sounds**

Run:

```bash
git add src/lib/sound.ts src/components/CompletionDialog.tsx src/hooks/usePomodoroTimer.ts src/App.tsx src/types/pomodoro.ts
git commit -m "feat: add completion dialog and alert sounds"
```

## Task 8: README and Manual Acceptance Checklist

**Files:**

- Create: `README.md`

- [ ] **Step 1: Create README**

Replace `README.md` with:

````md
# Focus Tomato

Focus Tomato is a small Pomodoro web application built as a complete frontend engineering exercise. It covers requirements clarification, design spec writing, implementation planning, React development, unit testing, GitHub workflow, Vercel deployment, and final verification.

## Feature Scope

- Focus, short break, and long break phases
- Default durations: 25, 5, and 15 minutes
- Customizable durations and long break interval
- Start, pause, and reset current phase
- Today's completed focus sessions
- Today's total focus minutes
- localStorage persistence for settings, stats, and current timer state
- Built-in generated alert sounds
- Sound on/off setting
- Completion dialog when auto-start is disabled
- Automatic next phase when auto-start is enabled
- Responsive layout for Mac, iPad, and iPhone screen sizes

## Out of Scope

- Task lists
- Historical records
- Charts
- Uploaded sounds
- Browser system notifications
- Phase skip button
- React Router
- External state management libraries

## Tech Stack

- React
- TypeScript
- Vite
- Tailwind CSS
- Vitest
- Vercel

## Local Development

```bash
npm install
npm run dev
```

## Tests

```bash
npm run test
```

## Build

```bash
npm run build
```

## Deployment

This app is deployed with Vercel from the public GitHub repository `focus-tomato-app`.

Production URL: Not deployed yet.

## Manual Acceptance Checklist

- The app starts locally with `npm run dev`.
- `npm run test` passes.
- `npm run build` passes.
- Timer can start, pause, and reset.
- Reset only resets the current phase.
- A completed focus phase updates today's completed focus sessions.
- A completed focus phase updates today's focus minutes.
- Settings persist after refresh.
- Current timer state persists after refresh.
- Refresh does not compensate for elapsed time while the page was closed.
- Sound can be enabled, disabled, and selected.
- Completion dialog appears when auto-start is disabled.
- Completion dialog does not appear when auto-start is enabled.
- Layout is usable on Mac, iPad, and iPhone widths.
````

- [ ] **Step 2: Run full local verification**

Run:

```bash
npm run test
npm run build
```

Expected: PASS for both commands.

- [ ] **Step 3: Commit README**

Run:

```bash
git add README.md
git commit -m "docs: add project README"
```

## Task 9: Browser Verification

**Files:**

- No planned file changes. Browser verification is an acceptance gate.

- [ ] **Step 1: Start the development server**

Run:

```bash
npm run dev
```

Expected: Vite prints a local URL such as `http://localhost:5173/`.

- [ ] **Step 2: Verify desktop width**

Open the Vite URL in a browser and test at a Mac desktop width:

```text
Width: 1440
Expected:
- Left navigation is visible.
- Timer view is readable.
- Start, pause, and reset are reachable.
- Stats and Settings navigation works.
```

- [ ] **Step 3: Verify iPad width**

Use responsive browser tools:

```text
Width: 820
Expected:
- Navigation and content remain readable.
- Settings form fields do not overlap.
- Timer display fits inside the viewport.
```

- [ ] **Step 4: Verify iPhone width**

Use responsive browser tools:

```text
Width: 390
Expected:
- Navigation fits in one row or compact stack.
- Timer display does not overflow.
- Buttons are easy to tap.
- Settings inputs fit the screen width.
```

- [ ] **Step 5: Verify persistence**

In the browser:

```text
1. Change focus duration to 1.
2. Change short break duration to 1.
3. Start the timer.
4. Refresh the page.
5. Confirm settings and timer state are restored.
```

- [ ] **Step 6: Handle verification failures**

For each failed checklist item, pause plan execution and add a new focused fix task with exact file paths before editing code:

```text
1. Record the failed viewport, action, and observed result.
2. Identify the exact file path responsible for the failure.
3. Add a fix task to this plan before changing source code.
4. Run the fix task, then repeat the browser check that failed.
```

- [ ] **Step 7: Record verification result**

If all browser checks pass without source changes, record this result in the final implementation response:

```text
Browser verification passed at 1440px, 820px, and 390px widths.
Persistence check passed after refresh.
```

## Task 10: GitHub and Vercel Deployment

**Files:**

- Modify: `README.md`

- [ ] **Step 1: Create public GitHub repository**

Run:

```bash
gh repo create focus-tomato-app --public --source=. --remote=origin --push
```

Expected: GitHub creates a public repository named `focus-tomato-app`, adds `origin`, and pushes `main`.

- [ ] **Step 2: Connect Vercel**

Use Vercel with the GitHub repository:

```text
1. Create a new Vercel project from the GitHub repository `focus-tomato-app`.
2. Keep the framework preset as Vite.
3. Use build command `npm run build`.
4. Use output directory `dist`.
5. Deploy the project.
```

- [ ] **Step 3: Verify production deployment**

Open the Vercel production URL and check:

```text
- App loads without a blank screen.
- Timer view appears.
- Navigation works.
- Settings view opens.
- Stats view opens.
```

- [ ] **Step 4: Update README production URL**

Replace the README line:

```md
Production URL: Not deployed yet.
```

with the production URL shown by Vercel.

- [ ] **Step 5: Commit deployment docs**

Run:

```bash
git add README.md
git commit -m "docs: add production deployment URL"
git push
```

- [ ] **Step 6: Final verification**

Run:

```bash
npm run test
npm run build
git status --short
```

Expected:

```text
npm run test: PASS
npm run build: PASS
git status --short: no tracked changes
```

## Plan Self-Review

- Spec coverage: Product scope, three views, React + TypeScript + Vite, Tailwind, `useState` and `useEffect`, Vitest tests, localStorage persistence, sound settings, completion dialog behavior, responsive layout, README, GitHub, and Vercel are covered by Tasks 1-10.
- Placeholder scan: No incomplete task labels or deferred implementation language are intentionally left in the plan.
- Type consistency: Shared names come from `src/types/pomodoro.ts`; later tasks use the same `TimerPhase`, `PomodoroSettings`, `TodayStats`, `TimerSnapshot`, `ViewKey`, and `SoundKey` names.
