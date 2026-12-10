import {
  Booking,
  ConflictCheckResult,
  FixedSchedule,
  Room,
  RoomRealtimeStatus,
  TimelineBlock,
  TimeSlotSuggestion,
} from './types';

export const OPEN_MINUTES = 8 * 60;  // 08:00 WIB
export const CLOSE_MINUTES = 21 * 60; // 21:00 WIB

/**
 * Format local date as YYYY-MM-DD (avoiding UTC off-by-one shifts).
 */
export function getTodayDateString(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function timeToMinutes(time: string): number {
  const parts = time.split(':');
  if (parts.length !== 2) return NaN;
  const hours = Number(parts[0]);
  const minutes = Number(parts[1]);
  if (Number.isNaN(hours) || Number.isNaN(minutes)) return NaN;
  return hours * 60 + minutes;
}

export function minutesToTime(totalMinutes: number): string {
  const clamped = Math.max(0, Math.min(24 * 60, totalMinutes));
  const h = Math.floor(clamped / 60);
  const m = clamped % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function getCurrentWibMinutes(now: Date = new Date()): number {
  return now.getHours() * 60 + now.getMinutes();
}

export function formatDateIndonesian(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return dateStr;
  const dateObj = new Date(y, m - 1, d);
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(dateObj);
}

/**
 * Generates a deterministic deadline ISO string (15 minutes after slot start or creation).
 */
export function computeCheckInDeadline(
  date: string,
  startTime: string,
  now: Date = new Date()
): string {
  const [y, m, d] = date.split('-').map(Number);
  const [hh, mm] = startTime.split(':').map(Number);
  const slotStart = new Date(y, (m || 1) - 1, d || 1, hh || 0, mm || 0, 0, 0);
  const baseMs = Math.max(slotStart.getTime(), now.getTime());
  return new Date(baseMs + 15 * 60 * 1000).toISOString();
}

/**
 * Checks if two half-open intervals [aStart, aEnd) and [bStart, bEnd) overlap.
 * Adjacent intervals (e.g., 10:00-12:00 and 12:00-13:00) DO NOT overlap.
 */
export function intervalsOverlap(
  aStart: number,
  aEnd: number,
  bStart: number,
  bEnd: number
): boolean {
  return aStart < bEnd && aEnd > bStart;
}

/**
 * Computes available gaps in a room for a given date between 08:00 and 21:00 WIB.
 */
export function getAvailableSlotsForDay(params: {
  roomId: string;
  date: string;
  fixedSchedules: FixedSchedule[];
  bookings: Booking[];
  minDurationMinutes?: number;
  excludeBookingId?: string;
}): TimeSlotSuggestion[] {
  const {
    roomId,
    date,
    fixedSchedules,
    bookings,
    minDurationMinutes = 30,
    excludeBookingId,
  } = params;

  const busyIntervals: Array<{ start: number; end: number }> = [];

  for (const fs of fixedSchedules) {
    if (fs.roomId !== roomId) continue;
    const start = timeToMinutes(fs.startTime);
    const end = timeToMinutes(fs.endTime);
    if (!Number.isNaN(start) && !Number.isNaN(end) && end > start) {
      busyIntervals.push({ start, end });
    }
  }

  for (const bk of bookings) {
    if (bk.roomId !== roomId || bk.date !== date) continue;
    if (excludeBookingId && bk.id === excludeBookingId) continue;
    if (bk.status !== 'pending_checkin' && bk.status !== 'checked_in') continue;
    const start = timeToMinutes(bk.startTime);
    const end = timeToMinutes(bk.endTime);
    if (!Number.isNaN(start) && !Number.isNaN(end) && end > start) {
      busyIntervals.push({ start, end });
    }
  }

  busyIntervals.sort((a, b) => a.start - b.start);

  const merged: Array<{ start: number; end: number }> = [];
  for (const interval of busyIntervals) {
    const clampedStart = Math.max(OPEN_MINUTES, interval.start);
    const clampedEnd = Math.min(CLOSE_MINUTES, interval.end);
    if (clampedEnd <= clampedStart) continue;
    if (merged.length === 0 || clampedStart > merged[merged.length - 1].end) {
      merged.push({ start: clampedStart, end: clampedEnd });
    } else {
      merged[merged.length - 1].end = Math.max(
        merged[merged.length - 1].end,
        clampedEnd
      );
    }
  }

  const freeSlots: TimeSlotSuggestion[] = [];
  let cursor = OPEN_MINUTES;

  for (const busy of merged) {
    if (busy.start - cursor >= minDurationMinutes) {
      freeSlots.push({
        startTime: minutesToTime(cursor),
        endTime: minutesToTime(busy.start),
      });
    }
    cursor = Math.max(cursor, busy.end);
  }

  if (CLOSE_MINUTES - cursor >= minDurationMinutes) {
    freeSlots.push({
      startTime: minutesToTime(cursor),
      endTime: minutesToTime(CLOSE_MINUTES),
    });
  }

  return freeSlots;
}

/**
 * Core conflict detector: validates time bounds, checks fixed kuliah schedules,
 * and checks active/pending bookings on the same room and date.
 */
export function checkConflict(params: {
  roomId: string;
  date: string;
  startTime: string;
  endTime: string;
  fixedSchedules: FixedSchedule[];
  bookings: Booking[];
  excludeBookingId?: string;
  room?: Room;
}): ConflictCheckResult {
  const {
    roomId,
    date,
    startTime,
    endTime,
    fixedSchedules,
    bookings,
    excludeBookingId,
    room,
  } = params;

  if (room && room.condition !== 'normal') {
    const label =
      room.condition === 'rusak' ? 'Rusak / Tidak Layak Pakai' : 'Dalam Perbaikan';
    const notePart = room.conditionNote ? ` Catatan Sarpras: ${room.conditionNote}.` : '';
    return {
      hasConflict: true,
      errorMessage: `Ruangan ${room.code} sedang berstatus ${label} sehingga tidak dapat dipesan saat ini.${notePart}`,
      conflictDetail: {
        source: 'validation',
        title: `Ruangan ${label}`,
        timeRange: 'Tidak tersedia',
      },
      suggestedSlots: [],
    };
  }

  const startMin = timeToMinutes(startTime);
  const endMin = timeToMinutes(endTime);

  if (!date) {
    return {
      hasConflict: true,
      errorMessage: 'Tanggal peminjaman wajib dipilih.',
      conflictDetail: {
        source: 'validation',
        title: 'Tanggal belum diisi',
        timeRange: '-',
      },
      suggestedSlots: [],
    };
  }

  if (Number.isNaN(startMin) || Number.isNaN(endMin)) {
    return {
      hasConflict: true,
      errorMessage: 'Format jam mulai dan jam selesai tidak valid.',
      conflictDetail: {
        source: 'validation',
        title: 'Format waktu tidak valid',
        timeRange: `${startTime}–${endTime}`,
      },
      suggestedSlots: [],
    };
  }

  if (endMin <= startMin) {
    return {
      hasConflict: true,
      errorMessage:
        'Jam selesai harus lebih besar dari jam mulai (tidak boleh sama atau lebih awal).',
      conflictDetail: {
        source: 'validation',
        title: 'Rentang waktu tidak valid',
        timeRange: `${startTime}–${endTime}`,
      },
      suggestedSlots: getAvailableSlotsForDay({
        roomId,
        date,
        fixedSchedules,
        bookings,
        minDurationMinutes: 30,
        excludeBookingId,
      }),
    };
  }

  if (startMin < OPEN_MINUTES || endMin > CLOSE_MINUTES) {
    return {
      hasConflict: true,
      errorMessage:
        'Jam peminjaman harus berada dalam jam operasional kampus USTI (08.00–21.00 WIB).',
      conflictDetail: {
        source: 'validation',
        title: 'Di luar jam operasional',
        timeRange: `${startTime}–${endTime}`,
      },
      suggestedSlots: getAvailableSlotsForDay({
        roomId,
        date,
        fixedSchedules,
        bookings,
        minDurationMinutes: Math.min(endMin - startMin, 60),
        excludeBookingId,
      }),
    };
  }

  const requestedDuration = endMin - startMin;

  // 1. Check against Fixed Schedules (Jadwal Kuliah Tetap)
  for (const fs of fixedSchedules) {
    if (fs.roomId !== roomId) continue;
    const fsStart = timeToMinutes(fs.startTime);
    const fsEnd = timeToMinutes(fs.endTime);
    if (intervalsOverlap(startMin, endMin, fsStart, fsEnd)) {
      const suggestions = getAvailableSlotsForDay({
        roomId,
        date,
        fixedSchedules,
        bookings,
        minDurationMinutes: Math.min(requestedDuration, 60),
        excludeBookingId,
      });

      return {
        hasConflict: true,
        errorMessage: `Bentrok dengan jadwal kuliah tetap "${fs.courseName}" (${fs.classGroup}) pukul ${fs.startTime}–${fs.endTime} WIB.`,
        conflictDetail: {
          source: 'fixed_schedule',
          title: `${fs.courseName} (${fs.classGroup})`,
          timeRange: `${fs.startTime}–${fs.endTime} WIB`,
        },
        suggestedSlots: suggestions,
      };
    }
  }

  // 2. Check against active/pending Bookings on the same room & date
  for (const bk of bookings) {
    if (bk.roomId !== roomId || bk.date !== date) continue;
    if (excludeBookingId && bk.id === excludeBookingId) continue;
    if (bk.status !== 'pending_checkin' && bk.status !== 'checked_in') continue;

    const bkStart = timeToMinutes(bk.startTime);
    const bkEnd = timeToMinutes(bk.endTime);
    if (intervalsOverlap(startMin, endMin, bkStart, bkEnd)) {
      const statusText =
        bk.status === 'checked_in' ? 'sedang aktif digunakan' : 'menunggu check-in';
      const suggestions = getAvailableSlotsForDay({
        roomId,
        date,
        fixedSchedules,
        bookings,
        minDurationMinutes: Math.min(requestedDuration, 60),
        excludeBookingId,
      });

      return {
        hasConflict: true,
        errorMessage: `Bentrok dengan pemesanan ${bk.userName} (${statusText}) pukul ${bk.startTime}–${bk.endTime} WIB.`,
        conflictDetail: {
          source: 'booking',
          title: `Booking oleh ${bk.userName} (${bk.ticketCode})`,
          timeRange: `${bk.startTime}–${bk.endTime} WIB`,
        },
        suggestedSlots: suggestions,
      };
    }
  }

  return {
    hasConflict: false,
    suggestedSlots: [],
  };
}

/**
 * Releases any booking in 'pending_checkin' whose 15-minute check-in deadline has passed.
 * Returns both the updated array and the count of newly released bookings.
 */
export function autoReleaseExpiredBookings(
  bookings: Booking[],
  now: Date = new Date()
): { updatedBookings: Booking[]; releasedCount: number } {
  let releasedCount = 0;
  const nowMs = now.getTime();

  const updatedBookings = bookings.map((bk) => {
    if (bk.status !== 'pending_checkin') return bk;
    const deadlineMs = new Date(bk.checkInDeadline).getTime();
    if (!Number.isNaN(deadlineMs) && nowMs > deadlineMs) {
      releasedCount += 1;
      return {
        ...bk,
        status: 'auto_released' as const,
        autoReleasedAt: now.toISOString(),
      };
    }
    return bk;
  });

  return { updatedBookings, releasedCount };
}

/**
 * Computes real-time room status at a specific point in time (default: now WIB).
 */
export function getRoomCurrentStatus(params: {
  roomId: string;
  fixedSchedules: FixedSchedule[];
  bookings: Booking[];
  now?: Date;
  room?: Room;
}): {
  status: RoomRealtimeStatus;
  detailText: string;
  untilTime?: string;
} {
  const { roomId, fixedSchedules, bookings, now = new Date(), room } = params;

  if (room?.condition === 'rusak') {
    return {
      status: 'Rusak',
      detailText:
        room.conditionNote?.trim() ||
        'Dilaporkan rusak oleh Sarpras (tidak dapat dipesan)',
    };
  }

  if (room?.condition === 'perbaikan') {
    return {
      status: 'Dalam Perbaikan',
      detailText:
        room.conditionNote?.trim() ||
        'Sedang dalam perbaikan teknis oleh Sarpras',
    };
  }

  const today = getTodayDateString(now);
  const nowMinutes = getCurrentWibMinutes(now);

  // If outside 08:00-21:00, check if within operational hours or still show status accurately
  for (const fs of fixedSchedules) {
    if (fs.roomId !== roomId) continue;
    const start = timeToMinutes(fs.startTime);
    const end = timeToMinutes(fs.endTime);
    if (nowMinutes >= start && nowMinutes < end) {
      return {
        status: 'Terpakai Kuliah',
        detailText: `${fs.courseName} (${fs.classGroup})`,
        untilTime: fs.endTime,
      };
    }
  }

  for (const bk of bookings) {
    if (bk.roomId !== roomId || bk.date !== today) continue;
    const start = timeToMinutes(bk.startTime);
    const end = timeToMinutes(bk.endTime);
    if (bk.status === 'checked_in' && nowMinutes >= start && nowMinutes < end) {
      return {
        status: 'Aktif Digunakan',
        detailText: `${bk.userName} • ${bk.purpose}`,
        untilTime: bk.endTime,
      };
    }
  }

  for (const bk of bookings) {
    if (bk.roomId !== roomId || bk.date !== today) continue;
    const start = timeToMinutes(bk.startTime);
    const end = timeToMinutes(bk.endTime);
    // Show Menunggu Check-in if currently inside slot OR booking starts soon / pending today within slot
    if (
      bk.status === 'pending_checkin' &&
      ((nowMinutes >= start && nowMinutes < end) ||
        (start >= nowMinutes && start - nowMinutes <= 15))
    ) {
      return {
        status: 'Menunggu Check-in',
        detailText: `Tiket ${bk.ticketCode} (${bk.userName})`,
        untilTime: bk.endTime,
      };
    }
  }

  // Find next busy slot today
  const todaySlots = getAvailableSlotsForDay({
    roomId,
    date: today,
    fixedSchedules,
    bookings,
    minDurationMinutes: 15,
  });

  const currentFree = todaySlots.find((s) => {
    const start = timeToMinutes(s.startTime);
    const end = timeToMinutes(s.endTime);
    return nowMinutes >= start && nowMinutes < end;
  });

  if (currentFree) {
    return {
      status: 'Tersedia',
      detailText: `Kosong hingga ${currentFree.endTime} WIB`,
      untilTime: currentFree.endTime,
    };
  }

  return {
    status: 'Tersedia',
    detailText:
      todaySlots.length > 0
        ? `${todaySlots.length} slot kosong tersedia hari ini`
        : 'Tidak ada jadwal aktif saat ini',
  };
}

/**
 * Builds an ordered 08:00-21:00 WIB timeline of occupied & free blocks for a room on a date.
 */
export function getRoomDayTimeline(params: {
  roomId: string;
  date: string;
  fixedSchedules: FixedSchedule[];
  bookings: Booking[];
}): TimelineBlock[] {
  const { roomId, date, fixedSchedules, bookings } = params;

  const occupied: TimelineBlock[] = [];

  for (const fs of fixedSchedules) {
    if (fs.roomId !== roomId) continue;
    const startMinutes = timeToMinutes(fs.startTime);
    const endMinutes = timeToMinutes(fs.endTime);
    occupied.push({
      id: fs.id,
      type: 'fixed_schedule',
      label: fs.courseName,
      sublabel: `${fs.classGroup} • ${fs.lecturer}`,
      startTime: fs.startTime,
      endTime: fs.endTime,
      startMinutes,
      endMinutes,
    });
  }

  for (const bk of bookings) {
    if (bk.roomId !== roomId || bk.date !== date) continue;
    if (bk.status !== 'pending_checkin' && bk.status !== 'checked_in') continue;
    const startMinutes = timeToMinutes(bk.startTime);
    const endMinutes = timeToMinutes(bk.endTime);
    occupied.push({
      id: bk.id,
      type: bk.status === 'checked_in' ? 'booking_active' : 'booking_pending',
      label:
        bk.status === 'checked_in'
          ? `Dipinjam: ${bk.userName}`
          : `Menunggu Check-in: ${bk.userName}`,
      sublabel: `${bk.ticketCode} • ${bk.purpose}`,
      startTime: bk.startTime,
      endTime: bk.endTime,
      startMinutes,
      endMinutes,
    });
  }

  occupied.sort((a, b) => a.startMinutes - b.startMinutes);

  const timeline: TimelineBlock[] = [];
  let cursor = OPEN_MINUTES;

  for (const block of occupied) {
    const start = Math.max(OPEN_MINUTES, block.startMinutes);
    const end = Math.min(CLOSE_MINUTES, block.endMinutes);
    if (end <= start) continue;

    if (start > cursor) {
      timeline.push({
        id: `free-${cursor}-${start}`,
        type: 'free',
        label: 'Slot Tersedia untuk Booking',
        sublabel: 'Siap dipesan mahasiswa & dosen',
        startTime: minutesToTime(cursor),
        endTime: minutesToTime(start),
        startMinutes: cursor,
        endMinutes: start,
      });
    }

    timeline.push({
      ...block,
      startTime: minutesToTime(start),
      endTime: minutesToTime(end),
      startMinutes: start,
      endMinutes: end,
    });
    cursor = Math.max(cursor, end);
  }

  if (cursor < CLOSE_MINUTES) {
    timeline.push({
      id: `free-${cursor}-${CLOSE_MINUTES}`,
      type: 'free',
      label: 'Slot Tersedia untuk Booking',
      sublabel: 'Siap dipesan mahasiswa & dosen',
      startTime: minutesToTime(cursor),
      endTime: minutesToTime(CLOSE_MINUTES),
      startMinutes: cursor,
      endMinutes: CLOSE_MINUTES,
    });
  }

  return timeline;
}

export function generateTicketCode(roomCode: string): string {
  const cleanRoom = roomCode.replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 5);
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return `USTI-${cleanRoom}-${randomDigits}`;
}
