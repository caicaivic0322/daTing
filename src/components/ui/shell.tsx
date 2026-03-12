import type { ReactNode } from "react";

type ShellProps = {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
  aside?: ReactNode;
};

export function Shell({ eyebrow, title, description, children, aside }: ShellProps) {
  return (
    <div className="min-h-screen bg-sand text-ink">
      <div className="mx-auto grid min-h-screen max-w-7xl gap-4 px-3 py-3 sm:px-6 sm:py-6 lg:grid-cols-[1.08fr_0.92fr] lg:gap-6 lg:px-10 lg:py-10">
        <main className="relative flex flex-col justify-between overflow-hidden rounded-[1.7rem] border border-[color:var(--line)] bg-[rgba(246,241,234,0.92)] p-5 shadow-panel sm:rounded-[2rem] sm:p-8">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-[radial-gradient(circle_at_top,_rgba(158,95,68,0.1),_transparent_72%)]" />
          <header className="relative space-y-3 border-b border-[color:var(--line)] pb-6 sm:space-y-4 sm:pb-8">
            <p className="font-body text-[11px] uppercase tracking-[0.42em] text-ember/90">{eyebrow}</p>
            <div className="space-y-2 sm:space-y-3">
              <h1 className="max-w-2xl font-display text-[clamp(2rem,7vw,4.2rem)] leading-[1.02] tracking-[-0.02em] text-[color:var(--ink-soft)]">
                {title}
              </h1>
              <p className="max-w-lg font-body text-sm leading-6 text-[color:rgba(35,31,27,0.62)]">{description}</p>
            </div>
          </header>
          <div className="relative pt-8">{children}</div>
        </main>
        <aside className="flex flex-col gap-4 rounded-[1.7rem] border border-[rgba(255,255,255,0.38)] bg-[linear-gradient(180deg,rgba(112,92,78,0.96)_0%,rgba(63,52,46,0.98)_100%)] p-5 text-sand shadow-panel sm:rounded-[2rem] sm:gap-6 sm:p-8">
          {aside}
        </aside>
      </div>
    </div>
  );
}
