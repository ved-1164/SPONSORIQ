import React from 'react';
import { Target, TrendingUp, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { KPISummary } from '../../types';

interface TargetGapTrackerProps {
  summary: KPISummary;
}

export const TargetGapTracker: React.FC<TargetGapTrackerProps> = ({ summary }) => {
  const { targets, actuals, gaps } = summary;

  return (
    <div className="p-5 rounded-xl bg-obsidian-800/80 border border-obsidian-700/60 backdrop-blur-sm">
      <div className="flex items-center justify-between pb-3 border-b border-obsidian-700/60">
        <div className="flex items-center gap-2">
          <Target className="w-4 h-4 text-risa-cyan" />
          <h3 className="text-sm font-semibold text-white tracking-tight">Sponsorship Targets vs. Actuals</h3>
        </div>
        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-obsidian-900 text-slate-400 border border-obsidian-700">
          Plan: {targets.version}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
        {/* Metric 1: Confirmed Partnerships */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-300 font-medium">Confirmed Partnerships Goal</span>
            <span className="font-mono text-white">
              <strong className="text-risa-emerald">{actuals.confirmed_partnerships}</strong> / {targets.confirmed_partnerships_goal} deals
            </span>
          </div>

          {/* Progress Bar */}
          <div className="w-full h-2.5 rounded-full bg-obsidian-900 border border-obsidian-700 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-risa-emerald to-risa-cyan rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, gaps.partnership_achievement_pct)}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
            <span>Progress: <strong className="text-slate-200">{gaps.partnership_achievement_pct}%</strong></span>
            {gaps.partnership_gap > 0 ? (
              <span className="text-risa-amber flex items-center gap-1 font-semibold">
                <AlertTriangle className="w-3 h-3" />
                Shortfall: {gaps.partnership_gap} deals to goal
              </span>
            ) : (
              <span className="text-risa-emerald flex items-center gap-1 font-semibold">
                <CheckCircle2 className="w-3 h-3" />
                Target Exceeded (+{Math.abs(gaps.partnership_gap)})
              </span>
            )}
          </div>
        </div>

        {/* Metric 2: Qualified Brands */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-300 font-medium">Qualified Brands Sourced</span>
            <span className="font-mono text-white">
              <strong className="text-risa-cyan">{actuals.qualified_brands}</strong> / {targets.qualified_brands_goal} brands
            </span>
          </div>

          {/* Progress Bar */}
          <div className="w-full h-2.5 rounded-full bg-obsidian-900 border border-obsidian-700 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-risa-cyan to-risa-indigo rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, gaps.qualification_achievement_pct)}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
            <span>Progress: <strong className="text-slate-200">{gaps.qualification_achievement_pct}%</strong></span>
            {gaps.qualification_gap <= 0 ? (
              <span className="text-risa-emerald flex items-center gap-1 font-semibold">
                <CheckCircle2 className="w-3 h-3" />
                Target Surpassed (+{Math.abs(gaps.qualification_gap)} brands)
              </span>
            ) : (
              <span className="text-risa-amber flex items-center gap-1">
                Shortfall: {gaps.qualification_gap} brands
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Financial Target Reconciliation Banner */}
      <div className="mt-5 p-3 rounded-lg bg-obsidian-900 border border-obsidian-700/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div>
          <span className="text-slate-400">Confirmed Contractual Value:</span>
          <span className="ml-2 font-mono text-base font-bold text-white">
            INR {actuals.confirmed_value_inr.toLocaleString('en-IN')}
          </span>
          <span className="ml-2 text-[10px] text-slate-500 font-mono">
            (Avg Deal: INR {actuals.avg_confirmed_deal_inr.toLocaleString('en-IN', { maximumFractionDigits: 0 })})
          </span>
        </div>
        <div className="font-mono text-[11px] text-right">
          <span className="text-slate-400">Implied Target Revenue Gap: </span>
          <span className="text-risa-amber font-bold">
            INR {gaps.revenue_gap_inr.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
          </span>
        </div>
      </div>
    </div>
  );
};
