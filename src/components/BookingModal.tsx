'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CalendarCheck2,
  CheckCircle2,
  Clock,
  Sparkles,
  X,
} from 'lucide-react';
import { useSiRuang } from '@/context/SiRuangContext';
import { checkConflict, getTodayDateString } from '@/lib/booking-utils';

interface BookingModalProps {
  isOpen: boolean;
  initialRoomId: string | null;
  initialDate?: string;
  initialStartTime?: string;
  initialEndTime?: string;
  onClose: () => void;
}

export function BookingModal({
  isOpen,
  initialRoomId,
  initialDate,
  initialStartTime,
  initialEndTime,
  onClose,
}: BookingModalProps) {
  const {
    rooms,
    fixedSchedules,
    bookings,
    createBooking,
    setActiveTab,
    now,
  } = useSiRuang();

  const [roomId, setRoomId] = useState<string>('');
  const [date, setDate] = useState<string>(() => getTodayDateString(now));
  const [startTime, setStartTime] = useState<string>('12:00');
  const [endTime, setEndTime] = useState<string>('13:00');
  const [purpose, setPurpose] = useState<string>('');

  const [purposeError, setPurposeError] = useState<string>('');
  const [submitAttempted, setSubmitAttempted] = useState<boolean>(false);

  useEffect(() => {
    if (!isOpen) return;
    const defaultRoom = initialRoomId || rooms[0]?.id || '';
    setRoomId(defaultRoom);
    setDate(initialDate || getTodayDateString(new Date()));
    setStartTime(initialStartTime || '12:00');
    setEndTime(initialEndTime || '13:00');
    setPurpose('');
    setPurposeError('');
    setSubmitAttempted(false);
  }, [isOpen, initialRoomId, initialDate, initialStartTime, initialEndTime, rooms]);

  const selectedRoom = useMemo(
    () => rooms.find((r) => r.id === roomId),
    [rooms, roomId]
  );

  const conflictResult = useMemo(() => {
    if (!roomId) return null;
    return checkConflict({
      roomId,
      date,
      startTime,
      endTime,
      fixedSchedules,
      bookings,
      room: selectedRoom,
    });
  }, [roomId, date, startTime, endTime, fixedSchedules, bookings, selectedRoom]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitAttempted(true);

    let hasErr = false;
    if (!purpose.trim() || purpose.trim().length < 5) {
      setPurposeError('Keperluan belajar/mengajar minimal 5 karakter.');
      hasErr = true;
    } else {
      setPurposeError('');
    }

    if (hasErr || !roomId) return;

    const result = createBooking({
      roomId,
      date,
      startTime,
      endTime,
      purpose,
    });

    if (result.ok) {
      onClose();
      setActiveTab('booking');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/60 p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
    >
      <div className="w-full max-w-lg max-h-[92vh] flex flex-col rounded-t-2xl sm:rounded-2xl bg-white shadow-xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 bg-[#0F3D6E] px-5 py-4 text-white">
          <div>
            <h2 id="booking-modal-title" className="font-heading text-lg font-bold">
              Form Pemesanan Ruangan
            </h2>
            <p className="text-xs text-slate-200">
              Deteksi bentrok jadwal otomatis &amp; batas QR Check-in 15 menit
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup form booking"
            className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center rounded-xl text-white hover:bg-white/15"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="flex-1 overflow-y-auto p-5 space-y-4">
          {/* Room Select */}
          <div>
            <label
              htmlFor="booking-room"
              className="block text-sm font-semibold text-[#0F172A] mb-1.5"
            >
              Pilih Ruangan
            </label>
            <select
              id="booking-room"
              value={roomId}
              onChange={(e) => setRoomId(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-base text-[#0F172A]"
            >
              {rooms.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.code} — {r.name} ({r.building}, {r.capacity} kursi)
                </option>
              ))}
            </select>
          </div>

          {/* Date Input */}
          <div>
            <label
              htmlFor="booking-date"
              className="block text-sm font-semibold text-[#0F172A] mb-1.5"
            >
              Tanggal Peminjaman
            </label>
            <input
              id="booking-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-base text-[#0F172A]"
            />
          </div>

          {/* Start & End Time */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="booking-start"
                className="block text-sm font-semibold text-[#0F172A] mb-1.5"
              >
                Jam Mulai (WIB)
              </label>
              <input
                id="booking-start"
                type="time"
                min="08:00"
                max="21:00"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                aria-invalid={Boolean(conflictResult?.hasConflict)}
                className={`w-full min-h-[44px] rounded-xl border px-3 py-2 text-base text-[#0F172A] bg-white ${
                  conflictResult?.hasConflict ? 'border-[#B91C1C]' : 'border-slate-300'
                }`}
              />
            </div>
            <div>
              <label
                htmlFor="booking-end"
                className="block text-sm font-semibold text-[#0F172A] mb-1.5"
              >
                Jam Selesai (WIB)
              </label>
              <input
                id="booking-end"
                type="time"
                min="08:00"
                max="21:00"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                aria-invalid={Boolean(conflictResult?.hasConflict)}
                className={`w-full min-h-[44px] rounded-xl border px-3 py-2 text-base text-[#0F172A] bg-white ${
                  conflictResult?.hasConflict ? 'border-[#B91C1C]' : 'border-slate-300'
                }`}
              />
            </div>
          </div>

          {/* Real-Time Conflict Validation Feedback */}
          {conflictResult && conflictResult.hasConflict ? (
            <div
              role="alert"
              className="rounded-xl border border-red-300 bg-[#FEE2E2] p-3.5 text-sm text-[#991B1B] space-y-2.5"
            >
              <div className="flex items-start gap-2">
                <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5 text-[#B91C1C]" aria-hidden="true" />
                <div>
                  <p className="font-bold">Jadwal Tidak Tersedia / Bentrok</p>
                  <p className="mt-0.5 text-xs leading-relaxed">
                    {conflictResult.errorMessage}
                  </p>
                </div>
              </div>

              {conflictResult.suggestedSlots.length > 0 && (
                <div className="pt-1 border-t border-red-200">
                  <p className="text-xs font-semibold text-[#7F1D1D] mb-2 flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Saran jam kosong terdekat (klik untuk pakai):</span>
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {conflictResult.suggestedSlots.map((slot) => (
                      <button
                        key={`${slot.startTime}-${slot.endTime}`}
                        type="button"
                        onClick={() => {
                          setStartTime(slot.startTime);
                          setEndTime(slot.endTime);
                        }}
                        className="min-h-[44px] inline-flex items-center gap-1.5 rounded-lg border border-red-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#0F3D6E] hover:bg-[#E8F0F8] transition-colors"
                      >
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>
                          {slot.startTime}–{slot.endTime} WIB
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : conflictResult && !conflictResult.hasConflict ? (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-[#DCFCE7] p-3 text-xs font-semibold text-[#166534]">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#15803D]" aria-hidden="true" />
              <span>
                Slot {startTime}–{endTime} WIB tersedia dan bebas bentrok jadwal.
              </span>
            </div>
          ) : null}

          {/* Purpose Textarea */}
          <div>
            <label
              htmlFor="booking-purpose"
              className="block text-sm font-semibold text-[#0F172A] mb-1.5"
            >
              Keperluan Belajar / Mengajar
            </label>
            <textarea
              id="booking-purpose"
              rows={3}
              value={purpose}
              onChange={(e) => {
                setPurpose(e.target.value);
                if (submitAttempted && e.target.value.trim().length >= 5) {
                  setPurposeError('');
                }
              }}
              placeholder="Contoh: Kerja kelompok UTS Grid and Cloud Computing / Kelas Pengganti"
              aria-invalid={Boolean(purposeError)}
              aria-describedby={purposeError ? 'booking-purpose-error' : undefined}
              className={`w-full rounded-xl border px-3.5 py-2.5 text-base text-[#0F172A] bg-white placeholder:text-slate-400 ${
                purposeError ? 'border-[#B91C1C]' : 'border-slate-300'
              }`}
            />
            {purposeError && (
              <p
                id="booking-purpose-error"
                role="alert"
                className="mt-1.5 text-xs font-medium text-[#B91C1C]"
              >
                {purposeError}
              </p>
            )}
          </div>

          {/* Actions */}
          <div className="pt-2 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-[#0F172A] hover:bg-slate-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={Boolean(conflictResult?.hasConflict)}
              className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#0F3D6E] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0A2C52] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <CalendarCheck2 className="h-4 w-4" aria-hidden="true" />
              <span>Konfirmasi &amp; Terbitkan Tiket</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
