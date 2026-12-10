import { createSeedBookings, SEED_FIXED_SCHEDULES, SEED_ROOMS } from './seed';
import { getTodayDateString } from './booking-utils';
import { Booking, FixedSchedule, Room } from './types';

/**
 * Only non-credential domain data (rooms, fixed schedules, bookings) is persisted
 * in localStorage. Authentication sessions (currentUser) are strictly memory-only
 * so refreshing, closing, or reopening the app always requires a fresh login.
 */
export interface PersistedState {
  rooms: Room[];
  fixedSchedules: FixedSchedule[];
  bookings: Booking[];
}

const STORAGE_KEY = 'siruang_usti_state_v1';

export function buildInitialState(): PersistedState {
  const now = new Date();
  const today = getTodayDateString(now);
  return {
    rooms: SEED_ROOMS,
    fixedSchedules: SEED_FIXED_SCHEDULES,
    bookings: createSeedBookings(today, now),
  };
}

export function loadPersistedState(): PersistedState {
  if (typeof window === 'undefined') {
    return buildInitialState();
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = buildInitialState();
      savePersistedState(initial);
      return initial;
    }
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const initial = buildInitialState();
    const rawRooms =
      Array.isArray(parsed.rooms) && parsed.rooms.length > 0
        ? parsed.rooms
        : initial.rooms;
    return {
      rooms: rawRooms.map((r) => ({
        ...r,
        condition: r.condition ?? 'normal',
      })),
      fixedSchedules:
        Array.isArray(parsed.fixedSchedules) && parsed.fixedSchedules.length > 0
          ? parsed.fixedSchedules
          : initial.fixedSchedules,
      bookings: Array.isArray(parsed.bookings) ? parsed.bookings : initial.bookings,
    };
  } catch {
    return buildInitialState();
  }
}

export function savePersistedState(state: PersistedState): void {
  if (typeof window === 'undefined') return;
  try {
    const sanitized: PersistedState = {
      rooms: state.rooms,
      fixedSchedules: state.fixedSchedules,
      bookings: state.bookings,
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(sanitized));
  } catch {
    // Ignore quota/storage errors in restricted browser modes
  }
}

export function resetPersistedDemoData(): PersistedState {
  const fresh = buildInitialState();
  savePersistedState(fresh);
  return fresh;
}
