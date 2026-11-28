import React from 'react';
import { LucideIcon } from 'lucide-react';

interface MetricCardProps {
  label: string;
  value: string | number;
  subValue?: string;
  target?: string;
  delta?: string;
  isPositiveDelta?: boolean;
  icon: LucideIcon;
  variant?: 'emerald' | 'cyan' | 'indigo' | 'amber' | 'rose';
  footnote?: string;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  label,
  value,
  subValue,
  target,
  delta,
  isPositiveDelta = true,
  icon: Icon,
  variant = 'emerald',
  footnote,
}) => {
  const variantStyles = {
    emerald: {
      iconBg: 'bg-emerald-50 text-emerald-600 border-emerald-100',
      badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    },
    cyan: {
      iconBg: 'bg-sky-50 text-sky-600 border-sky-100',
      badge: 'bg-sky-50 text-sky-700 border-sky-200',
    },
    indigo: {
      iconBg: 'bg-indigo-50 text-indigo-600 border-indigo-100',
      badge: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    },
    amber: {
      iconBg: 'bg-amber-50 text-amber-600 border-amber-100',
      badge: 'bg-amber-50 text-amber-700 border-amber-200',
    },
    rose: {
      iconBg: 'bg-rose-50 text-rose-600 border-rose-100',
      badge: 'bg-rose-50 text-rose-700 border-rose-200',
    },
  };

  const style = variantStyles[variant] || variantStyles.emerald;

  return (
    <div className="p-5 rounded-[22px] bg-white border border-slate-200/70 shadow-twisty-card hover:shadow-twisty-elevated transition-all duration-200 group">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-twisty-inkMuted tracking-tight">{label}</span>
        <div className={`w-8 h-8 rounded-xl ${style.iconBg} border flex items-center justify-center transition-transform group-hover:scale-105 shadow-xs`}>
          <Icon className="w-4 h-4" />
        </div>
      </div>

      <div className="mt-3 flex items-baseline gap-2">
        <span className="text-2xl font-bold text-twisty-ink tracking-tight font-sans">{value}</span>
        {subValue && (
          <span className="text-xs font-mono text-twisty-inkSubtle">{subValue}</span>
        )}
      </div>

      {/* Target & Delta Information */}
      <div className="mt-2.5 flex items-center justify-between text-[11px] font-sans">
        {target && (
          <span className="text-twisty-inkSubtle">
            Target: <span className="text-twisty-ink font-semibold">{target}</span>
          </span>
        )}
        {delta && (
          <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
            isPositiveDelta 
              ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
              : 'bg-rose-50 text-rose-700 border-rose-200'
          }`}>
            {delta}
          </span>
        )}
      </div>

      {footnote && (
        <div className="mt-2.5 pt-2 border-t border-slate-100 text-[10px] text-twisty-inkSubtle leading-tight">
          {footnote}
        </div>
      )}
    </div>
  );
};
