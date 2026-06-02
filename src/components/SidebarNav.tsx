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
        <h1 className="mt-1 text-2xl font-semibold tracking-normal">
          Pomodoro Desk
        </h1>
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
