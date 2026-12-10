'use client';

import React from 'react';
import { BookingStatus, RoomRealtimeStatus } from '@/lib/types';

export function RoomStatusBadge({ status }: { status: RoomRealtimeStatus }) {
  if (status === 'Tersedia') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300 bg-[#DCFCE7] px-2.5 py-1 text-xs font-semibold text-[#166534]">
        <span className="h-2 w-2 rounded-full bg-[#15803D]" aria-hidden="true" />
        <span>Tersedia</span>
      </span>
    );
  }

  if (status === 'Menunggu Check-in' || status === 'Dalam Perbaikan') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-[#FEF3C7] px-2.5 py-1 text-xs font-semibold text-[#92400E]">
        <span className="h-2 w-2 rounded-full bg-[#D97706]" aria-hidden="true" />
        <span>{status}</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-red-300 bg-[#FEE2E2] px-2.5 py-1 text-xs font-semibold text-[#991B1B]">
      <span className="h-2 w-2 rounded-full bg-[#B91C1C]" aria-hidden="true" />
      <span>{status}</span>
    </span>
  );
}

export function BookingStatusBadge({ status }: { status: BookingStatus }) {
  switch (status) {
    case 'pending_checkin':
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-[#FEF3C7] px-2.5 py-1 text-xs font-semibold text-[#92400E]">
          <span className="h-2 w-2 rounded-full bg-[#D97706]" aria-hidden="true" />
          <span>Menunggu Check-in</span>
        </span>
      );
    case 'checked_in':
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300 bg-[#DCFCE7] px-2.5 py-1 text-xs font-semibold text-[#166534]">
          <span className="h-2 w-2 rounded-full bg-[#15803D]" aria-hidden="true" />
          <span>Aktif Digunakan</span>
        </span>
      );
    case 'auto_released':
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-red-300 bg-[#FEE2E2] px-2.5 py-1 text-xs font-semibold text-[#991B1B]">
          <span className="h-2 w-2 rounded-full bg-[#B91C1C]" aria-hidden="true" />
          <span>Hangus (Auto-Released)</span>
        </span>
      );
    case 'cancelled':
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
          <span className="h-2 w-2 rounded-full bg-slate-500" aria-hidden="true" />
          <span>Dibatalkan</span>
        </span>
      );
    case 'completed':
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-300 bg-[#E8F0F8] px-2.5 py-1 text-xs font-semibold text-[#0F3D6E]">
          <span className="h-2 w-2 rounded-full bg-[#0F3D6E]" aria-hidden="true" />
          <span>Selesai</span>
        </span>
      );
  }
}
