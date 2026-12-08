import { createContext, useContext, useState, useEffect } from "react";
import axios from "axios";

const EventsContext = createContext(null);

const API = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  headers: { "Content-Type": "application/json" },
});

function EventsProvider({ children }) {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // ── Fetch all events from API ──────────────────────────
  const fetchEvents = async () => {
    try {
      setLoading(true);
      const res = await API.get("/api/calendar-events");
      // API response ko frontend format mein convert karo
      const mapped = res.data.map((e) => ({
        id: e.id,
        title: e.title,
        type: capitalizeFirst(e.eventType),
        department: e.departmentName,
        start: e.startDate,
        end: e.endDate,
        status: capitalizeFirst(e.status),
        color: e.eventColor,
        description: e.description,
        location: e.location,
        organizer: e.organizer,
        semesters: e.semesters,
        calendarId: e.calendarId,
      }));
      setEvents(mapped);
    } catch (err) {
      console.error("Failed to fetch events:", err);
      setError("Failed to load events");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  // ── Add Event ──────────────────────────────────────────
  const addEvent = async (newEvent) => {
    try {
      const res = await API.post("/api/calendar-events", newEvent);
      await fetchEvents(); // Refresh list
      return res.data;
    } catch (err) {
      console.error("Failed to add event:", err);
      throw err;
    }
  };

  // ── Delete Event ───────────────────────────────────────
  const deleteEvent = async (eventId) => {
    try {
      await API.delete(`/api/calendar-events/${eventId}`);
      setEvents((prev) => prev.filter((e) => e.id !== eventId));
    } catch (err) {
      console.error("Failed to delete event:", err);
      throw err;
    }
  };

  // ── Update Event ───────────────────────────────────────
  const updateEvent = async (eventId, updatedData) => {
    try {
      const res = await API.put(`/api/calendar-events/${eventId}`, updatedData);
      await fetchEvents(); // Refresh list
      return res.data;
    } catch (err) {
      console.error("Failed to update event:", err);
      throw err;
    }
  };

  return (
    <EventsContext.Provider
      value={{ events, loading, error, addEvent, deleteEvent, updateEvent, fetchEvents }}
    >
      {children}
    </EventsContext.Provider>
  );
}

// Helper
function capitalizeFirst(str) {
  if (!str) return "";
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

function useEvents() {
  const context = useContext(EventsContext);
  if (!context) {
    throw new Error("useEvents must be used within EventsProvider");
  }
  return context;
}

export { EventsProvider, useEvents };