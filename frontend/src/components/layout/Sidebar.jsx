import { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  CalendarDays,
  LayoutGrid,
  List,
  PlusCircle,
  Calendar,
  GanttChart,
  ClipboardList,
  Sun,
  Building2,
  Users,
  Bell,
  FileBarChart,
  Settings,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  X,
} from "lucide-react";

const calendarChildren = [
  { to: "/events", label: "All Events", icon: List },
  { to: "/events/create", label: "Create Event", icon: PlusCircle },
  { to: "/calendars", label: "All Calendars", icon: LayoutGrid },
  { to: "/calendar", label: "Calendar View", icon: Calendar },
  { to: "/session-management", label: "Academic Calender Management", icon: CalendarDays },
  { label: "Timeline View", icon: GanttChart },
];

const topLevelItems = [
  { label: "Examinations", icon: ClipboardList },
  { label: "Holidays", icon: Sun },
  { label: "Users", icon: Users },
  { label: "Notifications", icon: Bell },
  { label: "Reports", icon: FileBarChart },
  { label: "Settings", icon: Settings },
];

function Sidebar({ mobileOpen, collapsed, onClose, onToggleCollapse }) {
  const location = useLocation();
  const [calendarOpen, setCalendarOpen] = useState(true);

  const isCalendarChildActive = calendarChildren.some(
    (item) => item.to && location.pathname === item.to,
  );

  const labelClass = collapsed
    ? "md:max-w-0 md:opacity-0 md:overflow-hidden lg:max-w-none lg:opacity-100"
    : "";

  return (
    <>
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          className="fixed inset-0 z-40 bg-[var(--text)]/20 backdrop-blur-sm md:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={[
          "fixed top-0 left-0 z-50 flex h-screen flex-col",
          "border-r border-[var(--border)] bg-[var(--sidebar-bg)] backdrop-blur-xl",
          "transition-all duration-300 ease-in-out",
          "w-[var(--sidebar-width)]",
          mobileOpen ? "translate-x-0" : "-translate-x-full",
          "md:translate-x-0",
          collapsed
            ? "md:w-[var(--sidebar-collapsed)]"
            : "md:w-[var(--sidebar-width)]",
          "lg:w-[var(--sidebar-width)]",
        ].join(" ")}
      >
        <div className="flex shrink-0 items-center gap-3 border-b border-[var(--divider)] px-5 py-5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-gradient-to-br from-[var(--primary-2)] to-[var(--primary-dark)] text-base font-black text-white shadow-[var(--shadow-primary)]">
            GG
          </div>
          <div className={["min-w-0 flex-1 transition-all duration-300", labelClass, "lg:!max-w-none lg:!opacity-100"].join(" ")}>
            <p className="truncate text-[15px] font-bold text-[var(--text)]">
              GGITS
            </p>
            <p className="truncate text-[11px] font-semibold text-[var(--text-muted)]">
              Admin Panel
            </p>
          </div>
          <button
            type="button"
            aria-label="Close menu"
            onClick={onClose}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[var(--text-muted)] transition-colors hover:bg-[var(--primary-softer)] hover:text-[var(--primary-dark)] md:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex flex-1 flex-col gap-1 overflow-y-auto px-3 py-4">
          <NavLink
            to="/dashboard"
            end
            onClick={onClose}
            className={({ isActive }) =>
              ["nav-link", isActive && "nav-link-active"].filter(Boolean).join(" ")
            }
          >
            <LayoutDashboard className="h-[19px] w-[19px] shrink-0" strokeWidth={2.25} />
            <span className={["truncate", labelClass, "lg:!max-w-none lg:!opacity-100"].join(" ")}>
              Dashboard
            </span>
          </NavLink>

          {/* Academic Calendar — expandable */}
          <div>
            <button
              type="button"
              onClick={() => setCalendarOpen((prev) => !prev)}
              className={[
                "nav-link w-full",
                isCalendarChildActive && "nav-link-active",
              ].join(" ")}
            >
              <CalendarDays className="h-[19px] w-[19px] shrink-0" strokeWidth={2.25} />
              <span className={["flex-1 truncate text-left", labelClass, "lg:!max-w-none lg:!opacity-100"].join(" ")}>
                Academic Calendar
              </span>
              <span className={["shrink-0", labelClass, "lg:!opacity-100"].join(" ")}>
                {calendarOpen ? (
                  <ChevronDown className="h-4 w-4" />
                ) : (
                  <ChevronRight className="h-4 w-4" />
                )}
              </span>
            </button>

            {calendarOpen && (
              <div
                className={[
                  "mt-1 flex flex-col gap-0.5 border-l border-[#dcd7ed] py-1",
                  collapsed ? "md:ml-3 md:pl-2 lg:ml-[22px] lg:pl-[22px]" : "ml-[22px] pl-[22px]",
                ].join(" ")}
              >
                {calendarChildren.map((item) => {
                  const Icon = item.icon;
                  if (item.to) {
                    return (
                      <NavLink
                        key={item.label}
                        to={item.to}
                        end={item.to === "/events"}
                        onClick={onClose}
                        className={({ isActive }) =>
                          ["nav-sublink gap-2.5 px-2", isActive && "nav-sublink-active"].filter(Boolean).join(" ")
                        }
                      >
                        <Icon className="h-4 w-4 shrink-0" strokeWidth={2} />
                        <span className={["truncate", labelClass, "lg:!max-w-none lg:!opacity-100"].join(" ")}>
                          {item.label}
                        </span>
                      </NavLink>
                    );
                  }
                  return (
                    <span
                      key={item.label}
                      className="nav-sublink cursor-default gap-2.5 px-2 opacity-60"
                    >
                      <Icon className="h-4 w-4 shrink-0" strokeWidth={2} />
                      <span className={["truncate", labelClass, "lg:!max-w-none lg:!opacity-100"].join(" ")}>
                        {item.label}
                      </span>
                    </span>
                  );
                })}
              </div>
            )}
          </div>

          {/* Departments */}
          <NavLink
            to="/departments"
            end
            onClick={onClose}
            className={({ isActive }) =>
              ["nav-link", isActive && "nav-link-active"].filter(Boolean).join(" ")
            }
          >
            <Building2 className="h-[19px] w-[19px] shrink-0" strokeWidth={2.25} />
            <span className={["truncate", labelClass, "lg:!max-w-none lg:!opacity-100"].join(" ")}>
              Departments
            </span>
          </NavLink>

          {/* Other nav items (Phase 2+ routes) */}
          {topLevelItems.map(({ label, icon: Icon }) => (
            <span
              key={label}
              className="nav-link cursor-default opacity-70"
              title={label}
            >
              <Icon className="h-[19px] w-[19px] shrink-0" strokeWidth={2.25} />
              <span className={["truncate", labelClass, "lg:!max-w-none lg:!opacity-100"].join(" ")}>
                {label}
              </span>
            </span>
          ))}
        </nav>

        {/* Tablet collapse toggle */}
        <div className="hidden border-t border-[var(--divider)] p-3 md:block lg:hidden">
          <button
            type="button"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            onClick={onToggleCollapse}
            className="nav-link w-full justify-center"
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <>
                <ChevronLeft className="h-4 w-4" />
                <span>Collapse</span>
              </>
            )}
          </button>
        </div>

        {/* Admin profile card */}
        <div className="shrink-0 border-t border-[var(--divider)] p-4">
          <div
            className={[
              "flex items-center gap-3 rounded-[var(--radius-md)] bg-[var(--surface-muted)] p-3",
              collapsed ? "md:justify-center md:p-2 lg:justify-start lg:p-3" : "",
            ].join(" ")}
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[var(--primary-2)] to-[var(--primary-dark)] text-sm font-bold text-white">
              AU
            </div>
            <div className={["min-w-0 flex-1", labelClass, "lg:!max-w-none lg:!opacity-100"].join(" ")}>
              <p className="truncate text-sm font-bold text-[var(--text)]">
                Admin User
              </p>
              <p className="truncate text-[11px] font-semibold text-[var(--text-muted)]">
                Super Admin
              </p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
