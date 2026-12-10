'use client';

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  CalendarPlus,
  CheckCircle2,
  Clock,
  MapPin,
  Users,
  X,
} from 'lucide-react';
import { useSiRuang } from '@/context/SiRuangContext';
import {
  CLOSE_MINUTES,
  OPEN_MINUTES,
  formatDateIndonesian,
  getRoomCurrentStatus,
  getRoomDayTimeline,
  getTodayDateString,
} from '@/lib/booking-utils';
import { Room } from '@/lib/types';
import { FacilityIcon } from './FacilityBadge';
import { RoomStatusBadge } from './StatusBadge';

interface RoomDetailModalProps {
  room: Room | null;
  onClose: () => void;
  onBookSlot: (roomId: string, date?: string, startTime?: string, endTime?: string) => void;
}

export function RoomDetailModal({
  room,
  onClose,
  onBookSlot,
}: RoomDetailModalProps) {
  const { fixedSchedules, bookings, now } = useSiRuang();
  const [selectedDate, setSelectedDate] = useState<string>(() =>
    getTodayDateString(now)
  );

  const timeline = useMemo(() => {
    if (!room) return [];
    return getRoomDayTimeline({
      roomId: room.id,
      date: selectedDate,
      fixedSchedules,
      bookings,
    });
  }, [room, selectedDate, fixedSchedules, bookings]);

  if (!room) return null;

  const realtime = getRoomCurrentStatus({
    roomId: room.id,
    fixedSchedules,
    bookings,
    now,
    room,
  });

  const isUnavailableCondition = room.condition !== 'normal';
  const totalSpan = CLOSE_MINUTES - OPEN_MINUTES;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/60 p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="room-detail-title"
    >
      <div className="w-full max-w-2xl max-h-[92vh] flex flex-col rounded-t-2xl sm:rounded-2xl bg-white shadow-xl overflow-hidden">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 px-5 py-4 bg-[#0F3D6E] text-white">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="inline-flex items-center rounded-md bg-white/15 px-2 py-0.5 text-xs font-bold">
                {room.code}
              </span>
              <span className="text-xs text-slate-200 flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                {room.building} • Lantai {room.floor}
              </span>
            </div>
            <h2
              id="room-detail-title"
              className="font-heading text-lg sm:text-xl font-bold truncate"
            >
              {room.name}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail ruangan"
            className="min-h-[44px] min-w-[44px] -mr-2 -mt-1 flex items-center justify-center rounded-xl text-white hover:bg-white/15 transition-colors"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Status + Info */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5">
            <div className="space-y-1">
              <RoomStatusBadge status={realtime.status} />
              <p className="text-xs text-[#475569]">{realtime.detailText}</p>
            </div>
            <div className="flex items-center gap-4 text-sm font-semibold text-[#0F172A]">
              <span className="inline-flex items-center gap-1.5">
                <Users className="h-4 w-4 text-[#0F3D6E]" aria-hidden="true" />
                {room.capacity} Kursi
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Building2 className="h-4 w-4 text-[#0F3D6E]" aria-hidden="true" />
                {room.building}
              </span>
            </div>
          </div>

          <p className="text-sm text-[#475569]">{room.description}</p>

          {isUnavailableCondition && (
            <div
              role="alert"
              className={`rounded-xl border p-3.5 text-sm flex items-start gap-2.5 ${
                room.condition === 'rusak'
                  ? 'border-red-300 bg-[#FEE2E2] text-[#991B1B]'
                  : 'border-amber-300 bg-[#FEF3C7] text-[#92400E]'
              }`}
            >
              <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="font-bold">
                  {room.condition === 'rusak'
                    ? 'Ruangan Tidak Dapat Dipakai (Rusak)'
                    : 'Ruangan Sedang Dalam Perbaikan Sarpras'}
                </p>
                <p className="text-xs mt-0.5">
                  {room.conditionNote ||
                    'Pemesanan ruang ini dinonaktifkan sementara oleh pengelola Sarpras.'}
                </p>
              </div>
            </div>
          )}

          {/* Facilities */}
          <div>
            <h3 className="font-heading text-sm font-bold text-[#0F172A] mb-2">
              Fasilitas Tersedia
            </h3>
            <div className="flex flex-wrap gap-2">
              {room.facilities.map((fac) => (
                <FacilityIcon key={fac} facility={fac} />
              ))}
            </div>
          </div>

          {/* Date Picker for Timeline */}
          <div className="border-t border-slate-200 pt-4">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-3">
              <div>
                <h3 className="font-heading text-base font-bold text-[#0F172A] flex items-center gap-2">
                  <Clock className="h-4 w-4 text-[#0F3D6E]" aria-hidden="true" />
                  <span>Timeline Ketersediaan (08.00–21.00 WIB)</span>
                </h3>
                <p className="text-xs text-[#475569]">
                  {formatDateIndonesian(selectedDate)}
                </p>
              </div>
              <div className="w-full sm:w-auto">
                <label
                  htmlFor="timeline-date"
                  className="block text-xs font-semibold text-[#0F172A] mb-1"
                >
                  Pilih Tanggal Jadwal
                </label>
                <div className="relative">
                  <input
                    id="timeline-date"
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="w-full sm:w-48 min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-[#0F172A]"
                  />
                </div>
              </div>
            </div>

            {/* Visual Proportional Timeline Bar */}
            <div className="mb-4">
              <div className="h-7 w-full rounded-lg overflow-hidden border border-slate-200 flex bg-slate-100">
                {timeline.map((block) => {
                  const widthPct =
                    ((block.endMinutes - block.startMinutes) / totalSpan) * 100;
                  const bgColor =
                    block.type === 'free'
                      ? 'bg-[#15803D]'
                      : block.type === 'booking_pending'
                        ? 'bg-[#D97706]'
                        : 'bg-[#B91C1C]';
                  return (
                    <div
                      key={block.id}
                      style={{ width: `${widthPct}%` }}
                      title={`${block.startTime}–${block.endTime}: ${block.label}`}
                      className={`${bgColor} h-full border-r border-white/40 last:border-r-0`}
                    />
                  );
                })}
              </div>
              <div className="mt-1.5 flex justify-between text-[11px] font-medium text-[#475569]">
                <span>08.00</span>
                <span>12.00</span>
                <span>17.00 (Malam)</span>
                <span>21.00</span>
              </div>
              <div className="mt-2 flex flex-wrap gap-3 text-xs text-[#475569]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-[#15803D]" aria-hidden="true" />
                  Tersedia
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-[#B91C1C]" aria-hidden="true" />
                  Kuliah Tetap / Aktif
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-[#D97706]" aria-hidden="true" />
                  Menunggu Check-in
                </span>
              </div>
            </div>

            {/* Detailed Slot List */}
            <div className="space-y-2">
              {timeline.map((block) => {
                const isFree = block.type === 'free';
                const isPending = block.type === 'booking_pending';
                return (
                  <div
                    key={block.id}
                    className={`flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 rounded-xl border p-3 ${
                      isFree
                        ? 'border-emerald-200 bg-[#DCFCE7]/50'
                        : isPending
                          ? 'border-amber-200 bg-[#FEF3C7]/60'
                          : 'border-red-200 bg-[#FEE2E2]/60'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-xs font-bold px-2 py-0.5 rounded-md ${
                            isFree
                              ? 'bg-[#15803D] text-white'
                              : isPending
                                ? 'bg-[#D97706] text-[#0F172A]'
                                : 'bg-[#B91C1C] text-white'
                          }`}
                        >
                          {block.startTime}–{block.endTime} WIB
                        </span>
                        <span className="text-sm font-semibold text-[#0F172A] truncate">
                          {block.label}
                        </span>
                      </div>
                      {block.sublabel && (
                        <p className="mt-1 text-xs text-[#475569] truncate">
                          {block.sublabel}
                        </p>
                      )}
                    </div>

                    {isFree && !isUnavailableCondition && (
                      <button
                        type="button"
                        onClick={() =>
                          onBookSlot(
                            room.id,
                            selectedDate,
                            block.startTime,
                            block.endTime
                          )
                        }
                        className="min-h-[44px] shrink-0 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0F3D6E] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0A2C52] transition-colors"
                      >
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        <span>Pesan Slot Ini</span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-slate-200 bg-white px-5 py-3.5 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-[#0F172A] hover:bg-slate-50"
          >
            Tutup
          </button>
          <button
            type="button"
            disabled={isUnavailableCondition}
            onClick={() => onBookSlot(room.id, selectedDate)}
            className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#0F3D6E] px-5 py-2 text-sm font-semibold text-white hover:bg-[#0A2C52] disabled:bg-slate-200 disabled:text-slate-500 disabled:cursor-not-allowed"
          >
            <CalendarPlus className="h-4 w-4" aria-hidden="true" />
            <span>
              {isUnavailableCondition
                ? 'Ruangan Tidak Dapat Dipesan'
                : 'Booking Ruangan Ini'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
