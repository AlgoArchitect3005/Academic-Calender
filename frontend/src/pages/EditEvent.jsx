import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ChevronDown, MapPin, Calendar, Clock, X } from "lucide-react";
import axios from "axios";

const API_BASE = import.meta.env.VITE_API_BASE_URL;

const EVENT_TYPES = [
  { value: "Exam",     backendValue: "EXAM",     dot: "bg-[var(--event-exam)]",     badge: "bg-[var(--event-exam-bg)] text-[var(--event-exam)]",         border: "border-[var(--event-exam)]" },
  { value: "Workshop", backendValue: "WORKSHOP", dot: "bg-[var(--event-workshop)]", badge: "bg-[var(--event-workshop-bg)] text-[var(--event-workshop)]", border: "border-[var(--event-workshop)]" },
  { value: "Deadline", backendValue: "DEADLINE", dot: "bg-[var(--event-deadline)]", badge: "bg-[var(--event-deadline-bg)] text-[#c87808]",               border: "border-[var(--event-deadline)]" },
  { value: "Holiday",  backendValue: "HOLIDAY",  dot: "bg-[var(--event-holiday)]",  badge: "bg-[var(--event-holiday-bg)] text-[var(--event-holiday)]",   border: "border-[var(--event-holiday)]" },
  { value: "Seminar",  backendValue: "SEMINAR",  dot: "bg-[var(--event-seminar)]",  badge: "bg-[var(--event-seminar-bg)] text-[var(--event-seminar)]",   border: "border-[var(--event-seminar)]" },
  { value: "Event",    backendValue: "EVENT",    dot: "bg-[var(--event-general)]",  badge: "bg-[var(--event-general-bg)] text-[var(--primary-dark)]",    border: "border-[var(--event-general)]" },
];

const SEMESTER_OPTIONS = ["FIRST","SECOND","THIRD","FOURTH","FIFTH","SIXTH","SEVENTH","EIGHTH"];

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

function ArchiveModal({ open, onClose, onConfirm }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <button type="button" aria-label="Close modal backdrop" className="absolute inset-0 bg-[var(--text)]/30 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-md rounded-[var(--radius-lg)] border border-[var(--border-soft)] bg-[var(--card-bg)] p-6 shadow-[var(--shadow-card)] backdrop-blur-[18px]">
        <button type="button" aria-label="Close" onClick={onClose} className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] text-[var(--text-muted)] transition-colors hover:bg-[var(--primary-softer)] hover:text-[var(--primary-dark)]">
          <X className="h-4 w-4" />
        </button>
        <h2 className="pr-8 text-lg font-bold text-[var(--text)]">Archive event?</h2>
        <p className="mt-3 text-sm leading-relaxed text-[var(--text-muted)]">Archive this event? This cannot be undone.</p>
        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} className="inline-flex min-h-[44px] items-center justify-center rounded-[var(--radius-md)] border border-[var(--border-soft)] bg-[var(--surface-solid)] px-5 text-sm font-bold text-[var(--text)] transition-colors hover:border-[var(--border)] hover:bg-[var(--primary-softer)]">Cancel</button>
          <button type="button" onClick={onConfirm} className="inline-flex min-h-[44px] items-center justify-center rounded-[var(--radius-md)] border border-[var(--danger)] bg-[var(--danger-soft)] px-5 text-sm font-bold text-[var(--danger)] transition-colors hover:bg-[var(--danger)] hover:text-white">Confirm Archive</button>
        </div>
      </div>
    </div>
  );
}

function EditEvent() {
  const { id } = useParams(); // ← URL se event ID
  const navigate = useNavigate();
  const [archiveOpen, setArchiveOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [departments, setDepartments] = useState([]);
  const [calendars, setCalendars] = useState([]);
  const [toast, setToast] = useState({ show: false, msg: "", type: "success" });

  // Form state
  const [title, setTitle]           = useState("");
  const [eventType, setEventType]   = useState("Exam");
  const [departmentId, setDepartmentId] = useState("");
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
  const [status, setStatus]             = useState("PUBLISHED");
  const [sendNotification, setSendNotification] = useState(false);

  // ── Fetch event + departments + calendars ──────────────
  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [eventRes, deptRes, calRes] = await Promise.all([
          axios.get(`${API_BASE}/api/calendar-events/${id}`),
          axios.get(`${API_BASE}/api/departments`),
          axios.get(`${API_BASE}/api/academic-calendars`),
        ]);

        const e = eventRes.data;
        const frontendType = EVENT_TYPES.find(t => t.backendValue === e.eventType)?.value ?? "Exam";

        // Form mein data set karo
        setTitle(e.title ?? "");
        setEventType(frontendType);
        setDepartmentId(e.departmentId ?? "");
        setCalendarId(e.calendarId ?? "");
        setSemesters(e.semesters ?? []);
        setDescription(e.description ?? "");
        setStartDate(e.startDate ?? "");
        setEndDate(e.endDate ?? "");
        setStartTime(e.startTime ?? "");
        setEndTime(e.endTime ?? "");
        setAllDay(e.allDay ?? false);
        setLocation(e.location ?? "");
        setOrganizer(e.organizer ?? "");
        setVisibility(e.visibility ?? "ALL_STUDENTS");
        setStatus(e.status ?? "PUBLISHED");
        setSendNotification(e.sendNotification ?? false);

        setDepartments(deptRes.data);
        setCalendars(calRes.data);
      } catch (err) {
        console.error("Fetch error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, [id]);

  const typeStyle = useMemo(
    () => EVENT_TYPES.find((t) => t.value === eventType) ?? EVENT_TYPES[0],
    [eventType]
  );

  const toggleSemester = (sem) => {
    setSemesters(prev => prev.includes(sem) ? prev.filter(s => s !== sem) : [...prev, sem]);
  };

  const startDisplay     = formatDisplayDate(startDate);
  const endDisplay       = formatDisplayDate(endDate);
  const startTimeDisplay = formatDisplayTime(startTime);
  const endTimeDisplay   = formatDisplayTime(endTime);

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

  // ── Save Changes ───────────────────────────────────────
  const handleSave = async () => {
    setSaving(true);
    try {
      await axios.put(`${API_BASE}/api/calendar-events/${id}`, {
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
        sendNotification,
        reminder:         null,
        repeatType:       null,
        tags:             null,
        attachmentUrl:    null,
      });
      setToast({ show: true, msg: "Event updated successfully!", type: "success" });
      setTimeout(() => navigate("/events"), 1500);
    } catch (err) {
      console.error("Save error:", err);
      setToast({ show: true, msg: "Failed to update event.", type: "error" });
    } finally {
      setSaving(false);
    }
  };

  // ── Archive (Delete) ───────────────────────────────────
  const handleArchiveConfirm = async () => {
    try {
      await axios.delete(`${API_BASE}/api/calendar-events/${id}`);
      setArchiveOpen(false);
      navigate("/events");
    } catch (err) {
      console.error("Delete error:", err);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <p className="text-sm text-[var(--text-muted)]">Loading event...</p>
      </div>
    );
  }

  return (
    <>
      <ArchiveModal open={archiveOpen} onClose={() => setArchiveOpen(false)} onConfirm={handleArchiveConfirm} />

      <div className="flex flex-col gap-5 lg:gap-6">
        <header className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[var(--text)] sm:text-3xl">Edit Event</h1>
            <p className="mt-1.5 text-sm font-semibold text-[var(--text-muted)]">
              Home <span className="text-[var(--text-soft)]">&gt;</span> All Events{" "}
              <span className="text-[var(--text-soft)]">&gt;</span> Edit Event
            </p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:justify-end">
            <Link to="/events" className="inline-flex min-h-[44px] items-center justify-center rounded-[var(--radius-md)] border border-[var(--border-soft)] bg-[var(--surface-solid)] px-5 text-sm font-bold text-[var(--text)] shadow-[var(--shadow-soft)] transition-colors hover:border-[var(--border)] hover:bg-[var(--primary-softer)]">Cancel</Link>
            <button type="button" onClick={handleSave} disabled={saving} className="btn-primary-gradient disabled:opacity-50">
              {saving ? "Saving..." : "Save Changes"}
            </button>
            <button type="button" onClick={() => setArchiveOpen(true)} className="inline-flex min-h-[44px] items-center justify-center rounded-[var(--radius-md)] border border-[var(--danger)] bg-[var(--surface-solid)] px-5 text-sm font-bold text-[var(--danger)] transition-colors hover:bg-[var(--danger-soft)]">Archive Event</button>
          </div>
        </header>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-5 lg:items-start">
          <div className="flex flex-col gap-5 lg:col-span-3 lg:gap-6">

            <FormCard title="Basic Information">
              <div className="flex flex-col gap-4">
                <div>
                  <label htmlFor="edit-title" className={labelClass}>Event Title</label>
                  <input id="edit-title" type="text" value={title} onChange={e => setTitle(e.target.value)} className={inputClass} />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="edit-type" className={labelClass}>Event Type</label>
                    <div className="relative">
                      <select id="edit-type" value={eventType} onChange={e => setEventType(e.target.value)} className={`${inputClass} appearance-none pr-9`}>
                        {EVENT_TYPES.map(t => <option key={t.value} value={t.value}>{t.value}</option>)}
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-soft)]" />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="edit-department" className={labelClass}>Department</label>
                    <div className="relative">
                      <select id="edit-department" value={departmentId} onChange={e => setDepartmentId(e.target.value)} className={`${inputClass} appearance-none pr-9`}>
                        <option value="">All Departments</option>
                        {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-soft)]" />
                    </div>
                  </div>
                </div>

                <div>
                  <label htmlFor="edit-calendar" className={labelClass}>Academic Calendar</label>
                  <div className="relative">
                    <select id="edit-calendar" value={calendarId} onChange={e => setCalendarId(e.target.value)} className={`${inputClass} appearance-none pr-9`}>
                      {calendars.map(c => <option key={c.id} value={c.id}>{c.title} — {c.academicYear}</option>)}
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-soft)]" />
                  </div>
                </div>

                <div>
                  <label className={labelClass}>Semesters</label>
                  <div className="flex flex-wrap gap-2">
                    {SEMESTER_OPTIONS.map(sem => (
                      <button key={sem} type="button" onClick={() => toggleSemester(sem)}
                        className={["rounded-[var(--radius-md)] border px-3 py-1.5 text-xs font-bold transition-all",
                          semesters.includes(sem)
                            ? "border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--primary-dark)]"
                            : "border-[var(--border-soft)] bg-[var(--surface-solid)] text-[var(--text-muted)] hover:border-[var(--border)]"
                        ].join(" ")}
                      >
                        {sem.charAt(0) + sem.slice(1).toLowerCase()}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label htmlFor="edit-description" className={labelClass}>Description</label>
                  <textarea id="edit-description" rows={4} value={description} onChange={e => setDescription(e.target.value)} className={`${inputClass} resize-y py-3`} />
                </div>
              </div>
            </FormCard>

            <FormCard title="Date & Time">
              <div className="flex flex-col gap-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="edit-start-date" className={labelClass}>Start Date</label>
                    <input id="edit-start-date" type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className={inputClass} />
                  </div>
                  <div>
                    <label htmlFor="edit-end-date" className={labelClass}>End Date</label>
                    <input id="edit-end-date" type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className={inputClass} />
                  </div>
                  {!allDay && (
                    <>
                      <div>
                        <label htmlFor="edit-start-time" className={labelClass}>Start Time</label>
                        <input id="edit-start-time" type="time" value={startTime} onChange={e => setStartTime(e.target.value)} className={inputClass} />
                      </div>
                      <div>
                        <label htmlFor="edit-end-time" className={labelClass}>End Time</label>
                        <input id="edit-end-time" type="time" value={endTime} onChange={e => setEndTime(e.target.value)} className={inputClass} />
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
                    <input type="checkbox" className="peer sr-only" checked={allDay} onChange={e => { setAllDay(e.target.checked); if (e.target.checked) { setStartTime(""); setEndTime(""); } }} />
                    <span className="absolute inset-0 rounded-full bg-[var(--border)] transition-colors peer-checked:bg-[var(--primary)]" />
                    <span className="absolute left-0.5 top-0.5 h-6 w-6 rounded-full bg-white shadow-[var(--shadow-soft)] transition-transform peer-checked:translate-x-5" />
                  </label>
                </div>
              </div>
            </FormCard>

            <FormCard title="Location & Visibility">
              <div className="flex flex-col gap-4">
                <div>
                  <label htmlFor="edit-location" className={labelClass}>Location</label>
                  <input id="edit-location" type="text" value={location} onChange={e => setLocation(e.target.value)} className={inputClass} />
                </div>
                <div>
                  <label htmlFor="edit-organizer" className={labelClass}>Organizer</label>
                  <input id="edit-organizer" type="text" value={organizer} onChange={e => setOrganizer(e.target.value)} className={inputClass} />
                </div>
                <div>
                  <label htmlFor="edit-visibility" className={labelClass}>Visibility</label>
                  <div className="relative">
                    <select id="edit-visibility" value={visibility} onChange={e => setVisibility(e.target.value)} className={`${inputClass} appearance-none pr-9`}>
                      {VISIBILITY_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-soft)]" />
                  </div>
                </div>
              </div>
            </FormCard>
          </div>

          {/* Right column */}
          <div className="flex flex-col gap-5 lg:col-span-2 lg:gap-6">
            <div className="lg:sticky lg:top-[calc(var(--navbar-height)+1.25rem)] lg:flex lg:flex-col lg:gap-6">
              <section className="rounded-[var(--radius-lg)] border border-[var(--border-soft)] bg-[var(--card-bg)] p-5 shadow-[var(--shadow-card)] backdrop-blur-[18px] sm:p-6">
                <h2 className="mb-4 text-base font-bold text-[var(--text)]">Event Preview</h2>
                <div className="rounded-[var(--radius-md)] border border-[var(--border-soft)] bg-[var(--surface-solid)] p-4 shadow-[var(--shadow-soft)]">
                  <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
                    <h3 className="text-base font-bold leading-snug text-[var(--text)]">{title || "Event title"}</h3>
                    <span className={["inline-flex min-h-[26px] shrink-0 items-center rounded-[7px] px-2.5 text-xs font-extrabold", typeStyle.badge].join(" ")}>{eventType}</span>
                  </div>
                  <p className="mb-3 text-sm font-semibold text-[var(--text-muted)]">
                    {departmentId ? departments.find(d => d.id === Number(departmentId))?.name : "All Departments"}
                  </p>
                  {description ? <p className="mb-4 line-clamp-3 text-sm text-[var(--text-muted)]">{description}</p> : null}
                  <ul className="flex flex-col gap-2.5 text-sm">
                    <li className="flex items-center gap-2 text-[var(--text-muted)]">
                      <Calendar className="h-4 w-4 shrink-0 text-[var(--text-soft)]" />
                      <span className="font-semibold text-[var(--text)]">{dateRangeText}</span>
                    </li>
                    <li className="flex items-center gap-2 text-[var(--text-muted)]">
                      <Clock className="h-4 w-4 shrink-0 text-[var(--text-soft)]" />
                      <span className="font-semibold text-[var(--text)]">{timeRangeText}</span>
                    </li>
                    <li className="flex items-center gap-2 text-[var(--text-muted)]">
                      <MapPin className="h-4 w-4 shrink-0 text-[var(--text-soft)]" />
                      <span className="font-semibold text-[var(--text)]">{location || "Location not set"}</span>
                    </li>
                  </ul>
                  <p className="mt-4 border-t border-[var(--divider)] pt-3 text-xs font-semibold text-[var(--text-soft)]">
                    Visibility: {VISIBILITY_OPTIONS.find(v => v.value === visibility)?.label ?? visibility}
                  </p>
                </div>
              </section>

              <section className="rounded-[var(--radius-lg)] border border-[var(--border-soft)] bg-[var(--card-bg)] p-5 shadow-[var(--shadow-card)] backdrop-blur-[18px] sm:p-6">
                <h2 className="mb-1 text-base font-bold text-[var(--text)]">Event Color</h2>
                <p className="mb-4 text-xs text-[var(--text-muted)]">Colors match event types.</p>
                <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {EVENT_TYPES.map((type) => {
                    const isSelected = eventType === type.value;
                    return (
                      <li key={type.value}>
                        <button type="button" onClick={() => setEventType(type.value)}
                          className={["flex w-full items-center gap-2 rounded-[var(--radius-md)] border px-3 py-2.5 text-left text-xs font-bold transition-all",
                            isSelected ? ["border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--primary-dark)] ring-2 ring-[var(--primary-soft)]", type.border].join(" ")
                              : "border-[var(--border-soft)] bg-[var(--surface-solid)] text-[var(--text-muted)] hover:border-[var(--border)] hover:bg-[var(--primary-softer)]"
                          ].join(" ")}
                        >
                          <span className={["h-3.5 w-3.5 shrink-0 rounded-full", type.dot].join(" ")} />
                          {type.value}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </section>

              <section className="rounded-[var(--radius-lg)] border border-[var(--border-soft)] bg-[var(--card-bg)] p-5 shadow-[var(--shadow-card)] backdrop-blur-[18px] sm:p-6">
                <h2 className="mb-4 text-base font-bold text-[var(--text)]">Settings</h2>
                <ul className="flex flex-col gap-3">
                  <li className="flex items-center justify-between rounded-[var(--radius-md)] border border-[var(--border-soft)] bg-[var(--surface-muted)] px-4 py-3">
                    <div>
                      <p className="text-sm font-bold text-[var(--text)]">Status</p>
                      <p className="text-xs text-[var(--text-muted)]">Current: {status}</p>
                    </div>
                    <div className="relative min-w-[120px]">
                      <select value={status} onChange={e => setStatus(e.target.value)} className={`${inputClass} appearance-none py-2 pr-8 text-xs`}>
                        <option value="PUBLISHED">Published</option>
                        <option value="DRAFT">Draft</option>
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-soft)]" />
                    </div>
                  </li>
                  <li className="flex items-center justify-between rounded-[var(--radius-md)] border border-[var(--border-soft)] bg-[var(--surface-muted)] px-4 py-3">
                    <div>
                      <p className="text-sm font-bold text-[var(--text)]">Send notification</p>
                      <p className="text-xs text-[var(--text-muted)]">Notify students on save</p>
                    </div>
                    <label className="relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center">
                      <input type="checkbox" className="peer sr-only" checked={sendNotification} onChange={e => setSendNotification(e.target.checked)} />
                      <span className="absolute inset-0 rounded-full bg-[var(--border)] transition-colors peer-checked:bg-[var(--primary)]" />
                      <span className="absolute left-0.5 top-0.5 h-6 w-6 rounded-full bg-white shadow-[var(--shadow-soft)] transition-transform peer-checked:translate-x-5" />
                    </label>
                  </li>
                </ul>
              </section>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default EditEvent;