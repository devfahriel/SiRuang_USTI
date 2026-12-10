'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  autoReleaseExpiredBookings,
  checkConflict,
  computeCheckInDeadline,
  generateTicketCode,
} from '@/lib/booking-utils';
import { DEMO_USERS, ROLE_ACCESS_CREDENTIALS } from '@/lib/seed';
import {
  buildInitialState,
  loadPersistedState,
  resetPersistedDemoData,
  savePersistedState,
} from '@/lib/storage';
import {
  Booking,
  ConflictCheckResult,
  FixedSchedule,
  Room,
  RoomCondition,
  UserProfile,
  UserRole,
} from '@/lib/types';

export type NavTab = 'beranda' | 'cari' | 'booking' | 'admin_profil';

interface CreateBookingInput {
  roomId: string;
  date: string;
  startTime: string;
  endTime: string;
  purpose: string;
}

interface CreateBookingResult {
  ok: boolean;
  booking?: Booking;
  conflict?: ConflictCheckResult;
}

interface SiRuangContextValue {
  isHydrated: boolean;
  now: Date;
  currentUser: UserProfile | null;
  rooms: Room[];
  fixedSchedules: FixedSchedule[];
  bookings: Booking[];
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  preselectedRoomId: string | null;
  openBookingForRoom: (roomId: string | null) => void;
  isBookingModalOpen: boolean;
  setIsBookingModalOpen: (open: boolean) => void;
  toastMessage: { type: 'success' | 'info' | 'warning'; text: string } | null;
  clearToast: () => void;
  showToast: (type: 'success' | 'info' | 'warning', text: string) => void;
  loginWithEmail: (email: string, password: string) => { ok: boolean; error?: string };
  logout: () => void;
  createBooking: (input: CreateBookingInput) => CreateBookingResult;
  checkInBooking: (bookingId: string) => void;
  cancelBooking: (bookingId: string) => void;
  simulateExpired15Min: (bookingId?: string) => number;
  addRoom: (room: Omit<Room, 'id'>) => void;
  updateRoom: (room: Room) => void;
  setRoomCondition: (roomId: string, condition: RoomCondition, note?: string) => void;
  deleteRoom: (roomId: string) => void;
  resetDemoData: () => void;
}

const SiRuangContext = createContext<SiRuangContextValue | undefined>(undefined);

export function SiRuangProvider({ children }: { children: React.ReactNode }) {
  const [isHydrated, setIsHydrated] = useState(false);
  const [now, setNow] = useState<Date>(() => new Date());
  const [rooms, setRooms] = useState<Room[]>(() => buildInitialState().rooms);
  const [fixedSchedules, setFixedSchedules] = useState<FixedSchedule[]>(
    () => buildInitialState().fixedSchedules
  );
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);

  const [activeTab, setActiveTab] = useState<NavTab>('beranda');
  const [preselectedRoomId, setPreselectedRoomId] = useState<string | null>(null);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<{
    type: 'success' | 'info' | 'warning';
    text: string;
  } | null>(null);

  const showToast = useCallback(
    (type: 'success' | 'info' | 'warning', text: string) => {
      setToastMessage({ type, text });
    },
    []
  );

  const clearToast = useCallback(() => {
    setToastMessage(null);
  }, []);

  // Hydrate rooms/schedules/bookings from localStorage and immediately run autoReleaseExpiredBookings.
  // Note: currentUser is NEVER restored from storage so reload/reopen always requires login.
  useEffect(() => {
    const currentNow = new Date();
    const loaded = loadPersistedState();
    const { updatedBookings, releasedCount } = autoReleaseExpiredBookings(
      loaded.bookings,
      currentNow
    );

    setRooms(loaded.rooms);
    setFixedSchedules(loaded.fixedSchedules);
    setBookings(updatedBookings);
    setCurrentUser(null);
    setNow(currentNow);
    setIsHydrated(true);

    if (releasedCount > 0) {
      savePersistedState({
        ...loaded,
        bookings: updatedBookings,
      });
    }
  }, []);

  // Force fresh login if page is restored from browser back/forward cache (bfcache)
  useEffect(() => {
    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) {
        setCurrentUser(null);
        setActiveTab('beranda');
        setIsBookingModalOpen(false);
        setToastMessage(null);
      }
    };
    window.addEventListener('pageshow', handlePageShow);
    return () => window.removeEventListener('pageshow', handlePageShow);
  }, []);

  // Persist domain data (excluding currentUser) whenever state changes after hydration
  useEffect(() => {
    if (!isHydrated) return;
    savePersistedState({
      rooms,
      fixedSchedules,
      bookings,
    });
  }, [isHydrated, rooms, fixedSchedules, bookings]);

  // Periodic clock & auto-release check every 15 seconds
  useEffect(() => {
    if (!isHydrated) return;
    const timer = window.setInterval(() => {
      const tick = new Date();
      setNow(tick);
      setBookings((prev) => {
        const { updatedBookings, releasedCount } = autoReleaseExpiredBookings(prev, tick);
        return releasedCount > 0 ? updatedBookings : prev;
      });
    }, 15000);
    return () => window.clearInterval(timer);
  }, [isHydrated]);

  // Auto-dismiss toast after 5s
  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => {
      setToastMessage(null);
    }, 5000);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const openBookingForRoom = useCallback((roomId: string | null) => {
    setPreselectedRoomId(roomId);
    setIsBookingModalOpen(true);
  }, []);

  const loginWithEmail = useCallback(
    (email: string, password: string): { ok: boolean; error?: string } => {
      const normalized = email.trim().toLowerCase();
      if (!normalized.endsWith('@usti.ac.id')) {
        return {
          ok: false,
          error: 'Gunakan alamat email resmi kampus berakhiran @usti.ac.id.',
        };
      }
      if (password.trim().length < 6) {
        return {
          ok: false,
          error: 'Kata sandi minimal terdiri dari 6 karakter.',
        };
      }

      const matchedDemo = Object.values(DEMO_USERS).find(
        (u) => u.email.toLowerCase() === normalized
      );

      if (matchedDemo) {
        const expectedCred = ROLE_ACCESS_CREDENTIALS[matchedDemo.role];
        if (password.trim() !== expectedCred.pin) {
          return {
            ok: false,
            error: `Kata sandi / PIN untuk akun ${matchedDemo.role.toUpperCase()} tidak valid.`,
          };
        }
        setCurrentUser(matchedDemo);
        setActiveTab('beranda');
        showToast('success', `Selamat datang, ${matchedDemo.name}.`);
        return { ok: true };
      }

      // Build profile from email for general @usti.ac.id mahasiswa only (prevent privilege escalation)
      const localPart = normalized.split('@')[0] || 'Pengguna';
      const displayName = localPart
        .split(/[._-]+/)
        .filter(Boolean)
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(' ');

      const customUser: UserProfile = {
        id: `usr-${localPart}`,
        name: displayName || 'Civitas USTI',
        email: normalized,
        role: 'mahasiswa',
        identifier: '2455201099',
        unit: 'Mahasiswa • Prodi Teknologi Informasi',
      };

      setCurrentUser(customUser);
      setActiveTab('beranda');
      showToast('success', `Berhasil masuk sebagai ${customUser.name}.`);
      return { ok: true };
    },
    [showToast]
  );

  const logout = useCallback(() => {
    setCurrentUser(null);
    setActiveTab('beranda');
    setIsBookingModalOpen(false);
    setToastMessage(null);
  }, []);

  const createBooking = useCallback(
    (input: CreateBookingInput): CreateBookingResult => {
      if (!currentUser) {
        return {
          ok: false,
          conflict: {
            hasConflict: true,
            errorMessage: 'Silakan masuk terlebih dahulu sebelum memesan ruangan.',
            suggestedSlots: [],
          },
        };
      }

      const targetRoom = rooms.find((r) => r.id === input.roomId);
      const conflict = checkConflict({
        roomId: input.roomId,
        date: input.date,
        startTime: input.startTime,
        endTime: input.endTime,
        fixedSchedules,
        bookings,
        room: targetRoom,
      });

      if (conflict.hasConflict) {
        return { ok: false, conflict };
      }

      const room = targetRoom;
      const createdNow = new Date();
      const newBooking: Booking = {
        id: `bk-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        ticketCode: generateTicketCode(room?.code ?? 'USTI'),
        roomId: input.roomId,
        userId: currentUser.id,
        userName: currentUser.name,
        userEmail: currentUser.email,
        userRole: currentUser.role,
        date: input.date,
        startTime: input.startTime,
        endTime: input.endTime,
        purpose: input.purpose.trim(),
        status: 'pending_checkin',
        createdAt: createdNow.toISOString(),
        checkInDeadline: computeCheckInDeadline(input.date, input.startTime, createdNow),
      };

      setBookings((prev) => [newBooking, ...prev]);
      showToast(
        'success',
        `Tiket ${newBooking.ticketCode} berhasil diterbitkan! Segera lakukan QR Check-in.`
      );
      return { ok: true, booking: newBooking };
    },
    [bookings, currentUser, fixedSchedules, rooms, showToast]
  );

  const checkInBooking = useCallback(
    (bookingId: string) => {
      const checkInNow = new Date().toISOString();
      setBookings((prev) =>
        prev.map((bk) =>
          bk.id === bookingId && bk.status === 'pending_checkin'
            ? { ...bk, status: 'checked_in', checkedInAt: checkInNow }
            : bk
        )
      );
      showToast('success', 'QR Check-in berhasil! Ruangan kini berstatus Aktif Digunakan.');
    },
    [showToast]
  );

  const cancelBooking = useCallback(
    (bookingId: string) => {
      setBookings((prev) =>
        prev.map((bk) =>
          bk.id === bookingId &&
          (bk.status === 'pending_checkin' || bk.status === 'checked_in')
            ? { ...bk, status: 'cancelled' }
            : bk
        )
      );
      showToast('info', 'Pemesanan ruangan dibatalkan. Slot kini kembali tersedia.');
    },
    [showToast]
  );

  const simulateExpired15Min = useCallback(
    (bookingId?: string): number => {
      let releasedCount = 0;
      const simulatedFutureMs =
        Math.max(
          Date.now(),
          ...bookings
            .filter((b) =>
              bookingId ? b.id === bookingId : b.status === 'pending_checkin'
            )
            .map((b) => new Date(b.checkInDeadline).getTime())
        ) +
        60 * 1000;

      const simulatedNow = new Date(simulatedFutureMs);

      setBookings((prev) => {
        if (bookingId) {
          const targetOnly = prev.map((b) => {
            if (b.id !== bookingId || b.status !== 'pending_checkin') return b;
            const { updatedBookings, releasedCount: count } =
              autoReleaseExpiredBookings([b], simulatedNow);
            releasedCount += count;
            return updatedBookings[0];
          });
          return targetOnly;
        }
        const res = autoReleaseExpiredBookings(prev, simulatedNow);
        releasedCount = res.releasedCount;
        return res.updatedBookings;
      });

      if (releasedCount > 0) {
        showToast(
          'warning',
          `Simulasi +15 menit: ${releasedCount} tiket hangus (Auto-Released) dan ruangan kembali tersedia.`
        );
      } else {
        showToast('info', 'Tidak ada tiket berstatus Menunggu Check-in untuk disimulasikan.');
      }
      return releasedCount;
    },
    [bookings, showToast]
  );

  const addRoom = useCallback(
    (roomData: Omit<Room, 'id'>) => {
      const newRoom: Room = {
        ...roomData,
        id: `room-${Date.now()}`,
      };
      setRooms((prev) => [...prev, newRoom]);
      showToast('success', `Ruangan ${newRoom.code} berhasil ditambahkan.`);
    },
    [showToast]
  );

  const updateRoom = useCallback(
    (updated: Room) => {
      setRooms((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
      showToast('success', `Data ruangan ${updated.code} berhasil diperbarui.`);
    },
    [showToast]
  );

  const setRoomCondition = useCallback(
    (roomId: string, condition: RoomCondition, note?: string) => {
      const target = rooms.find((r) => r.id === roomId);
      const updatedAt = new Date().toISOString();
      setRooms((prev) =>
        prev.map((r) =>
          r.id === roomId
            ? {
                ...r,
                condition,
                conditionNote: condition === 'normal' ? undefined : note?.trim() || r.conditionNote,
                conditionUpdatedAt: updatedAt,
              }
            : r
        )
      );
      const label =
        condition === 'normal'
          ? 'Siap Pakai (Normal)'
          : condition === 'rusak'
            ? 'Rusak'
            : 'Dalam Perbaikan';
      showToast(
        condition === 'normal' ? 'success' : 'warning',
        `Status kondisi ${target?.code ?? 'ruangan'} diubah menjadi ${label}.`
      );
    },
    [rooms, showToast]
  );

  const deleteRoom = useCallback(
    (roomId: string) => {
      const target = rooms.find((r) => r.id === roomId);
      setRooms((prev) => prev.filter((r) => r.id !== roomId));
      setBookings((prev) => prev.filter((b) => b.roomId !== roomId));
      showToast(
        'info',
        `Ruangan ${target?.code ?? ''} beserta data peminjamannya telah dihapus.`
      );
    },
    [rooms, showToast]
  );

  const resetDemoData = useCallback(() => {
    const fresh = resetPersistedDemoData();
    setRooms(fresh.rooms);
    setFixedSchedules(fresh.fixedSchedules);
    setBookings(fresh.bookings);
    setNow(new Date());
    showToast('success', 'Data demo kampus USTI berhasil dikembalikan ke kondisi awal.');
  }, [showToast]);

  return (
    <SiRuangContext.Provider
      value={{
        isHydrated,
        now,
        currentUser,
        rooms,
        fixedSchedules,
        bookings,
        activeTab,
        setActiveTab,
        preselectedRoomId,
        openBookingForRoom,
        isBookingModalOpen,
        setIsBookingModalOpen,
        toastMessage,
        clearToast,
        showToast,
        loginWithEmail,
        logout,
        createBooking,
        checkInBooking,
        cancelBooking,
        simulateExpired15Min,
        addRoom,
        updateRoom,
        setRoomCondition,
        deleteRoom,
        resetDemoData,
      }}
    >
      {children}
    </SiRuangContext.Provider>
  );
}

export function useSiRuang(): SiRuangContextValue {
  const ctx = useContext(SiRuangContext);
  if (!ctx) {
    throw new Error('useSiRuang must be used within SiRuangProvider');
  }
  return ctx;
}
