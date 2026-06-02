import type { PomodoroSettings, SoundKey } from '../types/pomodoro';
import { soundOptions } from '../types/pomodoro';

interface SettingsFormProps {
  settings: PomodoroSettings;
  errors: string[];
  onChange: (settings: PomodoroSettings) => void;
}

type NumberSettingKey =
  | 'focusMinutes'
  | 'shortBreakMinutes'
  | 'longBreakMinutes'
  | 'longBreakInterval';

function toPositiveNumber(value: string): number {
  return Number(value);
}

export function SettingsForm({ settings, errors, onChange }: SettingsFormProps) {
  function updateNumber(key: NumberSettingKey, value: string) {
    onChange({
      ...settings,
      [key]: toPositiveNumber(value),
    });
  }

  return (
    <form className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-2">
          <span className="text-sm font-medium text-slate-600">
            Focus minutes
          </span>
          <input
            type="number"
            min="1"
            value={settings.focusMinutes}
            onChange={(event) =>
              updateNumber('focusMinutes', event.target.value)
            }
            className="w-full rounded-md border border-line px-3 py-2"
          />
        </label>
        <label className="space-y-2">
          <span className="text-sm font-medium text-slate-600">
            Short break minutes
          </span>
          <input
            type="number"
            min="1"
            value={settings.shortBreakMinutes}
            onChange={(event) =>
              updateNumber('shortBreakMinutes', event.target.value)
            }
            className="w-full rounded-md border border-line px-3 py-2"
          />
        </label>
        <label className="space-y-2">
          <span className="text-sm font-medium text-slate-600">
            Long break minutes
          </span>
          <input
            type="number"
            min="1"
            value={settings.longBreakMinutes}
            onChange={(event) =>
              updateNumber('longBreakMinutes', event.target.value)
            }
            className="w-full rounded-md border border-line px-3 py-2"
          />
        </label>
        <label className="space-y-2">
          <span className="text-sm font-medium text-slate-600">
            Long break interval
          </span>
          <input
            type="number"
            min="1"
            value={settings.longBreakInterval}
            onChange={(event) =>
              updateNumber('longBreakInterval', event.target.value)
            }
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
          <span className="text-sm font-medium text-slate-700">
            Auto-start next phase
          </span>
        </label>
        <label className="flex items-center gap-3 rounded-md border border-line px-3 py-3">
          <input
            type="checkbox"
            checked={settings.soundEnabled}
            onChange={(event) =>
              onChange({ ...settings, soundEnabled: event.target.checked })
            }
          />
          <span className="text-sm font-medium text-slate-700">
            Sound enabled
          </span>
        </label>
      </div>
      <label className="block space-y-2">
        <span className="text-sm font-medium text-slate-600">Alert sound</span>
        <select
          value={settings.selectedSound}
          onChange={(event) =>
            onChange({
              ...settings,
              selectedSound: event.target.value as SoundKey,
            })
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
