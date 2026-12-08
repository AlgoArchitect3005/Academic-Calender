import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChevronDown, MapPin, Calendar, Clock } from "lucide-react";
import axios from "axios";
import Toast from "../components/ui/Toast";
import { useEvents } from "../context/EventsContext";

const API_BASE = import.meta.env.VITE_API_BASE_URL;

const EVENT_TYPES = [
  { value: "Exam",     backendValue: "EXAM",     dot: "bg-[var(--event-exam)]",     badge: "bg-[var(--event-exam-bg)] text-[var(--event-exam)]",         border: "border-[var(--event-exam)]" },
  { value: "Workshop", backendValue: "WORKSHOP", dot: "bg-[var(--event-workshop)]", badge: "bg-[var(--event-workshop-bg)] text-[var(--event-workshop)]", border: "border-[var(--event-workshop)]" },
  { value: "Deadline", backendValue: "DEADLINE", dot: "bg-[var(--event-deadline)]", badge: "bg-[var(--event-deadline-bg)] text-[#c87808]",               border: "border-[var(--event-deadline)]" },
  { value: "Holiday",  backendValue: "HOLIDAY",  dot: "bg-[var(--event-holiday)]",  badge: "bg-[var(--event-holiday-bg)] text-[var(--event-holiday)]",   border: "border-[var(--event-holiday)]" },
  { value: "Seminar",  backendValue: "SEMINAR",  dot: "bg-[var(--event-seminar)]",  badge: "bg-[var(--event-seminar-bg)] text-[var(--event-seminar)]",   border: "border-[var(--event-seminar)]" },
  { value: "Event",    backendValue: "EVENT",    dot: "bg-[var(--event-general)]",  badge: "bg-[var(--event-general-bg)] text-[var(--primary-dark)]",    border: "border-[var(--event-general)]" },
];

const SEMESTER_OPTIONS = [
  "FIRST","SECOND","THIRD","FOURTH","FIFTH","SIXTH","SEVENTH","EIGHTH"
];

const VISIBILITY_OPTIONS = [
  { label: "All Students",    value: "ALL_STUDENTS" },
  { label: "Department Only", value: "DEPARTMENT_ONLY" },
];

const inputClass = "w-full rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface-solid)] px-3.5 py-2.5 text-sm font-medium text-[var(--text)] outline-none transition-colors focus:border-[var(--primary)] focus:ring-4 focus:ring-[var(--primary-soft)]";
const labelClass = "mb-1.5 block text-sm font-bold text-[var(--text)]";

function FormCard({ title, children }) {
  return (
    <section className="rounded-[var(--radius-lg)] border border-[var(--border-soft)] bg-[var(--card-bg)] p-5 shadow-[var(--shadow-card)] backdrop-blur-[18px] sm:p-6">
      <h2 className="mb-5 text-base font-bold text-[var(--text)]">{title}</h2>
      {children}
    </section>
  );
}

function SelectField({ label, value, onChange, options, id }) {
  return (
    <div>
      <label htmlFor={id} className={labelClass}>{label}</label>
      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`${inputClass} appearance-none pr-9`}
        >
          {options.map((opt) => (
            <option key={opt.value ?? opt} value={opt.value ?? opt}>
              {opt.label ?? opt}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-soft)]" />
      </div>
    </div>
  );
}

function formatDisplayDate(dateStr) {
  if (!dateStr) return null;
  const date = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" });
}

function formatDisplayTime(timeStr) {
  if (!timeStr || !timeStr.includes(":")) return null;
  const [hours, minutes] = timeStr.split(":").map(Number);
  if (Number.isNaN(hours) || Number.isNaN(minutes)) return null;
  const period = hours >= 12 ? "PM" : "AM";
  const h = hours % 12 || 12;
  return `${h}:${String(minutes).padStart(2, "0")} ${period}`;
}

function CreateEvent() {
  const [title, setTitle]           = useState("");
  const [eventType, setEventType]   = useState("Exam");
  const [departmentId, setDepartmentId] = useState(""); // null = All Departments
  const [departments, setDepartments]   = useState([]);
  const [calendars, setCalendars]       = useState([]);
  const [calendarId, setCalendarId]     = useState("");
  const [semesters, setSemesters]       = useState([]);
  const [description, setDescription]   = useState("");
  const [startDate, setStartDate]       = useState("");
  const [endDate, setEndDate]           = useState("");
  const [startTime, setStartTime]       = useState("");
  const [endTime, setEndTime]           = useState("");
  const [allDay, setAllDay]             = useState(false);
  const [location, setLocation]         = useState("");
  const [organizer, setOrganizer]       = useState("");
  const [visibility, setVisibility]     = useState("ALL_STUDENTS");
  const [loading, setLoading]           = useState(false);
  const [showToast, setShowToast]       = useState(false);
  const [toastMsg, setToastMsg]         = useState("");
  const [toastType, setToastType]       = useState("success");
  const [errors, setErrors]             = useState({});
  const navigate  = useNavigate();
  const { fetchEvents } = useEvents();

  // ── Fetch Departments + Calendars on mount ─────────────
  useEffect(() => {
    axios.get(`${API_BASE}/api/departments`)
      .then(res => setDepartments(res.data))
      .catch(err => console.error("Departments fetch error:", err));

    axios.get(`${API_BASE}/api/academic-calendars`)
      .then(res => {
        setCalendars(res.data);
        if (res.data.length > 0) setCalendarId(res.data[0].id);
      })
      .catch(err => console.error("Calendars fetch error:", err));
  }, []);

  const typeStyle = useMemo(
    () => EVENT_TYPES.find((t) => t.value === eventType) ?? EVENT_TYPES[0],
    [eventType]
  );

  const previewTitle      = title.trim() || "Event title preview";
  const previewDepartment = departmentId
    ? departments.find(d => d.id === Number(departmentId))?.name ?? "Department"
    : "All Departments";
  const previewLocation   = location.trim() || "Location not set";
  const startDisplay      = formatDisplayDate(startDate);
  const endDisplay        = formatDisplayDate(endDate);
  const startTimeDisplay  = formatDisplayTime(startTime);
  const endTimeDisplay    = formatDisplayTime(endTime);

  // ── Semester multi-select toggle ───────────────────────
  const toggleSemester = (sem) => {
    setSemesters(prev =>
      prev.includes(sem) ? prev.filter(s => s !== sem) : [...prev, sem]
    );
  };

  const validateForm = () => {
    const newErrors = {};
    if (!title.trim())  newErrors.title      = "Event title is required";
    if (!eventType)     newErrors.eventType  = "Event type is required";
    if (!startDate)     newErrors.startDate  = "Start date is required";
    if (!endDate)       newErrors.endDate    = "End date is required";
    if (!calendarId)    newErrors.calendarId = "Academic calendar is required";
    if (semesters.length === 0) newErrors.semesters = "Select at least one semester";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // ── Build backend payload ──────────────────────────────
  const buildPayload = (status) => ({
    calendarId:       Number(calendarId),
    title,
    description,
    eventType:        EVENT_TYPES.find(t => t.value === eventType)?.backendValue ?? "EVENT",
    startDate,
    endDate,
    startTime:        allDay ? null : (startTime || null),
    endTime:          allDay ? null : (endTime || null),
    allDay,
    location,
    organizer,
    departmentId:     departmentId ? Number(departmentId) : null,
    semesters,
    visibility,
    status,
    sendNotification: false,
    reminder:         null,
    repeatType:       null,
    tags:             null,
    attachmentUrl:    null,
  });

  // ── Publish ────────────────────────────────────────────
  const handlePublish = async () => {
    if (!validateForm()) return;
    setLoading(true);
    try {
      await axios.post(`${API_BASE}/api/calendar-events`, buildPayload("PUBLISHED"));
      await fetchEvents();
      setToastType("success");
      setToastMsg("Event published successfully!");
      setShowToast(true);
      setTimeout(() => navigate("/events"), 1500);
    } catch (err) {
      console.error("Publish error:", err);
      setToastType("error");
      setToastMsg("Failed to publish event. Try again.");
      setShowToast(true);
    } finally {
      setLoading(false);
    }
  };

  // ── Save as Draft ──────────────────────────────────────
  const handleDraft = async () => {
    if (!validateForm()) return;
    setLoading(true);
    try {
      await axios.post(`${API_BASE}/api/calendar-events`, buildPayload("DRAFT"));
      await fetchEvents();
      setToastType("success");
      setToastMsg("Event saved as draft!");
      setShowToast(true);
      setTimeout(() => navigate("/events"), 1500);
    } catch (err) {
      console.error("Draft error:", err);
      setToastType("error");
      setToastMsg("Failed to save draft. Try again.");
      setShowToast(true);
    } finally {
      setLoading(false);
    }
  };

  const dateRangeText = useMemo(() => {
    if (!startDisplay && !endDisplay) return "Dates will appear here";
    if (startDisplay && endDisplay && startDisplay !== endDisplay) return `${startDisplay} – ${endDisplay}`;
    return startDisplay || endDisplay;
  }, [startDisplay, endDisplay]);

  const timeRangeText = useMemo(() => {
    if (allDay) return "All day";
    if (startTimeDisplay && endTimeDisplay) return `${startTimeDisplay} – ${endTimeDisplay}`;
    if (startTimeDisplay) return startTimeDisplay;
    if (endTimeDisplay) return endTimeDisplay;
    return "Time not set";
  }, [allDay, startTimeDisplay, endTimeDisplay]);

  const isPlaceholder = !title.trim();

  return (
    <div className="flex flex-col gap-5 lg:gap-6">
      {/* Page header */}
      <header className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text)] sm:text-3xl">Create Event</h1>
          <p className="mt-1.5 text-sm font-semibold text-[var(--text-muted)]">
            Home <span className="text-[var(--text-soft)]">&gt;</span> All Events{" "}
            <span className="text-[var(--text-soft)]">&gt;</span> Create Event
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:justify-end">
          <Link
            to="/events"
            className="inline-flex min-h-[44px] items-center justify-center rounded-[var(--radius-md)] border border-[var(--border-soft)] bg-[var(--surface-solid)] px-5 text-sm font-bold text-[var(--text)] shadow-[var(--shadow-soft)] transition-colors hover:border-[var(--border)] hover:bg-[var(--primary-softer)]"
          >
            Cancel
          </Link>
          <button
            type="button"
            onClick={handleDraft}
            disabled={loading}
            className="inline-flex min-h-[44px] items-center justify-center rounded-[var(--radius-md)] border border-[var(--border-soft)] bg-[var(--gray-soft)] px-5 text-sm font-bold text-[var(--text-muted)] transition-colors hover:border-[var(--border)] hover:text-[var(--text)] disabled:opacity-50"
          >
            Save as Draft
          </button>
          <button
            type="button"
            className="btn-primary-gradient disabled:opacity-50"
            onClick={handlePublish}
            disabled={loading}
          >
            {loading ? "Saving..." : "Publish Event"}
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5 lg:items-start">
        {/* Left column */}
        <div className="flex flex-col gap-5 lg:col-span-3 lg:gap-6">

          {/* Basic Information */}
          <FormCard title="Basic Information">
            <div className="flex flex-col gap-4">
              <div>
                <label htmlFor="event-title" className={labelClass}>Event Title</label>
                <input
                  id="event-title" type="text" value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Internal Assessment - I"
                  className={inputClass}
                />
                {errors.title && <p className="mt-1.5 text-xs font-semibold text-[var(--danger)]">{errors.title}</p>}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {/* Event Type */}
                <div>
                  <SelectField
                    id="event-type" label="Event Type"
                    value={eventType} onChange={setEventType}
                    options={EVENT_TYPES.map(t => t.value)}
                  />
                  {errors.eventType && <p className="mt-1.5 text-xs font-semibold text-[var(--danger)]">{errors.eventType}</p>}
                </div>

                {/* Department — API se */}
                <div>
                  <label htmlFor="department" className={labelClass}>Department</label>
                  <div className="relative">
                    <select
                      id="department"
                      value={departmentId}
                      onChange={(e) => setDepartmentId(e.target.value)}
                      className={`${inputClass} appearance-none pr-9`}
                    >
                      <option value="">All Departments</option>
                      {departments.map(d => (
                        <option key={d.id} value={d.id}>{d.name}</option>
                      ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-soft)]" />
                  </div>
                </div>
              </div>

              {/* Academic Calendar — API se */}
              <div>
                <label htmlFor="calendar" className={labelClass}>Academic Calendar</label>
                <div className="relative">
                  <select
                    id="calendar"
                    value={calendarId}
                    onChange={(e) => setCalendarId(e.target.value)}
                    className={`${inputClass} appearance-none pr-9`}
                  >
                    <option value="">Select Calendar</option>
                    {calendars.map(c => (
                      <option key={c.id} value={c.id}>{c.title} — {c.academicYear}</option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-soft)]" />
                </div>
                {errors.calendarId && <p className="mt-1.5 text-xs font-semibold text-[var(--danger)]">{errors.calendarId}</p>}
              </div>

              {/* Semesters — Multi select */}
              <div>
                <label className={labelClass}>Semesters</label>
                <div className="flex flex-wrap gap-2">
                  {SEMESTER_OPTIONS.map(sem => (
                    <button
                      key={sem}
                      type="button"
                      onClick={() => toggleSemester(sem)}
                      className={[
                        "rounded-[var(--radius-md)] border px-3 py-1.5 text-xs font-bold transition-all",
                        semesters.includes(sem)
                          ? "border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--primary-dark)]"
                          : "border-[var(--border-soft)] bg-[var(--surface-solid)] text-[var(--text-muted)] hover:border-[var(--border)]"
                      ].join(" ")}
                    >
                      {sem.charAt(0) + sem.slice(1).toLowerCase()}
                    </button>
                  ))}
                </div>
                {errors.semesters && <p className="mt-1.5 text-xs font-semibold text-[var(--danger)]">{errors.semesters}</p>}
              </div>

              <div>
                <label htmlFor="description" className={labelClass}>Description</label>
                <textarea
                  id="description" rows={4} value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Write event description..."
                  className={`${inputClass} resize-y py-3`}
                />
              </div>
            </div>
          </FormCard>

          {/* Date & Time */}
          <FormCard title="Date & Time">
            <div className="flex flex-col gap-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="start-date" className={labelClass}>Start Date</label>
                  <input id="start-date" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className={inputClass} />
                  {errors.startDate && <p className="mt-1.5 text-xs font-semibold text-[var(--danger)]">{errors.startDate}</p>}
                </div>
                <div>
                  <label htmlFor="end-date" className={labelClass}>End Date</label>
                  <input id="end-date" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className={inputClass} />
                  {errors.endDate && <p className="mt-1.5 text-xs font-semibold text-[var(--danger)]">{errors.endDate}</p>}
                </div>
                {!allDay && (
                  <>
                    <div>
                      <label htmlFor="start-time" className={labelClass}>Start Time</label>
                      <input id="start-time" type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} className={inputClass} />
                    </div>
                    <div>
                      <label htmlFor="end-time" className={labelClass}>End Time</label>
                      <input id="end-time" type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} className={inputClass} />
                    </div>
                  </>
                )}
              </div>

              <div className="flex items-center justify-between rounded-[var(--radius-md)] border border-[var(--border-soft)] bg-[var(--surface-muted)] px-4 py-3">
                <div>
                  <p className="text-sm font-bold text-[var(--text)]">All Day</p>
                  <p className="text-xs text-[var(--text-muted)]">Hide time fields for full-day events</p>
                </div>
                <label className="relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center">
                  <input
                    type="checkbox" className="peer sr-only" checked={allDay}
                    onChange={(e) => { setAllDay(e.target.checked); if (e.target.checked) { setStartTime(""); setEndTime(""); } }}
                  />
                  <span className="absolute inset-0 rounded-full bg-[var(--border)] transition-colors peer-checked:bg-[var(--primary)]" />
                  <span className="absolute left-0.5 top-0.5 h-6 w-6 rounded-full bg-white shadow-[var(--shadow-soft)] transition-transform peer-checked:translate-x-5" />
                </label>
              </div>
            </div>
          </FormCard>

          {/* Location & Visibility */}
          <FormCard title="Location & Visibility">
            <div className="flex flex-col gap-4">
              <div>
                <label htmlFor="location" className={labelClass}>Location</label>
                <input id="location" type="text" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="e.g. Main Auditorium, Block A" className={inputClass} />
              </div>
              <div>
                <label htmlFor="organizer" className={labelClass}>Organizer</label>
                <input id="organizer" type="text" value={organizer} onChange={(e) => setOrganizer(e.target.value)} placeholder="e.g. Examination Cell" className={inputClass} />
              </div>
              <SelectField
                id="visibility" label="Visibility"
                value={visibility} onChange={setVisibility}
                options={VISIBILITY_OPTIONS}
              />
            </div>
          </FormCard>
        </div>

        {/* Right column — same as before, no changes needed */}
        <div className="flex flex-col gap-5 lg:col-span-2 lg:gap-6">
          <div className="lg:sticky lg:top-[calc(var(--navbar-height)+1.25rem)] lg:flex lg:flex-col lg:gap-6">
            <section className="rounded-[var(--radius-lg)] border border-[var(--border-soft)] bg-[var(--card-bg)] p-5 shadow-[var(--shadow-card)] backdrop-blur-[18px] sm:p-6">
              <h2 className="mb-4 text-base font-bold text-[var(--text)]">Event Preview</h2>
              <div className={["rounded-[var(--radius-md)] border p-4 transition-colors", isPlaceholder ? "border-dashed border-[var(--border)] bg-[var(--surface-muted)]" : "border-[var(--border-soft)] bg-[var(--surface-solid)] shadow-[var(--shadow-soft)]"].join(" ")}>
                <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
                  <h3 className={["text-base font-bold leading-snug", isPlaceholder ? "text-[var(--text-soft)]" : "text-[var(--text)]"].join(" ")}>{previewTitle}</h3>
                  <span className={["inline-flex min-h-[26px] shrink-0 items-center rounded-[7px] px-2.5 text-xs font-extrabold", typeStyle.badge].join(" ")}>{eventType}</span>
                </div>
                <p className="mb-3 text-sm font-semibold text-[var(--text-muted)]">{previewDepartment}</p>
                {description.trim() ? (
                  <p className="mb-4 line-clamp-3 text-sm text-[var(--text-muted)]">{description}</p>
                ) : (
                  <p className="mb-4 text-sm italic text-[var(--text-soft)]">Description will appear here</p>
                )}
                <ul className="flex flex-col gap-2.5 text-sm">
                  <li className="flex items-center gap-2 text-[var(--text-muted)]">
                    <Calendar className="h-4 w-4 shrink-0 text-[var(--text-soft)]" />
                    <span className={startDisplay || endDisplay ? "font-semibold text-[var(--text)]" : ""}>{dateRangeText}</span>
                  </li>
                  <li className="flex items-center gap-2 text-[var(--text-muted)]">
                    <Clock className="h-4 w-4 shrink-0 text-[var(--text-soft)]" />
                    <span className={allDay || startTimeDisplay || endTimeDisplay ? "font-semibold text-[var(--text)]" : ""}>{timeRangeText}</span>
                  </li>
                  <li className="flex items-center gap-2 text-[var(--text-muted)]">
                    <MapPin className="h-4 w-4 shrink-0 text-[var(--text-soft)]" />
                    <span className={location.trim() ? "font-semibold text-[var(--text)]" : ""}>{previewLocation}</span>
                  </li>
                </ul>
                <p className="mt-4 border-t border-[var(--divider)] pt-3 text-xs font-semibold text-[var(--text-soft)]">
                  Visibility: {VISIBILITY_OPTIONS.find(v => v.value === visibility)?.label ?? visibility}
                </p>
              </div>
            </section>

            {/* Event Color — same as before */}
            <section className="rounded-[var(--radius-lg)] border border-[var(--border-soft)] bg-[var(--card-bg)] p-5 shadow-[var(--shadow-card)] backdrop-blur-[18px] sm:p-6">
              <h2 className="mb-1 text-base font-bold text-[var(--text)]">Event Color</h2>
              <p className="mb-4 text-xs text-[var(--text-muted)]">Colors match event types. Select a type to highlight its swatch.</p>
              <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {EVENT_TYPES.map((type) => {
                  const isSelected = eventType === type.value;
                  return (
                    <li key={type.value}>
                      <button
                        type="button" onClick={() => setEventType(type.value)}
                        className={["flex w-full items-center gap-2 rounded-[var(--radius-md)] border px-3 py-2.5 text-left text-xs font-bold transition-all", isSelected ? ["border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--primary-dark)] ring-2 ring-[var(--primary-soft)]", type.border].join(" ") : "border-[var(--border-soft)] bg-[var(--surface-solid)] text-[var(--text-muted)] hover:border-[var(--border)] hover:bg-[var(--primary-softer)]"].join(" ")}
                      >
                        <span className={["h-3.5 w-3.5 shrink-0 rounded-full", type.dot].join(" ")} />
                        {type.value}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          </div>
        </div>
      </div>

      {showToast && (
        <Toast type={toastType} message={toastMsg} onClose={() => setShowToast(false)} />
      )}
    </div>
  );
}

export default CreateEvent;