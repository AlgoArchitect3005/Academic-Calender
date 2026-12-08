const badgeVariants = {
  exam: "bg-[var(--event-exam-bg)] text-[var(--event-exam)]",
  workshop: "bg-[var(--event-workshop-bg)] text-[var(--event-workshop)]",
  deadline: "bg-[var(--event-deadline-bg)] text-[#c87808]",
  holiday: "bg-[var(--event-holiday-bg)] text-[var(--event-holiday)]",
  seminar: "bg-[var(--event-seminar-bg)] text-[var(--event-seminar)]",
  event: "bg-[var(--event-general-bg)] text-[var(--primary-dark)]",
  published: "bg-[var(--success-soft)] text-[#16a34a]",
  draft: "bg-[var(--gray-soft)] text-[var(--text-muted)]",
};

function Badge({ variant = "event", children, className = "" }) {
  const variantClass = badgeVariants[variant] || badgeVariants.event;

  return (
    <span
      className={[
        "inline-flex min-h-[26px] items-center rounded-[7px] px-2.5 text-xs font-extrabold",
        variantClass,
        className,
      ].join(" ")}
    >
      {children}
    </span>
  );
}

export default Badge;
