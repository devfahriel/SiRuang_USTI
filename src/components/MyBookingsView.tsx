'use client';

import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  CalendarPlus,
  Clock,
  FastForward,
  MapPin,
  QrCode,
  Trash2,
} from 'lucide-react';
import { useSiRuang } from '@/context/SiRuangContext';
import { formatDateIndonesian } from '@/lib/booking-utils';
import { Booking } from '@/lib/types';
import { QrCodeSvg } from './QrCodeSvg';
import { BookingStatusBadge } from './StatusBadge';

function formatCountdown(deadlineIso: string, nowMs: number): string {
  const diffMs = Math.max(0, new Date(deadlineIso).getTime() - nowMs);
  const totalSec = Math.floor(diffMs / 1000);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function MyBookingsView() {
  const {
    currentUser,
    rooms,
    bookings,
    checkInBooking,
    cancelBooking,
    simulateExpired15Min,
    openBookingForRoom,
  } = useSiRuang();

  const [tab, setTab] = useState<'aktif' | 'riwayat'>('aktif');
  const [liveNowMs, setLiveNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => {
      setLiveNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  if (!currentUser) return null;

  const myBookings = bookings.filter((b) => b.userId === currentUser.id);
  const activeBookings = myBookings.filter(
    (b) => b.status === 'pending_checkin' || b.status === 'checked_in'
  );
  const historyBookings = myBookings.filter(
    (b) =>
      b.status === 'auto_released' ||
      b.status === 'cancelled' ||
      b.status === 'completed'
  );

  const pendingCount = activeBookings.filter(
    (b) => b.status === 'pending_checkin'
  ).length;

  const displayedList = tab === 'aktif' ? activeBookings : historyBookings;

  const getRoomLabel = (roomId: string) => {
    const r = rooms.find((item) => item.id === roomId);
    return r ? `${r.code} — ${r.name} (${r.building})` : roomId;
  };

  const renderTicketCard = (bk: Booking) => {
    const isPending = bk.status === 'pending_checkin';
    const isCheckedIn = bk.status === 'checked_in';
    const remaining = isPending ? formatCountdown(bk.checkInDeadline, liveNowMs) : null;

    return (
      <article
        key={bk.id}
        className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm p-4 sm:p-5 space-y-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="flex items-start gap-4 min-w-0">
            <QrCodeSvg value={bk.ticketCode} size={96} />
            <div className="min-w-0 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center rounded-md bg-[#E8F0F8] px-2 py-0.5 text-xs font-bold text-[#0F3D6E]">
                  {bk.ticketCode}
                </span>
                <BookingStatusBadge status={bk.status} />
              </div>
              <h3 className="font-heading text-base font-bold text-[#0F172A] leading-snug">
                {getRoomLabel(bk.roomId)}
              </h3>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#475569]">
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5 text-[#0F3D6E]" aria-hidden="true" />
                  {formatDateIndonesian(bk.date)}
                </span>
                <span className="inline-flex items-center gap-1 font-semibold text-[#0F172A]">
                  <Clock className="h-3.5 w-3.5 text-[#B45309]" aria-hidden="true" />
                  {bk.startTime}–{bk.endTime} WIB
                </span>
              </div>
              <p className="text-sm text-[#0F172A] pt-1">
                <span className="font-semibold">Keperluan:</span> {bk.purpose}
              </p>
            </div>
          </div>

          {isPending && remaining !== null && (
            <div className="shrink-0 rounded-xl border border-amber-300 bg-[#FEF3C7] px-3.5 py-2.5 text-left sm:text-right">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[#92400E]">
                Batas Waktu 15 Menit
              </p>
              <p className="font-heading text-lg font-bold text-[#78350F] tabular-nums">
                {remaining}
              </p>
            </div>
          )}
        </div>

        {(isPending || isCheckedIn) && (
          <div className="pt-3 border-t border-slate-100 flex flex-wrap gap-2.5">
            {isPending && (
              <>
                <button
                  type="button"
                  onClick={() => checkInBooking(bk.id)}
                  className="min-h-[44px] flex-1 sm:flex-none inline-flex items-center justify-center gap-2 rounded-xl bg-[#15803D] px-4 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-[#166534] transition-colors"
                >
                  <QrCode className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Check-in Sekarang (Simulasi Scan QR)</span>
                </button>

                <button
                  type="button"
                  onClick={() => simulateExpired15Min(bk.id)}
                  className="min-h-[44px] flex-1 sm:flex-none inline-flex items-center justify-center gap-2 rounded-xl border border-amber-400 bg-[#FEF3C7] px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#78350F] hover:bg-amber-200 transition-colors"
                >
                  <FastForward className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Simulasikan Lewat 15 Menit</span>
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => cancelBooking(bk.id)}
              className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl border border-red-300 bg-white px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#B91C1C] hover:bg-[#FEE2E2] transition-colors"
            >
              <Trash2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Batalkan Booking</span>
            </button>
          </div>
        )}
      </article>
    );
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-xl sm:text-2xl font-bold text-[#0F172A]">
            Booking Saya &amp; Tiket QR
          </h1>
          <p className="text-sm text-[#475569]">
            Lakukan QR Check-in maksimal 15 menit agar tiket tidak hangus (Auto-Released).
          </p>
        </div>

        <button
          type="button"
          onClick={() => openBookingForRoom(null)}
          className="min-h-[44px] shrink-0 inline-flex items-center justify-center gap-2 rounded-xl bg-[#0F3D6E] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0A2C52]"
        >
          <CalendarPlus className="h-4 w-4" aria-hidden="true" />
          <span>Buat Booking Baru</span>
        </button>
      </div>

      {/* Auto-Release Demo Info Banner */}
      {pendingCount > 0 && (
        <div className="rounded-2xl border border-amber-300 bg-[#FEF3C7] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <AlertCircle className="h-5 w-5 text-[#B45309] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="text-sm font-bold text-[#78350F]">
                Mekanisme Anti-Ghost Booking (Auto-Release 15 Menit)
              </p>
              <p className="text-xs text-[#92400E]">
                Saat demo UTS, gunakan tombol simulasi untuk memicu{' '}
                <code className="font-semibold">autoReleaseExpiredBookings()</code> dan melihat status ruangan kembali Tersedia.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => simulateExpired15Min()}
            className="min-h-[44px] shrink-0 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#B45309] px-4 py-2 text-xs font-semibold text-white hover:bg-[#92400E]"
          >
            <FastForward className="h-4 w-4" aria-hidden="true" />
            <span>Simulasikan Lewat 15 Menit</span>
          </button>
        </div>
      )}

      {/* Tabs: Aktif & Riwayat */}
      <div
        role="tablist"
        aria-label="Filter Tiket Booking"
        className="inline-flex rounded-xl border border-[#E2E8F0] bg-white p-1 shadow-sm"
      >
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'aktif'}
          onClick={() => setTab('aktif')}
          className={`min-h-[44px] rounded-lg px-5 py-2 text-sm font-semibold transition-colors ${
            tab === 'aktif'
              ? 'bg-[#0F3D6E] text-white'
              : 'text-[#475569] hover:text-[#0F172A]'
          }`}
        >
          Aktif ({activeBookings.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'riwayat'}
          onClick={() => setTab('riwayat')}
          className={`min-h-[44px] rounded-lg px-5 py-2 text-sm font-semibold transition-colors ${
            tab === 'riwayat'
              ? 'bg-[#0F3D6E] text-white'
              : 'text-[#475569] hover:text-[#0F172A]'
          }`}
        >
          Riwayat ({historyBookings.length})
        </button>
      </div>

      {/* Ticket List */}
      {displayedList.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-8 text-center space-y-3">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#E8F0F8] text-[#0F3D6E]">
            <MapPin className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="font-heading text-base font-bold text-[#0F172A]">
            {tab === 'aktif'
              ? 'Belum ada tiket booking aktif'
              : 'Belum ada riwayat peminjaman'}
          </h2>
          <p className="text-sm text-[#475569]">
            {tab === 'aktif'
              ? 'Silakan pilih ruangan yang tersedia untuk membuat tiket peminjaman baru.'
              : 'Riwayat peminjaman yang selesai, dibatalkan, atau hangus akan muncul di sini.'}
          </p>
          {tab === 'aktif' && (
            <button
              type="button"
              onClick={() => openBookingForRoom(null)}
              className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-[#0F3D6E] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0A2C52]"
            >
              <CalendarPlus className="h-4 w-4" aria-hidden="true" />
              <span>Booking Ruangan Sekarang</span>
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">{displayedList.map(renderTicketCard)}</div>
      )}
    </div>
  );
}
