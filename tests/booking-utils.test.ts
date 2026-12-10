import test from 'node:test';
import assert from 'node:assert/strict';
import {
  autoReleaseExpiredBookings,
  checkConflict,
  getRoomCurrentStatus,
} from '../src/lib/booking-utils';
import { SEED_FIXED_SCHEDULES, SEED_ROOMS } from '../src/lib/seed';
import { Booking, Room } from '../src/lib/types';

test('checkConflict allows adjacent booking 12:00-13:00 after 10:00-12:00 fixed schedule', () => {
  const result = checkConflict({
    roomId: 'room-r101',
    date: '2026-12-09',
    startTime: '12:00',
    endTime: '13:00',
    fixedSchedules: SEED_FIXED_SCHEDULES,
    bookings: [],
  });

  assert.equal(result.hasConflict, false);
});

test('checkConflict rejects overlapping booking 11:30-12:30 against 10:00-12:00', () => {
  const result = checkConflict({
    roomId: 'room-r101',
    date: '2026-12-09',
    startTime: '11:30',
    endTime: '12:30',
    fixedSchedules: SEED_FIXED_SCHEDULES,
    bookings: [],
  });

  assert.equal(result.hasConflict, true);
  assert.ok(result.suggestedSlots.length > 0);
});

test('checkConflict rejects endTime <= startTime', () => {
  const equalTimes = checkConflict({
    roomId: 'room-r101',
    date: '2026-12-09',
    startTime: '12:00',
    endTime: '12:00',
    fixedSchedules: SEED_FIXED_SCHEDULES,
    bookings: [],
  });
  const reversedTimes = checkConflict({
    roomId: 'room-r101',
    date: '2026-12-09',
    startTime: '13:00',
    endTime: '12:00',
    fixedSchedules: SEED_FIXED_SCHEDULES,
    bookings: [],
  });

  assert.equal(equalTimes.hasConflict, true);
  assert.equal(reversedTimes.hasConflict, true);
});

test('checkConflict and getRoomCurrentStatus block damaged or maintenance rooms', () => {
  const brokenRoom: Room = {
    ...SEED_ROOMS[0],
    condition: 'rusak',
    conditionNote: 'Proyektor mati dan AC rusak',
  };

  const conflict = checkConflict({
    roomId: brokenRoom.id,
    date: '2026-12-09',
    startTime: '12:00',
    endTime: '13:00',
    fixedSchedules: SEED_FIXED_SCHEDULES,
    bookings: [],
    room: brokenRoom,
  });

  const status = getRoomCurrentStatus({
    roomId: brokenRoom.id,
    fixedSchedules: SEED_FIXED_SCHEDULES,
    bookings: [],
    room: brokenRoom,
  });

  assert.equal(conflict.hasConflict, true);
  assert.equal(status.status, 'Rusak');
});

test('autoReleaseExpiredBookings releases pending bookings past 15-minute deadline', () => {
  const now = new Date('2026-12-09T09:00:00Z');
  const bookings: Booking[] = [
    {
      id: 'bk-expired',
      ticketCode: 'USTI-R101-1111',
      roomId: 'room-r101',
      userId: 'usr-mhs-01',
      userName: 'Andi Pratama',
      userEmail: 'andi.pratama@usti.ac.id',
      userRole: 'mahasiswa',
      date: '2026-12-09',
      startTime: '12:00',
      endTime: '13:00',
      purpose: 'Diskusi UTS',
      status: 'pending_checkin',
      createdAt: '2026-12-09T08:30:00Z',
      checkInDeadline: '2026-12-09T08:45:00Z',
    },
    {
      id: 'bk-active',
      ticketCode: 'USTI-R102-2222',
      roomId: 'room-r102',
      userId: 'usr-mhs-01',
      userName: 'Andi Pratama',
      userEmail: 'andi.pratama@usti.ac.id',
      userRole: 'mahasiswa',
      date: '2026-12-09',
      startTime: '12:00',
      endTime: '13:00',
      purpose: 'Belajar mandiri',
      status: 'pending_checkin',
      createdAt: '2026-12-09T08:50:00Z',
      checkInDeadline: '2026-12-09T09:05:00Z',
    },
  ];

  const { updatedBookings, releasedCount } = autoReleaseExpiredBookings(bookings, now);
  assert.equal(releasedCount, 1);
  assert.equal(updatedBookings[0].status, 'auto_released');
  assert.equal(updatedBookings[1].status, 'pending_checkin');
});
