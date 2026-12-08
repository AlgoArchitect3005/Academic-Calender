import { createContext, useContext, useState } from "react";

const SessionContext = createContext(null);

// TODO BACKEND:
// Fetch sessions from API
// Persist active session
const MOCK_SESSIONS = [
  { id: 1, year: "2026–2027", semester: "Even Semester", isActive: true },
  { id: 2, year: "2025–2026", semester: "Odd Semester", isActive: false },
  { id: 3, year: "2025–2026", semester: "Even Semester", isActive: false },
];

function SessionProvider({ children }) {
  const [selectedSession, setSelectedSession] = useState(MOCK_SESSIONS[0]);

  const handleSessionSelect = (session) => {
    setSelectedSession(session);
    // TODO BACKEND:
    // Refresh analytics when session changes
  };

  return (
    <SessionContext.Provider value={{ selectedSession, handleSessionSelect, MOCK_SESSIONS }}>
      {children}
    </SessionContext.Provider>
  );
}

function useSession() {
  const context = useContext(SessionContext);
  if (!context) {
    throw new Error("useSession must be used within SessionProvider");
  }
  return context;
}

export { SessionProvider, useSession };
