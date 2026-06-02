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
