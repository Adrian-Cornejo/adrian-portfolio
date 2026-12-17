const DECEMBER = 11;
const JANUARY = 0;
const CHRISTMAS_DAY = 25;
const MS_PER_SECOND = 1000;
const SECONDS_PER_MINUTE = 60;
const SECONDS_PER_HOUR = 60 * SECONDS_PER_MINUTE;
const SECONDS_PER_DAY = 24 * SECONDS_PER_HOUR;

export interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

export type CountdownState =
  | { phase: "to-christmas"; timeLeft: TimeLeft }
  | { phase: "christmas-day" }
  | { phase: "to-new-year"; year: number; timeLeft: TimeLeft };

function timeLeftUntil(target: Date, now: Date): TimeLeft {
  const totalSeconds = Math.max(0, Math.floor((target.getTime() - now.getTime()) / MS_PER_SECOND));
  return {
    days: Math.floor(totalSeconds / SECONDS_PER_DAY),
    hours: Math.floor((totalSeconds % SECONDS_PER_DAY) / SECONDS_PER_HOUR),
    minutes: Math.floor((totalSeconds % SECONDS_PER_HOUR) / SECONDS_PER_MINUTE),
    seconds: totalSeconds % SECONDS_PER_MINUTE,
  };
}

/**
 * Uses the visitor's local time zone: counts to Dec 25, celebrates during Christmas Day,
 * then counts to New Year from Dec 26 until Jan 1.
 */
export function getCountdownState(now: Date): CountdownState {
  const year = now.getFullYear();
  const christmas = new Date(year, DECEMBER, CHRISTMAS_DAY);
  const dayAfterChristmas = new Date(year, DECEMBER, CHRISTMAS_DAY + 1);

  if (now < christmas) return { phase: "to-christmas", timeLeft: timeLeftUntil(christmas, now) };
  if (now < dayAfterChristmas) return { phase: "christmas-day" };

  const newYear = new Date(year + 1, JANUARY, 1);
  return { phase: "to-new-year", year: year + 1, timeLeft: timeLeftUntil(newYear, now) };
}

const MS_PER_DAY = SECONDS_PER_DAY * MS_PER_SECOND;
/** Past this many days the badge stops counting (e.g. Jan 1–6, when Christmas is a year away). */
const MAX_BADGE_DAYS = 31;

export interface BadgeGreeting {
  title: string;
  subtitle: string;
  /** Calendar days left, or null when there is nothing to count. */
  days: number | null;
}

/** Whole calendar days between two local dates (Dec 16 at 23:00 → Dec 25 is 9). */
function calendarDaysBetween(from: Date, to: Date): number {
  const startOfFrom = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  const startOfTo = new Date(to.getFullYear(), to.getMonth(), to.getDate());
  return Math.round((startOfTo.getTime() - startOfFrom.getTime()) / MS_PER_DAY);
}

export function getBadgeGreeting(now: Date): BadgeGreeting {
  const state = getCountdownState(now);
  if (state.phase === "christmas-day") {
    return { title: "¡Hoy es Navidad!", subtitle: "Abre tu regalo", days: null };
  }
  if (state.phase === "to-new-year") {
    const newYear = new Date(state.year, JANUARY, 1);
    return { title: "¡Felices fiestas!", subtitle: `para Año Nuevo ${state.year}`, days: calendarDaysBetween(now, newYear) };
  }
  const christmas = new Date(now.getFullYear(), DECEMBER, CHRISTMAS_DAY);
  const days = calendarDaysBetween(now, christmas);
  if (days > MAX_BADGE_DAYS) {
    return { title: "¡Feliz Año Nuevo!", subtitle: "Gracias por visitarme", days: null };
  }
  return { title: "¡Felices fiestas!", subtitle: "para Navidad", days };
}
