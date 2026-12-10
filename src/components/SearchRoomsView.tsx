'use client';

import React, { useMemo, useState } from 'react';
import { Filter, RotateCcw, Search } from 'lucide-react';
import { useSiRuang } from '@/context/SiRuangContext';
import {
  getAvailableSlotsForDay,
  getTodayDateString,
  timeToMinutes,
} from '@/lib/booking-utils';
import { BuildingName, Facility, Room } from '@/lib/types';
import { RoomCard } from './RoomCard';

interface SearchRoomsViewProps {
  onViewRoom: (room: Room) => void;
  onBookRoom: (room: Room) => void;
}

const FILTER_FACILITIES: Facility[] = [
  'Proyektor',
  'AC',
  'Lab Komputer',
  'Papan Tulis',
  'Stopkontak',
  'Wi-Fi',
];

export function SearchRoomsView({ onViewRoom, onBookRoom }: SearchRoomsViewProps) {
  const { rooms, fixedSchedules, bookings, now } = useSiRuang();

  const [query, setQuery] = useState('');
  const [building, setBuilding] = useState<'Semua' | BuildingName>('Semua');
  const [minCapacity, setMinCapacity] = useState<number>(0);
  const [selectedFacilities, setSelectedFacilities] = useState<Facility[]>([]);
  const [sessionFilter, setSessionFilter] = useState<'Semua' | 'Siang' | 'Malam'>('Semua');

  const todayStr = getTodayDateString(now);

  const toggleFacility = (fac: Facility) => {
    setSelectedFacilities((prev) =>
      prev.includes(fac) ? prev.filter((item) => item !== fac) : [...prev, fac]
    );
  };

  const resetFilters = () => {
    setQuery('');
    setBuilding('Semua');
    setMinCapacity(0);
    setSelectedFacilities([]);
    setSessionFilter('Semua');
  };

  const hasActiveFilters =
    query.trim() !== '' ||
    building !== 'Semua' ||
    minCapacity > 0 ||
    selectedFacilities.length > 0 ||
    sessionFilter !== 'Semua';

  const filteredRooms = useMemo(() => {
    return rooms.filter((room) => {
      const q = query.trim().toLowerCase();
      if (
        q &&
        !room.name.toLowerCase().includes(q) &&
        !room.code.toLowerCase().includes(q) &&
        !room.building.toLowerCase().includes(q)
      ) {
        return false;
      }

      if (building !== 'Semua' && room.building !== building) {
        return false;
      }

      if (room.capacity < minCapacity) {
        return false;
      }

      if (
        selectedFacilities.length > 0 &&
        !selectedFacilities.every((f) => room.facilities.includes(f))
      ) {
        return false;
      }

      if (sessionFilter !== 'Semua') {
        if (room.condition !== 'normal') return false;
        const slots = getAvailableSlotsForDay({
          roomId: room.id,
          date: todayStr,
          fixedSchedules,
          bookings,
          minDurationMinutes: 30,
        });

        const sessionStart = sessionFilter === 'Siang' ? 8 * 60 : 17 * 60;
        const sessionEnd = sessionFilter === 'Siang' ? 17 * 60 : 21 * 60;

        const hasSlotInSession = slots.some((s) => {
          const sStart = timeToMinutes(s.startTime);
          const sEnd = timeToMinutes(s.endTime);
          const overlapStart = Math.max(sStart, sessionStart);
          const overlapEnd = Math.min(sEnd, sessionEnd);
          return overlapEnd - overlapStart >= 30;
        });

        if (!hasSlotInSession) return false;
      }

      return true;
    });
  }, [
    rooms,
    query,
    building,
    minCapacity,
    selectedFacilities,
    sessionFilter,
    todayStr,
    fixedSchedules,
    bookings,
  ]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading text-xl sm:text-2xl font-bold text-[#0F172A]">
          Cari &amp; Filter Ruangan
        </h1>
        <p className="text-sm text-[#475569]">
          Temukan ruang kelas atau laboratorium kosong berdasarkan gedung, kapasitas, fasilitas, dan sesi Siang/Malam.
        </p>
      </div>

      {/* Filter Card */}
      <section className="bg-white rounded-2xl border border-[#E2E8F0] p-4 sm:p-5 shadow-sm space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {/* Search Input */}
          <div>
            <label
              htmlFor="search-room-query"
              className="block text-xs font-semibold text-[#0F172A] mb-1.5"
            >
              Cari Nama atau Kode Ruang
            </label>
            <div className="relative">
              <Search
                className="h-4 w-4 text-[#475569] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="search-room-query"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Contoh: R.101 atau Lab TIF"
                className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white pl-10 pr-3.5 py-2 text-sm text-[#0F172A] placeholder:text-slate-400"
              />
            </div>
          </div>

          {/* Building Filter */}
          <div>
            <label
              htmlFor="filter-building"
              className="block text-xs font-semibold text-[#0F172A] mb-1.5"
            >
              Gedung Kampus
            </label>
            <select
              id="filter-building"
              value={building}
              onChange={(e) => setBuilding(e.target.value as 'Semua' | BuildingName)}
              className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-[#0F172A]"
            >
              <option value="Semua">Semua Gedung</option>
              <option value="Gedung A">Gedung A (Ruang Kuliah)</option>
              <option value="Gedung B">Gedung B (Laboratorium)</option>
            </select>
          </div>

          {/* Capacity Filter */}
          <div>
            <label
              htmlFor="filter-capacity"
              className="block text-xs font-semibold text-[#0F172A] mb-1.5"
            >
              Kapasitas Minimal
            </label>
            <select
              id="filter-capacity"
              value={minCapacity}
              onChange={(e) => setMinCapacity(Number(e.target.value))}
              className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-[#0F172A]"
            >
              <option value={0}>Semua Kapasitas</option>
              <option value={30}>Minimal 30 Kursi</option>
              <option value={35}>Minimal 35 Kursi</option>
              <option value={40}>Minimal 40 Kursi</option>
            </select>
          </div>

          {/* Session Filter */}
          <div>
            <label
              htmlFor="filter-session"
              className="block text-xs font-semibold text-[#0F172A] mb-1.5"
            >
              Ketersediaan Sesi Waktu
            </label>
            <select
              id="filter-session"
              value={sessionFilter}
              onChange={(e) =>
                setSessionFilter(e.target.value as 'Semua' | 'Siang' | 'Malam')
              }
              className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-[#0F172A]"
            >
              <option value="Semua">Semua Sesi (08.00–21.00)</option>
              <option value="Siang">Sesi Siang (08.00–17.00)</option>
              <option value="Malam">Sesi Malam (17.00–21.00)</option>
            </select>
          </div>
        </div>

        {/* Facility Chips */}
        <div>
          <p className="text-xs font-semibold text-[#0F172A] mb-2 flex items-center gap-1.5">
            <Filter className="h-3.5 w-3.5 text-[#0F3D6E]" aria-hidden="true" />
            <span>Filter Fasilitas Ruangan</span>
          </p>
          <div className="flex flex-wrap gap-2">
            {FILTER_FACILITIES.map((fac) => {
              const active = selectedFacilities.includes(fac);
              return (
                <button
                  key={fac}
                  type="button"
                  onClick={() => toggleFacility(fac)}
                  aria-pressed={active}
                  className={`min-h-[44px] rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                    active
                      ? 'border-[#0F3D6E] bg-[#0F3D6E] text-white'
                      : 'border-slate-300 bg-[#F8FAFC] text-[#0F172A] hover:border-[#0F3D6E]'
                  }`}
                >
                  {fac}
                </button>
              );
            })}
          </div>
        </div>

        {/* Result Summary & Reset */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
          <p className="text-xs font-medium text-[#475569]">
            Menampilkan <strong className="text-[#0F172A]">{filteredRooms.length}</strong> dari{' '}
            {rooms.length} ruangan
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#0F3D6E] hover:bg-slate-50"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset Filter</span>
            </button>
          )}
        </div>
      </section>

      {/* Results */}
      {filteredRooms.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-8 text-center space-y-3">
          <p className="font-heading text-base font-bold text-[#0F172A]">
            Tidak ada ruangan yang sesuai filter
          </p>
          <p className="text-sm text-[#475569]">
            Coba kurangi filter fasilitas atau ubah rentang kapasitas ruangan.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-[#0F3D6E] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0A2C52]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Tampilkan Semua Ruangan</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredRooms.map((room) => (
            <RoomCard
              key={room.id}
              room={room}
              onViewDetail={onViewRoom}
              onBookRoom={onBookRoom}
            />
          ))}
        </div>
      )}
    </div>
  );
}
