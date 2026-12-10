'use client';

import React, { useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Building2,
  CheckCircle2,
  Edit3,
  FastForward,
  Lock,
  LogOut,
  Plus,
  QrCode,
  RotateCcw,
  Trash2,
  Wrench,
  X,
} from 'lucide-react';
import { useSiRuang } from '@/context/SiRuangContext';
import { formatDateIndonesian } from '@/lib/booking-utils';
import { BuildingName, Facility, Room, RoomCondition } from '@/lib/types';
import { BookingStatusBadge } from './StatusBadge';

const ALL_FACILITIES: Facility[] = [
  'Proyektor',
  'AC',
  'Papan Tulis',
  'Stopkontak',
  'Wi-Fi',
  'Lab Komputer',
];

export function AdminProfileView() {
  const {
    currentUser,
    rooms,
    bookings,
    logout,
    addRoom,
    updateRoom,
    setRoomCondition,
    deleteRoom,
    checkInBooking,
    cancelBooking,
    simulateExpired15Min,
    resetDemoData,
  } = useSiRuang();

  const [adminSubTab, setAdminSubTab] = useState<'rooms' | 'bookings'>('rooms');
  const [isRoomFormOpen, setIsRoomFormOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);
  const [roomToDelete, setRoomToDelete] = useState<Room | null>(null);
  const [conditionModal, setConditionModal] = useState<{
    room: Room;
    targetCondition: Exclude<RoomCondition, 'normal'>;
    note: string;
    error: string;
  } | null>(null);

  // Room Form State
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [building, setBuilding] = useState<BuildingName>('Gedung A');
  const [floor, setFloor] = useState<number>(1);
  const [capacity, setCapacity] = useState<number>(35);
  const [facilities, setFacilities] = useState<Facility[]>([
    'Proyektor',
    'AC',
    'Papan Tulis',
    'Wi-Fi',
  ]);
  const [description, setDescription] = useState('');
  const [condition, setCondition] = useState<RoomCondition>('normal');
  const [conditionNote, setConditionNote] = useState('');
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  if (!currentUser) return null;

  const isAdmin = currentUser.role === 'admin';

  const openCreateRoom = () => {
    setEditingRoom(null);
    setCode('');
    setName('');
    setBuilding('Gedung A');
    setFloor(1);
    setCapacity(35);
    setFacilities(['Proyektor', 'AC', 'Papan Tulis', 'Wi-Fi']);
    setDescription('');
    setCondition('normal');
    setConditionNote('');
    setFormErrors({});
    setIsRoomFormOpen(true);
  };

  const openEditRoom = (room: Room) => {
    setEditingRoom(room);
    setCode(room.code);
    setName(room.name);
    setBuilding(room.building);
    setFloor(room.floor);
    setCapacity(room.capacity);
    setFacilities(room.facilities);
    setDescription(room.description);
    setCondition(room.condition ?? 'normal');
    setConditionNote(room.conditionNote ?? '');
    setFormErrors({});
    setIsRoomFormOpen(true);
  };

  const toggleFacility = (fac: Facility) => {
    setFacilities((prev) =>
      prev.includes(fac) ? prev.filter((item) => item !== fac) : [...prev, fac]
    );
  };

  const handleSaveRoom = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!code.trim()) errs.code = 'Kode ruang wajib diisi (misal: R.203).';
    if (!name.trim()) errs.name = 'Nama ruang wajib diisi.';
    if (Number.isNaN(capacity) || capacity < 10 || capacity > 150) {
      errs.capacity = 'Kapasitas harus antara 10 hingga 150 kursi.';
    }
    if (facilities.length === 0) {
      errs.facilities = 'Pilih minimal 1 fasilitas ruangan.';
    }

    if (Object.keys(errs).length > 0) {
      setFormErrors(errs);
      return;
    }

    const payload = {
      code: code.trim(),
      name: name.trim(),
      building,
      floor: Number(floor) || 1,
      capacity: Number(capacity),
      facilities,
      description:
        description.trim() ||
        `${name.trim()} di ${building} lantai ${floor} kapasitas ${capacity} kursi.`,
      isLab: facilities.includes('Lab Komputer'),
      condition,
      conditionNote: condition === 'normal' ? undefined : conditionNote.trim() || undefined,
      conditionUpdatedAt: new Date().toISOString(),
    };

    if (editingRoom) {
      updateRoom({ ...payload, id: editingRoom.id });
    } else {
      addRoom(payload);
    }

    setIsRoomFormOpen(false);
  };

  const getRoomCode = (roomId: string) =>
    rooms.find((r) => r.id === roomId)?.code ?? roomId;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-xl sm:text-2xl font-bold text-[#0F172A]">
            {isAdmin ? 'Panel Admin / Sarpras & Profil' : 'Profil Akun Kampus'}
          </h1>
          <p className="text-sm text-[#475569]">
            {isAdmin
              ? 'Kelola data master ruangan, pantau seluruh peminjaman kampus, atau reset data demo.'
              : 'Informasi identitas akun kampus dan keamanan sesi aktif Anda.'}
          </p>
        </div>
        <button
          type="button"
          onClick={logout}
          className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl border border-red-300 bg-white px-4 py-2 text-sm font-semibold text-[#B91C1C] hover:bg-[#FEE2E2]"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          <span>Keluar Akun</span>
        </button>
      </div>

      {/* User Info + Session Security Card */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 shadow-sm space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#0F3D6E]">
                Identitas Aktif
              </p>
              <h2 className="font-heading text-lg font-bold text-[#0F172A] mt-0.5">
                {currentUser.name}
              </h2>
              <p className="text-sm text-[#475569]">{currentUser.email}</p>
            </div>
            <span className="inline-flex items-center rounded-full bg-[#E8F0F8] px-3 py-1 text-xs font-bold uppercase text-[#0F3D6E]">
              {currentUser.role}
            </span>
          </div>
          <div className="pt-2 border-t border-slate-100 text-xs text-[#475569] space-y-1">
            <p>
              <span className="font-semibold text-[#0F172A]">ID / NIM / NIDN:</span>{' '}
              {currentUser.identifier}
            </p>
            <p>
              <span className="font-semibold text-[#0F172A]">Unit / Prodi:</span>{' '}
              {currentUser.unit}
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 shadow-sm flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <h2 className="font-heading text-base font-bold text-[#0F172A] flex items-center gap-2">
              <Lock className="h-4 w-4 text-[#0F3D6E]" aria-hidden="true" />
              <span>Keamanan Sesi &amp; Pergantian Akun</span>
            </h2>
            <p className="text-xs text-[#475569] leading-relaxed">
              Untuk menjaga keamanan hak akses sistem, sesi login hanya disimpan di memori aktif: setiap kali aplikasi ditutup, dimuat ulang (refresh), atau keluar akun, sistem otomatis meminta login ulang melalui halaman Login resmi.
            </p>
          </div>
          <button
            type="button"
            onClick={logout}
            className="min-h-[44px] w-full sm:w-auto self-start inline-flex items-center justify-center gap-2 rounded-xl bg-[#0F3D6E] px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-[#0A2C52] transition-colors"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>Keluar &amp; Ganti Akun di Halaman Login</span>
          </button>
        </div>
      </section>

      {/* Admin Sarpras Management Panel */}
      {isAdmin ? (
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white rounded-2xl border border-[#E2E8F0] p-4 shadow-sm">
            <div className="inline-flex rounded-xl border border-slate-200 bg-[#F8FAFC] p-1">
              <button
                type="button"
                onClick={() => setAdminSubTab('rooms')}
                className={`min-h-[44px] rounded-lg px-4 py-2 text-xs sm:text-sm font-semibold transition-colors ${
                  adminSubTab === 'rooms'
                    ? 'bg-[#0F3D6E] text-white'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                Kelola Ruangan ({rooms.length})
              </button>
              <button
                type="button"
                onClick={() => setAdminSubTab('bookings')}
                className={`min-h-[44px] rounded-lg px-4 py-2 text-xs sm:text-sm font-semibold transition-colors ${
                  adminSubTab === 'bookings'
                    ? 'bg-[#0F3D6E] text-white'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                Semua Booking ({bookings.length})
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {adminSubTab === 'rooms' && (
                <button
                  type="button"
                  onClick={openCreateRoom}
                  className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl bg-[#0F3D6E] px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-[#0A2C52]"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Tambah Ruangan</span>
                </button>
              )}
              <button
                type="button"
                onClick={resetDemoData}
                className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl border border-amber-400 bg-[#FEF3C7] px-4 py-2 text-xs sm:text-sm font-semibold text-[#78350F] hover:bg-amber-200"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Reset Data Demo</span>
              </button>
            </div>
          </div>

          {adminSubTab === 'rooms' ? (
            <div className="space-y-4">
              {/* Mini Summary Kontrol Kondisi Ruang */}
              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-xl border border-emerald-200 bg-[#DCFCE7]/50 px-3.5 py-3">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-[#166534]">
                    Siap Pakai
                  </p>
                  <p className="font-heading text-xl font-bold text-[#15803D]">
                    {rooms.filter((r) => (r.condition ?? 'normal') === 'normal').length}
                  </p>
                </div>
                <div className="rounded-xl border border-amber-200 bg-[#FEF3C7]/60 px-3.5 py-3">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-[#92400E]">
                    Perbaikan
                  </p>
                  <p className="font-heading text-xl font-bold text-[#B45309]">
                    {rooms.filter((r) => r.condition === 'perbaikan').length}
                  </p>
                </div>
                <div className="rounded-xl border border-red-200 bg-[#FEE2E2]/60 px-3.5 py-3">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-[#991B1B]">
                    Rusak
                  </p>
                  <p className="font-heading text-xl font-bold text-[#B91C1C]">
                    {rooms.filter((r) => r.condition === 'rusak').length}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {rooms.map((room) => {
                  const currentCond = room.condition ?? 'normal';
                  return (
                    <article
                      key={room.id}
                      className="bg-white rounded-2xl border border-[#E2E8F0] p-4 shadow-sm flex flex-col justify-between gap-3"
                    >
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="inline-flex items-center rounded-md bg-[#E8F0F8] px-2.5 py-0.5 text-xs font-bold text-[#0F3D6E]">
                              {room.code}
                            </span>
                            {currentCond === 'normal' ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-[#DCFCE7] border border-emerald-300 px-2.5 py-0.5 text-[11px] font-semibold text-[#166534]">
                                <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                                Siap Pakai
                              </span>
                            ) : currentCond === 'perbaikan' ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF3C7] border border-amber-300 px-2.5 py-0.5 text-[11px] font-semibold text-[#92400E]">
                                <Wrench className="h-3 w-3" aria-hidden="true" />
                                Dalam Perbaikan
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 rounded-full bg-[#FEE2E2] border border-red-300 px-2.5 py-0.5 text-[11px] font-semibold text-[#991B1B]">
                                <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                                Rusak
                              </span>
                            )}
                          </div>
                          <span className="text-xs font-medium text-[#475569]">
                            {room.building} • Lt. {room.floor} • {room.capacity} kursi
                          </span>
                        </div>

                        <h3 className="font-heading text-base font-bold text-[#0F172A]">
                          {room.name}
                        </h3>
                        <p className="text-xs text-[#475569]">{room.description}</p>
                        <p className="text-xs text-[#0F3D6E] font-medium">
                          Fasilitas: {room.facilities.join(', ')}
                        </p>

                        {currentCond !== 'normal' && room.conditionNote && (
                          <div
                            className={`rounded-xl border p-2.5 text-xs ${
                              currentCond === 'rusak'
                                ? 'border-red-200 bg-[#FEE2E2]/60 text-[#991B1B]'
                                : 'border-amber-200 bg-[#FEF3C7]/60 text-[#92400E]'
                            }`}
                          >
                            <span className="font-semibold">Catatan Sarpras:</span>{' '}
                            {room.conditionNote}
                          </div>
                        )}
                      </div>

                      {/* Kontrol Kondisi Ruang (Normal / Perbaikan / Rusak) */}
                      <div className="pt-2 border-t border-slate-100 space-y-2">
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-[#475569]">
                          Kontrol Kondisi Ruang
                        </p>
                        <div className="grid grid-cols-3 gap-1.5">
                          <button
                            type="button"
                            onClick={() => setRoomCondition(room.id, 'normal')}
                            disabled={currentCond === 'normal'}
                            className={`min-h-[44px] inline-flex items-center justify-center gap-1 rounded-xl border px-2 py-1.5 text-[11px] font-semibold transition-colors ${
                              currentCond === 'normal'
                                ? 'border-[#15803D] bg-[#15803D] text-white'
                                : 'border-slate-300 bg-white text-[#0F172A] hover:border-[#15803D]'
                            }`}
                          >
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>Normal</span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setConditionModal({
                                room,
                                targetCondition: 'perbaikan',
                                note: room.conditionNote ?? '',
                                error: '',
                              })
                            }
                            className={`min-h-[44px] inline-flex items-center justify-center gap-1 rounded-xl border px-2 py-1.5 text-[11px] font-semibold transition-colors ${
                              currentCond === 'perbaikan'
                                ? 'border-[#B45309] bg-[#B45309] text-white'
                                : 'border-amber-300 bg-[#FEF3C7]/60 text-[#92400E] hover:bg-[#FEF3C7]'
                            }`}
                          >
                            <Wrench className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>Perbaikan</span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setConditionModal({
                                room,
                                targetCondition: 'rusak',
                                note: room.conditionNote ?? '',
                                error: '',
                              })
                            }
                            className={`min-h-[44px] inline-flex items-center justify-center gap-1 rounded-xl border px-2 py-1.5 text-[11px] font-semibold transition-colors ${
                              currentCond === 'rusak'
                                ? 'border-[#B91C1C] bg-[#B91C1C] text-white'
                                : 'border-red-300 bg-[#FEE2E2]/60 text-[#991B1B] hover:bg-[#FEE2E2]'
                            }`}
                          >
                            <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>Rusak</span>
                          </button>
                        </div>
                      </div>

                      {/* Edit & Hapus Ruangan */}
                      <div className="flex gap-2 pt-2 border-t border-slate-100">
                        <button
                          type="button"
                          onClick={() => openEditRoom(room)}
                          className="min-h-[44px] flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-[#0F172A] hover:bg-slate-50"
                        >
                          <Edit3 className="h-4 w-4 text-[#0F3D6E]" aria-hidden="true" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setRoomToDelete(room)}
                          className="min-h-[44px] flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-red-300 bg-white px-3 py-2 text-xs font-semibold text-[#B91C1C] hover:bg-[#FEE2E2]"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                          <span>Hapus</span>
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {bookings.length === 0 ? (
                <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 text-center text-sm text-[#475569]">
                  Belum ada data booking di sistem.
                </div>
              ) : (
                bookings.map((bk) => (
                  <article
                    key={bk.id}
                    className="bg-white rounded-2xl border border-[#E2E8F0] p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center rounded-md bg-[#E8F0F8] px-2 py-0.5 text-xs font-bold text-[#0F3D6E]">
                          {bk.ticketCode}
                        </span>
                        <span className="text-xs font-bold text-[#0F172A]">
                          {getRoomCode(bk.roomId)}
                        </span>
                        <BookingStatusBadge status={bk.status} />
                      </div>
                      <p className="text-sm font-semibold text-[#0F172A]">
                        {bk.userName}{' '}
                        <span className="text-xs font-normal text-[#475569]">
                          ({bk.userRole} • {bk.userEmail})
                        </span>
                      </p>
                      <p className="text-xs text-[#475569]">
                        {formatDateIndonesian(bk.date)} • {bk.startTime}–{bk.endTime} WIB —{' '}
                        {bk.purpose}
                      </p>
                    </div>

                    {bk.status === 'pending_checkin' || bk.status === 'checked_in' ? (
                      <div className="flex flex-wrap gap-2 shrink-0">
                        {bk.status === 'pending_checkin' && (
                          <>
                            <button
                              type="button"
                              onClick={() => checkInBooking(bk.id)}
                              className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl bg-[#15803D] px-3 py-2 text-xs font-semibold text-white hover:bg-[#166534]"
                            >
                              <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Check-in</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => simulateExpired15Min(bk.id)}
                              className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl bg-[#FEF3C7] border border-amber-300 px-3 py-2 text-xs font-semibold text-[#78350F] hover:bg-amber-200"
                            >
                              <FastForward className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>+15m Hangus</span>
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          onClick={() => cancelBooking(bk.id)}
                          className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl border border-red-300 px-3 py-2 text-xs font-semibold text-[#B91C1C] hover:bg-[#FEE2E2]"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Batalkan</span>
                        </button>
                      </div>
                    ) : null}
                  </article>
                ))
              )}
            </div>
          )}
        </section>
      ) : (
        <section className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-sm flex items-start gap-3">
          <Building2 className="h-5 w-5 text-[#0F3D6E] shrink-0 mt-0.5" aria-hidden="true" />
          <div className="text-sm text-[#475569]">
            <p className="font-semibold text-[#0F172A]">
              Mode Pengguna Civitas Akademika
            </p>
            <p className="mt-1 text-xs leading-relaxed">
              Panel Manajemen Ruangan (CRUD) hanya dapat diakses oleh akun dengan peran <strong>Admin Sarpras</strong> melalui halaman Login resmi.
            </p>
          </div>
        </section>
      )}

      {/* Create / Edit Room Modal */}
      {isRoomFormOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/60 p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="room-form-title"
        >
          <div className="w-full max-w-lg max-h-[92vh] flex flex-col rounded-t-2xl sm:rounded-2xl bg-white shadow-xl overflow-hidden">
            <div className="flex items-center justify-between bg-[#0F3D6E] px-5 py-4 text-white">
              <h2 id="room-form-title" className="font-heading text-lg font-bold">
                {editingRoom ? `Edit Ruangan ${editingRoom.code}` : 'Tambah Ruangan Baru'}
              </h2>
              <button
                type="button"
                onClick={() => setIsRoomFormOpen(false)}
                aria-label="Tutup form ruangan"
                className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center rounded-xl text-white hover:bg-white/15"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <form
              onSubmit={handleSaveRoom}
              noValidate
              className="flex-1 overflow-y-auto p-5 space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="room-code"
                    className="block text-sm font-semibold text-[#0F172A] mb-1"
                  >
                    Kode Ruangan
                  </label>
                  <input
                    id="room-code"
                    type="text"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="Contoh: R.203"
                    className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3 py-2 text-sm text-[#0F172A]"
                  />
                  {formErrors.code && (
                    <p role="alert" className="mt-1 text-xs text-[#B91C1C] flex items-center gap-1">
                      <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      {formErrors.code}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="room-building"
                    className="block text-sm font-semibold text-[#0F172A] mb-1"
                  >
                    Gedung
                  </label>
                  <select
                    id="room-building"
                    value={building}
                    onChange={(e) => setBuilding(e.target.value as BuildingName)}
                    className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-[#0F172A]"
                  >
                    <option value="Gedung A">Gedung A</option>
                    <option value="Gedung B">Gedung B</option>
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="room-name"
                  className="block text-sm font-semibold text-[#0F172A] mb-1"
                >
                  Nama Lengkap Ruangan
                </label>
                <input
                  id="room-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Ruang Kuliah R.203"
                  className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3 py-2 text-sm text-[#0F172A]"
                />
                {formErrors.name && (
                  <p role="alert" className="mt-1 text-xs text-[#B91C1C] flex items-center gap-1">
                    <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    {formErrors.name}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="room-floor"
                    className="block text-sm font-semibold text-[#0F172A] mb-1"
                  >
                    Lantai
                  </label>
                  <input
                    id="room-floor"
                    type="number"
                    min={1}
                    max={5}
                    value={floor}
                    onChange={(e) => setFloor(Number(e.target.value))}
                    className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3 py-2 text-sm text-[#0F172A]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="room-capacity"
                    className="block text-sm font-semibold text-[#0F172A] mb-1"
                  >
                    Kapasitas (Kursi)
                  </label>
                  <input
                    id="room-capacity"
                    type="number"
                    min={10}
                    max={150}
                    value={capacity}
                    onChange={(e) => setCapacity(Number(e.target.value))}
                    className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3 py-2 text-sm text-[#0F172A]"
                  />
                  {formErrors.capacity && (
                    <p role="alert" className="mt-1 text-xs text-[#B91C1C]">
                      {formErrors.capacity}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <p className="block text-sm font-semibold text-[#0F172A] mb-1.5">
                  Fasilitas Tersedia
                </p>
                <div className="flex flex-wrap gap-2">
                  {ALL_FACILITIES.map((fac) => {
                    const checked = facilities.includes(fac);
                    return (
                      <button
                        key={fac}
                        type="button"
                        onClick={() => toggleFacility(fac)}
                        aria-pressed={checked}
                        className={`min-h-[44px] rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                          checked
                            ? 'border-[#0F3D6E] bg-[#0F3D6E] text-white'
                            : 'border-slate-300 bg-white text-[#0F172A]'
                        }`}
                      >
                        {fac}
                      </button>
                    );
                  })}
                </div>
                {formErrors.facilities && (
                  <p role="alert" className="mt-1 text-xs text-[#B91C1C]">
                    {formErrors.facilities}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="room-desc"
                  className="block text-sm font-semibold text-[#0F172A] mb-1"
                >
                  Deskripsi Ruangan
                </label>
                <textarea
                  id="room-desc"
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Keterangan singkat fasilitas atau peruntukan ruangan"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-[#0F172A]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="room-condition"
                    className="block text-sm font-semibold text-[#0F172A] mb-1"
                  >
                    Kondisi Ruangan
                  </label>
                  <select
                    id="room-condition"
                    value={condition}
                    onChange={(e) => setCondition(e.target.value as RoomCondition)}
                    className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-[#0F172A]"
                  >
                    <option value="normal">Siap Pakai (Normal)</option>
                    <option value="perbaikan">Dalam Perbaikan</option>
                    <option value="rusak">Rusak</option>
                  </select>
                </div>
                {condition !== 'normal' && (
                  <div>
                    <label
                      htmlFor="room-condition-note"
                      className="block text-sm font-semibold text-[#0F172A] mb-1"
                    >
                      Catatan Kerusakan / Perbaikan
                    </label>
                    <input
                      id="room-condition-note"
                      type="text"
                      value={conditionNote}
                      onChange={(e) => setConditionNote(e.target.value)}
                      placeholder="Misal: AC bocor / perbaikan proyektor"
                      className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3 py-2 text-sm text-[#0F172A]"
                    />
                  </div>
                )}
              </div>

              <div className="pt-2 flex flex-col-reverse sm:flex-row justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsRoomFormOpen(false)}
                  className="min-h-[44px] rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-[#0F172A]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="min-h-[44px] rounded-xl bg-[#0F3D6E] px-5 py-2 text-sm font-semibold text-white hover:bg-[#0A2C52]"
                >
                  {editingRoom ? 'Simpan Perubahan' : 'Tambahkan Ruangan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Catatan Kondisi Ruang (Rusak / Perbaikan) */}
      {conditionModal && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/60 p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="condition-modal-title"
        >
          <div className="w-full max-w-md rounded-t-2xl sm:rounded-2xl bg-white shadow-xl overflow-hidden">
            <div
              className={`flex items-center justify-between px-5 py-4 text-white ${
                conditionModal.targetCondition === 'rusak'
                  ? 'bg-[#B91C1C]'
                  : 'bg-[#B45309]'
              }`}
            >
              <h2 id="condition-modal-title" className="font-heading text-base font-bold">
                {conditionModal.targetCondition === 'rusak'
                  ? `Tandai ${conditionModal.room.code} Rusak`
                  : `Ubah ${conditionModal.room.code} ke Dalam Perbaikan`}
              </h2>
              <button
                type="button"
                onClick={() => setConditionModal(null)}
                aria-label="Tutup modal kondisi"
                className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center rounded-xl text-white hover:bg-white/15"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!conditionModal.note.trim() || conditionModal.note.trim().length < 5) {
                  setConditionModal((prev) =>
                    prev
                      ? {
                          ...prev,
                          error: 'Tuliskan keterangan kerusakan/perbaikan minimal 5 karakter.',
                        }
                      : null
                  );
                  return;
                }
                setRoomCondition(
                  conditionModal.room.id,
                  conditionModal.targetCondition,
                  conditionModal.note
                );
                setConditionModal(null);
              }}
              noValidate
              className="p-5 space-y-4"
            >
              <p className="text-xs text-[#475569] leading-relaxed">
                Selama ruangan berstatus{' '}
                <strong>
                  {conditionModal.targetCondition === 'rusak'
                    ? 'Rusak'
                    : 'Dalam Perbaikan'}
                </strong>
                , mahasiswa dan dosen tidak dapat melakukan pemesanan pada ruangan ini.
              </p>

              <div>
                <label
                  htmlFor="condition-note-input"
                  className="block text-sm font-semibold text-[#0F172A] mb-1.5"
                >
                  Keterangan / Catatan Sarpras
                </label>
                <textarea
                  id="condition-note-input"
                  rows={3}
                  value={conditionModal.note}
                  onChange={(e) =>
                    setConditionModal((prev) =>
                      prev ? { ...prev, note: e.target.value, error: '' } : null
                    )
                  }
                  placeholder={
                    conditionModal.targetCondition === 'rusak'
                      ? 'Contoh: Lampu proyektor mati dan AC tidak menyala'
                      : 'Contoh: Perbaikan kabel LAN dan kalibrasi proyektor oleh teknisi'
                  }
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0F172A]"
                />
                {conditionModal.error && (
                  <p role="alert" className="mt-1.5 text-xs font-medium text-[#B91C1C]">
                    {conditionModal.error}
                  </p>
                )}
              </div>

              <div className="flex flex-col-reverse sm:flex-row justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setConditionModal(null)}
                  className="min-h-[44px] rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-[#0F172A]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className={`min-h-[44px] rounded-xl px-5 py-2 text-sm font-semibold text-white ${
                    conditionModal.targetCondition === 'rusak'
                      ? 'bg-[#B91C1C] hover:bg-red-800'
                      : 'bg-[#B45309] hover:bg-amber-800'
                  }`}
                >
                  Simpan Status Kondisi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Konfirmasi Penghapusan Ruangan */}
      {roomToDelete && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/60 p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-room-title"
        >
          <div className="w-full max-w-md rounded-t-2xl sm:rounded-2xl bg-white shadow-xl overflow-hidden">
            <div className="flex items-center justify-between bg-[#B91C1C] px-5 py-4 text-white">
              <h2 id="delete-room-title" className="font-heading text-base font-bold">
                Konfirmasi Hapus Ruangan {roomToDelete.code}
              </h2>
              <button
                type="button"
                onClick={() => setRoomToDelete(null)}
                aria-label="Tutup konfirmasi hapus"
                className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center rounded-xl text-white hover:bg-white/15"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <p className="text-sm text-[#0F172A]">
                Anda yakin ingin menghapus <strong>{roomToDelete.name}</strong> ({roomToDelete.building})?
              </p>
              <p className="text-xs text-[#475569]">
                Tindakan ini juga akan menghapus{' '}
                <strong>
                  {bookings.filter((b) => b.roomId === roomToDelete.id).length} data peminjaman
                </strong>{' '}
                yang terkait dengan ruangan ini.
              </p>
              <div className="flex flex-col-reverse sm:flex-row justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setRoomToDelete(null)}
                  className="min-h-[44px] rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-[#0F172A]"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={() => {
                    deleteRoom(roomToDelete.id);
                    setRoomToDelete(null);
                  }}
                  className="min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#B91C1C] px-5 py-2 text-sm font-semibold text-white hover:bg-red-800"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  <span>Ya, Hapus Ruangan</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
