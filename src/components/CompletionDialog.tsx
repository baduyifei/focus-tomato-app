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
