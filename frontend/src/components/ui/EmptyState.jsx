import { FileX, Inbox, Search } from "lucide-react";

const emptyStateIcons = {
  default: FileX,
  inbox: Inbox,
  search: Search,
};

function EmptyState({
  icon = "default",
  heading = "No data found",
  subtext = "There are no items to display at the moment.",
  actionButton = null,
  className = "",
}) {
  const Icon = emptyStateIcons[icon] || emptyStateIcons.default;

  return (
    <div
      className={[
        "flex flex-col items-center justify-center py-16 text-center",
        className,
      ].join(" ")}
    >
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[var(--primary-softer)]">
        <Icon className="h-8 w-8 text-[var(--primary)]" strokeWidth={1.5} />
      </div>
      <h3 className="mb-2 text-lg font-bold text-[var(--text)]">{heading}</h3>
      <p className="mb-6 max-w-sm text-sm text-[var(--text-muted)]">{subtext}</p>
      {actionButton}
    </div>
  );
}

export default EmptyState;
