'use client';

import React, { useState } from 'react';
import { AdminProfileView } from '@/components/AdminProfileView';
import { AppShell } from '@/components/AppShell';
import { BookingModal } from '@/components/BookingModal';
import { DashboardView } from '@/components/DashboardView';
import { LoginScreen } from '@/components/LoginScreen';
import { MyBookingsView } from '@/components/MyBookingsView';
import { RoomDetailModal } from '@/components/RoomDetailModal';
import { SearchRoomsView } from '@/components/SearchRoomsView';
import { useSiRuang } from '@/context/SiRuangContext';
import { Room } from '@/lib/types';

export default function HomePage() {
  const {
    isHydrated,
    currentUser,
    activeTab,
    preselectedRoomId,
    isBookingModalOpen,
    setIsBookingModalOpen,
    openBookingForRoom,
  } = useSiRuang();

  const [detailRoom, setDetailRoom] = useState<Room | null>(null);
  const [bookingPrefill, setBookingPrefill] = useState<{
    date?: string;
    startTime?: string;
    endTime?: string;
  }>({});

  const handleBookFromRoom = (room: Room) => {
    setBookingPrefill({});
    openBookingForRoom(room.id);
  };

  const handleBookSlotFromDetail = (
    roomId: string,
    date?: string,
    startTime?: string,
    endTime?: string
  ) => {
    setDetailRoom(null);
    setBookingPrefill({ date, startTime, endTime });
    openBookingForRoom(roomId);
  };

  if (!isHydrated) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6">
        <div className="text-center space-y-2">
          <div className="mx-auto h-10 w-10 rounded-xl bg-[#0F3D6E] animate-pulse" />
          <p className="text-sm font-semibold text-[#0F3D6E]">
            Memuat SiRuang USTI...
          </p>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return <LoginScreen />;
  }

  return (
    <AppShell>
      {activeTab === 'beranda' && (
        <DashboardView
          onViewRoom={(room) => setDetailRoom(room)}
          onBookRoom={handleBookFromRoom}
        />
      )}

      {activeTab === 'cari' && (
        <SearchRoomsView
          onViewRoom={(room) => setDetailRoom(room)}
          onBookRoom={handleBookFromRoom}
        />
      )}

      {activeTab === 'booking' && <MyBookingsView />}

      {activeTab === 'admin_profil' && <AdminProfileView />}

      <RoomDetailModal
        room={detailRoom}
        onClose={() => setDetailRoom(null)}
        onBookSlot={handleBookSlotFromDetail}
      />

      <BookingModal
        isOpen={isBookingModalOpen}
        initialRoomId={preselectedRoomId}
        initialDate={bookingPrefill.date}
        initialStartTime={bookingPrefill.startTime}
        initialEndTime={bookingPrefill.endTime}
        onClose={() => {
          setIsBookingModalOpen(false);
          setBookingPrefill({});
        }}
      />
    </AppShell>
  );
}
