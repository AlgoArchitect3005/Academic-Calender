import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  CalendarDays,
  BookOpen,
  Building2,
  GraduationCap,
  ArrowRight,
  Layers,
} from "lucide-react";

const API_BASE = import.meta.env.VITE_API_BASE_URL;

const SEMESTER_MAP = {
  FIRST: "1", SECOND: "2", THIRD: "3", FOURTH: "4",
  FIFTH: "5", SIXTH: "6", SEVENTH: "7", EIGHTH: "8",
};

function getStatus(startDate, endDate) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const start = new Date(startDate);
  const end = new Date(endDate);
  if (start <= today && end >= today) return "Active";
  if (start > today) return "Upcoming";
  return "Expired";
}

function formatDate(dateStr) {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleDateString("en-IN", {
    day: "2-digit", month: "short", year: "numeric",
  });
}

function capitalizeWords(str) {
  if (!str) return "—";
  return str.replace(/\b\w/g, c => c.toUpperCase());
}

function StatusBadge({ status }) {
  const classes = {
    Active:   "bg-[var(--success-soft)] text-[var(--success)]",
    Upcoming: "bg-[var(--info-soft)] text-[var(--info)]",
    Expired:  "bg-[var(--gray-soft)] text-[var(--text-muted)]",
  };
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold ${classes[status]}`}>
      {status}
    </span>
  );
}

// Calendar Card
function CalendarCard({ calendar, totalEvents }) {
  const navigate = useNavigate();
  const status = getStatus(calendar.startDate, calendar.endDate);
  const semesters = (calendar.semesters ?? [])
    .map(s => `Sem ${SEMESTER_MAP[s] ?? s}`)
    .join(", ");

  return (
    <div className="rounded-[var(--radius-lg)] border border-[var(--border-soft)] bg-[var(--card-bg)] p-5 shadow-[var(--shadow-card)] backdrop-blur-[18px] flex flex-col gap-4 transition-all hover:border-[var(--border)] hover:shadow-lg">

      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-lg font-bold text-[var(--text)] leading-snug">
          {calendar.title}
        </h3>
        <StatusBadge status={status} />
      </div>

      {/* Details */}
      <ul className="flex flex-col gap-2.5">
        <li className="flex items-center gap-2 text-sm text-[var(--text-muted)]">
          <CalendarDays className="h-4 w-4 shrink-0 text-[var(--text-soft)]" />
          <span className="font-semibold text-[var(--text)]">
            {formatDate(calendar.startDate)} → {formatDate(calendar.endDate)}
          </span>
        </li>

        <li className="flex items-center gap-2 text-sm text-[var(--text-muted)]">
          <BookOpen className="h-4 w-4 shrink-0 text-[var(--text-soft)]" />
          <span>{capitalizeWords(calendar.session)}</span>
        </li>

        <li className="flex items-center gap-2 text-sm text-[var(--text-muted)]">
          <GraduationCap className="h-4 w-4 shrink-0 text-[var(--text-soft)]" />
          <span>{calendar.course || "—"}</span>
        </li>

        <li className="flex items-center gap-2 text-sm text-[var(--text-muted)]">
          <Building2 className="h-4 w-4 shrink-0 text-[var(--text-soft)]" />
          <span>{calendar.departmentName ?? "All Departments"}</span>
        </li>

        {semesters && (
          <li className="flex items-center gap-2 text-sm text-[var(--text-muted)]">
            <Layers className="h-4 w-4 shrink-0 text-[var(--text-soft)]" />
            <span>{semesters}</span>
          </li>
        )}
      </ul>

      {/* Event count — only for active calendar */}
      {status === "Active" && totalEvents !== null && (
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center rounded-full bg-[var(--primary-soft)] px-3 py-1 text-xs font-bold text-[var(--primary-dark)]">
            {totalEvents} {totalEvents === 1 ? "Event" : "Events"}
          </span>
        </div>
      )}

      {/* Footer */}
      <div className="mt-auto pt-2 border-t border-[var(--divider)]">
        <button
          type="button"
          onClick={() => navigate(`/calendar-view/${calendar.id}`)}
          className="flex w-full items-center justify-center gap-2 rounded-[var(--radius-md)] border border-[var(--border-soft)] bg-[var(--surface-solid)] px-4 py-2.5 text-sm font-bold text-[var(--primary)] transition-colors hover:border-[var(--primary)] hover:bg-[var(--primary-soft)]"
        >
          View Calendar
          <ArrowRight className="h-4 w-4" strokeWidth={2.5} />
        </button>
      </div>
    </div>
  );
}

function AllCalendars() {
  const [calendars, setCalendars] = useState([]);
  const [totalEvents, setTotalEvents] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [calRes, statsRes] = await Promise.all([
          axios.get(`${API_BASE}/api/academic-calendars`),
          axios.get(`${API_BASE}/api/dashboard/stats`),
        ]);
        setCalendars(calRes.data);
        setTotalEvents(statsRes.data.totalEvents);
      } catch (err) {
        console.error("Fetch error:", err);
        setError("Failed to load calendars. Please try again.");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="flex flex-col gap-5 lg:gap-6">

      {/* Page Header */}
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-[var(--text)] sm:text-3xl">
          Academic Calendars
        </h1>
        <p className="mt-1.5 text-sm font-semibold text-[var(--text-muted)]">
          Home{" "}
          <span className="text-[var(--text-soft)]">&gt;</span> Academic Calendar{" "}
          <span className="text-[var(--text-soft)]">&gt;</span> All Calendars
        </p>
      </header>

      {/* Loading */}
      {loading && (
        <div className="flex items-center justify-center py-20">
          <p className="text-sm font-semibold text-[var(--text-muted)]">
            Loading calendars...
          </p>
        </div>
      )}

      {/* Error */}
      {error && !loading && (
        <div className="rounded-lg border border-[var(--danger-soft)] bg-[var(--danger-soft)] px-4 py-3 text-sm text-[var(--danger)]">
          {error}
        </div>
      )}

      {/* Empty */}
      {!loading && !error && calendars.length === 0 && (
        <div className="rounded-[var(--radius-lg)] border border-dashed border-[var(--border)] bg-[var(--surface-muted)] px-6 py-16 text-center">
          <CalendarDays className="mx-auto mb-3 h-10 w-10 text-[var(--text-soft)]" />
          <p className="text-sm font-bold text-[var(--text-muted)]">No calendars found</p>
          <p className="mt-1 text-xs text-[var(--text-soft)]">
            Create your first academic calendar to get started
          </p>
        </div>
      )}

      {/* Cards Grid */}
      {!loading && !error && calendars.length > 0 && (
        <>
          <p className="text-sm text-[var(--text-muted)]">
            Total:{" "}
            <span className="font-bold text-[var(--text)]">{calendars.length}</span>{" "}
            calendar{calendars.length !== 1 ? "s" : ""}
          </p>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {calendars.map(calendar => (
              <CalendarCard
                key={calendar.id}
                calendar={calendar}
                totalEvents={totalEvents}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default AllCalendars;