import { Clock } from "lucide-react";

function TimelineView() {
  return (
    <div className="flex flex-col gap-5 lg:gap-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-[var(--text)] sm:text-3xl">
          Timeline View
        </h1>
        <p className="mt-1.5 text-sm font-semibold text-[var(--text-muted)]">
          Home <span className="text-[var(--text-soft)]">&gt;</span> Academic Calendar <span className="text-[var(--text-soft)]">&gt;</span> Timeline View
        </p>
      </header>

      <div className="rounded-[var(--radius-lg)] border border-[var(--border-soft)] bg-[var(--card-bg)] p-10 shadow-[var(--shadow-card)] backdrop-blur-[18px]">
        <div className="flex flex-col items-center justify-center gap-4 text-center">
          <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-[var(--primary-soft)] text-[var(--primary-dark)]">
            <Clock className="h-8 w-8" />
          </div>
          <h2 className="text-xl font-bold text-[var(--text)]">Coming Soon</h2>
          <p className="max-w-lg text-sm text-[var(--text-muted)]">
            Timeline view is under development. Check back soon!
          </p>
          <span className="inline-flex rounded-full bg-[var(--info-soft)] px-3 py-1 text-xs font-bold text-[var(--info)]">
            In Development
          </span>
        </div>
      </div>
    </div>
  );
}

export default TimelineView;
