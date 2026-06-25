import type { LucideIcon } from 'lucide-react';
import { CircleOff } from 'lucide-react';
import { cn, formatCurrency } from '../utils';
import type { PatientInfo } from '../types';

type Accent = 'rose' | 'amber' | 'emerald' | 'charcoal';

interface PatientListCardProps {
  title: string;
  patients: PatientInfo[];
  accent: Accent;
  icon: LucideIcon;
  className?: string;
}

const accentChip: Record<Accent, string> = {
  rose: 'bg-rose-50 text-rose-500',
  amber: 'bg-brand-yellow/20 text-brand-charcoal',
  emerald: 'bg-emerald-50 text-emerald-600',
  charcoal: 'bg-brand-charcoal text-white',
};

export function PatientListCard({
  title,
  patients,
  accent,
  icon: Icon,
  className,
}: PatientListCardProps) {
  return (
    <div
      className={cn(
        'bg-white rounded-[24px] border border-slate-100 shadow-sm overflow-hidden flex flex-col h-[360px]',
        className,
      )}
    >
      <div className="p-5 sm:p-6 border-b border-slate-50 flex items-center justify-between">
        <h3 className="text-sm font-bold text-slate-800">{title}</h3>
        <div className={cn('p-1.5 rounded-lg', accentChip[accent])}>
          <Icon size={16} strokeWidth={2.2} />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3 scroll-soft">
        {patients.length > 0 ? (
          patients.map((p) => (
            <div
              key={p.id}
              className="p-3 bg-slate-50 rounded-xl border border-slate-100/60 hover:bg-white hover:border-slate-200 hover:shadow-sm transition-all"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold text-slate-900 truncate">{p.name}</span>
                <span className="text-[10px] font-medium text-slate-400">{p.date}</span>
              </div>
              <div className="flex items-center justify-between">
                {p.value ? (
                  <span className="text-[10px] font-black text-emerald-600">
                    {formatCurrency(p.value)}
                  </span>
                ) : (
                  <span className="text-[10px] font-medium text-slate-500">
                    {p.status || 'Pendente'}
                  </span>
                )}
                {p.specialty && (
                  <span className="text-[10px] font-bold text-slate-400 bg-white px-2 py-0.5 rounded-full border border-slate-100">
                    {p.specialty}
                  </span>
                )}
              </div>
            </div>
          ))
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-slate-300">
            <CircleOff size={30} strokeWidth={1.5} className="opacity-30 mb-2" />
            <p className="text-xs font-medium">Nenhum registro encontrado</p>
          </div>
        )}
      </div>
    </div>
  );
}
