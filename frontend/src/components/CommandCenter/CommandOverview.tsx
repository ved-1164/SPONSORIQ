import React from 'react';
import { 
  Building2, 
  Handshake, 
  TrendingUp, 
  Banknote, 
  AlertTriangle, 
  CheckCircle2, 
  Bot, 
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Clock
} from 'lucide-react';
import { KPISummary, FunnelData, BrandScore } from '../../types';
import { MetricCard } from './MetricCard';
import { TargetGapTracker } from './TargetGapTracker';
import { FunnelChart } from './FunnelChart';

interface CommandOverviewProps {
  summary: KPISummary | null;
  funnelData: FunnelData | null;
  topBrands: BrandScore[];
  onOpenCopilot: (prompt?: string) => void;
  onNavigateTab: (tab: string) => void;
}

export const CommandOverview: React.FC<CommandOverviewProps> = ({
  summary,
  funnelData,
  topBrands,
  onOpenCopilot,
  onNavigateTab,
}) => {
  if (!summary || !funnelData) {
    return (
      <div className="p-8 text-center text-slate-400 font-mono text-xs flex items-center justify-center gap-2">
        <Clock className="w-4 h-4 animate-spin text-risa-cyan" />
        Loading Sponsorship Telemetry...
      </div>
    );
  }

  const { actuals, targets, gaps, collections } = summary;

  return (
    <div className="space-y-6 p-6 max-w-7xl mx-auto">
      {/* Executive Alert Banner */}
      <div className="p-4 rounded-xl bg-gradient-to-r from-obsidian-850 via-obsidian-800 to-obsidian-850 border border-risa-cyan/30 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-glow-cyan/10">
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-lg bg-risa-cyan/20 border border-risa-cyan/40 flex items-center justify-center text-risa-cyan mt-0.5">
            <Sparkles className="w-4 h-4 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-white tracking-tight">Growth Operating System Active</h2>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-risa-emerald/10 text-risa-emerald border border-risa-emerald/20">
                12 Days Before Fugacity 2026
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Target gap: <strong className="text-white font-mono">{gaps.partnership_gap} deals</strong> to reach revised goal of 28 confirmed partnerships. Pipeline holds <strong>INR {actuals.unweighted_pipeline_inr.toLocaleString('en-IN')}</strong> in active deal value.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => onOpenCopilot("Why are we behind our sponsorship target and what should we do next?")}
            className="px-3 py-1.5 rounded-lg bg-risa-cyan/10 hover:bg-risa-cyan/20 border border-risa-cyan/40 text-xs font-medium text-risa-cyan transition-all flex items-center gap-1.5"
          >
            <Bot className="w-3.5 h-3.5" />
            Diagnose Gap with AI
          </button>
          <button
            onClick={() => onNavigateTab("simulator")}
            className="px-3 py-1.5 rounded-lg bg-obsidian-900 hover:bg-obsidian-800 border border-obsidian-700 text-xs font-medium text-slate-200 transition-all flex items-center gap-1.5"
          >
            Run What-If Sim
            <ArrowRight className="w-3 h-3 text-slate-400" />
          </button>
        </div>
      </div>

      {/* Top Telemetry KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          label="Confirmed Partnerships"
          value={actuals.confirmed_partnerships}
          subValue={`/ ${targets.confirmed_partnerships_goal} goal`}
          delta={`-${gaps.partnership_gap} deals`}
          isPositiveDelta={false}
          icon={Handshake}
          variant="emerald"
          footnote="Signed deals ready for activation"
        />

        <MetricCard
          label="Confirmed Sponsorship Value"
          value={`INR ${(actuals.confirmed_value_inr / 100000).toFixed(2)}L`}
          subValue={`INR ${actuals.confirmed_value_inr.toLocaleString('en-IN')}`}
          target={`INR ${(targets.implied_revenue_target_inr / 100000).toFixed(2)}L`}
          delta={`INR ${(gaps.revenue_gap_inr / 100000).toFixed(2)}L gap`}
          isPositiveDelta={false}
          icon={Banknote}
          variant="cyan"
          footnote="Avg deal: INR 93.3k (Min 35k, Max 200k)"
        />

        <MetricCard
          label="Weighted Pipeline Value"
          value={`INR ${(actuals.weighted_pipeline_inr / 100000).toFixed(2)}L`}
          subValue={`Unweighted: ${(actuals.unweighted_pipeline_inr / 100000).toFixed(2)}L`}
          delta="58 active deals"
          isPositiveDelta={true}
          icon={TrendingUp}
          variant="indigo"
          footnote="Probability-adjusted pipeline revenue"
        />

        <MetricCard
          label="Qualified Brands"
          value={actuals.qualified_brands}
          subValue={`/ ${targets.qualified_brands_goal} goal`}
          delta={`+${actuals.qualified_brands - targets.qualified_brands_goal} ahead`}
          isPositiveDelta={true}
          icon={Building2}
          variant="emerald"
          footnote="Ahead of revised milestone by 5 brands"
        />
      </div>

      {/* Target Progress Tracker */}
      <TargetGapTracker summary={summary} />

      {/* Acquisition Funnel Flow */}
      <FunnelChart funnelData={funnelData} />

      {/* Bottom Priority Section: Top Actionable Brands & Quick Execution Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Priority Brands Widget */}
        <div className="lg:col-span-2 p-5 rounded-xl bg-obsidian-800/80 border border-obsidian-700/60">
          <div className="flex items-center justify-between pb-3 border-b border-obsidian-700/60">
            <div className="flex items-center gap-2">
              <Building2 className="w-4 h-4 text-risa-emerald" />
              <h3 className="text-sm font-semibold text-white tracking-tight">Top High-Yield Priority Brands</h3>
            </div>
            <button
              onClick={() => onNavigateTab("brands")}
              className="text-xs text-risa-emerald hover:underline font-mono flex items-center gap-1"
            >
              View all 180 brands <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="divide-y divide-obsidian-700/40 mt-2">
            {topBrands.slice(0, 5).map((brand) => (
              <div key={brand.brand_id} className="py-3 flex items-center justify-between gap-4 group">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-xs text-white group-hover:text-risa-emerald transition-colors">
                      {brand.brand_name}
                    </span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-obsidian-900 text-slate-400 border border-obsidian-800">
                      {brand.industry}
                    </span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-risa-emerald/10 text-risa-emerald border border-risa-emerald/20 capitalize">
                      {brand.qualification_status}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 line-clamp-1">{brand.suggested_next_action}</p>
                </div>

                <div className="flex items-center gap-4 text-right shrink-0">
                  <div>
                    <div className="text-xs font-mono font-bold text-white">
                      {brand.proposed_value_inr > 0 ? `INR ${brand.proposed_value_inr.toLocaleString('en-IN')}` : 'Proposal Prep'}
                    </div>
                    <div className="text-[10px] text-slate-500 font-mono capitalize">
                      {brand.opportunity_stage.replace('_', ' ')}
                    </div>
                  </div>

                  <div className="w-11 h-11 rounded-lg bg-obsidian-900 border border-obsidian-700 flex flex-col items-center justify-center">
                    <span className="text-xs font-mono font-bold text-risa-emerald">{brand.total_score}</span>
                    <span className="text-[8px] font-mono text-slate-500 uppercase">Score</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Cash & Invoicing Reconciliation Card */}
        <div className="p-5 rounded-xl bg-obsidian-800/80 border border-obsidian-700/60 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-obsidian-700/60">
              <div className="flex items-center gap-2">
                <Banknote className="w-4 h-4 text-risa-cyan" />
                <h3 className="text-sm font-semibold text-white tracking-tight">Pre-Event Cash Collected</h3>
              </div>
              <span className="text-[10px] font-mono text-slate-400">Collections Tracker</span>
            </div>

            <div className="mt-4 space-y-3 font-mono text-xs">
              <div className="p-3 rounded-lg bg-obsidian-900 border border-obsidian-800 flex justify-between items-center">
                <span className="text-slate-400">Total Confirmed Value:</span>
                <span className="font-bold text-white">INR {actuals.confirmed_value_inr.toLocaleString('en-IN')}</span>
              </div>

              <div className="p-3 rounded-lg bg-obsidian-900 border border-obsidian-800 flex justify-between items-center">
                <span className="text-slate-400">Operational Invoiced:</span>
                <span className="font-bold text-risa-cyan">INR {collections.operational_invoiced_inr.toLocaleString('en-IN')}</span>
              </div>

              <div className="p-3 rounded-lg bg-obsidian-900 border border-obsidian-800 flex justify-between items-center">
                <span className="text-slate-400">Actual Cash Received:</span>
                <span className="font-bold text-risa-emerald">INR {collections.operational_collected_inr.toLocaleString('en-IN')}</span>
              </div>

              <div className="p-2.5 rounded-lg bg-obsidian-950 border border-obsidian-800 text-[10px] text-slate-500">
                <ShieldCheck className="w-3.5 h-3.5 text-risa-emerald inline mr-1" />
                <strong>Data Governance:</strong> Historical raw records contain zero bank receipts; collections are tracked strictly in the operational invoice ledger.
              </div>
            </div>
          </div>

          <button
            onClick={() => onNavigateTab("collections")}
            className="w-full mt-4 py-2 px-3 rounded-lg bg-obsidian-900 hover:bg-obsidian-700/60 border border-obsidian-700 text-xs font-medium text-slate-200 transition-colors flex items-center justify-center gap-2"
          >
            Manage Invoices & Receipts
            <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
          </button>
        </div>
      </div>
    </div>
  );
};
