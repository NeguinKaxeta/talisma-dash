import type { LucideIcon } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../utils';

export interface SummaryCardProps {
  icon: LucideIcon;
  title: string;
  subtitle: string;
  description: string;
  /** Tailwind background class, e.g. "bg-card-slate" */
  color: string;
  /** Tailwind text class for foreground */
  textColor?: string;
  /** Background tint for the icon chip */
  iconChip?: string;
  index?: number;
}

export function SummaryCard({
  icon: Icon,
  title,
  subtitle,
  description,
  color,
  textColor = 'text-white',
  iconChip = 'bg-black/10',
  index = 0,
}: SummaryCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05, ease: 'easeOut' }}
      className={cn(
        'p-6 rounded-3xl flex items-center gap-5 shadow-sm transition-transform duration-200 hover:scale-[1.015]',
        color,
        textColor,
      )}
    >
      <div className={cn('p-3 rounded-2xl shrink-0', iconChip)}>
        <Icon size={22} strokeWidth={2.2} />
      </div>
      <div className="min-w-0">
        <span className="block text-[11px] font-bold uppercase tracking-wider opacity-70">
          {subtitle}
        </span>
        <span className="block text-[26px] leading-tight font-extrabold whitespace-nowrap mt-0.5 font-display">
          {title}
        </span>
        <p className="text-[11px] font-medium opacity-65 mt-1.5 truncate">{description}</p>
      </div>
    </motion.div>
  );
}
