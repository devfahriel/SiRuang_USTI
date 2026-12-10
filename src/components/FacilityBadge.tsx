'use client';

import React from 'react';
import {
  Laptop,
  MonitorPlay,
  PenLine,
  Plug,
  Wifi,
  Wind,
} from 'lucide-react';
import { Facility } from '@/lib/types';

export function FacilityIcon({
  facility,
  compact = false,
}: {
  facility: Facility;
  compact?: boolean;
}) {
  const iconMap: Record<Facility, React.ComponentType<{ className?: string }>> = {
    Proyektor: MonitorPlay,
    AC: Wind,
    'Papan Tulis': PenLine,
    Stopkontak: Plug,
    'Wi-Fi': Wifi,
    'Lab Komputer': Laptop,
  };

  const Icon = iconMap[facility] || Wifi;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-[#F8FAFC] text-[#0F172A] ${
        compact ? 'px-2 py-1 text-[11px] font-medium' : 'px-2.5 py-1.5 text-xs font-medium'
      }`}
    >
      <Icon className="h-3.5 w-3.5 text-[#0F3D6E] shrink-0" aria-hidden="true" />
      <span>{facility}</span>
    </span>
  );
}
