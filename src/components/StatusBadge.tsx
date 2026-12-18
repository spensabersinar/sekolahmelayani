import { CheckCircle2, Clock, Ear, XCircle } from 'lucide-react';
import { StatusTindakLanjut } from '../types';

interface StatusBadgeProps {
  status: StatusTindakLanjut;
  size?: 'sm' | 'md';
}

export function StatusBadge({ status, size = 'md' }: StatusBadgeProps) {
  const padding = size === 'sm' ? 'px-2.5 py-1 text-xs' : 'px-3 py-1.5 text-xs';

  switch (status) {
    case 'Kami Melakukan':
      return (
        <span
          className={`inline-flex items-center gap-1.5 font-semibold rounded-md border border-emerald-200 bg-emerald-50 text-emerald-800 whitespace-nowrap shrink-0 ${padding}`}
        >
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
          <span>Kami Melakukan</span>
        </span>
      );
    case 'Sedang Proses':
      return (
        <span
          className={`inline-flex items-center gap-1.5 font-semibold rounded-md border border-amber-200 bg-amber-50 text-amber-800 whitespace-nowrap shrink-0 ${padding}`}
        >
          <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" aria-hidden="true" />
          <span>Sedang Proses</span>
        </span>
      );
    case 'Kami Mendengar':
      return (
        <span
          className={`inline-flex items-center gap-1.5 font-semibold rounded-md border border-sky-200 bg-sky-50 text-sky-900 whitespace-nowrap shrink-0 ${padding}`}
        >
          <Ear className="w-3.5 h-3.5 text-sky-700 shrink-0" aria-hidden="true" />
          <span>Kami Mendengar</span>
        </span>
      );
    case 'Belum Dapat Dilakukan':
      return (
        <span
          className={`inline-flex items-center gap-1.5 font-semibold rounded-md border border-rose-200 bg-rose-50 text-rose-800 whitespace-nowrap shrink-0 ${padding}`}
        >
          <XCircle className="w-3.5 h-3.5 text-rose-600 shrink-0" aria-hidden="true" />
          <span>Belum Dapat Dilakukan</span>
        </span>
      );
  }
}
