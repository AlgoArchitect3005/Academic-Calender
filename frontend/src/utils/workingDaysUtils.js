/**
 * Working Days Utility
 * Calculates free working days from current date until session end
 */

// TODO BACKEND: Session dates from API
const SESSION_START_DATE = new Date("2026-01-01");
const SESSION_END_DATE = new Date("2026-07-31");

/**
 * Get the current date
 * @returns {Date} Current date
 */
export function getCurrentDate() {
  return new Date();
}

/**
 * Get session dates
 * @returns {Object} Session start and end dates
 */
export function getSessionDates() {
  return {
    start: SESSION_START_DATE,
    end: SESSION_END_DATE,
  };
}

/**
 * Calculate total remaining days from current date to session end
 * @param {Date} currentDate - Current date
 * @param {Date} sessionEnd - Session end date
 * @returns {number} Total remaining days
 */
export function calculateRemainingDays(currentDate, sessionEnd) {
  const diffTime = sessionEnd - currentDate;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return Math.max(0, diffDays);
}

/**
 * Count Sundays between two dates
 * @param {Date} startDate - Start date
 * @param {Date} endDate - End date
 * @returns {number} Number of Sundays
 */
export function countSundays(startDate, endDate) {
  let count = 0;
  let current = new Date(startDate);

  while (current <= endDate) {
    if (current.getDay() === 0) {
      count++;
    }
    current.setDate(current.getDate() + 1);
  }

  return count;
}

/**
 * Filter events by date range and type
 * @param {Array} events - All events from EventsContext
 * @param {Date} startDate - Start date
 * @param {Date} endDate - End date
 * @param {string} type - Event type to filter (optional)
 * @returns {Array} Filtered events
 */
export function filterEventsByDateRange(events, startDate, endDate, type = null) {
  return events.filter((event) => {
    const eventDate = new Date(event.start);
    const isInRange = eventDate >= startDate && eventDate <= endDate;
    const matchesType = type ? event.type === type : true;
    return isInRange && matchesType;
  });
}

/**
 * Calculate free working days
 * Formula: Remaining Days - Sundays - Holidays - Exams - Events = Free Working Days
 * @param {Array} events - All events from EventsContext
 * @param {Date} currentDate - Current date (optional, defaults to today)
 * @param {Date} sessionEnd - Session end date (optional, defaults to SESSION_END_DATE)
 * @returns {Object} Calculation results
 */
export function calculateFreeWorkingDays(events, currentDate = null, sessionEnd = null) {
  const today = currentDate || getCurrentDate();
  const end = sessionEnd || SESSION_END_DATE;

  // TODO BACKEND: Events from API
  const allEvents = events || [];

  // Calculate remaining days
  const remainingDays = calculateRemainingDays(today, end);

  // Count Sundays
  const sundays = countSundays(today, end);

  // TODO BACKEND: Holidays from API
  const holidays = filterEventsByDateRange(allEvents, today, end, "Holiday").length;

  // TODO BACKEND: Exams from API
  const exams = filterEventsByDateRange(allEvents, today, end, "Exam").length;

  // Count other events (Workshop, Seminar, Event, Deadline)
  const otherEvents = filterEventsByDateRange(allEvents, today, end).filter(
    (event) => !["Holiday", "Exam"].includes(event.type)
  ).length;

  // Calculate free working days
  const freeWorkingDays = remainingDays - sundays - holidays - exams - otherEvents;

  return {
    remainingDays,
    sundays,
    holidays,
    exams,
    events: otherEvents,
    freeWorkingDays: Math.max(0, freeWorkingDays),
  };
}

/**
 * Get detailed breakdown of events by type in date range
 * @param {Array} events - All events from EventsContext
 * @param {Date} startDate - Start date
 * @param {Date} endDate - End date
 * @returns {Object} Event counts by type
 */
export function getEventBreakdown(events, startDate, endDate) {
  const filteredEvents = filterEventsByDateRange(events, startDate, endDate);

  const breakdown = {
    Holiday: 0,
    Exam: 0,
    Workshop: 0,
    Seminar: 0,
    Event: 0,
    Deadline: 0,
  };

  filteredEvents.forEach((event) => {
    if (breakdown.hasOwnProperty(event.type)) {
      breakdown[event.type]++;
    }
  });

  return breakdown;
}

/**
 * Calculate available days from current date until session end
 * Formula: Available Days = Remaining Days - Blocked Days
 * Blocked Days includes: Sundays, Holidays, Exams, Events, Workshops, Seminars
 * Each blocked date is counted only once, even if multiple events exist on same date
 * Past dates are excluded from calculation
 * @param {Array} events - All events from EventsContext
 * @param {Date} currentDate - Current date (optional, defaults to today)
 * @param {Date} sessionEnd - Session end date (optional, defaults to SESSION_END_DATE)
 * @returns {Object} Calculation results
 */
export function calculateAvailableDays(events, currentDate = null, sessionEnd = null) {
  const today = currentDate || getCurrentDate();
  const end = sessionEnd || SESSION_END_DATE;

  // TODO BACKEND: Events from API
  const allEvents = events || [];

  // Calculate remaining days (excludes past dates)
  const remainingDays = calculateRemainingDays(today, end);

  // Collect all blocked dates (unique only)
  const blockedDates = new Set();

  // Add Sundays (only from current date onwards)
  let current = new Date(today);
  let sundayCount = 0;
  while (current <= end) {
    if (current.getDay() === 0) {
      blockedDates.add(current.toISOString().split('T')[0]);
      sundayCount++;
    }
    current.setDate(current.getDate() + 1);
  }

  // Add all event dates (Holidays, Exams, Events, Workshops, Seminars, Deadlines)
  // Only events from current date onwards are included
  const filteredEvents = filterEventsByDateRange(allEvents, today, end);
  filteredEvents.forEach((event) => {
    const eventDate = new Date(event.start);
    // Add all dates in the event range
    const endDate = new Date(event.end);
    let dateCursor = new Date(eventDate);
    while (dateCursor <= endDate) {
      blockedDates.add(dateCursor.toISOString().split('T')[0]);
      dateCursor.setDate(dateCursor.getDate() + 1);
    }
  });

  const blockedDays = blockedDates.size;
  const availableDays = remainingDays - blockedDays;

  return {
    remainingDays,
    sundays: sundayCount,
    uniqueBlockedDates: blockedDays,
    availableDays: Math.max(0, availableDays),
  };
}
