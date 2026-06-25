import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Calendar } from 'lucide-react';
import { format, startOfMonth, endOfMonth, subMonths } from 'date-fns';

export interface DateRange {
  start: Date;
  end: Date;
}

interface DateRangePickerProps {
  range: DateRange;
  onChange: (range: DateRange) => void;
}

export function DateRangePicker({ range, onChange }: DateRangePickerProps) {
  const [open, setOpen] = useState(false);

  const now = new Date();
  const suggestions = [
    { label: 'Este Mês', start: startOfMonth(now), end: endOfMonth(now) },
    { label: 'Últimos 30 dias', start: subMonths(now, 1), end: now },
    {
      label: 'Este Ano',
      start: startOfMonth(new Date(now.getFullYear(), 0, 1)),
      end: endOfMonth(now),
    },
  ];

  const setField = (field: 'start' | 'end', value: string) => {
    const d = new Date(value);
    if (!isNaN(d.getTime())) onChange({ ...range, [field]: d });
  };

  return (
    <div className="relative w-full md:w-fit">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full md:w-auto bg-white border border-slate-200 rounded-2xl px-4 py-2.5 flex items-center justify-between md:justify-start gap-3 shadow-sm hover:border-slate-300 transition-colors"
      >
        <span className="text-sm font-medium text-slate-600">
          Período:{' '}
          <span className="text-slate-900 font-semibold">
            {format(range.start, 'dd/MM/yyyy')} – {format(range.end, 'dd/MM/yyyy')}
          </span>
        </span>
        <Calendar size={18} className="text-slate-400 shrink-0" />
      </button>

      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.18 }}
              className="absolute top-full right-0 mt-2 w-72 bg-white rounded-2xl shadow-xl border border-slate-100 p-4 z-50"
            >
              <div className="grid grid-cols-2 gap-3">
                <label className="space-y-1">
                  <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    Início
                  </span>
                  <input
                    type="date"
                    value={format(range.start, 'yyyy-MM-dd')}
                    onChange={(e) => setField('start', e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2 py-2 text-sm focus:outline-none focus:border-brand-yellow transition-colors"
                  />
                </label>
                <label className="space-y-1">
                  <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    Fim
                  </span>
                  <input
                    type="date"
                    value={format(range.end, 'yyyy-MM-dd')}
                    onChange={(e) => setField('end', e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2 py-2 text-sm focus:outline-none focus:border-brand-yellow transition-colors"
                  />
                </label>
              </div>

              <div className="h-px bg-slate-100 my-4" />

              <p className="px-1 text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                Sugestões
              </p>
              <div className="grid grid-cols-1 gap-1">
                {suggestions.map((s) => (
                  <button
                    key={s.label}
                    onClick={() => {
                      onChange({ start: s.start, end: s.end });
                      setOpen(false);
                    }}
                    className="w-full text-left px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 rounded-xl transition-colors"
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
