import { Link } from "react-router-dom";
import { useState } from "react";
import { Bell, ChevronDown, Menu, Plus, Check } from "lucide-react";
import { useSession } from "../../context/SessionContext";

function Navbar({ title, breadcrumb, onMenuClick }) {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const { selectedSession, handleSessionSelect, MOCK_SESSIONS } = useSession();

  const handleSessionClick = () => {
    setIsDropdownOpen(!isDropdownOpen);
  };

  return (
    <header className="sticky top-0 z-30 shrink-0 border-b border-[var(--border-soft)] bg-[var(--navbar-bg)] backdrop-blur-xl">
      <div className="flex min-h-[var(--navbar-height)] items-center gap-3 px-4 py-3 sm:px-6 sm:gap-4 lg:justify-between lg:gap-6">
        {/* Left: menu + title */}
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            aria-label="Open menu"
            onClick={onMenuClick}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--radius-md)] border border-[var(--border-soft)] bg-[var(--surface-solid)] text-[var(--text)] shadow-[var(--shadow-soft)] transition-colors hover:border-[var(--border)] md:hidden"
          >
            <Menu className="h-5 w-5" strokeWidth={2} />
          </button>

          <div className="min-w-0">
            <h1 className="truncate text-lg font-bold tracking-tight text-[var(--text)] sm:text-xl md:text-2xl">
              {title}
            </h1>
            <div className="flex items-center gap-2">
              <p className="hidden truncate text-xs font-semibold text-[var(--text-muted)] sm:block">
                {breadcrumb}
              </p>
              <span className="hidden text-xs font-semibold text-[var(--text-soft)] sm:block">
                •
              </span>
              <p className="hidden text-xs font-semibold text-[var(--primary)] sm:block">
                {selectedSession.year} • {selectedSession.semester}
              </p>
            </div>
          </div>
        </div>

        {/* Right: session selector, notification */}
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="relative">
            <button
              type="button"
              onClick={handleSessionClick}
              className="flex min-h-[40px] min-w-[120px] flex-col justify-center rounded-[var(--radius-md)] border border-[var(--border-soft)] bg-[var(--surface-solid)] px-2.5 text-left shadow-[var(--shadow-soft)] transition-colors hover:border-[var(--border)] sm:min-h-[44px] sm:min-w-[148px] sm:px-3.5"
            >
              <span className="flex items-center justify-between gap-1.5 text-[10px] font-extrabold text-[var(--primary-dark)] sm:text-xs sm:gap-2">
                {selectedSession.year}
                <ChevronDown className={`h-3 w-3 shrink-0 text-[var(--text-soft)] transition-transform sm:h-3.5 sm:w-3.5 ${isDropdownOpen ? "rotate-180" : ""}`} />
              </span>
              <span className="mt-0.5 text-[10px] font-bold text-[var(--text-muted)] sm:text-[11px]">
                {selectedSession.semester}
              </span>
            </button>

            {isDropdownOpen && (
              <div className="absolute right-0 top-full z-50 mt-2 w-full min-w-[200px] overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border-soft)] bg-[var(--card-bg)] shadow-[var(--shadow-card)]">
                <ul className="py-1">
                  {MOCK_SESSIONS.map((session) => (
                    <li key={session.id}>
                      <button
                        type="button"
                        onClick={() => handleSessionSelect(session)}
                        className="flex w-full items-center justify-between gap-3 px-3 py-2.5 text-left transition-colors hover:bg-[var(--primary-softer)]"
                      >
                        <div className="flex flex-col">
                          <span className="text-xs font-bold text-[var(--text)]">{session.year}</span>
                          <span className="text-[11px] font-semibold text-[var(--text-muted)]">{session.semester}</span>
                        </div>
                        {session.id === selectedSession.id && (
                          <Check className="h-4 w-4 text-[var(--primary)]" strokeWidth={2.5} />
                        )}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <button
            type="button"
            aria-label="Notifications"
            className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--border-soft)] bg-[var(--surface-solid)] text-[var(--text-muted)] shadow-[var(--shadow-soft)] transition-colors hover:text-[var(--primary-dark)] sm:h-11 sm:w-11"
          >
            <Bell className="h-5 w-5" strokeWidth={2} />
            <span className="absolute right-1.5 top-1.5 flex h-[16px] w-[16px] items-center justify-center rounded-full border-2 border-white bg-[#f43f5e] text-[9px] font-black text-white sm:h-[18px] sm:w-[18px] sm:text-[10px]">
              3
            </span>
          </button>
{/*
          <Link to="/events/create" className="btn-primary-gradient w-full sm:w-auto">
            <Plus className="h-[18px] w-[18px] shrink-0" strokeWidth={2.5} />
            <span className="hidden sm:inline">Create Event</span>
          </Link> */}
        </div>
      </div>
    </header>
  );
}

export default Navbar;
