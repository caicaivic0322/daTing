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
      <div className="mx-auto grid min-h-screen max-w-7xl gap-6 px-4 py-4 sm:px-6 sm:py-6 lg:grid-cols-[1.12fr_0.88fr] lg:px-10 lg:py-10">
        <main className="relative flex flex-col justify-between overflow-hidden rounded-[2rem] border border-white/40 bg-[#fffaf4] p-6 shadow-panel sm:p-8">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-[radial-gradient(circle_at_top,_rgba(183,123,95,0.14),_transparent_70%)]" />
          <header className="relative space-y-4 border-b border-black/10 pb-8">
            <p className="font-body text-xs uppercase tracking-[0.35em] text-ember">{eyebrow}</p>
            <div className="space-y-3">
              <h1 className="max-w-2xl font-display text-5xl leading-none sm:text-6xl">{title}</h1>
              <p className="max-w-xl font-body text-sm leading-6 text-black/65 sm:text-base">{description}</p>
            </div>
          </header>
          <div className="relative pt-8">{children}</div>
        </main>
        <aside className="flex flex-col gap-6 rounded-[2rem] border border-white/10 bg-[linear-gradient(180deg,#18211e_0%,#111111_100%)] p-6 text-sand shadow-panel sm:p-8">
          {aside}
        </aside>
      </div>
    </div>
  );
}
