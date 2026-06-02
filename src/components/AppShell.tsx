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
