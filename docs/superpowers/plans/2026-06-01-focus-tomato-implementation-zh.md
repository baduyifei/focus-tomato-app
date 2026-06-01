# Focus Tomato 实施计划

> **给 agentic workers：** 必须使用子 skill：使用 superpowers:subagent-driven-development（推荐）或 superpowers:executing-plans，按任务逐步实施本计划。步骤使用复选框（`- [ ]`）语法进行跟踪。

**目标：** 构建并部署 Focus Tomato。这是一个 React + TypeScript + Vite 番茄钟应用，包含设置、本地持久化、今日统计、单元测试、GitHub 工作流和 Vercel 部署。

**架构：** 应用是一个单页 React 应用，使用 `useState` 和 `useEffect` 管理状态。纯计时、校验、日期、声音和存储规则放在 `src/lib`；UI 放在 `src/components` 下职责集中的组件里；`usePomodoroTimer` 负责连接 React 状态、计时 tick、持久化和阶段切换。

**技术栈：** React、TypeScript、Vite、Tailwind CSS、Vitest、localStorage、GitHub、Vercel。

---

## 范围检查

本计划实现已批准的设计 spec：`docs/superpowers/specs/2026-06-01-focus-tomato-design.md`，以及它的中文译本：`docs/superpowers/specs/2026-06-01-focus-tomato-design-zh.md`。

这份 spec 对应的是一个完整连贯的前端应用，不需要拆成多个独立子系统计划。

## 文件地图

- `.gitignore`：忽略依赖、构建产物、覆盖率文件和 macOS 元数据。
- `package.json`：npm 脚本和依赖。
- `index.html`：Vite 入口文档。
- `tsconfig.json`、`tsconfig.node.json`：TypeScript 配置。
- `vite.config.ts`：Vite + Vitest 配置。
- `tailwind.config.ts`、`postcss.config.js`：Tailwind 配置。
- `src/main.tsx`：React 入口。
- `src/App.tsx`：顶层应用组合。
- `src/index.css`：Tailwind 指令和应用基础样式。
- `src/types/pomodoro.ts`：共享类型和常量。
- `src/lib/date.ts`：今日统计使用的日期 key 辅助函数。
- `src/lib/settingsValidation.ts`：正整数设置校验。
- `src/lib/pomodoro.ts`：纯番茄钟阶段切换规则。
- `src/lib/storage.ts`：localStorage 序列化、回退和日期重置。
- `src/lib/sound.ts`：通过 Web Audio 生成提示音。
- `src/hooks/useLocalStorageState.ts`：基于 localStorage 的 React 状态辅助 hook。
- `src/hooks/usePomodoroTimer.ts`：计时器状态、tick、阶段完成、设置、统计和持久化。
- `src/components/AppShell.tsx`：响应式桌面/移动应用外壳。
- `src/components/SidebarNav.tsx`：在计时器、统计和设置视图之间导航。
- `src/components/TimerDisplay.tsx`：大号计时器和阶段显示。
- `src/components/TimerControls.tsx`：开始、暂停和重置按钮。
- `src/components/CompletionDialog.tsx`：阶段完成确认弹窗。
- `src/components/StatCard.tsx`：可复用统计卡片。
- `src/components/SettingsForm.tsx`：设置编辑器和校验展示。
- `src/__tests__/settingsValidation.test.ts`：设置校验测试。
- `src/__tests__/pomodoro.test.ts`：计时器阶段切换测试。
- `src/__tests__/storage.test.ts`：存储测试。
- `README.md`：项目目的、技术栈、命令、测试和部署 URL。

## 任务 1：项目工具链和空应用外壳

**文件：**

- 创建：`.gitignore`
- 创建：`package.json`
- 创建：`index.html`
- 创建：`tsconfig.json`
- 创建：`tsconfig.node.json`
- 创建：`vite.config.ts`
- 创建：`tailwind.config.ts`
- 创建：`postcss.config.js`
- 创建：`src/main.tsx`
- 创建：`src/App.tsx`
- 创建：`src/index.css`

- [ ] **步骤 1：创建 `.gitignore`**

将 `.gitignore` 替换为：

```gitignore
node_modules/
dist/
coverage/
.DS_Store
*.local
.env
.env.*
```

- [ ] **步骤 2：创建 `package.json`**

将 `package.json` 替换为：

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

- [ ] **步骤 3：安装依赖**

运行：

```bash
npm install
```

预期：npm 创建 `package-lock.json`，并且依赖安装无错误。

- [ ] **步骤 4：创建 Vite 和 TypeScript 配置**

将 `index.html` 替换为：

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

将 `tsconfig.json` 替换为：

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

将 `tsconfig.node.json` 替换为：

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

将 `vite.config.ts` 替换为：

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

- [ ] **步骤 5：创建 Tailwind 配置**

将 `tailwind.config.ts` 替换为：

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

将 `postcss.config.js` 替换为：

```js
export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};
```

- [ ] **步骤 6：创建最小 React 入口**

将 `src/main.tsx` 替换为：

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

将 `src/App.tsx` 替换为：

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

将 `src/index.css` 替换为：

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

- [ ] **步骤 7：验证工具链**

运行：

```bash
npm run build
npm run test
```

预期：`npm run build` 成功。`npm run test` 根据 Vitest 版本，要么在没有测试文件时成功退出，要么报告零个测试。

- [ ] **步骤 8：提交工具链设置**

运行：

```bash
git add .gitignore package.json package-lock.json index.html tsconfig.json tsconfig.node.json vite.config.ts tailwind.config.ts postcss.config.js src/main.tsx src/App.tsx src/index.css
git commit -m "chore: set up React Vite app"
```

## 任务 2：共享类型、默认值、日期辅助函数和设置校验

**文件：**

- 创建：`src/types/pomodoro.ts`
- 创建：`src/lib/date.ts`
- 创建：`src/lib/settingsValidation.ts`
- 创建：`src/__tests__/settingsValidation.test.ts`

- [ ] **步骤 1：编写失败的校验测试**

将 `src/__tests__/settingsValidation.test.ts` 替换为：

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

- [ ] **步骤 2：运行校验测试并确认失败**

运行：

```bash
npm run test -- src/__tests__/settingsValidation.test.ts
```

预期：FAIL，因为 `../types/pomodoro` 和 `../lib/settingsValidation` 尚不存在。

- [ ] **步骤 3：添加共享类型和默认值**

将 `src/types/pomodoro.ts` 替换为：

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

- [ ] **步骤 4：添加日期辅助函数**

将 `src/lib/date.ts` 替换为：

```ts
export function getTodayKey(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
```

- [ ] **步骤 5：添加设置校验**

将 `src/lib/settingsValidation.ts` 替换为：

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

- [ ] **步骤 6：运行校验测试并确认通过**

运行：

```bash
npm run test -- src/__tests__/settingsValidation.test.ts
```

预期：PASS。

- [ ] **步骤 7：提交类型和校验**

运行：

```bash
git add src/types/pomodoro.ts src/lib/date.ts src/lib/settingsValidation.ts src/__tests__/settingsValidation.test.ts
git commit -m "feat: add pomodoro types and settings validation"
```

## 任务 3：纯番茄钟阶段切换逻辑

**文件：**

- 创建：`src/lib/pomodoro.ts`
- 创建：`src/__tests__/pomodoro.test.ts`

- [ ] **步骤 1：编写失败的番茄钟逻辑测试**

将 `src/__tests__/pomodoro.test.ts` 替换为：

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

- [ ] **步骤 2：运行番茄钟测试并确认失败**

运行：

```bash
npm run test -- src/__tests__/pomodoro.test.ts
```

预期：FAIL，因为 `src/lib/pomodoro.ts` 尚不存在。

- [ ] **步骤 3：实现纯番茄钟逻辑**

将 `src/lib/pomodoro.ts` 替换为：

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

- [ ] **步骤 4：运行番茄钟测试并确认通过**

运行：

```bash
npm run test -- src/__tests__/pomodoro.test.ts
```

预期：PASS。

- [ ] **步骤 5：运行全部测试**

运行：

```bash
npm run test
```

预期：PASS。

- [ ] **步骤 6：提交番茄钟逻辑**

运行：

```bash
git add src/lib/pomodoro.ts src/__tests__/pomodoro.test.ts
git commit -m "feat: add pomodoro transition logic"
```

## 任务 4：localStorage 持久化

**文件：**

- 创建：`src/lib/storage.ts`
- 创建：`src/__tests__/storage.test.ts`

- [ ] **步骤 1：编写失败的存储测试**

将 `src/__tests__/storage.test.ts` 替换为：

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

- [ ] **步骤 2：运行存储测试并确认失败**

运行：

```bash
npm run test -- src/__tests__/storage.test.ts
```

预期：FAIL，因为 `src/lib/storage.ts` 尚不存在。

- [ ] **步骤 3：实现存储**

将 `src/lib/storage.ts` 替换为：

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

- [ ] **步骤 4：运行存储测试并确认通过**

运行：

```bash
npm run test -- src/__tests__/storage.test.ts
```

预期：PASS。

- [ ] **步骤 5：运行全部测试**

运行：

```bash
npm run test
```

预期：PASS。

- [ ] **步骤 6：提交存储实现**

运行：

```bash
git add src/lib/storage.ts src/__tests__/storage.test.ts
git commit -m "feat: add local storage persistence"
```

## 任务 5：计时器 Hook 和本地状态持久化

**文件：**

- 创建：`src/hooks/useLocalStorageState.ts`
- 创建：`src/hooks/usePomodoroTimer.ts`

- [ ] **步骤 1：添加基于 localStorage 的状态辅助 hook**

将 `src/hooks/useLocalStorageState.ts` 替换为：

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

- [ ] **步骤 2：添加计时器 hook**

将 `src/hooks/usePomodoroTimer.ts` 替换为：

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

- [ ] **步骤 3：通过构建运行类型检查**

运行：

```bash
npm run build
```

预期：PASS。

- [ ] **步骤 4：提交计时器 hook**

运行：

```bash
git add src/hooks/useLocalStorageState.ts src/hooks/usePomodoroTimer.ts
git commit -m "feat: add pomodoro timer hook"
```

## 任务 6：响应式应用 UI

**文件：**

- 创建：`src/components/AppShell.tsx`
- 创建：`src/components/SidebarNav.tsx`
- 创建：`src/components/TimerDisplay.tsx`
- 创建：`src/components/TimerControls.tsx`
- 创建：`src/components/StatCard.tsx`
- 创建：`src/components/SettingsForm.tsx`
- 修改：`src/App.tsx`

- [ ] **步骤 1：添加应用外壳和导航**

将 `src/components/AppShell.tsx` 替换为：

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

将 `src/components/SidebarNav.tsx` 替换为：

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

- [ ] **步骤 2：添加计时显示和控制按钮**

将 `src/components/TimerDisplay.tsx` 替换为：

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

将 `src/components/TimerControls.tsx` 替换为：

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

- [ ] **步骤 3：添加统计和设置组件**

将 `src/components/StatCard.tsx` 替换为：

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

将 `src/components/SettingsForm.tsx` 替换为：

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

- [ ] **步骤 4：在 `App.tsx` 中连接视图**

将 `src/App.tsx` 替换为：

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

- [ ] **步骤 5：构建 UI**

运行：

```bash
npm run build
```

预期：PASS。

- [ ] **步骤 6：提交响应式 UI**

运行：

```bash
git add src/components/AppShell.tsx src/components/SidebarNav.tsx src/components/TimerDisplay.tsx src/components/TimerControls.tsx src/components/StatCard.tsx src/components/SettingsForm.tsx src/App.tsx
git commit -m "feat: add responsive pomodoro interface"
```

## 任务 7：完成弹窗和提示音

**文件：**

- 创建：`src/components/CompletionDialog.tsx`
- 创建：`src/lib/sound.ts`
- 修改：`src/hooks/usePomodoroTimer.ts`
- 修改：`src/App.tsx`

- [ ] **步骤 1：添加生成式提示音**

将 `src/lib/sound.ts` 替换为：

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

- [ ] **步骤 2：添加 Web Audio 的浏览器类型支持**

把以下声明追加到 `src/types/pomodoro.ts`：

```ts
declare global {
  interface Window {
    webkitAudioContext: typeof AudioContext;
  }
}
```

- [ ] **步骤 3：添加完成弹窗组件**

将 `src/components/CompletionDialog.tsx` 替换为：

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

- [ ] **步骤 4：在 hook 中跟踪已完成阶段并播放声音**

修改 `src/hooks/usePomodoroTimer.ts`，让 imports 包含 `TimerPhase` 和 `playAlertSound`：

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

在 `completionDialogOpen` 后添加这个 state：

```ts
const [completedPhaseForDialog, setCompletedPhaseForDialog] =
  useState<TimerPhase>('focus');
```

替换 `completeCurrentPhase` 内最前面的几行：

```ts
const completed = resolveCompletedPhase({
  phase: state.timer.phase,
  completedFocusSessionsInCycle:
    state.timer.completedFocusSessionsInCycle,
  stats: state.stats,
  settings: state.settings,
});
```

替换为：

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

把 `completedPhaseForDialog` 添加到返回对象中：

```ts
completedPhaseForDialog,
```

- [ ] **步骤 5：渲染完成弹窗**

修改 `src/App.tsx`，让 imports 包含：

```tsx
import { CompletionDialog } from './components/CompletionDialog';
```

在 `AppShell` 内、各视图区域之后渲染弹窗：

```tsx
<CompletionDialog
  open={pomodoro.completionDialogOpen}
  completedPhase={pomodoro.completedPhaseForDialog}
  onConfirm={pomodoro.dismissCompletionDialog}
/>
```

- [ ] **步骤 6：集成弹窗和声音后构建**

运行：

```bash
npm run build
```

预期：PASS。

- [ ] **步骤 7：提交弹窗和声音**

运行：

```bash
git add src/lib/sound.ts src/components/CompletionDialog.tsx src/hooks/usePomodoroTimer.ts src/App.tsx src/types/pomodoro.ts
git commit -m "feat: add completion dialog and alert sounds"
```

## 任务 8：README 和手动验收清单

**文件：**

- 创建：`README.md`

- [ ] **步骤 1：创建 README**

将 `README.md` 替换为：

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

- [ ] **步骤 2：运行完整本地验证**

运行：

```bash
npm run test
npm run build
```

预期：两个命令都 PASS。

- [ ] **步骤 3：提交 README**

运行：

```bash
git add README.md
git commit -m "docs: add project README"
```

## 任务 9：浏览器验证

**文件：**

- 没有计划中的文件变更。浏览器验证是验收关卡。

- [ ] **步骤 1：启动开发服务器**

运行：

```bash
npm run dev
```

预期：Vite 打印一个本地 URL，例如 `http://localhost:5173/`。

- [ ] **步骤 2：验证桌面宽度**

在浏览器中打开 Vite URL，并在 Mac 桌面宽度下测试：

```text
Width: 1440
Expected:
- Left navigation is visible.
- Timer view is readable.
- Start, pause, and reset are reachable.
- Stats and Settings navigation works.
```

- [ ] **步骤 3：验证 iPad 宽度**

使用浏览器响应式工具：

```text
Width: 820
Expected:
- Navigation and content remain readable.
- Settings form fields do not overlap.
- Timer display fits inside the viewport.
```

- [ ] **步骤 4：验证 iPhone 宽度**

使用浏览器响应式工具：

```text
Width: 390
Expected:
- Navigation fits in one row or compact stack.
- Timer display does not overflow.
- Buttons are easy to tap.
- Settings inputs fit the screen width.
```

- [ ] **步骤 5：验证持久化**

在浏览器中：

```text
1. Change focus duration to 1.
2. Change short break duration to 1.
3. Start the timer.
4. Refresh the page.
5. Confirm settings and timer state are restored.
```

- [ ] **步骤 6：处理验证失败**

对于每一个失败的检查项，暂停计划执行，并在编辑代码前添加一个带有精确文件路径的聚焦修复任务：

```text
1. Record the failed viewport, action, and observed result.
2. Identify the exact file path responsible for the failure.
3. Add a fix task to this plan before changing source code.
4. Run the fix task, then repeat the browser check that failed.
```

- [ ] **步骤 7：记录验证结果**

如果所有浏览器检查都通过且没有源代码变更，则在最终实施回复中记录这个结果：

```text
Browser verification passed at 1440px, 820px, and 390px widths.
Persistence check passed after refresh.
```

## 任务 10：GitHub 和 Vercel 部署

**文件：**

- 修改：`README.md`

- [ ] **步骤 1：创建 GitHub 公开仓库**

运行：

```bash
gh repo create focus-tomato-app --public --source=. --remote=origin --push
```

预期：GitHub 创建名为 `focus-tomato-app` 的公开仓库，添加 `origin`，并推送 `main`。

- [ ] **步骤 2：连接 Vercel**

使用 GitHub 仓库连接 Vercel：

```text
1. Create a new Vercel project from the GitHub repository `focus-tomato-app`.
2. Keep the framework preset as Vite.
3. Use build command `npm run build`.
4. Use output directory `dist`.
5. Deploy the project.
```

- [ ] **步骤 3：验证生产部署**

打开 Vercel 生产环境 URL 并检查：

```text
- App loads without a blank screen.
- Timer view appears.
- Navigation works.
- Settings view opens.
- Stats view opens.
```

- [ ] **步骤 4：更新 README 生产环境 URL**

替换 README 中这一行：

```md
Production URL: Not deployed yet.
```

替换为 Vercel 显示的生产环境 URL。

- [ ] **步骤 5：提交部署文档**

运行：

```bash
git add README.md
git commit -m "docs: add production deployment URL"
git push
```

- [ ] **步骤 6：最终验证**

运行：

```bash
npm run test
npm run build
git status --short
```

预期：

```text
npm run test: PASS
npm run build: PASS
git status --short: no tracked changes
```

## 计划自检

- Spec 覆盖：产品范围、三个视图、React + TypeScript + Vite、Tailwind、`useState` 和 `useEffect`、Vitest 测试、localStorage 持久化、声音设置、完成弹窗行为、响应式布局、README、GitHub 和 Vercel 都由任务 1-10 覆盖。
- 占位符扫描：计划中没有刻意留下未完成的任务标签或推迟实现的表述。
- 类型一致性：共享名称来自 `src/types/pomodoro.ts`；后续任务使用相同的 `TimerPhase`、`PomodoroSettings`、`TodayStats`、`TimerSnapshot`、`ViewKey` 和 `SoundKey` 名称。
