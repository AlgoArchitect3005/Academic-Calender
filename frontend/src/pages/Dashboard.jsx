import { Link } from "react-router-dom";
import { useState, useRef, useEffect } from "react";
import axios from "axios";
import {
  CalendarDays,
  CalendarRange,
  ClipboardList,
  Building2,
  Sun,
  Briefcase,
  Pencil,
  Trash2,
  PlusCircle,
  Upload,
  Download,
  ChevronRight,
  FileText,
  CheckCircle2,
  AlertCircle,
  Clock,
  ChevronLeft,
  ChevronRight as ChevronRightIcon,
} from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import StatCard from "../components/dashboard/StatCard";
import { useSession } from "../context/SessionContext";

const typeBadgeClass = {
  Exam: "bg-[var(--event-exam-bg)] text-[var(--event-exam)]",
  Workshop: "bg-[var(--event-workshop-bg)] text-[var(--event-workshop)]",
  Deadline: "bg-[var(--event-deadline-bg)] text-[#c87808]",
  Event: "bg-[var(--event-general-bg)] text-[var(--primary-dark)]",
  Holiday: "bg-[var(--event-holiday-bg)] text-[var(--event-holiday)]",
  Seminar: "bg-[var(--event-seminar-bg)] text-[var(--event-seminar)]",
};

const quickActions = [
  {
    title: "Create New Event",
    subtitle: "Add exam, workshop, or holiday",
    icon: PlusCircle,
    to: "/events/create",
  },
  {
    title: "Import Events",
    subtitle: "Upload CSV or Excel file",
    icon: Upload,
    to: null,
  },
  {
    title: "Export Calendar",
    subtitle: "Download PDF or iCal",
    icon: Download,
    to: null,
  },
  {
    title: "Manage Holidays",
    subtitle: "View and edit holiday list",
    icon: Sun,
    to: null,
  },
];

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

function ChartTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const item = payload[0];
  return (
    <div className="rounded-[var(--radius-md)] border border-[var(--border-soft)] bg-[var(--surface-solid)] px-3 py-2 shadow-[var(--shadow-soft)]">
      <p className="text-xs font-bold text-[var(--text)]">{item.name}</p>
      <p className="text-xs text-[var(--text-muted)]">{item.value} events</p>
    </div>
  );
}

function Dashboard() {
  const { selectedSession } = useSession();
  const statsRef = useRef(null);
  const [statsCanScrollLeft, setStatsCanScrollLeft] = useState(false);
  const [statsCanScrollRight, setStatsCanScrollRight] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const API_BASE = import.meta.env.VITE_API_BASE_URL;
  const [dashStats, setDashStats] = useState(null);
  const [activities, setActivities] = useState([]);

  const activityIconMap = {
    CREATED: { icon: PlusCircle, iconBg: "bg-[var(--purple-soft)]", iconColor: "text-[var(--primary-dark)]" },
    UPDATED: { icon: FileText, iconBg: "bg-[var(--info-soft)]", iconColor: "text-[var(--info)]" },
    PUBLISHED: { icon: CheckCircle2, iconBg: "bg-[var(--success-soft)]", iconColor: "text-[var(--success)]" },
    DELETED: { icon: Trash2, iconBg: "bg-[var(--danger-soft)]", iconColor: "text-[var(--danger)]" },
  };

  useEffect(() => {
    setLoading(true);
    setError(null);
    alert(API_BASE);
    axios.get(`${API_BASE}/api/dashboard/stats`)
      .then(res => {
        setDashStats(res.data);
        const mapped = (res.data.recentActivities ?? []).map(a => ({
          ...(activityIconMap[a.actionType] ?? activityIconMap["CREATED"]),
          title: a.title,
          by: a.performedBy,
          time: a.time,
        }));
        setActivities(mapped);
        setLoading(false);
      })
      .catch(err => {
        console.error("Dashboard stats error:", err);
        setError("Failed to load dashboard data");
        setLoading(false);
      });
  }, []);

  const checkScroll = (ref, setLeft, setRight) => {
    if (!ref.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = ref.current;
    setLeft(scrollLeft > 0);
    setRight(scrollLeft < scrollWidth - clientWidth - 1);
  };

  const scroll = (ref, direction) => {
    if (!ref.current) return;
    const scrollAmount = 300;
    ref.current.scrollBy({
      left: direction === "left" ? -scrollAmount : scrollAmount,
      behavior: "smooth",
    });
  };

  useEffect(() => {
    checkScroll(statsRef, setStatsCanScrollLeft, setStatsCanScrollRight);
  }, [dashStats]);

  const handleDelete = async (eventId) => {
    if (!window.confirm("Are you sure you want to delete this event?")) return;
    try {
      await axios.delete(`${API_BASE}/api/calendar-events/${eventId}`);
      await fetchEvents();
    } catch (err) {
      console.error("Delete error:", err);
    }
  };

  const handleStatsScroll = () => checkScroll(statsRef, setStatsCanScrollLeft, setStatsCanScrollRight);

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  };

  const updatedStats = [
    {
      label: "Total Events",
      value: dashStats?.totalEvents ?? 0,
      footerText: "View all events",
      icon: CalendarDays,
      iconBgClass: "bg-[var(--info-soft)]",
      iconColorClass: "text-[var(--info)]",
    },
    {
      label: "Upcoming Events",
      value: dashStats?.upcomingEvents ?? 0,
      footerText: "See upcoming",
      icon: CalendarRange,
      iconBgClass: "bg-[var(--danger-soft)]",
      iconColorClass: "text-[var(--danger)]",
    },
    {
      label: "Exams Scheduled",
      value: dashStats?.examsScheduled ?? 0,
      footerText: "View exams",
      icon: ClipboardList,
      iconBgClass: "bg-[var(--purple-soft)]",
      iconColorClass: "text-[var(--primary-dark)]",
    },
    {
      label: "Total Holidays",
      value: dashStats?.totalHolidays ?? 0,
      footerText: "Manage holidays",
      icon: Sun,
      iconBgClass: "bg-[var(--success-soft)]",
      iconColorClass: "text-[var(--success)]",
    },
    {
      label: "Departments",
      value: dashStats?.totalDepartments ?? 0,
      footerText: "View departments",
      icon: Building2,
      iconBgClass: "bg-[var(--orange-soft)]",
      iconColorClass: "text-[var(--orange)]",
    },
    {
      label: "Total Working Days",
      value: dashStats?.totalWorkingDays ?? 0,
      footerText: "View calendar",
      icon: Briefcase,
      iconBgClass: "bg-[var(--cyan-soft)]",
      iconColorClass: "text-[var(--cyan)]",
    },
  ];

  const chartColors = {
    HOLIDAY: "#f59e0b",
    EXAM: "#8b5cf6",
    EVENT: "#0ea5e9",
    WORKSHOP: "#14b8a6",
    SEMINAR: "#6366f1",
    DEADLINE: "#f97316",
  };

  const dotClassMap = {
    HOLIDAY: "bg-[var(--event-holiday)]",
    EXAM: "bg-[var(--event-exam)]",
    EVENT: "bg-[var(--event-general)]",
    WORKSHOP: "bg-[var(--event-workshop)]",
    SEMINAR: "bg-[var(--event-seminar)]",
    DEADLINE: "bg-[var(--event-deadline)]",
  };

  const pieChartData = Object.entries(dashStats?.eventTypeDistribution || {}).map(([name, value]) => ({
    name,
    value,
    fill: chartColors[name] || "#64748b",
    dotClass: dotClassMap[name] || "bg-gray-500",
  }));
  const upcomingEventsList = dashStats?.upcomingEventsList ?? [];

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center">
          <div className="mb-4 h-12 w-12 animate-spin rounded-full border-4 border-[var(--primary)] border-t-transparent"></div>
          <p className="text-sm font-semibold text-[var(--text-muted)]">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center">
          <AlertCircle className="mx-auto mb-4 h-12 w-12 text-[var(--danger)]" />
          <p className="text-sm font-semibold text-[var(--text-muted)]">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5 lg:gap-6">
      {/* 1. Stats row - 6 cards in single horizontal row */}
      <section
        aria-label="Dashboard statistics"
        className="relative"
      >
        <div
          ref={statsRef}
          onScroll={handleStatsScroll}
          className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide"
        >
          {updatedStats.map((stat) => (
            <div key={stat.label} className="flex-shrink-0 w-[200px] sm:w-[220px]">
              <StatCard {...stat} />
            </div>
          ))}
        </div>
        {statsCanScrollLeft && (
          <button
            onClick={() => scroll(statsRef, "left")}
            className="hidden md:flex absolute left-0 top-1/2 -translate-y-1/2 -ml-3 h-8 w-8 items-center justify-center rounded-full bg-white shadow-lg transition-all hover:bg-gray-50"
            aria-label="Scroll left"
          >
            <ChevronLeft className="h-5 w-5 text-gray-600" />
          </button>
        )}
        {statsCanScrollRight && (
          <button
            onClick={() => scroll(statsRef, "right")}
            className="hidden md:flex absolute right-0 top-1/2 -translate-y-1/2 -mr-3 h-8 w-8 items-center justify-center rounded-full bg-white shadow-lg transition-all hover:bg-gray-50"
            aria-label="Scroll right"
          >
            <ChevronRightIcon className="h-5 w-5 text-gray-600" />
          </button>
        )}
      </section>

      {/* 2. Charts section */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* TODO BACKEND: Filter dashboard data by active session */}
        <div className="lg:col-span-2 mb-2 flex items-center gap-2">
          <span className="text-xs font-semibold text-[var(--text-muted)]">Showing data for:</span>
          <span className="inline-flex rounded-full bg-[var(--primary-soft)] px-3 py-1 text-xs font-bold text-[var(--primary)]">
            {selectedSession.year} {selectedSession.semester}
          </span>
        </div>

        {/* Event distribution */}
        <div aria-label="Event distribution" className="glass-card px-4 py-8 sm:px-6 sm:py-10 lg:col-span-2">
          <h2 className="mb-6 text-center text-lg font-bold text-[var(--text)]">
            Academic Activity Distribution
          </h2>

          <div className="relative mx-auto w-full max-w-[420px]">
            <ResponsiveContainer width="100%" height={320}>
              <PieChart>
                <Pie
                  data={pieChartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={88}
                  outerRadius={130}
                  paddingAngle={2}
                  dataKey="value"
                  stroke="none"
                >
                  {pieChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip content={<ChartTooltip />} />
              </PieChart>
            </ResponsiveContainer>

            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <p className="text-3xl font-bold leading-none text-[var(--text)]">{dashStats?.totalEvents ?? 0}</p>
              <p className="mt-1 text-xs font-semibold text-[var(--text-muted)]">
                Total Events
              </p>
            </div>
          </div>

          <ul className="mx-auto mt-6 flex max-w-3xl flex-wrap items-center justify-center gap-x-5 gap-y-3">
            {pieChartData.map((item) => (
              <li
                key={item.name}
                className="flex items-center gap-2 text-xs font-semibold text-[var(--text-muted)]"
              >
                <span className={["h-2.5 w-2.5 shrink-0 rounded-full", item.dotClass].join(" ")} />
                <span className="text-[var(--text)]">{item.name}</span>
                <span>({item.value})</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 3. Upcoming events table */}
      <section aria-label="Upcoming events" className="glass-card overflow-hidden p-0">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--divider)] px-5 py-4 sm:px-6">
          <div className="flex flex-col gap-1">
            <h2 className="text-lg font-bold text-[var(--text)]">Upcoming Events</h2>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-[var(--text-muted)]">Showing data for:</span>
              <span className="inline-flex rounded-full bg-[var(--primary-soft)] px-2.5 py-0.5 text-[10px] font-bold text-[var(--primary)]">
                {selectedSession.year} {selectedSession.semester}
              </span>
            </div>
          </div>
          <Link
            to="/events"
            className="text-sm font-bold text-[var(--primary)] transition-colors hover:text-[var(--primary-dark)]"
          >
            View All →
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left text-sm">
            <thead>
              <tr className="bg-[var(--surface-muted)] text-[11px] font-extrabold uppercase tracking-wide text-[var(--text-muted)]">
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
              {upcomingEventsList.length > 0 ? (
                upcomingEventsList.map((event) => (
                  <tr
                    key={event.id}
                    className="border-b border-[var(--divider)] transition-colors last:border-b-0 hover:bg-[var(--primary-softer)]/50"
                  >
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
                      {formatDate(event.startDate)}
                    </td>
                    <td className="px-4 py-3.5 text-[var(--text-muted)]">
                      {formatDate(event.endDate)}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={event.status} />
                    </td>
                    <td className="px-5 py-3.5 sm:px-6">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          aria-label={`Edit ${event.title}`}
                          className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border-soft)] bg-[var(--surface-solid)] text-[var(--text-muted)] transition-colors hover:border-[var(--border)] hover:text-[var(--primary-dark)]"
                        >
                          <Pencil className="h-4 w-4" strokeWidth={2} />
                        </button>
                       // ✅ AB
                        <Link
                          to={`/events/edit/${event.id}`}
                          aria-label={`Edit ${event.title}`}
                          className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border-soft)] bg-[var(--surface-solid)] text-[var(--text-muted)] transition-colors hover:border-[var(--border)] hover:text-[var(--primary-dark)]"
                        >
                          <Pencil className="h-4 w-4" strokeWidth={2} />
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-sm text-[var(--text-muted)]">
                    No upcoming events
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* 4. Recent activities + Quick actions */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-5 lg:items-stretch lg:gap-6">
        <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border-soft)] bg-[var(--card-bg)] p-5 shadow-[var(--shadow-card)] backdrop-blur-[18px] sm:p-6 lg:col-span-3">
          <div className="mb-5 flex shrink-0 flex-wrap items-center justify-between gap-3">
            <div className="flex flex-col gap-1">
              <h2 className="text-lg font-bold text-[var(--text)]">Recent Activities</h2>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-[var(--text-muted)]">Showing data for:</span>
                <span className="inline-flex rounded-full bg-[var(--primary-soft)] px-2.5 py-0.5 text-[10px] font-bold text-[var(--primary)]">
                  {selectedSession.year} {selectedSession.semester}
                </span>
              </div>
            </div>
            <button
              type="button"
              className="text-sm font-bold text-[var(--primary)] transition-colors hover:text-[var(--primary-dark)]"
            >
              View All →
            </button>
          </div>

          <ul className="flex flex-1 flex-col divide-y divide-[var(--divider)]">
            {activities.length > 0 ? (
              activities.map((activity) => {
                const Icon = activity.icon;
                return (
                  <li
                    key={activity.title}
                    className="flex items-start gap-3 py-4 first:pt-0 last:pb-0"
                  >
                    <div
                      className={[
                        "flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-md)]",
                        activity.iconBg,
                      ].join(" ")}
                    >
                      <Icon className={["h-5 w-5", activity.iconColor].join(" ")} strokeWidth={2} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold text-[var(--text)]">
                        {activity.title}
                      </p>
                      <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                        by {activity.by}
                      </p>
                    </div>
                    <span className="shrink-0 text-xs font-semibold text-[var(--text-soft)]">
                      {activity.time}
                    </span>
                  </li>
                );
              })
            ) : (
              <li className="py-4 text-sm text-[var(--text-muted)]">
                No recent activities yet.
              </li>
            )}
          </ul>
        </div>

        <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border-soft)] bg-[var(--card-bg)] p-5 shadow-[var(--shadow-card)] backdrop-blur-[18px] sm:p-6 lg:col-span-2">
          <h2 className="mb-5 shrink-0 text-lg font-bold text-[var(--text)]">Quick Actions</h2>

          <ul className="flex flex-1 flex-col justify-between gap-2">
            {quickActions.map((action) => {
              const Icon = action.icon;
              const rowClass =
                "flex min-h-[44px] w-full items-center gap-3 rounded-[var(--radius-md)] border border-[var(--border-soft)] bg-[var(--surface-solid)] px-4 py-3 text-left transition-colors hover:border-[var(--border)] hover:bg-[var(--primary-softer)]";

              const content = (
                <>
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--primary-soft)] text-[var(--primary-dark)]">
                    <Icon className="h-5 w-5" strokeWidth={2} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-[var(--text)]">
                      {action.title}
                    </p>
                    <p className="text-xs text-[var(--text-muted)]">
                      {action.subtitle}
                    </p>
                  </div>
                  <ChevronRight className="h-5 w-5 shrink-0 text-[var(--text-soft)]" />
                </>
              );

              return (
                <li key={action.title} className="flex">
                  {action.to ? (
                    <Link to={action.to} className={rowClass}>
                      {content}
                    </Link>
                  ) : (
                    <button type="button" className={rowClass}>
                      {content}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </section>
    </div>
  );
}

export default Dashboard;