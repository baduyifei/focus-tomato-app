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
