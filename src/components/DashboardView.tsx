'use client';

import React from 'react';
import {
  ArrowRight,
  Building2,
  CalendarPlus,
  CheckCircle2,
  DoorOpen,
  Ticket,
} from 'lucide-react';
import { useSiRuang } from '@/context/SiRuangContext';
import { getRoomCurrentStatus } from '@/lib/booking-utils';
import { Room } from '@/lib/types';
import { RoomCard } from './RoomCard';

interface DashboardViewProps {
  onViewRoom: (room: Room) => void;
  onBookRoom: (room: Room) => void;
}

export function DashboardView({ onViewRoom, onBookRoom }: DashboardViewProps) {
  const {
    currentUser,
    rooms,
    fixedSchedules,
    bookings,
    now,
    setActiveTab,
    openBookingForRoom,
  } = useSiRuang();

  if (!currentUser) return null;

  const availableRoomsCount = rooms.filter((room) => {
    const status = getRoomCurrentStatus({
      roomId: room.id,
      fixedSchedules,
      bookings,
      now,
      room,
    }).status;
    return status === 'Tersedia';
  }).length;

  const myActiveBookings = bookings.filter(
    (b) =>
      b.userId === currentUser.id &&
      (b.status === 'pending_checkin' || b.status === 'checked_in')
  );

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <section className="rounded-2xl bg-[#0F3D6E] text-white p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-300">
              Pemantauan Ruang Real-Time • USTI Pekanbaru
            </p>
            <h1 className="font-heading text-xl sm:text-2xl font-bold leading-tight">
              Halo, {currentUser.name}
            </h1>
            <p className="text-sm text-slate-200 max-w-xl">
              {currentUser.unit}. Cek ketersediaan ruang kuliah Gedung A &amp; Lab Komputer Gedung B secara real-time atau ajukan booking cepat tanpa bentrok jadwal.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => openBookingForRoom(null)}
              className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#B45309] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#92400E] transition-colors shadow-sm"
            >
              <CalendarPlus className="h-4 w-4" aria-hidden="true" />
              <span>Booking Cepat</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('cari')}
              className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-white/15 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/25 transition-colors"
            >
              <span>Filter Ruangan</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* KPI Summary Cards */}
      <section aria-label="Ringkasan Ketersediaan Ruangan" className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-4 sm:p-5 shadow-sm flex items-center gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#E8F0F8] text-[#0F3D6E]">
            <Building2 className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[#475569]">
              Total Ruangan
            </p>
            <p className="font-heading text-2xl font-bold text-[#0F172A]">
              {rooms.length}
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-4 sm:p-5 shadow-sm flex items-center gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#DCFCE7] text-[#15803D]">
            <DoorOpen className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[#475569]">
              Tersedia Saat Ini
            </p>
            <p className="font-heading text-2xl font-bold text-[#15803D]">
              {availableRoomsCount}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setActiveTab('booking')}
          className="bg-white rounded-2xl border border-[#E2E8F0] p-4 sm:p-5 shadow-sm flex items-center gap-4 text-left hover:border-[#B45309] transition-colors min-h-[44px]"
        >
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#FEF3C7] text-[#B45309]">
            <Ticket className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#475569]">
              Booking Aktif Saya
            </p>
            <p className="font-heading text-2xl font-bold text-[#0F172A]">
              {myActiveBookings.length}
            </p>
          </div>
          <ArrowRight className="h-5 w-5 text-[#475569] shrink-0" aria-hidden="true" />
        </button>
      </section>

      {/* Pending Check-in Reminder if any */}
      {myActiveBookings.some((b) => b.status === 'pending_checkin') && (
        <section className="rounded-2xl border border-amber-300 bg-[#FEF3C7] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="h-5 w-5 text-[#B45309] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="text-sm font-bold text-[#78350F]">
                Ada tiket booking menunggu konfirmasi QR Check-in
              </p>
              <p className="text-xs text-[#92400E]">
                Segera lakukan check-in dalam batas waktu 15 menit agar ruangan tidak hangus (Auto-Released).
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('booking')}
            className="min-h-[44px] shrink-0 rounded-xl bg-[#B45309] px-4 py-2 text-xs font-semibold text-white hover:bg-[#92400E]"
          >
            Buka Tiket Saya
          </button>
        </section>
      )}

      {/* Room Status Grid */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-heading text-lg font-bold text-[#0F172A]">
              Status Ruang Kelas &amp; Lab Real-Time
            </h2>
            <p className="text-xs text-[#475569]">
              Klik &ldquo;Timeline&rdquo; untuk melihat slot kosong jam 08.00–21.00 WIB
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('cari')}
            className="min-h-[44px] inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F3D6E] hover:underline px-2"
          >
            <span>Lihat &amp; Filter Semua</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {rooms.map((room) => (
            <RoomCard
              key={room.id}
              room={room}
              onViewDetail={onViewRoom}
              onBookRoom={onBookRoom}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
