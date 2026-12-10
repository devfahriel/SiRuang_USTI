import { Booking, FixedSchedule, Room, UserProfile } from './types';

export const DEMO_USERS: Record<'mahasiswa' | 'dosen' | 'admin', UserProfile> = {
  mahasiswa: {
    id: 'usr-mhs-01',
    name: 'Andi Pratama',
    email: 'andi.pratama@usti.ac.id',
    role: 'mahasiswa',
    identifier: '2455201042',
    unit: 'Prodi Teknologi Informasi • Kelas V A Siang',
  },
  dosen: {
    id: 'usr-dsn-01',
    name: 'Dr. Junadhi, M.Kom',
    email: 'junadhi@usti.ac.id',
    role: 'dosen',
    identifier: '1015088401',
    unit: 'Dosen Tetap • Prodi Teknologi Informasi',
  },
  admin: {
    id: 'usr-adm-01',
    name: 'Rizky Ramadhan, S.Kom',
    email: 'sarpras@usti.ac.id',
    role: 'admin',
    identifier: 'ADM-USTI-04',
    unit: 'Pengelola Sarana & Prasarana USTI',
  },
};

export const ROLE_ACCESS_CREDENTIALS: Record<
  'mahasiswa' | 'dosen' | 'admin',
  { requiredId: string; pin: string; idLabel: string }
> = {
  mahasiswa: {
    requiredId: '2455201042',
    pin: '245520',
    idLabel: 'NIM Mahasiswa',
  },
  dosen: {
    requiredId: '1015088401',
    pin: '101508',
    idLabel: 'NIDN Dosen',
  },
  admin: {
    requiredId: 'ADM-USTI-04',
    pin: '091226',
    idLabel: 'ID Pegawai Sarpras',
  },
};

export const SEED_ROOMS: Room[] = [
  {
    id: 'room-r101',
    code: 'R.101',
    name: 'Ruang Kuliah R.101',
    building: 'Gedung A',
    floor: 1,
    capacity: 40,
    facilities: ['Proyektor', 'AC', 'Papan Tulis', 'Stopkontak', 'Wi-Fi'],
    description:
      'Ruang kuliah utama lantai 1 Gedung A dengan tata letak ergonomis untuk perkuliahan reguler, diskusi kelompok, dan presentasi proyek.',
    isLab: false,
    condition: 'normal',
  },
  {
    id: 'room-r102',
    code: 'R.102',
    name: 'Ruang Kuliah R.102',
    building: 'Gedung A',
    floor: 1,
    capacity: 36,
    facilities: ['Proyektor', 'AC', 'Papan Tulis', 'Wi-Fi'],
    description:
      'Ruang kelas reguler siang & malam yang nyaman untuk belajar mandiri, rapat organisasi kemahasiswaan, maupun kelas pengganti.',
    isLab: false,
    condition: 'normal',
  },
  {
    id: 'room-r201',
    code: 'R.201',
    name: 'Ruang Kuliah R.201',
    building: 'Gedung A',
    floor: 2,
    capacity: 45,
    facilities: ['Proyektor', 'AC', 'Papan Tulis', 'Stopkontak', 'Wi-Fi'],
    description:
      'Ruang kelas berkapasitas besar di lantai 2 Gedung A, ideal untuk kuliah gabungan, seminar proposal, dan responsi angkatan.',
    isLab: false,
    condition: 'normal',
  },
  {
    id: 'room-r202',
    code: 'R.202',
    name: 'Ruang Diskusi R.202',
    building: 'Gedung A',
    floor: 2,
    capacity: 30,
    facilities: ['AC', 'Papan Tulis', 'Stopkontak', 'Wi-Fi'],
    description:
      'Ruang kelas tenang untuk bimbingan tugas akhir berkelompok, kerja tim, dan pembelajaran kolaboratif.',
    isLab: false,
    condition: 'normal',
  },
  {
    id: 'room-lab-tif1',
    code: 'Lab TIF-1',
    name: 'Laboratorium TIF-1',
    building: 'Gedung B',
    floor: 1,
    capacity: 35,
    facilities: ['Lab Komputer', 'Proyektor', 'AC', 'Papan Tulis', 'Stopkontak', 'Wi-Fi'],
    description:
      'Laboratorium komputer terpadu dilengkapi 35 unit PC workstation, jaringan gigabit, dan perangkat praktikum cloud & jaringan.',
    isLab: true,
    condition: 'normal',
  },
  {
    id: 'room-lab-tif2',
    code: 'Lab TIF-2',
    name: 'Laboratorium TIF-2',
    building: 'Gedung B',
    floor: 2,
    capacity: 32,
    facilities: ['Lab Komputer', 'Proyektor', 'AC', 'Papan Tulis', 'Stopkontak', 'Wi-Fi'],
    description:
      'Laboratorium pengembangan perangkat lunak, UI/UX, dan basis data untuk praktikum kelas siang dan malam.',
    isLab: true,
    condition: 'normal',
  },
];

export const SEED_FIXED_SCHEDULES: FixedSchedule[] = [
  // R.101 (Celah kosong: 12:00-13:30, 15:30-18:30, 20:30-21:00)
  {
    id: 'fs-r101-1',
    roomId: 'room-r101',
    courseName: 'Pemrograman Web Lanjut',
    lecturer: 'Budi Santoso, M.Kom',
    classGroup: 'TIF V A Siang',
    session: 'Siang',
    startTime: '08:00',
    endTime: '10:00',
  },
  {
    id: 'fs-r101-2',
    roomId: 'room-r101',
    courseName: 'Grid and Cloud Computing',
    lecturer: 'Dr. Junadhi, M.Kom',
    classGroup: 'TIF V A Siang',
    session: 'Siang',
    startTime: '10:00',
    endTime: '12:00',
  },
  {
    id: 'fs-r101-3',
    roomId: 'room-r101',
    courseName: 'Basis Data Terdistribusi',
    lecturer: 'Rina Marlina, M.T',
    classGroup: 'TIF III B Siang',
    session: 'Siang',
    startTime: '13:30',
    endTime: '15:30',
  },
  {
    id: 'fs-r101-4',
    roomId: 'room-r101',
    courseName: 'Grid and Cloud Computing',
    lecturer: 'Dr. Junadhi, M.Kom',
    classGroup: 'TIF V A Malam',
    session: 'Malam',
    startTime: '18:30',
    endTime: '20:30',
  },

  // R.102 (Celah kosong: 09:40-13:00, 15:00-19:00)
  {
    id: 'fs-r102-1',
    roomId: 'room-r102',
    courseName: 'Algoritma & Struktur Data',
    lecturer: 'Hendra Wijaya, M.Kom',
    classGroup: 'TIF I A Siang',
    session: 'Siang',
    startTime: '08:00',
    endTime: '09:40',
  },
  {
    id: 'fs-r102-2',
    roomId: 'room-r102',
    courseName: 'Sistem Operasi',
    lecturer: 'Dewi Anggraini, M.Kom',
    classGroup: 'TIF III A Siang',
    session: 'Siang',
    startTime: '13:00',
    endTime: '15:00',
  },
  {
    id: 'fs-r102-3',
    roomId: 'room-r102',
    courseName: 'Rekayasa Perangkat Lunak',
    lecturer: 'Fajar Nugroho, M.T',
    classGroup: 'TIF V B Malam',
    session: 'Malam',
    startTime: '19:00',
    endTime: '21:00',
  },

  // R.201 (Celah kosong: 08:00-09:00, 11:30-14:00, 16:30-18:00, 20:00-21:00)
  {
    id: 'fs-r201-1',
    roomId: 'room-r201',
    courseName: 'Kecerdasan Buatan',
    lecturer: 'Dr. Syaiful Anwar, M.Sc',
    classGroup: 'TIF V B Siang',
    session: 'Siang',
    startTime: '09:00',
    endTime: '11:30',
  },
  {
    id: 'fs-r201-2',
    roomId: 'room-r201',
    courseName: 'Manajemen Proyek TI',
    lecturer: 'Nadia Putri, M.Kom',
    classGroup: 'TIF VII A Siang',
    session: 'Siang',
    startTime: '14:00',
    endTime: '16:30',
  },
  {
    id: 'fs-r201-3',
    roomId: 'room-r201',
    courseName: 'Keamanan Siber & Kriptografi',
    lecturer: 'Rudi Hartono, M.Kom',
    classGroup: 'TIF VII A Malam',
    session: 'Malam',
    startTime: '18:00',
    endTime: '20:00',
  },

  // R.202 (Celah kosong: 08:00-10:00, 12:00-17:30, 19:30-21:00)
  {
    id: 'fs-r202-1',
    roomId: 'room-r202',
    courseName: 'Etika Profesi Teknologi Informasi',
    lecturer: 'Drs. Ahmad Fauzi, M.Pd',
    classGroup: 'TIF III C Siang',
    session: 'Siang',
    startTime: '10:00',
    endTime: '12:00',
  },
  {
    id: 'fs-r202-2',
    roomId: 'room-r202',
    courseName: 'Technopreneurship Digital',
    lecturer: 'Nadia Putri, M.Kom',
    classGroup: 'TIF V C Malam',
    session: 'Malam',
    startTime: '17:30',
    endTime: '19:30',
  },

  // Lab TIF-1 (Celah kosong: 10:30-13:00, 15:30-18:30)
  {
    id: 'fs-lab1-1',
    roomId: 'room-lab-tif1',
    courseName: 'Praktikum Jaringan Komputer',
    lecturer: 'Rudi Hartono, M.Kom',
    classGroup: 'TIF III A Siang',
    session: 'Siang',
    startTime: '08:00',
    endTime: '10:30',
  },
  {
    id: 'fs-lab1-2',
    roomId: 'room-lab-tif1',
    courseName: 'Praktikum Pemrograman Mobile',
    lecturer: 'Budi Santoso, M.Kom',
    classGroup: 'TIF V A Siang',
    session: 'Siang',
    startTime: '13:00',
    endTime: '15:30',
  },
  {
    id: 'fs-lab1-3',
    roomId: 'room-lab-tif1',
    courseName: 'Praktikum Cloud & Virtualisasi',
    lecturer: 'Dr. Junadhi, M.Kom',
    classGroup: 'TIF V A Malam',
    session: 'Malam',
    startTime: '18:30',
    endTime: '21:00',
  },

  // Lab TIF-2 (Celah kosong: 08:00-09:30, 12:00-15:00, 17:00-19:00)
  {
    id: 'fs-lab2-1',
    roomId: 'room-lab-tif2',
    courseName: 'Praktikum Basis Data',
    lecturer: 'Rina Marlina, M.T',
    classGroup: 'TIF I B Siang',
    session: 'Siang',
    startTime: '09:30',
    endTime: '12:00',
  },
  {
    id: 'fs-lab2-2',
    roomId: 'room-lab-tif2',
    courseName: 'Praktikum UI/UX Design',
    lecturer: 'Dewi Anggraini, M.Kom',
    classGroup: 'TIF III B Siang',
    session: 'Siang',
    startTime: '15:00',
    endTime: '17:00',
  },
  {
    id: 'fs-lab2-3',
    roomId: 'room-lab-tif2',
    courseName: 'Praktikum Data Mining',
    lecturer: 'Dr. Syaiful Anwar, M.Sc',
    classGroup: 'TIF VII B Malam',
    session: 'Malam',
    startTime: '19:00',
    endTime: '21:00',
  },
];

export function createSeedBookings(todayDate: string, now: Date = new Date()): Booking[] {
  const fifteenMinsFromNow = new Date(now.getTime() + 14 * 60 * 1000).toISOString();
  const checkedInTime = new Date(now.getTime() - 25 * 60 * 1000).toISOString();
  const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  const yesterdayStr = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(
    yesterday.getDate()
  ).padStart(2, '0')}`;

  return [
    {
      id: 'bk-seed-01',
      ticketCode: 'USTI-R102-8412',
      roomId: 'room-r102',
      userId: DEMO_USERS.mahasiswa.id,
      userName: DEMO_USERS.mahasiswa.name,
      userEmail: DEMO_USERS.mahasiswa.email,
      userRole: DEMO_USERS.mahasiswa.role,
      date: todayDate,
      startTime: '10:00',
      endTime: '12:00',
      purpose: 'Kerja Kelompok & Persiapan Presentasi UTS Grid and Cloud Computing',
      status: 'pending_checkin',
      createdAt: now.toISOString(),
      checkInDeadline: fifteenMinsFromNow,
    },
    {
      id: 'bk-seed-02',
      ticketCode: 'USTI-R202-5190',
      roomId: 'room-r202',
      userId: DEMO_USERS.dosen.id,
      userName: DEMO_USERS.dosen.name,
      userEmail: DEMO_USERS.dosen.email,
      userRole: DEMO_USERS.dosen.role,
      date: todayDate,
      startTime: '13:00',
      endTime: '15:00',
      purpose: 'Bimbingan Tugas Akhir Mahasiswa Semester VII',
      status: 'checked_in',
      createdAt: checkedInTime,
      checkInDeadline: now.toISOString(),
      checkedInAt: checkedInTime,
    },
    {
      id: 'bk-seed-03',
      ticketCode: 'USTI-LAB1-2044',
      roomId: 'room-lab-tif1',
      userId: DEMO_USERS.mahasiswa.id,
      userName: DEMO_USERS.mahasiswa.name,
      userEmail: DEMO_USERS.mahasiswa.email,
      userRole: DEMO_USERS.mahasiswa.role,
      date: yesterdayStr,
      startTime: '15:30',
      endTime: '17:30',
      purpose: 'Latihan Konfigurasi Docker & Cloud Deployment',
      status: 'completed',
      createdAt: yesterday.toISOString(),
      checkInDeadline: yesterday.toISOString(),
      checkedInAt: yesterday.toISOString(),
    },
  ];
}
