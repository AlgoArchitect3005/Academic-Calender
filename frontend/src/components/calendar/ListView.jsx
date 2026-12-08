import { Clock, ChevronDown, MapPin } from "lucide-react";

const EVENT_FILTER_OPTIONS = ["All Events", "Upcoming", "Past Events"];
const CATEGORY_OPTIONS = [
  "All Categories",
  "Exam",
  "Workshop",
  "Deadline",
  "Holiday",
  "Seminar",
  "Event",
];

const typeBadgeClass = {
  Exam: "bg-[var(--event-exam-bg)] text-[var(--event-exam)]",
  Workshop: "bg-[var(--event-workshop-bg)] text-[var(--event-workshop)]",
  Deadline: "bg-[var(--event-deadline-bg)] text-[#c87808]",
  Holiday: "bg-[var(--event-holiday-bg)] text-[var(--event-holiday)]",
  Seminar: "bg-[var(--event-seminar-bg)] text-[var(--event-seminar)]",
  Event: "bg-[var(--event-general-bg)] text-[var(--primary-dark)]",
};

const MONTH_ABBR = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function ListView({
  groupedEvents,
  eventsFilter,
  onEventsFilterChange,
  categoryFilter,
  onCategoryFilterChange,
}) {
  return (
    <div className="flex flex-col gap-4">
      {/* List filter bar */}
      <section className="flex flex-col gap-3 rounded-[var(--radius-lg)] border border-[var(--border-soft)] bg-[var(--card-bg)] p-4 shadow-[var(--shadow-card)] backdrop-blur-[18px] sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <label className="relative min-w-[160px] flex-1 sm:flex-none">
            <span className="sr-only">Filter events</span>
            <select
              value={eventsFilter}
              onChange={(e) => onEventsFilterChange(e.target.value)}
              className="w-full appearance-none rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface-solid)] py-2.5 pl-3.5 pr-9 text-sm font-semibold text-[var(--text)] outline-none focus:border-[var(--primary)] focus:ring-4 focus:ring-[var(--primary-soft)]"
            >
              {EVENT_FILTER_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-soft)]" />
          </label>

          <label className="relative min-w-[160px] flex-1 sm:flex-none">
            <span className="sr-only">Filter categories</span>
            <select
              value={categoryFilter}
              onChange={(e) => onCategoryFilterChange(e.target.value)}
              className="w-full appearance-none rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface-solid)] py-2.5 pl-3.5 pr-9 text-sm font-semibold text-[var(--text)] outline-none focus:border-[var(--primary)] focus:ring-4 focus:ring-[var(--primary-soft)]"
            >
              {CATEGORY_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-soft)]" />
          </label>
        </div>
      </section>

      {/* Grouped list */}
      <section className="overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border-soft)] bg-[var(--card-bg)] shadow-[var(--shadow-card)] backdrop-blur-[18px]">
        {groupedEvents.length === 0 ? (
          <p className="p-8 text-center text-sm font-semibold text-[var(--text-muted)]">
            No events match the selected filters.
          </p>
        ) : (
          groupedEvents.map(([monthKey, events]) => (
            <div key={monthKey}>
              <h3 className="border-b border-[var(--divider)] bg-[var(--surface-muted)] px-5 py-3 text-sm font-bold text-[var(--text)] sm:px-6">
                {monthKey}
              </h3>
              <ul>
                {events.map((event, index) => (
                  <li
                    key={event.id}
                    className={[
                      "flex flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center sm:gap-6 sm:px-6 sm:py-5",
                      index < events.length - 1
                        ? "border-b border-[var(--divider)]"
                        : "",
                    ].join(" ")}
                  >
                    <div className="flex shrink-0 items-center gap-3 sm:w-[72px] sm:flex-col sm:items-start sm:gap-0">
                      <span className="text-3xl font-bold leading-none text-[var(--text)]">
                        {event.day}
                      </span>
                      <span className="text-sm font-extrabold uppercase tracking-wide text-[var(--text-muted)]">
                        {MONTH_ABBR[event.month]}
                      </span>
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-base font-bold text-[var(--text)]">
                        {event.title}
                      </p>
                      <p className="mt-0.5 text-sm text-[var(--text-muted)]">
                        {event.department}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold text-[var(--text-muted)]">
                        <span className="flex items-center gap-1.5">
                          <Clock className="h-3.5 w-3.5 shrink-0 text-[var(--text-soft)]" />
                          {event.time}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5 shrink-0 text-[var(--text-soft)]" />
                          {event.location}
                        </span>
                      </div>
                    </div>

                    <span
                      className={[
                        "inline-flex min-h-[26px] w-fit shrink-0 items-center self-start rounded-[7px] px-2.5 text-xs font-extrabold sm:self-center",
                        typeBadgeClass[event.type] ??
                          "bg-[var(--gray-soft)] text-[var(--gray)]",
                      ].join(" ")}
                    >
                      {event.type}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))
        )}
      </section>
    </div>
  );
}

export default ListView;
