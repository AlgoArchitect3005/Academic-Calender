import { useEffect, useState } from "react";
import axios from "axios";
import Button from "../components/ui/Button";
import { useEvents } from "../context/EventsContext";

const SEMESTER_OPTIONS = ["1", "2", "3", "4", "5", "6", "7", "8"];

// Mapping from backend semester format to display format
const SEMESTER_MAP = {
  FIRST: "1",
  SECOND: "2",
  THIRD: "3",
  FOURTH: "4",
  FIFTH: "5",
  SIXTH: "6",
  SEVENTH: "7",
  EIGHTH: "8",
};

// Reverse mapping from display format to backend format
const REVERSE_SEMESTER_MAP = {
  "1": "FIRST",
  "2": "SECOND",
  "3": "THIRD",
  "4": "FOURTH",
  "5": "FIFTH",
  "6": "SIXTH",
  "7": "SEVENTH",
  "8": "EIGHTH",
};

// TODO BACKEND: Fetch courses from API
const COURSES = [
  "",
  "B.Tech",
  "M.Tech",
  "BCA",
  "MCA",
  "B.Sc",
  "M.Sc",
];

// Departments will be loaded from API

const EMPTY_SESSION = {
  id: null,
  title: "",
  course: "",
  departmentId: "",
  session: "",
  semesters: [],
  startDate: "",
  endDate: "",
};

// TODO BACKEND:
// Fetch active session from Java API
// Expected response:
// {
//   id: 1,
//   title: "",
//   course: "",
//   department: "",
//   session: "",
//   semesters: [],
//   startDate: "",
//   endDate: ""
// }

const inputClass =
  "w-full rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface-solid)] px-3.5 py-2.5 text-sm font-medium text-[var(--text)] outline-none transition-colors focus:border-[var(--primary)] focus:ring-4 focus:ring-[var(--primary-soft)]";

const labelClass = "mb-1.5 block text-sm font-bold text-[var(--text)]";

function AcadmicCalenderManagement() {
  const [session, setSession] = useState(EMPTY_SESSION);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);
  const { events } = useEvents();
  const [savedCalendars, setSavedCalendars] = useState([]);
  const [activeCalendarId, setActiveCalendarId] = useState(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [calendarToDelete, setCalendarToDelete] = useState(null);
  const [departments, setDepartments] = useState([]);

  //
  const API_BASE = import.meta.env.VITE_API_BASE_URL;

  // Load departments from API
  useEffect(() => {
    let mounted = true;
    async function fetchDepartments() {
      try {
        const res = await axios.get(`${API_BASE}/api/departments`);
        if (!mounted) return;
        setDepartments(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        setDepartments([]);
      }
    }
    fetchDepartments();
    return () => {
      mounted = false;
    };
  }, []);

  // Load saved calendars on mount
  useEffect(() => {
    let mounted = true;
    async function fetchSaved() {
      try {
        const res = await axios.get(`${API_BASE}/api/academic-calendars`);
        if (!mounted) return;
        const normalized = (Array.isArray(res.data) ? res.data : []).map((c) => ({
          id: c.id,
          title: c.title,
          course: c.course,
          departmentId: c.departmentId ?? c.department ?? "",
          session: c.session,
          semesters: c.semesters ?? [], // keep raw backend semesters
          startDate: c.startDate,
          endDate: c.endDate,
          createdAt: c.createdAt,
        }));
        setSavedCalendars(normalized);
      } catch (err) {
        setSavedCalendars([]);
      }
    }
    fetchSaved();
    return () => {
      mounted = false;
    };
  }, []);

  const handleChange = (field) => (event) => {
    setSession((prev) => ({
      ...prev,
      [field]: event.target.value,
    }));
    setMessage(null);
    setError(null);
  };

  // TODO BACKEND: Fetch calendar statistics
  const calendarStats = {
    totalEvents: events.filter((e) => e.type !== "Holiday").length,
    totalHolidays: events.filter((e) => e.type === "Holiday").length,
    totalExams: events.filter((e) => e.type === "Exam").length,
    availableWorkingDays: 0, // TODO: Calculate based on session dates
  };

  const handleSave = async () => {
    // validation: department is optional
    if (
      !session.title ||
      !session.course ||
      !session.session ||
      session.semesters.length === 0 ||
      !session.startDate ||
      !session.endDate
    ) {
      setError("Please fill out all required session fields before saving.");
      setMessage(null);
      return;
    }

    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      const backendSemesters = session.semesters.map((sem) => REVERSE_SEMESTER_MAP[sem] || sem);

      const academicYear = (() => {
        if (!session.startDate) return "";
        const year = new Date(session.startDate).getFullYear();
        return `${year}-${year + 1}`;
      })();

      const payload = {
        title: session.title,
        academicYear,
        course: session.course,
        session: session.session,
        departmentId: session.departmentId ? Number(session.departmentId) : null,
        semesters: backendSemesters,
        startDate: session.startDate,
        endDate: session.endDate,
      };

      console.log("Payload being sent:", JSON.stringify(payload, null, 2));

      if (session.id) {
        await axios.put(`${API_BASE}/api/academic-calendars/${session.id}`, payload);
      } else {
        await axios.post(`${API_BASE}/api/academic-calendars`, payload);
      }

      // refresh saved calendars
      try {
        const res = await axios.get(`${API_BASE}/api/academic-calendars`);
        const normalized = (Array.isArray(res.data) ? res.data : []).map((c) => ({
          id: c.id,
          title: c.title,
          course: c.course,
          departmentId: c.departmentId ?? c.department ?? "",
          session: c.session,
          semesters: c.semesters ?? [],
          startDate: c.startDate,
          endDate: c.endDate,
          createdAt: c.createdAt,
        }));
        setSavedCalendars(normalized);
      } catch (e) {
        // ignore refresh error
      }

      // reset form
      setSession(EMPTY_SESSION);
      setMessage("Calendar saved successfully.");
    } catch (saveError) {
      console.error("Full error:", saveError?.response?.data);
      console.error("Status:", saveError?.response?.status);
      const errorMsg = saveError?.response?.data?.error
        ?? saveError?.response?.data
        ?? saveError?.message
        ?? "Unable to save calendar. Please try again.";
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  // TODO BACKEND: Active calendar management
  const handleSetActive = (calendarId) => {
    setActiveCalendarId(calendarId);
  };

  const handleView = (calendar) => {
    setSession({
      id: calendar.id ?? null,
      title: calendar.title ?? "",
      course: calendar.course ?? "",
      departmentId: calendar.departmentId ?? calendar.department ?? "",
      session: calendar.session ?? "",
      semesters: (calendar.semesters ?? []).map((s) => SEMESTER_MAP[s] ?? s),
      startDate: calendar.startDate ?? "",
      endDate: calendar.endDate ?? "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleEdit = (calendar) => {
    setSession({
      id: calendar.id ?? null,
      title: calendar.title ?? "",
      course: calendar.course ?? "",
      departmentId: calendar.departmentId ?? calendar.department ?? "",
      session: calendar.session ?? "",
      semesters: (calendar.semesters ?? []).map((s) => SEMESTER_MAP[s] ?? s),
      startDate: calendar.startDate ?? "",
      endDate: calendar.endDate ?? "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDuplicate = (calendar) => {
    const duplicated = {
      ...calendar,
      id: Date.now(),
      title: `${calendar.title} (Copy)`,
      createdAt: new Date().toISOString(),
    };
    setSavedCalendars((prev) => [...prev, duplicated]);
    setMessage("Calendar duplicated successfully.");
  };

  const handleDeleteConfirm = async () => {
    if (!calendarToDelete) return;
    try {
      await axios.delete(`${API_BASE}/api/academic-calendars/${calendarToDelete.id}`);
      // refresh saved calendars
      const res = await axios.get(`${API_BASE}/api/academic-calendars`);
      const normalized = (Array.isArray(res.data) ? res.data : []).map((c) => ({
        id: c.id,
        title: c.title,
        course: c.course,
        departmentId: c.departmentId ?? c.department ?? "",
        session: c.session,
        semesters: c.semesters ?? [],
        startDate: c.startDate,
        endDate: c.endDate,
        createdAt: c.createdAt,
      }));
      setSavedCalendars(normalized);
      if (activeCalendarId === calendarToDelete.id) {
        setActiveCalendarId(null);
      }
      setMessage("Calendar deleted successfully.");
    } catch (err) {
      setError("Unable to delete calendar. Please try again.");
    } finally {
      setShowDeleteDialog(false);
      setCalendarToDelete(null);
    }
  };

  const handleDeleteCancel = () => {
    setShowDeleteDialog(false);
    setCalendarToDelete(null);
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-[var(--radius-lg)] border border-[var(--border-soft)] bg-[var(--card-bg)] p-6 shadow-[var(--shadow-card)] backdrop-blur-[18px]">
          <div className="mb-4">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--primary)]">
              Academic Calendar
            </p>
            <h1 className="mt-2 text-2xl font-bold text-[var(--text)]">Academic Calendar Management</h1>
            <p className="mt-2 max-w-2xl text-sm text-[var(--text-muted)]">
              Create or update the current academic calendar session. The page fetches the active session from the backend and saves it back as a new or existing calendar record.
            </p>
          </div>

          {message && (
            <div className="mb-4 rounded-lg border border-[var(--success-soft)] bg-[var(--success-soft)] px-4 py-3 text-sm text-[var(--success)]">
              {message}
            </div>
          )}
          {error && (
            <div className="mb-4 rounded-lg border border-[var(--danger-soft)] bg-[var(--danger-soft)] px-4 py-3 text-sm text-[var(--danger)]">
              {error}
            </div>
          )}

          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <label htmlFor="title" className={labelClass}>
                Title
              </label>
              <input
                id="title"
                type="text"
                value={session.title}
                onChange={handleChange("title")}
                className={inputClass}
                placeholder="e.g. Fall Semester 2024"
              />
            </div>

            <div>
              <label htmlFor="session" className={labelClass}>
                Session
              </label>
              <input
                id="session"
                type="text"
                value={session.session}
                onChange={handleChange("session")}
                className={inputClass}
                placeholder="e.g. Odd Semester 2026"
              />
            </div>

            <div>
              <label htmlFor="course" className={labelClass}>
                Course
              </label>
              <select
                id="course"
                value={session.course}
                onChange={handleChange("course")}
                className={`${inputClass} appearance-none`}
              >
                {COURSES.map((item) => (
                  <option key={item} value={item}>
                    {item || "Select course"}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="department" className={labelClass}>
                Department
              </label>
              <select
                id="department"
                value={session.departmentId}
                onChange={handleChange("departmentId")}
                className={`${inputClass} appearance-none`}
              >
                <option value="">All Departments</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <label className={labelClass}>
                Applicable Semesters
              </label>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {SEMESTER_OPTIONS.map((sem) => (
                  <label
                    key={sem}
                    className="flex items-center gap-2 rounded-md border border-[var(--border-soft)] bg-[var(--surface-solid)] px-3 py-2 text-sm font-medium transition-colors hover:border-[var(--border)] hover:bg-[var(--primary-softer)] cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={session.semesters.includes(sem)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSession((prev) => ({
                            ...prev,
                            semesters: [...prev.semesters, sem],
                          }));
                        } else {
                          setSession((prev) => ({
                            ...prev,
                            semesters: prev.semesters.filter((s) => s !== sem),
                          }));
                        }
                      }}
                      className="h-4 w-4 rounded border-[var(--border)] text-[var(--primary)] focus:ring-[var(--primary-soft)]"
                    />
                    Semester {sem}
                  </label>
                ))}
              </div>
            </div>

            <div className="md:col-span-2">
              <label className={labelClass}>Date Range</label>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="startDate" className="mb-1.5 block text-sm font-medium text-[var(--text-muted)]">
                    Start Date
                  </label>
                  <input
                    id="startDate"
                    type="date"
                    value={session.startDate}
                    onChange={handleChange("startDate")}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="endDate" className="mb-1.5 block text-sm font-medium text-[var(--text-muted)]">
                    End Date
                  </label>
                  <input
                    id="endDate"
                    type="date"
                    value={session.endDate}
                    onChange={handleChange("endDate")}
                    className={inputClass}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <Button onClick={handleSave} loading={loading} className="w-full sm:w-auto">
              Save Session
            </Button>
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="rounded-[var(--radius-lg)] border border-[var(--border-soft)] bg-[var(--card-bg)] p-6 shadow-[var(--shadow-card)] backdrop-blur-[18px] sticky top-6">
            <h2 className="mb-4 text-base font-bold text-[var(--text)]">Calendar Preview</h2>

            <div className="space-y-4">
              <div>
                <p className="mb-1 text-xs font-semibold text-[var(--text-muted)]">Academic Calendar Name</p>
                <p className="text-sm font-bold text-[var(--text)]">{session.title || "—"}</p>
              </div>

              <div>
                <p className="mb-1 text-xs font-semibold text-[var(--text-muted)]">Session</p>
                <p className="text-sm font-bold text-[var(--text)]">{session.session || "—"}</p>
              </div>

              <div>
                <p className="mb-1 text-xs font-semibold text-[var(--text-muted)]">Course</p>
                <p className="text-sm font-bold text-[var(--text)]">{session.course || "—"}</p>
              </div>

              <div>
                <p className="mb-1 text-xs font-semibold text-[var(--text-muted)]">Department</p>
                <p className="text-sm font-bold text-[var(--text)]">{departments.find(d => d.id === Number(session.departmentId))?.name ?? "All Departments"}</p>
              </div>

              <div>
                <p className="mb-1 text-xs font-semibold text-[var(--text-muted)]">Selected Semesters</p>
                <p className="text-sm font-bold text-[var(--text)]">
                  {session.semesters.length > 0 ? session.semesters.map((s) => `Sem ${s}`).join(", ") : "—"}
                </p>
              </div>

              <div className="border-t border-[var(--divider)] pt-4">
                <p className="mb-3 text-xs font-semibold text-[var(--text-muted)]">Statistics</p>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-xs text-[var(--text-muted)]">Total Events</span>
                    <span className="text-xs font-bold text-[var(--text)]">{calendarStats.totalEvents}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-xs text-[var(--text-muted)]">Total Holidays</span>
                    <span className="text-xs font-bold text-[var(--text)]">{calendarStats.totalHolidays}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-xs text-[var(--text-muted)]">Total Exams</span>
                    <span className="text-xs font-bold text-[var(--text)]">{calendarStats.totalExams}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-xs text-[var(--text-muted)]">Available Working Days</span>
                    <span className="text-xs font-bold text-[var(--text)]">{calendarStats.availableWorkingDays}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* TODO BACKEND: Generate preview from API */}
          </div>
        </div>
      </div>

      <div className="rounded-[var(--radius-lg)] border border-[var(--border-soft)] bg-[var(--card-bg)] p-6 shadow-[var(--shadow-card)] backdrop-blur-[18px]">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-[var(--text)]">Saved Calendars</h2>
            <p className="mt-1 text-sm text-[var(--text-muted)]">
              Total Calendars: {savedCalendars.length}
            </p>
          </div>
        </div>

        {savedCalendars.length === 0 ? (
          <div className="rounded-md border border-dashed border-[var(--border)] bg-[var(--surface-muted)] px-6 py-12 text-center">
            <p className="text-sm font-semibold text-[var(--text-muted)]">No calendars saved yet</p>
            <p className="mt-1 text-xs text-[var(--text-soft)]">Create your first academic calendar above</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[var(--divider)]">
                  <th className="px-4 py-3 text-left text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider">
                    Title
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider">
                    Session
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider">
                    Course
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider">
                    Department
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider">
                    Semesters
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {savedCalendars.map((calendar) => (
                  <tr
                    key={calendar.id}
                    className={`border-b border-[var(--divider)] transition-colors hover:bg-[var(--primary-softer)] ${
                      calendar.id === activeCalendarId ? "bg-[var(--primary-soft)]" : ""
                    }`}
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        {calendar.id === activeCalendarId && (
                          <span className="h-2 w-2 rounded-full bg-[var(--primary)]" />
                        )}
                        <span className="text-sm font-semibold text-[var(--text)]">{calendar.title}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-[var(--text-muted)]">{calendar.session}</td>
                    <td className="px-4 py-3 text-sm text-[var(--text-muted)]">{calendar.course}</td>
                    <td className="px-4 py-3 text-sm text-[var(--text-muted)]">
                      {departments.find((d) => d.id === Number(calendar.departmentId))?.name ?? (calendar.department ?? "All Departments")}
                    </td>
                    <td className="px-4 py-3 text-sm text-[var(--text-muted)]">
                      {(calendar.semesters ?? []).map((s) => `Sem ${SEMESTER_MAP[s] ?? s}`).join(", ")}
                    </td>
                    <td className="px-4 py-3">
                      {(() => {
                        const today = new Date();
                        const start = new Date(calendar.startDate);
                        const end = new Date(calendar.endDate);
                        if (start <= today && end >= today) {
                          return (
                            <span className="inline-flex rounded-full bg-[var(--success-soft)] px-2.5 py-1 text-xs font-bold text-[var(--success)]">
                              Active
                            </span>
                          );
                        }
                        if (start > today) {
                          return (
                            <span className="inline-flex rounded-full bg-[var(--primary-soft)] px-2.5 py-1 text-xs font-bold text-[var(--primary)]">
                              Upcoming
                            </span>
                          );
                        }
                        return (
                          <span className="inline-flex rounded-full bg-[var(--surface-muted)] px-2.5 py-1 text-xs font-bold text-[var(--text-muted)]">
                            Expired
                          </span>
                        );
                      })()}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleView(calendar)}
                          className="rounded-md px-2.5 py-1.5 text-xs font-bold text-[var(--primary)] transition-colors hover:bg-[var(--primary-soft)]"
                          title="View"
                        >
                          View
                        </button>
                        <button
                          onClick={() => handleEdit(calendar)}
                          className="rounded-md px-2.5 py-1.5 text-xs font-bold text-[var(--text)] transition-colors hover:bg-[var(--primary-softer)]"
                          title="Edit"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDuplicate(calendar)}
                          className="rounded-md px-2.5 py-1.5 text-xs font-bold text-[var(--text)] transition-colors hover:bg-[var(--primary-softer)]"
                          title="Duplicate"
                        >
                          Duplicate
                        </button>
                        <button
                          onClick={() => {
                            setCalendarToDelete(calendar);
                            setShowDeleteDialog(true);
                          }}
                          className="rounded-md px-2.5 py-1.5 text-xs font-bold text-[var(--danger)] transition-colors hover:bg-[var(--danger-soft)]"
                          title="Delete"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showDeleteDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-[var(--radius-lg)] border border-[var(--border-soft)] bg-[var(--card-bg)] p-6 shadow-[var(--shadow-card)]">
            <h3 className="mb-2 text-lg font-bold text-[var(--text)]">Delete Calendar</h3>
            <p className="mb-6 text-sm text-[var(--text-muted)]">
              Are you sure you want to delete "{calendarToDelete?.title}"? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={handleDeleteCancel}
                className="rounded-md border border-[var(--border-soft)] bg-[var(--surface-solid)] px-4 py-2 text-sm font-bold text-[var(--text)] transition-colors hover:border-[var(--border)] hover:bg-[var(--primary-softer)]"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteConfirm}
                className="rounded-md bg-[var(--danger)] px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-[var(--danger-dark)]"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AcadmicCalenderManagement;
