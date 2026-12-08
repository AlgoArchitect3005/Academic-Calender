import { useState } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import Sidebar from "./components/layout/Sidebar";
import Navbar from "./components/layout/Navbar";
import PageContainer from "./components/layout/PageContainer";
import Dashboard from "./pages/Dashboard";
import Calendar from "./pages/Calendar";
import AllCalendars from "./pages/AllCalendars";
import AcadmicCalenderManagement from "./pages/AcadmicCalenderManagement";
import Events from "./pages/Events";
import CreateEvent from "./pages/CreateEvent";
import EditEvent from "./pages/EditEvent";
import TimelineView from "./pages/TimelineView";
import Departments from "./pages/Departments";
import { EventsProvider } from "./context/EventsContext";
import { SessionProvider } from "./context/SessionContext";

const routeMeta = {
  "/dashboard": { title: "Dashboard", breadcrumb: "Home › Dashboard" },
  "/calendar": { title: "Calendar View", breadcrumb: "Home › Calendar View" },
  "/events": { title: "All Events", breadcrumb: "Home › All Events" },
  "/events/create": { title: "Create Event", breadcrumb: "Home › Create Event" },
  "/departments": { title: "Departments", breadcrumb: "Home › Departments" },
  "/session-management": { title: "Academic Calender Management", breadcrumb: "Home › Academic Calendar › Academic Calender Management" },
};

function App() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();

  const meta = location.pathname.startsWith("/events/edit/") ? { title: "Edit Event", breadcrumb: "Home › All Events › Edit Event" } : routeMeta[location.pathname] ?? {
        title: "Academic Calendar",
        breadcrumb: "Home",
      };

  return (
    <SessionProvider>
      <EventsProvider>
        <div className="min-h-screen">
          <Sidebar
            mobileOpen={mobileOpen}
            collapsed={collapsed}
            onClose={() => setMobileOpen(false)}
            onToggleCollapse={() => setCollapsed((prev) => !prev)}
          />

          <div
            className={[
              "flex min-h-screen flex-col transition-[margin] duration-300","ml-0",
              collapsed
                ? "md:ml-[var(--sidebar-collapsed)]"
                : "md:ml-[var(--sidebar-width)]",
              "lg:ml-[var(--sidebar-width)]",
            ].join(" ")}
          >
            <Navbar
              title={meta.title}
              breadcrumb={meta.breadcrumb}
              onMenuClick={() => setMobileOpen((prev) => !prev)}
            />

            <PageContainer>
              <Routes>
                <Route path="/" element={<Navigate to="/dashboard" replace />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/calendars" element={<AllCalendars />} />
                <Route path="/calendar" element={<Calendar />} />
                <Route path="/calendar-view/:calendarId" element={<Calendar />} />
                <Route path="/events" element={<Events />} />
                <Route path="/events/create" element={<CreateEvent />} />
                <Route path="/events/edit/:id" element={<EditEvent />} />
                <Route path="/departments" element={<Departments />} />
                <Route path="/timeline" element={<TimelineView />} />
                <Route path="/session-management" element={<AcadmicCalenderManagement />} />
              </Routes>
            </PageContainer>
          </div>
        </div>
      </EventsProvider>
    </SessionProvider>
  );
}

export default App;
