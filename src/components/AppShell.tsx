'use client';

import React, { useEffect, useState } from 'react';
import {
  CalendarPlus,
  CheckCircle2,
  Clock,
  Download,
  Home,
  Info,
  LogOut,
  Search,
  Shield,
  Ticket,
  User,
  X,
} from 'lucide-react';
import { NavTab, useSiRuang } from '@/context/SiRuangContext';

interface AppShellProps {
  children: React.ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const {
    currentUser,
    activeTab,
    setActiveTab,
    openBookingForRoom,
    bookings,
    now,
    logout,
    toastMessage,
    clearToast,
  } = useSiRuang();

  const [canInstallPwa, setCanInstallPwa] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.__siruangInstallPrompt) {
      setCanInstallPwa(true);
    }
    const onAvailable = () => setCanInstallPwa(true);
    window.addEventListener('siruang-install-available', onAvailable);
    return () => window.removeEventListener('siruang-install-available', onAvailable);
  }, []);

  const handleInstallPwa = async () => {
    const promptEvent = window.__siruangInstallPrompt;
    if (!promptEvent) return;
    await promptEvent.prompt();
    await promptEvent.userChoice;
    window.__siruangInstallPrompt = null;
    setCanInstallPwa(false);
  };

  if (!currentUser) return null;

  const isAdmin = currentUser.role === 'admin';
  const myActiveCount = bookings.filter(
    (b) =>
      b.userId === currentUser.id &&
      (b.status === 'pending_checkin' || b.status === 'checked_in')
  ).length;

  const formattedTimeWib = new Intl.DateTimeFormat('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(now);

  const navItems: Array<{
    id: NavTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }> = [
    { id: 'beranda', label: 'Beranda', icon: Home },
    { id: 'cari', label: 'Cari Ruang', icon: Search },
    {
      id: 'booking',
      label: 'Booking Saya',
      icon: Ticket,
      badge: myActiveCount > 0 ? myActiveCount : undefined,
    },
    {
      id: 'admin_profil',
      label: isAdmin ? 'Admin' : 'Profil',
      icon: isAdmin ? Shield : User,
    },
  ];

  const roleBadgeLabel =
    currentUser.role === 'admin'
      ? 'Admin Sarpras'
      : currentUser.role === 'dosen'
        ? 'Dosen USTI'
        : 'Mahasiswa';

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex flex-col md:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 bg-[#0F3D6E] text-white z-30">
        <div className="flex items-center gap-3 px-5 py-5 border-b border-white/15">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white p-1 shadow-sm">
            <img
              src="/images/logo-usti.png"
              alt="Logo USTI"
              className="h-full w-full object-contain"
            />
          </div>
          <div className="min-w-0">
            <p className="font-heading text-lg font-bold leading-tight">
              SiRuang USTI
            </p>
            <p className="text-[11px] leading-snug text-slate-200 mt-0.5">
              Universitas Sains dan Teknologi Indonesia
            </p>
          </div>
        </div>

        <nav aria-label="Navigasi Utama" className="flex-1 px-3 py-4 space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full min-h-[46px] flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                  isActive
                    ? 'bg-white text-[#0F3D6E] shadow-sm'
                    : 'text-slate-100 hover:bg-white/10'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </span>
                {item.badge !== undefined && (
                  <span
                    className={`inline-flex min-w-[22px] h-[22px] items-center justify-center rounded-full px-1.5 text-xs font-bold ${
                      isActive
                        ? 'bg-[#0F3D6E] text-white'
                        : 'bg-[#B45309] text-white'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}

          <div className="pt-4">
            <button
              type="button"
              onClick={() => openBookingForRoom(null)}
              className="w-full min-h-[46px] flex items-center justify-center gap-2 rounded-xl bg-[#B45309] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#92400E] transition-colors shadow-sm"
            >
              <CalendarPlus className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>Booking Ruang</span>
            </button>
          </div>
        </nav>

        <div className="p-4 border-t border-white/15 space-y-3">
          {canInstallPwa && (
            <button
              type="button"
              onClick={handleInstallPwa}
              className="w-full min-h-[44px] flex items-center justify-center gap-2 rounded-xl bg-white/15 px-3 py-2 text-xs font-semibold text-white hover:bg-white/25 transition-colors"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Install Aplikasi PWA</span>
            </button>
          )}
          <div className="rounded-xl bg-white/10 p-3">
            <p className="text-sm font-semibold text-white truncate">
              {currentUser.name}
            </p>
            <p className="text-xs text-slate-200 truncate">{roleBadgeLabel}</p>
          </div>
          <button
            type="button"
            onClick={logout}
            className="w-full min-h-[44px] flex items-center justify-center gap-2 rounded-xl border border-white/25 px-3 py-2 text-sm font-semibold text-white hover:bg-white/10 transition-colors"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>Keluar</span>
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col md:pl-64 min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-[#E2E8F0] px-4 sm:px-6 py-3">
          <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0 md:hidden">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white border border-[#E2E8F0] p-0.5">
                <img
                  src="/images/logo-usti.png"
                  alt="Logo USTI"
                  className="h-full w-full object-contain"
                />
              </div>
              <div className="min-w-0">
                <p className="font-heading text-base font-bold text-[#0F172A] leading-tight truncate">
                  SiRuang USTI
                </p>
                <p className="text-xs text-[#475569] truncate">{roleBadgeLabel}</p>
              </div>
            </div>

            <div className="hidden md:flex items-center gap-2 text-sm text-[#475569]">
              <span className="font-semibold text-[#0F172A]">
                Universitas Sains dan Teknologi Indonesia
              </span>
              <span aria-hidden="true">•</span>
              <span>Operasional 08.00–21.00 WIB</span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <div className="inline-flex items-center gap-1.5 rounded-lg bg-[#E8F0F8] px-2.5 py-1.5 text-xs font-semibold text-[#0F3D6E]">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{formattedTimeWib} WIB</span>
              </div>

              {canInstallPwa && (
                <button
                  type="button"
                  onClick={handleInstallPwa}
                  className="md:hidden min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white text-[#0F3D6E] hover:bg-slate-50"
                  aria-label="Install Aplikasi PWA"
                >
                  <Download className="h-5 w-5" aria-hidden="true" />
                </button>
              )}

              <button
                type="button"
                onClick={() => openBookingForRoom(null)}
                className="md:hidden min-h-[44px] inline-flex items-center gap-1.5 rounded-xl bg-[#0F3D6E] px-3 py-2 text-xs font-semibold text-white hover:bg-[#0A2C52]"
              >
                <CalendarPlus className="h-4 w-4" aria-hidden="true" />
                <span>Booking</span>
              </button>
            </div>
          </div>
        </header>

        {/* Global Toast Banner */}
        {toastMessage && (
          <div className="px-4 sm:px-6 pt-3 max-w-6xl w-full mx-auto">
            <div
              role="status"
              className={`flex items-start justify-between gap-3 rounded-xl border p-3.5 text-sm font-medium shadow-sm ${
                toastMessage.type === 'success'
                  ? 'border-emerald-200 bg-[#DCFCE7] text-[#14532D]'
                  : toastMessage.type === 'warning'
                    ? 'border-amber-300 bg-[#FEF3C7] text-[#78350F]'
                    : 'border-sky-200 bg-[#E8F0F8] text-[#0F3D6E]'
              }`}
            >
              <div className="flex items-start gap-2.5">
                {toastMessage.type === 'success' ? (
                  <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5 text-[#15803D]" aria-hidden="true" />
                ) : (
                  <Info className="h-5 w-5 shrink-0 mt-0.5" aria-hidden="true" />
                )}
                <span>{toastMessage.text}</span>
              </div>
              <button
                type="button"
                onClick={clearToast}
                aria-label="Tutup notifikasi"
                className="min-h-[44px] min-w-[44px] -my-2 -mr-2 flex items-center justify-center rounded-lg hover:bg-black/5"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        {/* Main Content Area (with generous bottom padding on mobile so BottomNav never overlaps) */}
        <main className="flex-1 px-4 sm:px-6 py-5 pb-28 md:pb-8 max-w-6xl w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar (max 4 menus) */}
      <nav
        aria-label="Navigasi Bawah"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-[#E2E8F0] shadow-[0_-2px_10px_rgba(15,23,42,0.06)]"
      >
        <div className="grid grid-cols-4 h-16 max-w-lg mx-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`relative min-h-[44px] min-w-[44px] flex flex-col items-center justify-center gap-0.5 px-1 text-[11px] font-semibold transition-colors ${
                  isActive
                    ? 'text-[#0F3D6E]'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute top-0 inset-x-4 h-0.5 rounded-b-full bg-[#0F3D6E]"
                  />
                )}
                <span className="relative">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                  {item.badge !== undefined && (
                    <span className="absolute -top-1.5 -right-2.5 inline-flex min-w-[18px] h-[18px] items-center justify-center rounded-full bg-[#B45309] px-1 text-[10px] font-bold text-white">
                      {item.badge}
                    </span>
                  )}
                </span>
                <span className="truncate max-w-full">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
