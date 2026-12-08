import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import axios from "axios";
const API_BASE = import.meta.env.VITE_API_BASE_URL;
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import WeekView from "../components/calendar/WeekView";
import ListView from "../components/calendar/ListView";
import { useEvents } from "../context/EventsContext";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const FILTERS = ["All", "Exam", "Workshop", "Deadline", "Holiday", "Seminar", "Event"];
const VIEWS = ["Month", "Week", "List"];

const eventTypeStyles = {
  Exam: {
    chip: "bg-[var(--event-exam-bg)] text-[var(--event-exam)]",
    dot: "bg-[var(--event-exam)]",
  },
  Workshop: {
    chip: "bg-[var(--event-workshop-bg)] text-[var(--event-workshop)]",
    dot: "bg-[var(--event-workshop)]",
  },
  Deadline: {
    chip: "bg-[var(--event-deadline-bg)] text-[#c87808]",
    dot: "bg-[var(--event-deadline)]",
  },
  Holiday: {
    chip: "bg-[var(--event-holiday-bg)] text-[var(--event-holiday)]",
    dot: "bg-[var(--event-holiday)]",
  },
  Seminar: {
    chip: "bg-[var(--event-seminar-bg)] text-[var(--event-seminar)]",
    dot: "bg-[var(--event-seminar)]",
  },
  Event: {
    chip: "bg-[var(--event-general-bg)] text-[var(--primary-dark)]",
    dot: "bg-[var(--event-general)]",
  },
};

const LEGEND_ITEMS = [
  { label: "Exam", type: "Exam" },
  { label: "Workshop", type: "Workshop" },
  { label: "Deadline", type: "Deadline" },
  { label: "Holiday", type: "Holiday" },
  { label: "Seminar", type: "Seminar" },
  { label: "Event", type: "Event" },
];

function parseDate(dateStr) {
  const date = new Date(dateStr);
  return {
    year: date.getFullYear(),
    month: date.getMonth(),
    day: date.getDate(),
  };
}

function convertToCalendarEvent(event) {
  const startDate = parseDate(event.start);
  const endDate = event.end ? parseDate(event.end) : startDate;

  // Expand multi-day events across their date range
  const events = [];
  const current = new Date(startDate.year, startDate.month, startDate.day);
  const end = new Date(endDate.year, endDate.month, endDate.day);

  while (current <= end) {
    events.push({
      id: event.id,
      year: current.getFullYear(),
      month: current.getMonth(),
      day: current.getDate(),
      type: event.type,
      title: event.title,
      department: event.department,
      location: event.location,
      startHour: event.startHour,
      duration: event.duration,
      time: event.time,
      eventStart: event.start,
      eventEnd: event.end,
    });
    current.setDate(current.getDate() + 1);
  }

  return events;
}

function normalizeMonth(year, month) {
  const date = new Date(year, month, 1);
  return { year: date.getFullYear(), month: date.getMonth() };
}

function addDays(date, days) {
  const next = new Date(date.year, date.month, date.day + days);
  return {
    year: next.getFullYear(),
    month: next.getMonth(),
    day: next.getDate(),
  };
}

function getMondayOfWeek(date) {
  const d = new Date(date.year, date.month, date.day);
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return {
    year: d.getFullYear(),
    month: d.getMonth(),
    day: d.getDate(),
  };
}

function getWeekDays(monday) {
  return Array.from({ length: 7 }, (_, index) => addDays(monday, index));
}

function getCalendarDays(year, month) {
  const firstDay = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const startPadding = firstDay.getDay();
  const prevMonthDate = normalizeMonth(year, month - 1);
  const prevMonthDays = new Date(prevMonthDate.year, prevMonthDate.month + 1, 0).getDate();
  const nextMonthDate = normalizeMonth(year, month + 1);

  const days = [];

  for (let i = startPadding - 1; i >= 0; i -= 1) {
    days.push({
      day: prevMonthDays - i,
      month: prevMonthDate.month,
      year: prevMonthDate.year,
      isCurrentMonth: false,
    });
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    days.push({ day, month, year, isCurrentMonth: true });
  }

  let nextDay = 1;
  while (days.length % 7 !== 0) {
    days.push({
      day: nextDay,
      month: nextMonthDate.month,
      year: nextMonthDate.year,
      isCurrentMonth: false,
    });
    nextDay += 1;
  }

  return days;
}

function isSameDay(a, b) {
  return a.year === b.year && a.month === b.month && a.day === b.day;
}

function formatMonthYear(year, month) {
  return new Date(year, month, 1).toLocaleString("en-US", {
    month: "long",
    year: "numeric",
  });
}

function formatWeekRange(weekDays) {
  const first = weekDays[0];
  const last = weekDays[6];
  const start = new Date(first.year, first.month, first.day).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
  });
  const end = new Date(last.year, last.month, last.day).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  return `${start} – ${end}`;
}

function Calendar() {
  const today = useMemo(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth(), day: now.getDate() };
  }, []);

  const { events } = useEvents();
  const { calendarId } = useParams();
  const [calendarInfo, setCalendarInfo] = useState(null);
  const [filteredEvents, setFilteredEvents] = useState(null);
  const activeEvents = (calendarId && filteredEvents !== null)
    ? filteredEvents
    : events;

  const capitalizeFirst = (str) => {
    if (!str) return "";
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
  };

  useEffect(() => {
    if (!calendarId) return;
    axios.get(`${API_BASE}/api/academic-calendars/${calendarId}`)
      .then((res) => setCalendarInfo(res.data))
      .catch((err) => console.error("Calendar info error:", err));
  }, [calendarId]);

  useEffect(() => {
    if (!calendarId) return;

    const params = { calendarId: Number(calendarId) };
    if (calendarInfo?.departmentId) {
      params.departmentId = calendarInfo.departmentId;
    }

    console.log("Fetching events for calendarId:", calendarId);
    console.log("Department filter:", calendarInfo?.departmentId);
    console.log("Fetching filtered events with params:", params);

    axios.get(`${API_BASE}/api/calendar-events/filter`, { params })
      .then((res) => {
        const mapped = res.data.map((e) => ({
          id: e.id,
          title: e.title,
          type: capitalizeFirst(e.eventType),
          department: e.departmentName,
          start: e.startDate,
          end: e.endDate,
          status: capitalizeFirst(e.status),
          color: e.eventColor,
          location: e.location,
          startHour: e.startTime
            ? parseInt(e.startTime.split(":")[0], 10)
            : null,
          duration: null,
          time: e.allDay ? "All Day" : (e.startTime ?? null),
        }));
        setFilteredEvents(mapped);
        console.log("Filtered events loaded:", mapped.length);
      })
      .catch((err) => console.error("Filtered events error:", err));
  }, [calendarId, calendarInfo]);

  const [viewDate, setViewDate] = useState(today);
  const [weekMonday, setWeekMonday] = useState(() => getMondayOfWeek(today));
  const [activeView, setActiveView] = useState("Month");
  const [activeFilter, setActiveFilter] = useState("All");
  const [listEventsFilter, setListEventsFilter] = useState("All Events");
  const [listCategoryFilter, setListCategoryFilter] = useState("All Categories");
  const [selectedDate, setSelectedDate] = useState(today);
  const [isMobilePreviewOpen, setIsMobilePreviewOpen] = useState(false);

  const { year, month } = viewDate;
  const calendarDays = useMemo(() => getCalendarDays(year, month), [year, month]);
  const weekDays = useMemo(() => getWeekDays(weekMonday), [weekMonday]);

  const toolbarLabel = activeView === "Week"
    ? formatWeekRange(weekDays)
    : activeView === "List"
    ? "Events List"
    : formatMonthYear(year, month);

  const calendarEvents = useMemo(() => {
    return activeEvents.flatMap(convertToCalendarEvent);
  }, [activeEvents]);

  const filteredMonthEvents = activeFilter === "All"
    ? calendarEvents
    : calendarEvents.filter((event) => event.type === activeFilter);

  const timedEvents = calendarEvents.filter((event) => event.startHour != null);
  const filteredWeekTimed = activeFilter === "All" ? timedEvents : timedEvents.filter((event) => event.type === activeFilter);

  const allDayEvents = calendarEvents.filter((event) => event.startHour == null);
  const filteredWeekAllDay = activeFilter === "All" ? allDayEvents : allDayEvents.filter((event) => event.type === activeFilter);

  const eventsByDate = useMemo(() => {
    const map = new Map();
    filteredMonthEvents.forEach((event) => {
      const key = `${event.year}-${event.month}-${event.day}`;
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(event);
    });
    return map;
  }, [filteredMonthEvents]);

  const selectedDayEvents = useMemo(() => {
    // TODO BACKEND: Fetch events for selected date
    if (!selectedDate) return [];

    const selectedKey = `${selectedDate.year}-${selectedDate.month}-${selectedDate.day}`;
    const monthDayEvents = eventsByDate.get(selectedKey) ?? [];
    const timedDayEvents = filteredWeekTimed.filter((event) =>
      isSameDay(event, selectedDate),
    );
    const allDayDayEvents = filteredWeekAllDay.filter((event) =>
      isSameDay(event, selectedDate),
    );

    const events = [...monthDayEvents, ...timedDayEvents, ...allDayDayEvents];
    const uniqueEvents = Array.from(
      new Map(events.map((event) => [event.id, event])).values(),
    );

    return uniqueEvents.sort((a, b) => {
      if (a.startHour != null && b.startHour != null) return a.startHour - b.startHour;
      if (a.startHour != null) return -1;
      if (b.startHour != null) return 1;
      return a.title.localeCompare(b.title);
    });
  }, [selectedDate, eventsByDate, filteredWeekTimed, filteredWeekAllDay]);

  const groupedListEvents = useMemo(() => {
    let items = [...calendarEvents];
    if (listCategoryFilter !== "All Categories") {
      items = items.filter((e) => e.type === listCategoryFilter);
    }
    if (listEventsFilter === "Upcoming") {
      items = items.filter(
        (e) => new Date(e.year, e.month, e.day) >= new Date(today.year, today.month, today.day),
      );
    }
    if (listEventsFilter === "Past Events") {
      items = items.filter(
        (e) => new Date(e.year, e.month, e.day) < new Date(today.year, today.month, today.day),
      );
    }

    const groups = new Map();
    items.forEach((event) => {
      const key = formatMonthYear(event.year, event.month);
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(event);
    });

    return Array.from(groups.entries())
      .map(([key, events]) => [
        key,
        [...events].sort(
          (a, b) =>
            new Date(a.year, a.month, a.day) - new Date(b.year, b.month, b.day),
        ),
      ])
      .sort(
        ([, a], [, b]) =>
          new Date(a[0].year, a[0].month, 1) - new Date(b[0].year, b[0].month, 1),
      );
  }, [listEventsFilter, listCategoryFilter, today, calendarEvents]);

  const goToPrevious = () => {
    if (activeView === "Week") {
      setWeekMonday((prev) => addDays(prev, -7));
      return;
    }
    if (activeView === "List") return;
    setViewDate((prev) => normalizeMonth(prev.year, prev.month - 1));
  };

  const goToNext = () => {
    if (activeView === "Week") {
      setWeekMonday((prev) => addDays(prev, 7));
      return;
    }
    if (activeView === "List") return;
    setViewDate((prev) => normalizeMonth(prev.year, prev.month + 1));
  };

  const handleViewChange = (view) => {
    setActiveView(view);
    if (view === "Week") {
      setWeekMonday(getMondayOfWeek({ year, month, day: 18 }));
    }
  };

  return (
    <div className="mx-auto flex w-full flex-col gap-4 lg:gap-5 lg:max-w-[92%] xl:max-w-[90%]">
      <header className="user-select-none">
        <h1 className="text-2xl font-bold tracking-tight text-[var(--text)] sm:text-3xl">
          Academic Calendar
        </h1>
        {calendarInfo && (
          <p className="mt-1 text-sm font-semibold text-[var(--primary)]">
            {calendarInfo.title} • {calendarInfo.departmentName ?? "All Departments"}
          </p>
        )}
        <p className="mt-1.5 text-sm font-semibold text-[var(--text-muted)]">
          Home <span className="text-[var(--text-soft)]">&gt;</span> Academic Calendar
        </p>
      </header>

      <section className="overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border-soft)] bg-[var(--card-bg)] p-4 shadow-[var(--shadow-card)] backdrop-blur-[18px] sm:p-5 user-select-none">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex items-center justify-center gap-3 sm:justify-start">
            <button
              type="button"
              aria-label="Previous period"
              onClick={goToPrevious}
              disabled={activeView === "List"}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-md)] border border-[var(--border-soft)] bg-[var(--surface-solid)] text-[var(--text)] shadow-[var(--shadow-soft)] transition-colors hover:border-[var(--border)] hover:bg-[var(--primary-softer)] disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer user-select-none"
            >
              <ChevronLeft className="h-5 w-5" strokeWidth={2} />
            </button>
            <h2 className="min-w-[160px] text-center text-lg font-bold text-[var(--text)] sm:min-w-[220px] sm:text-xl">
              {toolbarLabel}
            </h2>
            <button
              type="button"
              aria-label="Next period"
              onClick={goToNext}
              disabled={activeView === "List"}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-md)] border border-[var(--border-soft)] bg-[var(--surface-solid)] text-[var(--text)] shadow-[var(--shadow-soft)] transition-colors hover:border-[var(--border)] hover:bg-[var(--primary-softer)] disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer user-select-none"
            >
              <ChevronRight className="h-5 w-5" strokeWidth={2} />
            </button>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-end">
            <div className="flex rounded-[var(--radius-md)] border border-[var(--border-soft)] bg-[var(--surface-solid)] p-1 shadow-[var(--shadow-soft)]">
              {VIEWS.map((view) => (
                <button
                  key={view}
                  type="button"
                  onClick={() => handleViewChange(view)}
                  className={[
                    "min-h-[40px] flex-1 rounded-[10px] px-3 text-sm font-bold transition-colors sm:flex-none sm:px-4 cursor-pointer user-select-none",
                    activeView === view
                      ? "bg-[var(--primary)] text-white shadow-[var(--shadow-primary)]"
                      : "text-[var(--text-muted)] hover:bg-[var(--primary-softer)] hover:text-[var(--primary-dark)]",
                  ].join(" ")}
                >
                  {view}
                </button>
              ))}
            </div>

            <Link to="/events/create" className="btn-primary-gradient w-full sm:w-auto">
              <Plus className="h-[18px] w-[18px]" strokeWidth={2.5} />
              Add Event
            </Link>
          </div>
        </div>
      </section>

      {activeView === "List" ? (
        <ListView
          groupedEvents={groupedListEvents}
          eventsFilter={listEventsFilter}
          onEventsFilterChange={setListEventsFilter}
          categoryFilter={listCategoryFilter}
          onCategoryFilterChange={setListCategoryFilter}
        />
      ) : (
        <div className="grid gap-4 grid-cols-1 lg:grid-cols-[minmax(0,3fr)_minmax(0,1fr)]">
          <div className="space-y-4">
            <section className="overflow-x-auto user-select-none">
              <div className="flex w-max min-w-full gap-2 sm:w-auto sm:flex-wrap">
                {FILTERS.map((filter) => (
                  <button
                    key={filter}
                    type="button"
                    onClick={() => setActiveFilter(filter)}
                    className={[
                      "shrink-0 rounded-full border px-4 py-2 text-sm font-bold transition-colors cursor-pointer user-select-none",
                      activeFilter === filter
                        ? "border-[var(--primary)] bg-[var(--primary)] text-white shadow-[var(--shadow-primary)]"
                        : "border-[var(--border-soft)] bg-[var(--surface-solid)] text-[var(--text-muted)] hover:border-[var(--border)] hover:bg-[var(--primary-softer)] hover:text-[var(--primary-dark)]",
                    ].join(" ")}
                  >
                    {filter}
                  </button>
                ))}
              </div>
            </section>

            {activeView === "Month" && (
              <section className="overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border-soft)] bg-[var(--card-bg)] shadow-[var(--shadow-card)] backdrop-blur-[18px] user-select-none">
                <div className="grid grid-cols-7 bg-[var(--surface-muted)]">
                  {WEEKDAYS.map((day) => (
                    <div
                      key={day}
                      className="border border-[var(--divider)] px-2 py-4 text-center text-[10px] font-extrabold uppercase tracking-wide text-[var(--text-muted)]"
                    >
                      {day}
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-7">
                  {calendarDays.map((cell) => {
                    const key = `${cell.year}-${cell.month}-${cell.day}`;
                    const cellEvents = eventsByDate.get(key) ?? [];
                    const visibleEvents = cellEvents.slice(0, 2);
                    const hiddenCount = cellEvents.length - visibleEvents.length;
                    const isToday = isSameDay(cell, today);
                    const isSelected = selectedDate && isSameDay(cell, selectedDate);

                    return (
                      <div
                        key={`${key}-${cell.isCurrentMonth}`}
                        onClick={() => {
                          setSelectedDate(cell);
                          setIsMobilePreviewOpen(true);
                        }}
                        role="button"
                        tabIndex={0}
                        className={[
                          "flex min-h-[110px] flex-col border border-[var(--divider)] p-2 sm:min-h-[120px] sm:p-2 transition-colors duration-200 cursor-pointer user-select-none",
                          "caret-transparent",
                          cell.isCurrentMonth
                            ? "bg-[var(--surface-solid)]"
                            : "bg-[var(--surface-muted)]/60",
                          !isSelected && "hover:bg-[var(--surface-muted)]/40",
                        ].join(" ")}
                      >
                        <div className="flex justify-end">
                          <span
                            className={[
                              "flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold sm:h-7 sm:w-7 sm:text-[11px]",
                              isSelected
                                ? "bg-[var(--primary)] text-white shadow-[var(--shadow-primary)]"
                                : isToday
                                  ? "border-2 border-[var(--primary)] text-[var(--primary)]"
                                  : cell.isCurrentMonth
                                    ? "text-[var(--text)]"
                                    : "text-[var(--text-soft)]",
                            ].join(" ")}
                          >
                            {cell.day}
                          </span>
                        </div>

                        <div className="flex flex-1 flex-col gap-1 overflow-hidden">
                          {visibleEvents.map((event) => (
                            <span
                              key={event.id}
                              className={[
                                "truncate rounded-[4px] px-2 py-1 text-[9px] font-bold leading-tight sm:text-[10px]",
                                "caret-transparent",
                                eventTypeStyles[event.type]?.chip ??
                                  "bg-[var(--gray-soft)] text-[var(--gray)]",
                              ].join(" ")}
                              title={event.title}
                            >
                              {event.title}
                            </span>
                          ))}
                          {hiddenCount > 0 && (
                            <span className="px-0.5 text-[9px] font-bold text-[var(--primary)] sm:text-[10px] caret-transparent">
                              +{hiddenCount} more
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {activeView === "Week" && (
              <WeekView
                weekDays={weekDays}
                today={today}
                timedEvents={filteredWeekTimed}
                allDayEvents={filteredWeekAllDay}
              />
            )}

            <section className="rounded-[var(--radius-lg)] border border-[var(--border-soft)] bg-[var(--card-bg)] px-4 py-3 shadow-[var(--shadow-card)] backdrop-blur-[18px] sm:px-5 sm:py-4 user-select-none">
              <h3 className="mb-2 text-sm font-bold text-[var(--text)]">Event Legend</h3>
              <ul className="flex flex-wrap gap-x-4 gap-y-2">
                {LEGEND_ITEMS.map(({ label, type }) => (
                  <li
                    key={label}
                    className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-muted)]"
                  >
                    <span
                      className={[
                        "h-2 w-2 shrink-0 rounded-full",
                        eventTypeStyles[type]?.dot ?? "bg-[var(--gray)]",
                      ].join(" ")}
                    />
                    <span className="text-[var(--text)]">{label}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <aside className="hidden md:block">
            <div className="flex flex-col rounded-[var(--radius-lg)] border border-[var(--border-soft)] bg-[var(--card-bg)] shadow-[var(--shadow-card)] backdrop-blur-[18px] lg:sticky lg:top-[calc(var(--navbar-height)+1.5rem)] lg:h-[calc(100vh-var(--navbar-height)-3rem)] max-h-[calc(100vh-var(--navbar-height)-3rem)]">
              <div className="space-y-4 border-b border-[var(--border-soft)] p-5">
                <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--text-muted)]">Selected date</p>
                  <h3 className="mt-2 text-xl font-bold text-[var(--text)]">
                    {selectedDate ? `${selectedDate.day} ${formatMonthYear(selectedDate.year, selectedDate.month)}` : "No date selected"}
                  </h3>
                </div>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto">
                {selectedDayEvents.length === 0 ? (
                  <div className="p-5">
                    <div className="rounded-[var(--radius-md)] border border-dashed border-[var(--border)] bg-[var(--surface-muted)] p-4 text-sm font-semibold text-[var(--text-muted)]">
                      No events scheduled
                    </div>
                  </div>
                ) : (
                  <ul className="space-y-3 p-5">
                  {selectedDayEvents.map((event) => (
                    <li
                      key={event.id}
                      className="rounded-[var(--radius-md)] border border-[var(--border-soft)] bg-[var(--surface-solid)] p-4 shadow-[var(--shadow-soft)]"
                    >
                      <p className="text-sm font-bold text-[var(--text)]">{event.title}</p>
                      <p className="mt-1 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--text-muted)]">
                        {event.type}
                      </p>
                      {event.location && (
                        <p className="mt-2 text-sm text-[var(--text-muted)]">{event.location}</p>
                      )}
                      {event.startHour != null && (
                        <p className="mt-2 text-sm text-[var(--text-muted)]">
                          {`${event.startHour > 12 ? event.startHour - 12 : event.startHour}${event.startHour === 12 ? " PM" : event.startHour > 12 ? " PM" : " AM"}`}
                        </p>
                      )}
                    </li>
                  ))}
                  </ul>
                )}
              </div>
            </div>
          </aside>

          <div className={[
            "fixed inset-0 z-50 md:hidden",
            isMobilePreviewOpen ? "pointer-events-auto" : "pointer-events-none",
          ].join(" ")}>
            <div
              className={[
                "absolute inset-0 bg-black/40 transition-opacity duration-200",
                isMobilePreviewOpen ? "opacity-100" : "opacity-0",
              ].join(" ")}
              onClick={() => setIsMobilePreviewOpen(false)}
            />
            <div
              className={[
                "absolute inset-x-0 bottom-0 mx-auto w-full max-w-xl rounded-t-[22px] border border-[var(--border-soft)] bg-[var(--card-bg)] p-5 shadow-[var(--shadow-card)] backdrop-blur-[18px] transition-transform duration-300 touch-pan-y",
                isMobilePreviewOpen ? "translate-y-0" : "translate-y-full",
              ].join(" ")}
              onClick={(event) => event.stopPropagation()}
              role="dialog"
              aria-modal="true"
            >
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--text-muted)]">Selected date</p>
                  <h3 className="mt-2 text-lg font-bold text-[var(--text)]">
                    {selectedDate ? `${selectedDate.day} ${formatMonthYear(selectedDate.year, selectedDate.month)}` : "No date selected"}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsMobilePreviewOpen(false)}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-soft)] bg-[var(--surface-solid)] text-[var(--text-muted)] transition-colors hover:bg-[var(--surface-muted)] hover:text-[var(--text)]"
                  aria-label="Close preview"
                >
                  ×
                </button>
              </div>

              {selectedDayEvents.length === 0 ? (
                <div className="rounded-[var(--radius-md)] border border-dashed border-[var(--border)] bg-[var(--surface-muted)] p-4 text-sm font-semibold text-[var(--text-muted)]">
                  No events scheduled
                </div>
              ) : (
                <ul className="space-y-4">
                  {selectedDayEvents.map((event) => (
                    <li
                      key={event.id}
                      className="rounded-[var(--radius-md)] border border-[var(--border-soft)] bg-[var(--surface-solid)] p-4 shadow-[var(--shadow-soft)]"
                    >
                      <p className="text-sm font-bold text-[var(--text)]">{event.title}</p>
                      <p className="mt-1 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--text-muted)]">
                        {event.type}
                      </p>
                      {event.location && (
                        <p className="mt-2 text-sm text-[var(--text-muted)]">{event.location}</p>
                      )}
                      {event.startHour != null && (
                        <p className="mt-2 text-sm text-[var(--text-muted)]">
                          {`${event.startHour > 12 ? event.startHour - 12 : event.startHour}${event.startHour === 12 ? " PM" : event.startHour > 12 ? " PM" : " AM"}`}
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Calendar;
