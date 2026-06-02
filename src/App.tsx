import { useState } from 'react';
import { AppShell } from './components/AppShell';
import { CompletionDialog } from './components/CompletionDialog';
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
            <p className="mt-1 text-sm text-slate-500">
              Focus, rest, and keep today simple.
            </p>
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
            <p className="mt-1 text-sm text-slate-500">
              Only today's focus is tracked.
            </p>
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
            <p className="mt-1 text-sm text-slate-500">
              Defaults are 25, 5, and 15 minutes.
            </p>
          </div>
          <SettingsForm
            settings={pomodoro.settings}
            errors={pomodoro.settingsErrors}
            onChange={pomodoro.updateSettings}
          />
        </section>
      ) : null}

      <CompletionDialog
        open={pomodoro.completionDialogOpen}
        completedPhase={pomodoro.completedPhaseForDialog}
        onConfirm={pomodoro.dismissCompletionDialog}
      />
    </AppShell>
  );
}
