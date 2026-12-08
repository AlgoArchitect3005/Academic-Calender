import { useMemo } from "react";

const WEEKDAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const HOURS = [9, 10, 11, 12, 13, 14, 15, 16, 17, 18];

const COL_START_CLASSES = [
  "col-start-2",
  "col-start-3",
  "col-start-4",
  "col-start-5",
  "col-start-6",
  "col-start-7",
  "col-start-8",
];

const ROW_START_CLASSES = {
  3: "row-start-3",
  4: "row-start-4",
  5: "row-start-5",
  6: "row-start-6",
  7: "row-start-7",
  8: "row-start-8",
  9: "row-start-9",
  10: "row-start-10",
  11: "row-start-11",
  12: "row-start-12",
};

const ROW_SPAN_CLASSES = {
  1: "row-span-1",
  2: "row-span-2",
  3: "row-span-3",
  4: "row-span-4",
};

const eventBlockStyles = {
  Exam: "border-l-[var(--event-exam)] bg-[var(--event-exam-bg)] text-[var(--event-exam)]",
  Workshop:
    "border-l-[var(--event-workshop)] bg-[var(--event-workshop-bg)] text-[var(--event-workshop)]",
  Deadline:
    "border-l-[var(--event-deadline)] bg-[var(--event-deadline-bg)] text-[#c87808]",
  Holiday:
    "border-l-[var(--event-holiday)] bg-[var(--event-holiday-bg)] text-[var(--event-holiday)]",
  Seminar:
    "border-l-[var(--event-seminar)] bg-[var(--event-seminar-bg)] text-[var(--event-seminar)]",
  Event:
    "border-l-[var(--event-general)] bg-[var(--event-general-bg)] text-[var(--primary-dark)]",
};

function formatHourLabel(hour) {
  if (hour === 12) return "12 PM";
  if (hour > 12) return `${hour - 12} PM`;
  return `${hour} AM`;
}

function isSameDay(a, b) {
  return a.year === b.year && a.month === b.month && a.day === b.day;
}

function WeekView({ weekDays, today, timedEvents, allDayEvents }) {
  const timedByDay = useMemo(() => {
    const map = new Map();
    weekDays.forEach((day, index) => {
      map.set(
        index,
        timedEvents.filter((e) => isSameDay(e, day)),
      );
    });
    return map;
  }, [weekDays, timedEvents]);

  const allDayByDay = useMemo(() => {
    const map = new Map();
    weekDays.forEach((day, index) => {
      map.set(
        index,
        allDayEvents.filter((e) => isSameDay(e, day)),
      );
    });
    return map;
  }, [weekDays, allDayEvents]);

  return (
    <section className="overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border-soft)] bg-[var(--card-bg)] shadow-[var(--shadow-card)] backdrop-blur-[18px]">
      <div className="overflow-x-auto">
        <div className="grid min-w-[720px] grid-cols-[52px_repeat(7,minmax(0,1fr))] grid-rows-[auto_auto_repeat(10,2.5rem)]">
          {/* Header row */}
          <div className="border-b border-r border-[var(--divider)] bg-[var(--surface-muted)]" />
          {weekDays.map((day, index) => {
            const isToday = isSameDay(day, today);
            return (
              <div
                key={`head-${day.year}-${day.month}-${day.day}`}
                className={[
                  "border-b border-r border-[var(--divider)] px-1 py-2 text-center last:border-r-0",
                  isToday ? "bg-[var(--primary-soft)]" : "bg-[var(--surface-muted)]",
                ].join(" ")}
              >
                <p
                  className={[
                    "text-[10px] font-extrabold uppercase tracking-wide",
                    isToday ? "text-[var(--primary-dark)]" : "text-[var(--text-muted)]",
                  ].join(" ")}
                >
                  {WEEKDAY_LABELS[index]}
                </p>
                <p
                  className={[
                    "mt-0.5 text-sm font-bold",
                    isToday
                      ? "mx-auto inline-flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-[var(--primary)] to-[var(--primary-dark)] text-white shadow-[var(--shadow-primary)]"
                      : "text-[var(--text)]",
                  ].join(" ")}
                >
                  {day.day}
                </p>
              </div>
            );
          })}

          {/* All-day row */}
          <div className="flex items-center justify-end border-b border-r border-[var(--divider)] px-1 py-1 text-[9px] font-bold text-[var(--text-soft)]">
            All day
          </div>
          {weekDays.map((day, index) => {
            const isToday = isSameDay(day, today);
            const events = allDayByDay.get(index) ?? [];
            return (
              <div
                key={`allday-${day.year}-${day.month}-${day.day}`}
                className={[
                  "min-h-[36px] border-b border-r border-[var(--divider)] p-1 last:border-r-0",
                  isToday ? "bg-[var(--primary-softer)]/50" : "bg-[var(--surface-solid)]",
                ].join(" ")}
              >
                <div className="flex flex-col gap-0.5">
                  {events.map((event) => (
                    <div
                      key={event.id}
                      className={[
                        "truncate rounded-[5px] border-l-[3px] px-1 py-0.5 text-[9px] font-bold leading-tight",
                        eventBlockStyles[event.type] ??
                          "border-l-[var(--gray)] bg-[var(--gray-soft)] text-[var(--gray)]",
                      ].join(" ")}
                      title={event.title}
                    >
                      {event.title}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}

          {/* Hour rows */}
          {HOURS.map((hour) => (
            <div key={`hour-row-${hour}`} className="contents">
              <div className="flex items-start justify-end border-b border-r border-[var(--divider)] pr-1.5 pt-1 text-[9px] font-semibold text-[var(--text-soft)]">
                {formatHourLabel(hour)}
              </div>
              {weekDays.map((day) => {
                const isToday = isSameDay(day, today);
                return (
                  <div
                    key={`cell-${hour}-${day.year}-${day.month}-${day.day}`}
                    className={[
                      "border-b border-r border-[var(--divider)] last:border-r-0",
                      isToday ? "bg-[var(--primary-softer)]/30" : "bg-[var(--surface-solid)]",
                    ].join(" ")}
                  />
                );
              })}
            </div>
          ))}

          {/* Timed events */}
          {weekDays.map((day, dayIndex) => {
            const events = timedByDay.get(dayIndex) ?? [];
            return events.map((event) => {
              const rowStart = 3 + (event.startHour - 9);
              const placement = [
                COL_START_CLASSES[dayIndex],
                ROW_START_CLASSES[rowStart],
                ROW_SPAN_CLASSES[event.duration] ?? "row-span-2",
              ].join(" ");

              return (
                <div
                  key={event.id}
                  className={[
                    "z-10 m-0.5 flex flex-col justify-start overflow-hidden rounded-[6px] border-l-[3px] px-1.5 py-1 shadow-[var(--shadow-soft)]",
                    eventBlockStyles[event.type] ??
                      "border-l-[var(--gray)] bg-[var(--gray-soft)]",
                    placement,
                  ].join(" ")}
                >
                  <p className="truncate text-[10px] font-bold leading-tight">
                    {event.title}
                  </p>
                  {event.location && (
                    <p className="truncate text-[9px] font-semibold opacity-80">
                      {event.location}
                    </p>
                  )}
                </div>
              );
            });
          })}
        </div>
      </div>
    </section>
  );
}

export default WeekView;
