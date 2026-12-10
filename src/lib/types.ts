/**
 * Domain types for SiRuang USTI.
 * Structured cleanly so each entity maps 1:1 to PostgreSQL tables in Supabase (UAS phase).
 */

export type UserRole = 'mahasiswa' | 'dosen' | 'admin';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  identifier: string; // NIM for mahasiswa, NIDN for dosen, NIP for admin
  unit: string; // e.g., "Prodi Teknik Informatika (V A Siang)"
}

export type BuildingName = 'Gedung A' | 'Gedung B';

export type Facility =
  | 'Proyektor'
  | 'AC'
  | 'Papan Tulis'
  | 'Stopkontak'
  | 'Wi-Fi'
  | 'Lab Komputer';

export type RoomCondition = 'normal' | 'rusak' | 'perbaikan';

export interface Room {
  id: string;
  code: string;
  name: string;
  building: BuildingName;
  floor: number;
  capacity: number;
  facilities: Facility[];
  description: string;
  isLab: boolean;
  condition: RoomCondition;
  conditionNote?: string;
  conditionUpdatedAt?: string;
}

export type ClassSession = 'Siang' | 'Malam';

export interface FixedSchedule {
  id: string;
  roomId: string;
  courseName: string;
  lecturer: string;
  classGroup: string;
  session: ClassSession;
  startTime: string; // "HH:MM" 24h WIB
  endTime: string;   // "HH:MM" 24h WIB
}

export type BookingStatus =
  | 'pending_checkin' // Menunggu Check-in (15 menit batas konfirmasi QR)
  | 'checked_in'      // Aktif Digunakan
  | 'auto_released'   // Hangus (Auto-Released) karena melewati 15 menit
  | 'cancelled'       // Dibatalkan mandiri oleh peminjam
  | 'completed';      // Selesai

export interface Booking {
  id: string;
  ticketCode: string;
  roomId: string;
  userId: string;
  userName: string;
  userEmail: string;
  userRole: UserRole;
  date: string;       // "YYYY-MM-DD"
  startTime: string;  // "HH:MM"
  endTime: string;    // "HH:MM"
  purpose: string;
  status: BookingStatus;
  createdAt: string;       // ISO timestamp
  checkInDeadline: string; // ISO timestamp (maksimal 15 menit setelah mulai/buat)
  checkedInAt?: string;    // ISO timestamp
  autoReleasedAt?: string; // ISO timestamp
}

export type RoomRealtimeStatus =
  | 'Tersedia'
  | 'Terpakai Kuliah'
  | 'Menunggu Check-in'
  | 'Aktif Digunakan'
  | 'Rusak'
  | 'Dalam Perbaikan';

export interface TimeSlotSuggestion {
  startTime: string;
  endTime: string;
}

export interface ConflictDetail {
  source: 'fixed_schedule' | 'booking' | 'validation';
  title: string;
  timeRange: string;
}

export interface ConflictCheckResult {
  hasConflict: boolean;
  errorMessage?: string;
  conflictDetail?: ConflictDetail;
  suggestedSlots: TimeSlotSuggestion[];
}

export interface TimelineBlock {
  id: string;
  type: 'fixed_schedule' | 'booking_pending' | 'booking_active' | 'free';
  label: string;
  sublabel?: string;
  startTime: string;
  endTime: string;
  startMinutes: number;
  endMinutes: number;
}
