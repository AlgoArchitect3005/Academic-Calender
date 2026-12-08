function StatCard({ label, value, footerText, icon: Icon, iconBgClass, iconColorClass }) {
  return (
    <article className="glass-card flex h-full items-center gap-3.5 p-4 sm:gap-4 sm:p-5">
      <div
        className={[
          "flex h-12 w-12 shrink-0 items-center justify-center rounded-[15px] sm:h-[48px] sm:w-[48px]",
          iconBgClass,
        ].join(" ")}
      >
        <Icon className={["h-6 w-6 sm:h-[22px] sm:w-[22px]", iconColorClass].join(" ")} strokeWidth={2} />
      </div>

      <div className="flex min-w-0 flex-1 flex-col justify-between">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-wide text-[var(--text-muted)] whitespace-nowrap">
            {label}
          </p>
          <p className="mt-1 text-[26px] font-bold leading-none tracking-tight text-[var(--text)] sm:text-[27px]">
            {value}
          </p>
        </div>
        <button
          type="button"
          className="mt-2 text-xs font-bold text-[var(--primary)] transition-colors hover:text-[var(--primary-dark)]"
        >
          {footerText} →
        </button>
      </div>
    </article>
  );
}

export default StatCard;
