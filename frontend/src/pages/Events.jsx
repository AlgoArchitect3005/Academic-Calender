import { useMemo, useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import {
  Search,
  ChevronDown,
  Pencil,
  Trash2,
  Plus,
  ChevronLeft,
  ChevronRight,
  X,
  AlertTriangle,
} from "lucide-react";
import { useEvents } from "../context/EventsContext";
import EmptyState from "../components/ui/EmptyState";

const API_BASE = import.meta.env.VITE_API_BASE_URL;

const TYPE_OPTIONS = [
  "All Types",
  "Exam",
  "Workshop",
  "Deadline",
  "Holiday",
  "Seminar",
  "Event",
];

const STATUS_OPTIONS = ["All Status", "Published", "Draft"];

const DEPARTMENT_OPTIONS = [
  "All Departments",
  "CSE",
  "IT",
  "Mechanical",
  "Civil",
  "Electronics",
];

const typeBadgeClass = {
  Exam: "bg-[var(--event-exam-bg)] text-[var(--event-exam)]",
  Workshop: "bg-[var(--event-workshop-bg)] text-[var(--event-workshop)]",
  Deadline: "bg-[var(--event-deadline-bg)] text-[#c87808]",
  Holiday: "bg-[var(--event-holiday-bg)] text-[var(--event-holiday)]",
  Seminar: "bg-[var(--event-seminar-bg)] text-[var(--event-seminar)]",
  Event: "bg-[var(--event-general-bg)] text-[var(--primary-dark)]",
};

function TypeBadge({ type }) {
  return (
    <span
      className={[
        "inline-flex min-h-[26px] items-center rounded-[7px] px-2.5 text-xs font-extrabold",
        typeBadgeClass[type] ?? "bg-[var(--gray-soft)] text-[var(--gray)]",
      ].join(" ")}
    >
      {type}
    </span>
  );
}

function StatusBadge({ status }) {
  const isPublished = status === "Published";
  return (
    <span
      className={[
        "inline-flex min-h-[26px] items-center rounded-[7px] px-2.5 text-xs font-extrabold",
        isPublished
          ? "bg-[var(--success-soft)] text-[#16a34a]"
          : "bg-[var(--gray-soft)] text-[var(--text-muted)]",
      ].join(" ")}
    >
      {status}
    </span>
  );
}

function SelectField({ label, value, onChange, options }) {
  return (
    <label className="relative min-w-[140px] flex-1 sm:flex-none sm:min-w-[160px]">
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full appearance-none rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface-solid)] py-2.5 pl-3.5 pr-9 text-sm font-semibold text-[var(--text)] outline-none focus:border-[var(--primary)] focus:ring-4 focus:ring-[var(--primary-soft)]"
      >
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-soft)]" />
    </label>
  );
}

function Events() {
  const navigate = useNavigate();
  const { events, deleteEvent, fetchEvents } = useEvents();
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("All Types");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [departmentFilter, setDepartmentFilter] = useState("All Departments");
  const [currentPage, setCurrentPage] = useState(1);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState(null);
  const PAGE_SIZE = 10;

  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      const matchesSearch =
        search.trim() === "" ||
        event.title.toLowerCase().includes(search.toLowerCase()) ||
        event.department.toLowerCase().includes(search.toLowerCase());
      const matchesType =
        typeFilter === "All Types" || event.type === typeFilter;
      const matchesStatus =
        statusFilter === "All Status" || event.status === statusFilter;
      const matchesDept =
        departmentFilter === "All Departments" ||
        event.department === departmentFilter;
      return matchesSearch && matchesType && matchesStatus && matchesDept;
    });
  }, [search, typeFilter, statusFilter, departmentFilter, events]);

  const TOTAL_EVENTS = filteredEvents.length;
  const TOTAL_PAGES = Math.ceil(TOTAL_EVENTS / PAGE_SIZE) || 1;

  const paginatedEvents = useMemo(() => {
    const startIndex = (currentPage - 1) * PAGE_SIZE;
    return filteredEvents.slice(startIndex, startIndex + PAGE_SIZE);
  }, [filteredEvents, currentPage]);

  const clearFilters = () => {
    setSearch("");
    setTypeFilter("All Types");
    setStatusFilter("All Status");
    setDepartmentFilter("All Departments");
    setCurrentPage(1);
  };

  const handleDeleteClick = (eventId) => {
    setShowDeleteModal(true);
    setDeleteTargetId(eventId);
  };

  const handleDeleteConfirm = () => {
    if (deleteTargetId) {
      deleteEvent(deleteTargetId);
    }
    setShowDeleteModal(false);
    setDeleteTargetId(null);
  };

  const handleDeleteCancel = () => {
    setShowDeleteModal(false);
    setDeleteTargetId(null);
  };

  const handleDelete = async (eventId) => {
    if (!window.confirm("Are you sure you want to delete this event?")) return;
    try {
      await axios.delete(`${API_BASE}/api/calendar-events/${eventId}`);
      await fetchEvents();
    } catch (err) {
      console.error("Delete error:", err);
    }
  };

  const pageNumbers = useMemo(() => {
    if (TOTAL_PAGES <= 5) {
      return Array.from({ length: TOTAL_PAGES }, (_, i) => i + 1);
    }
    if (currentPage <= 3) return [1, 2, 3, 4, "ellipsis", TOTAL_PAGES];
    if (currentPage >= TOTAL_PAGES - 2) {
      return [
        1,
        "ellipsis",
        TOTAL_PAGES - 3,
        TOTAL_PAGES - 2,
        TOTAL_PAGES - 1,
        TOTAL_PAGES,
      ];
    }
    return [
      1,
      "ellipsis",
      currentPage - 1,
      currentPage,
      currentPage + 1,
      "ellipsis",
      TOTAL_PAGES,
    ];
  }, [currentPage, TOTAL_PAGES]);

  const showingFrom = TOTAL_EVENTS > 0 ? (currentPage - 1) * PAGE_SIZE + 1 : 0;
  const showingTo = Math.min(currentPage * PAGE_SIZE, TOTAL_EVENTS);

  return (
    <div className="flex flex-col gap-5 lg:gap-6">
      {/* Page header */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text)] sm:text-3xl">
            All Events
          </h1>
          <p className="mt-1.5 text-sm font-semibold text-[var(--text-muted)]">
            Home <span className="text-[var(--text-soft)]">&gt;</span> All Events
          </p>
        </div>
        <Link
          to="/events/create"
          className="btn-primary-gradient w-full shrink-0 sm:w-auto"
        >
          <Plus className="h-[18px] w-[18px]" strokeWidth={2.5} />
          Add Event
        </Link>
      </header>

      {/* Filter bar */}
      <section className="rounded-[var(--radius-lg)] border border-[var(--border-soft)] bg-[var(--card-bg)] p-4 shadow-[var(--shadow-card)] backdrop-blur-[18px] sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-center">
          <label className="relative min-w-0 flex-1 lg:min-w-[220px] lg:max-w-sm">
            <span className="sr-only">Search events</span>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-soft)]" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search events..."
              className="w-full rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface-solid)] py-2.5 pl-10 pr-3.5 text-sm font-medium text-[var(--text)] outline-none placeholder:text-[var(--text-soft)] focus:border-[var(--primary)] focus:ring-4 focus:ring-[var(--primary-soft)]"
            />
          </label>

          <SelectField
            label="Event type"
            value={typeFilter}
            onChange={(v) => {
              setTypeFilter(v);
              setCurrentPage(1);
            }}
            options={TYPE_OPTIONS}
          />

          <SelectField
            label="Status"
            value={statusFilter}
            onChange={(v) => {
              setStatusFilter(v);
              setCurrentPage(1);
            }}
            options={STATUS_OPTIONS}
          />

          <SelectField
            label="Department"
            value={departmentFilter}
            onChange={(v) => {
              setDepartmentFilter(v);
              setCurrentPage(1);
            }}
            options={DEPARTMENT_OPTIONS}
          />

          <button
            type="button"
            onClick={clearFilters}
            className="min-h-[44px] rounded-[var(--radius-md)] border border-[var(--border-soft)] bg-[var(--surface-solid)] px-4 text-sm font-bold text-[var(--text-muted)] transition-colors hover:border-[var(--border)] hover:bg-[var(--primary-softer)] hover:text-[var(--primary-dark)]"
          >
            Clear filters
          </button>
        </div>
      </section>

      {/* Events table */}
      <section className="overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border-soft)] bg-[var(--card-bg)] shadow-[var(--shadow-card)] backdrop-blur-[18px]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] border-collapse text-left text-sm">
            <thead>
              <tr className="bg-[var(--surface-muted)] text-[11px] font-extrabold uppercase tracking-wide text-[var(--text-muted)]">
                <th className="w-16 px-4 py-3.5 text-center">Sr. No.</th>
                <th className="px-5 py-3.5 sm:px-6">Event Title</th>
                <th className="px-4 py-3.5">Type</th>
                <th className="px-4 py-3.5">Department</th>
                <th className="px-4 py-3.5">Start Date</th>
                <th className="px-4 py-3.5">End Date</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-5 py-3.5 sm:px-6">Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginatedEvents.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-5 py-12 text-center text-sm font-semibold text-[var(--text-muted)] sm:px-6"
                  >
                    <EmptyState
                      icon="search"
                      heading="No events found on this page"
                      subtext="Try adjusting your filters or navigate to a different page."
                    />
                  </td>
                </tr>
              ) : (
                paginatedEvents.map((event, index) => (
                  <tr
                    key={event.id}
                    className="border-b border-[var(--divider)] transition-colors last:border-b-0 hover:bg-[var(--primary-softer)]/50"
                  >
                    <td className="px-4 py-3.5 text-center text-sm font-bold text-[var(--text-muted)]">
                      {(currentPage - 1) * PAGE_SIZE + index + 1}
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-[var(--text)] sm:px-6">
                      {event.title}
                    </td>
                    <td className="px-4 py-3.5">
                      <TypeBadge type={event.type} />
                    </td>
                    <td className="px-4 py-3.5 text-[var(--text-muted)]">
                      {event.department}
                    </td>
                    <td className="px-4 py-3.5 text-[var(--text-muted)]">
                      {event.start}
                    </td>
                    <td className="px-4 py-3.5 text-[var(--text-muted)]">
                      {event.end}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={event.status} />
                    </td>
                    <td className="px-5 py-3.5 sm:px-6">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          aria-label={`Edit ${event.title}`}
                          onClick={() => navigate(`/events/edit/${event.id}`)}
                          className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border-soft)] bg-[var(--surface-solid)] text-[var(--text-muted)] transition-colors hover:border-[var(--border)] hover:text-[var(--primary-dark)]"
                        >
                          <Pencil className="h-4 w-4" strokeWidth={2} />
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete ${event.title}`}
                          onClick={() => handleDelete(event.id)}
                          className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border-soft)] bg-[var(--surface-solid)] text-[var(--danger)] transition-colors hover:border-[var(--danger-soft)] hover:bg-[var(--danger-soft)]"
                        >
                          <Trash2 className="h-4 w-4" strokeWidth={2} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-col gap-4 border-t border-[var(--divider)] px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p className="text-sm font-semibold text-[var(--text-muted)]">
            Showing {showingFrom}-{showingTo} of {TOTAL_EVENTS} events
          </p>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              aria-label="Previous page"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border-soft)] bg-[var(--surface-solid)] text-[var(--text-muted)] transition-colors hover:border-[var(--border)] hover:text-[var(--primary-dark)] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" strokeWidth={2} />
            </button>

            {pageNumbers.map((page, index) =>
              page === "ellipsis" ? (
                <span
                  key={`ellipsis-${index}`}
                  className="px-1 text-sm font-bold text-[var(--text-soft)]"
                >
                  …
                </span>
              ) : (
                <button
                  key={page}
                  type="button"
                  onClick={() => setCurrentPage(page)}
                  className={[
                    "flex h-9 min-w-[36px] items-center justify-center rounded-[var(--radius-sm)] px-2 text-sm font-bold transition-colors",
                    currentPage === page
                      ? "bg-[var(--primary)] text-white shadow-[var(--shadow-primary)]"
                      : "border border-[var(--border-soft)] bg-[var(--surface-solid)] text-[var(--text-muted)] hover:border-[var(--border)] hover:text-[var(--primary-dark)]",
                  ].join(" ")}
                >
                  {page}
                </button>
              ),
            )}

            <button
              type="button"
              aria-label="Next page"
              disabled={currentPage === TOTAL_PAGES}
              onClick={() => setCurrentPage((p) => Math.min(TOTAL_PAGES, p + 1))}
              className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border-soft)] bg-[var(--surface-solid)] text-[var(--text-muted)] transition-colors hover:border-[var(--border)] hover:text-[var(--primary-dark)] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" strokeWidth={2} />
            </button>
          </div>
        </div>
      </section>

      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="mx-4 max-w-md rounded-[var(--radius-lg)] border border-[var(--border-soft)] bg-[var(--card-bg)] p-6 shadow-[var(--shadow-card)] backdrop-blur-[18px]">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[var(--danger-soft)]">
                <AlertTriangle className="h-6 w-6 text-[var(--danger)]" strokeWidth={2} />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-bold text-[var(--text)]">
                  Delete Event
                </h3>
                <p className="mt-2 text-sm text-[var(--text-muted)]">
                  Are you sure you want to delete this event? This action cannot be
                  undone.
                </p>
              </div>
              <button
                type="button"
                onClick={handleDeleteCancel}
                className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] text-[var(--text-muted)] transition-colors hover:bg-[var(--surface-muted)] hover:text-[var(--text)]"
              >
                <X className="h-5 w-5" strokeWidth={2} />
              </button>
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={handleDeleteCancel}
                className="inline-flex min-h-[40px] items-center justify-center rounded-[var(--radius-md)] border border-[var(--border-soft)] bg-[var(--surface-solid)] px-5 text-sm font-bold text-[var(--text)] shadow-[var(--shadow-soft)] transition-colors hover:border-[var(--border)] hover:bg-[var(--primary-softer)]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                className="inline-flex min-h-[40px] items-center justify-center rounded-[var(--radius-md)] border border-[var(--danger)] bg-[var(--danger)] px-5 text-sm font-bold text-white shadow-[var(--shadow-soft)] transition-colors hover:border-[var(--danger-dark)] hover:bg-[var(--danger-dark)]"
              >
                Delete Event
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Events;
