import React, { useState } from 'react';
import { Kanban, AlertTriangle, ArrowRight, User, Check, RefreshCw } from 'lucide-react';
import { PipelineData, DealCard } from '../../types';
import api from '../../api/client';
import { StalledDealsAlert } from './StalledDealsAlert';

interface KanbanBoardProps {
  pipeline: PipelineData;
  onRefreshPipeline: () => void;
  onOpenCopilot: (prompt?: string) => void;
}

export const KanbanBoard: React.FC<KanbanBoardProps> = ({
  pipeline,
  onRefreshPipeline,
  onOpenCopilot,
}) => {
  const [selectedDeal, setSelectedDeal] = useState<DealCard | null>(null);
  const [targetStage, setTargetStage] = useState<string>('');
  const [updating, setUpdating] = useState(false);
  const [note, setNote] = useState('');

  const stagesList = [
    { key: 'prospecting', label: 'Prospecting', badge: 'bg-blue-50 text-blue-700 border-blue-200' },
    { key: 'contacted', label: 'Contacted', badge: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
    { key: 'proposal_sent', label: 'Proposal Sent', badge: 'bg-cyan-50 text-cyan-800 border-cyan-200' },
    { key: 'negotiating', label: 'Negotiating', badge: 'bg-amber-50 text-amber-800 border-amber-200' },
    { key: 'partner_confirmed', label: 'Partner Confirmed', badge: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
    { key: 'lost', label: 'Lost', badge: 'bg-rose-50 text-rose-700 border-rose-200' },
    { key: 'withdrawn', label: 'Withdrawn', badge: 'bg-slate-100 text-slate-700 border-slate-200' }
  ];

  const handleStageUpdate = async () => {
    if (!selectedDeal || !targetStage) return;
    setUpdating(true);
    try {
      await api.post(`/opportunities/${selectedDeal.opportunity_id}/stage`, {
        new_stage: targetStage,
        updated_by: 'SPONSOR_MANAGER',
        notes: note || undefined
      });
      setSelectedDeal(null);
      setTargetStage('');
      setNote('');
      onRefreshPipeline();
    } catch (err) {
      console.error('Failed to update stage:', err);
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header and Telemetry */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-twisty-coral/10 flex items-center justify-center text-twisty-coral">
              <Kanban className="w-4 h-4" />
            </div>
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">
              Sponsorship Deal Pipeline
            </h2>
          </div>
          <p className="text-xs text-slate-500 font-medium mt-1">
            58 commercial opportunities across 7 pipeline stages for Fugacity 2026
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => onOpenCopilot("Which deals in negotiating or proposal stage should we prioritize to close the 4-deal gap?")}
            className="px-4 py-2 rounded-full bg-twisty-coral hover:bg-[#d4481d] text-white text-xs font-semibold shadow-sm transition-all"
          >
            Prioritize Deals with AI
          </button>
          <button
            onClick={onRefreshPipeline}
            className="p-2 rounded-full bg-white border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 shadow-sm transition-colors"
            title="Refresh Pipeline"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Stalled Deals Alert Bar */}
      <StalledDealsAlert onOpenCopilot={onOpenCopilot} />

      {/* Horizontal Kanban Columns */}
      <div className="flex gap-4 overflow-x-auto pb-4 pt-1">
        {stagesList.map(({ key, label, badge }) => {
          const col = pipeline.stages[key] || { deals: [], total_proposed_inr: 0, total_confirmed_inr: 0 };
          return (
            <div
              key={key}
              className="w-72 shrink-0 bg-[#F1F5F9]/80 border border-slate-200/80 rounded-[24px] p-3 flex flex-col max-h-[750px]"
            >
              {/* Column Header */}
              <div className="px-2 py-2 mb-2 flex items-center justify-between border-b border-slate-200/60">
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-slate-900">{label}</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-600 shadow-2xs font-semibold">
                      {col.deals.length}
                    </span>
                  </div>
                  <div className="text-[10px] font-mono text-slate-500 mt-1 font-medium">
                    {key === 'partner_confirmed'
                      ? `INR ${(col.total_confirmed_inr / 100000).toFixed(2)}L confirmed`
                      : `INR ${(col.total_proposed_inr / 100000).toFixed(2)}L proposed`}
                  </div>
                </div>
              </div>

              {/* Deal Cards Container */}
              <div className="overflow-y-auto space-y-2.5 flex-1 pr-1">
                {col.deals.map((deal) => (
                  <div
                    key={deal.opportunity_id}
                    onClick={() => {
                      setSelectedDeal(deal);
                      setTargetStage(deal.stage);
                    }}
                    className="p-3.5 rounded-[18px] bg-white border border-slate-200/80 hover:border-twisty-coral/60 hover:shadow-twisty-card cursor-pointer transition-all space-y-2 group shadow-2xs"
                  >
                    <div className="flex items-start justify-between">
                      <span className="font-bold text-xs text-slate-900 group-hover:text-twisty-coral transition-colors">
                        {deal.brand_name}
                      </span>
                      <span className="text-[9px] font-mono text-slate-400">#{deal.opportunity_id}</span>
                    </div>

                    <div className="text-[11px] text-slate-600 line-clamp-1">{deal.opportunity_name}</div>

                    {/* Stage Probability & Value Weighting */}
                    <div className="flex items-center justify-between text-[10px] font-mono px-2 py-1 rounded-lg bg-slate-50 border border-slate-200/60">
                      <span className={`font-semibold ${
                        deal.stage === 'partner_confirmed'
                          ? 'text-emerald-700'
                          : deal.stage === 'negotiating'
                          ? 'text-amber-700'
                          : deal.stage === 'proposal_sent'
                          ? 'text-cyan-700'
                          : deal.stage === 'contacted'
                          ? 'text-indigo-700'
                          : deal.stage === 'prospecting'
                          ? 'text-blue-700'
                          : 'text-slate-500'
                      }`}>
                        {deal.stage === 'partner_confirmed'
                          ? '100% Locked'
                          : deal.stage === 'negotiating'
                          ? '70% Win Prob'
                          : deal.stage === 'proposal_sent'
                          ? '40% Win Prob'
                          : deal.stage === 'contacted'
                          ? '20% Win Prob'
                          : deal.stage === 'prospecting'
                          ? '10% Win Prob'
                          : deal.stage === 'lost'
                          ? '0% Closed Lost'
                          : '0% Withdrawn'}
                      </span>

                      {deal.stage !== 'lost' && deal.stage !== 'withdrawn' && (
                        <span className="text-slate-500 font-medium">
                          {deal.stage === 'partner_confirmed'
                            ? 'Confirmed'
                            : `Wt: ${(
                                Math.round(deal.proposed_value_inr *
                                (deal.stage === 'negotiating' ? 0.7 : deal.stage === 'proposal_sent' ? 0.4 : deal.stage === 'contacted' ? 0.2 : 0.1)) / 1000
                              ).toFixed(0)}k`}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between pt-1 border-t border-slate-100 text-[11px] font-mono">
                      <div>
                        <span className="text-slate-900 font-bold">
                          {deal.confirmed_value_inr > 0
                            ? `INR ${deal.confirmed_value_inr.toLocaleString('en-IN')}`
                            : `INR ${deal.proposed_value_inr.toLocaleString('en-IN')}`}
                        </span>
                        <span className="text-[9px] text-slate-400 ml-1">
                          {deal.confirmed_value_inr > 0 ? 'confirmed' : 'proposed'}
                        </span>
                      </div>

                      <span className="text-[10px] text-slate-500 flex items-center gap-1">
                        <User className="w-2.5 h-2.5 text-slate-400" />
                        {deal.owner_name}
                      </span>
                    </div>

                    {deal.has_operational_override && (
                      <div className="text-[9px] font-mono text-emerald-600 font-semibold flex items-center gap-1">
                        ● Operationally updated
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Stage Update Modal */}
      {selectedDeal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-[28px] max-w-md w-full p-6 space-y-4 shadow-2xl animate-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="font-bold text-slate-900 text-base">Update Opportunity Stage</h3>
                <p className="text-xs text-slate-500 mt-0.5">{selectedDeal.brand_name} • {selectedDeal.opportunity_name}</p>
              </div>
              <button
                onClick={() => setSelectedDeal(null)}
                className="text-slate-400 hover:text-slate-700 text-xs font-mono p-1 rounded-full hover:bg-slate-100"
              >
                Cancel
              </button>
            </div>

            <div className="space-y-3 font-mono text-xs">
              <div>
                <label className="text-slate-700 text-[11px] font-bold block mb-1">New Stage:</label>
                <select
                  value={targetStage}
                  onChange={(e) => setTargetStage(e.target.value)}
                  className="w-full bg-[#F8FAFC] border border-slate-200 rounded-xl p-2.5 text-slate-800 capitalize focus:outline-none focus:border-twisty-coral"
                >
                  {stagesList.map((s) => (
                    <option key={s.key} value={s.key}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-slate-700 text-[11px] font-bold block mb-1">Update Notes (Optional):</label>
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Record outcome of meeting or email exchange..."
                  rows={2}
                  className="w-full bg-[#F8FAFC] border border-slate-200 rounded-xl p-2.5 text-slate-800 placeholder-slate-400 focus:outline-none focus:border-twisty-coral text-xs"
                />
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-[11px] text-slate-600">
                <strong>Data Isolation Principle:</strong> This operational update persists in the application layer and immediately recalculates KPIs without mutating raw historical source snapshots.
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                onClick={() => setSelectedDeal(null)}
                className="px-4 py-2 rounded-full bg-slate-100 hover:bg-slate-200 text-xs text-slate-700 font-semibold"
              >
                Close
              </button>
              <button
                disabled={updating}
                onClick={handleStageUpdate}
                className="px-5 py-2 rounded-full bg-twisty-coral hover:bg-[#d4481d] text-white text-xs font-bold shadow-sm transition-all flex items-center gap-1.5"
              >
                {updating ? 'Saving...' : 'Save Operational Update'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};