import type { ReactNode } from 'react';
import { cn } from '../utils';

interface ChartCardProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
  className?: string;
  action?: ReactNode;
}

export function ChartCard({ title, subtitle, children, className, action }: ChartCardProps) {
  return (
    <div
      className={cn(
        'bg-white rounded-[28px] border border-slate-100 shadow-sm p-6 sm:p-8',
        className,
      )}
    >
      <div className="flex items-start justify-between mb-6">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-slate-800 font-display">{title}</h2>
          {subtitle && <p className="text-sm text-slate-400 mt-0.5">{subtitle}</p>}
        </div>
        {action}
      </div>
      {children}
    </div>
  );
}
