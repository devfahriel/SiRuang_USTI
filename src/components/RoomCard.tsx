'use client';

import React from 'react';
import { CalendarPlus, Clock, MapPin, Users } from 'lucide-react';
import { useSiRuang } from '@/context/SiRuangContext';
import { getRoomCurrentStatus } from '@/lib/booking-utils';
import { Room } from '@/lib/types';
import { FacilityIcon } from './FacilityBadge';
import { RoomStatusBadge } from './StatusBadge';

interface RoomCardProps {
  room: Room;
  onViewDetail: (room: Room) => void;
  onBookRoom: (room: Room) => void;
}

export function RoomCard({ room, onViewDetail, onBookRoom }: RoomCardProps) {
  const { fixedSchedules, bookings, now } = useSiRuang();

  const realtime = getRoomCurrentStatus({
    roomId: room.id,
    fixedSchedules,
    bookings,
    now,
    room,
  });

  const isUnavailableCondition = room.condition !== 'normal';

  return (
    <article className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm p-4 sm:p-5 flex flex-col justify-between gap-4 hover:border-[#0F3D6E]/40 transition-colors">
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="inline-flex items-center rounded-lg bg-[#E8F0F8] px-2.5 py-0.5 text-xs font-bold text-[#0F3D6E]">
                {room.code}
              </span>
              <span className="text-xs font-medium text-[#475569] inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                {room.building} • Lt. {room.floor}
              </span>
            </div>
            <h3 className="font-heading text-base font-bold text-[#0F172A] leading-snug">
              {room.name}
            </h3>
          </div>
          <div className="shrink-0">
            <RoomStatusBadge status={realtime.status} />
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs font-medium text-[#475569]">
          <span className="inline-flex items-center gap-1.5 text-[#0F172A] font-semibold">
            <Users className="h-4 w-4 text-[#0F3D6E]" aria-hidden="true" />
            {room.capacity} Kursi
          </span>
          <span className="inline-flex items-center gap-1.5 truncate">
            <Clock className="h-4 w-4 text-[#B45309] shrink-0" aria-hidden="true" />
            <span className="truncate">{realtime.detailText}</span>
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {room.facilities.map((fac) => (
            <FacilityIcon key={fac} facility={fac} compact />
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-slate-100">
        <button
          type="button"
          onClick={() => onViewDetail(room)}
          className="min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm font-semibold text-[#0F172A] hover:bg-slate-50 transition-colors"
        >
          <Clock className="h-4 w-4 text-[#0F3D6E]" aria-hidden="true" />
          <span>Timeline</span>
        </button>
        <button
          type="button"
          onClick={() => onBookRoom(room)}
          disabled={isUnavailableCondition}
          className="min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0F3D6E] px-3 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-[#0A2C52] disabled:bg-slate-200 disabled:text-slate-500 disabled:cursor-not-allowed transition-colors"
        >
          <CalendarPlus className="h-4 w-4" aria-hidden="true" />
          <span>{isUnavailableCondition ? 'Tidak Tersedia' : 'Booking'}</span>
        </button>
      </div>
    </article>
  );
}
