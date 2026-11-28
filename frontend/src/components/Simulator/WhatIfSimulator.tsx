import React, { useState, useEffect } from 'react';
import { SlidersHorizontal, TrendingUp, AlertTriangle, Play, RefreshCw, Bot, ShieldCheck, ArrowRight } from 'lucide-react';
import api from '../../api/client';
import { SimulationResult, DealCard } from '../../types';

interface WhatIfSimulatorProps {
  onOpenCopilot: (prompt?: string) => void;
}

export const WhatIfSimulator: React.FC<WhatIfSimulatorProps> = ({ onOpenCopilot }) => {
  const [outreachMultiplier, setOutreachMultiplier] = useState<number>(1.2);
  const [conversionLift, setConversionLift] = useState<number>(15.0);
  const [dealSizeLift, setDealSizeLift] = useState<number>(10.0);
  const [selectedLostDeals, setSelectedLostDeals] = useState<string[]>([]);
  const [availableDeals, setAvailableDeals] = useState<DealCard[]>([]);
  const [result, setResult] = useState<SimulationResult | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  // Fetch in-flight deals
  useEffect(() => {
    api.get('/opportunities/pipeline')
      .then((res) => {
        const pipeline = res.data;
        const activeDeals: DealCard[] = [
          ...(pipeline.stages.negotiating?.deals || []),
          ...(pipeline.stages.proposal_sent?.deals || []),
          ...(pipeline.stages.contacted?.deals || [])
        ];
        setAvailableDeals(activeDeals);
        if (activeDeals.length > 0) {
          setSelectedLostDeals([activeDeals[0].opportunity_id]);
        }
      })
      .catch((err) => console.error(err));
  }, []);

  const handleRunSimulation = async () => {
    setLoading(true);
    try {
      const res = await api.post('/simulation/run', {
        lost_deal_ids: selectedLostDeals,
        outreach_volume_multiplier: outreachMultiplier,
        conversion_rate_lift_pct: conversionLift,
        avg_deal_size_lift_pct: dealSizeLift
      });
      setResult(res.data);
    } catch (err) {
      console.error('Simulation run failed:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    handleRunSimulation();
  }, [selectedLostDeals, outreachMultiplier, conversionLift, dealSizeLift]);

  const toggleLostDeal = (id: string) => {
    if (selectedLostDeals.includes(id)) {
      setSelectedLostDeals(selectedLostDeals.filter((d) => d !== id));
    } else {
      setSelectedLostDeals([...selectedLostDeals, id]);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-twisty-coral/10 flex items-center justify-center text-twisty-coral">
              <SlidersHorizontal className="w-4 h-4" />
            </div>
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">
              What-If Revenue & Deal Loss Simulator
            </h2>
          </div>
          <p className="text-xs text-slate-500 font-medium mt-1">
            Test pipeline sensitivity, deal drop-outs, and conversion leverage before Fugacity 2026
          </p>
        </div>

        <button
          onClick={() => onOpenCopilot(`What happens to our target achievement if we lose deals ${selectedLostDeals.join(', ')} while increasing outreach by ${(outreachMultiplier * 100 - 100).toFixed(0)}%?`)}
          className="px-4 py-2 rounded-full bg-twisty-coral hover:bg-[#d4481d] text-white text-xs font-semibold shadow-sm transition-all flex items-center gap-1.5"
        >
          <Bot className="w-4 h-4" />
          Interpret Scenario with Copilot
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Interactive Scenario Controls */}
        <div className="lg:col-span-5 space-y-5">
          <div className="p-6 rounded-[24px] bg-white border border-slate-200/80 shadow-twisty-card space-y-5">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider font-mono">
              Scenario Levers & Constraints
            </h3>

            {/* Lever 1: Outreach Volume Multiplier */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-slate-600 font-medium">Outreach Volume Scale:</span>
                <span className="text-twisty-coral font-bold">{outreachMultiplier.toFixed(2)}x (+{((outreachMultiplier - 1) * 100).toFixed(0)}%)</span>
              </div>
              <input
                type="range"
                min="1.0"
                max="2.0"
                step="0.05"
                value={outreachMultiplier}
                onChange={(e) => setOutreachMultiplier(parseFloat(e.target.value))}
                className="w-full accent-twisty-coral h-2 bg-slate-200 rounded-lg cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                <span>1.0x (Current)</span>
                <span>1.5x</span>
                <span>2.0x (Double Lead Flow)</span>
              </div>
            </div>

            {/* Lever 2: Conversion Rate Lift */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-slate-600 font-medium">Negotiation Conversion Lift:</span>
                <span className="text-emerald-700 font-bold">+{conversionLift.toFixed(0)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="40"
                step="1"
                value={conversionLift}
                onChange={(e) => setConversionLift(parseFloat(e.target.value))}
                className="w-full accent-emerald-600 h-2 bg-slate-200 rounded-lg cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                <span>0%</span>
                <span>+20%</span>
                <span>+40%</span>
              </div>
            </div>

            {/* Lever 3: Average Deal Size Lift */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-slate-600 font-medium">Average Deal Ticket Size Lift:</span>
                <span className="text-blue-600 font-bold">+{dealSizeLift.toFixed(0)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="50"
                step="5"
                value={dealSizeLift}
                onChange={(e) => setDealSizeLift(parseFloat(e.target.value))}
                className="w-full accent-blue-600 h-2 bg-slate-200 rounded-lg cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                <span>0%</span>
                <span>+25%</span>
                <span>+50%</span>
              </div>
            </div>
          </div>

          {/* Deal Loss Stress Tester */}
          <div className="p-6 rounded-[24px] bg-white border border-slate-200/80 shadow-twisty-card space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider font-mono flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-rose-500" />
                Simulate Deal Dropouts ({selectedLostDeals.length})
              </h3>
              <span className="text-[10px] text-slate-400 font-mono">Select deals to drop</span>
            </div>

            <p className="text-[11px] text-slate-500">
              Select in-flight deals to simulate what occurs if negotiations fall through:
            </p>

            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {availableDeals.map((deal) => {
                const isSelected = selectedLostDeals.includes(deal.opportunity_id);
                return (
                  <div
                    key={deal.opportunity_id}
                    onClick={() => toggleLostDeal(deal.opportunity_id)}
                    className={`p-2.5 rounded-xl border text-xs font-mono cursor-pointer transition-all flex items-center justify-between ${
                      isSelected
                        ? 'bg-rose-50 border-rose-300 text-rose-900'
                        : 'bg-[#F8FAFC] border-slate-200 text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <div>
                      <div className="font-bold">{deal.brand_name}</div>
                      <div className="text-[10px] text-slate-400 capitalize">{deal.stage.replace('_', ' ')}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-slate-900">INR {deal.proposed_value_inr.toLocaleString('en-IN')}</div>
                      <span className={`text-[9px] uppercase px-2 py-0.5 rounded-full font-bold ${isSelected ? 'bg-rose-100 text-rose-700' : 'bg-slate-200 text-slate-600'}`}>
                        {isSelected ? 'Dropped' : 'Active'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Projected Outcomes & Impact Analysis */}
        <div className="lg:col-span-7 space-y-5">
          {result ? (
            <>
              {/* Telemetry Outcome Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-5 rounded-[24px] bg-white border border-slate-200/80 shadow-twisty-card">
                  <span className="text-xs text-slate-400 font-mono uppercase font-semibold">Projected Partnerships</span>
                  <div className="text-3xl font-extrabold font-mono text-slate-900 mt-2">
                    {result.simulation_result.projected_confirmed_deals} <span className="text-sm font-normal text-slate-400">/ 28 goal</span>
                  </div>
                  <div className="mt-2 text-[11px] font-mono text-slate-500">
                    Revised Gap: <strong className={result.simulation_result.revised_deal_gap === 0 ? 'text-emerald-600' : 'text-amber-600'}>
                      {result.simulation_result.revised_deal_gap} deals
                    </strong>
                  </div>
                </div>

                <div className="p-5 rounded-[24px] bg-white border border-slate-200/80 shadow-twisty-card">
                  <span className="text-xs text-slate-400 font-mono uppercase font-semibold">Projected Total Revenue</span>
                  <div className="text-3xl font-extrabold font-mono text-twisty-coral mt-2">
                    INR {(result.simulation_result.projected_total_revenue_inr / 100000).toFixed(2)}L
                  </div>
                  <div className="mt-2 text-[11px] font-mono text-slate-500">
                    Target Achievement: <strong className="text-slate-900">{result.simulation_result.target_achievement_probability_pct}%</strong>
                  </div>
                </div>
              </div>

              {/* Stress Test Breakdown */}
              <div className="p-6 rounded-[24px] bg-white border border-slate-200/80 shadow-twisty-card space-y-4 font-mono text-xs">
                <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider pb-3 border-b border-slate-100">
                  Simulation Mathematical Breakdown
                </h4>

                <div className="space-y-3 text-slate-700">
                  <div className="flex justify-between py-1.5 border-b border-slate-100">
                    <span className="text-slate-500">Baseline Confirmed Revenue:</span>
                    <span className="font-bold text-slate-900">INR {result.baseline.confirmed_value_inr.toLocaleString('en-IN')}</span>
                  </div>

                  <div className="flex justify-between py-1.5 border-b border-slate-100">
                    <span className="text-slate-500">Impact of Simulated Deal Dropouts:</span>
                    <span className="font-bold text-rose-600">
                      -INR {result.simulation_result.lost_deals_impact_inr.toLocaleString('en-IN')}
                    </span>
                  </div>

                  <div className="flex justify-between py-1.5 border-b border-slate-100">
                    <span className="text-slate-500">Gain from Outreach Scaling:</span>
                    <span className="font-bold text-emerald-600">
                      +INR {result.simulation_result.incremental_revenue_from_outreach_inr.toLocaleString('en-IN')}
                    </span>
                  </div>

                  <div className="flex justify-between py-2 pt-3 font-bold text-slate-900 text-sm">
                    <span>Projected Outcome:</span>
                    <span className="text-twisty-coral">
                      INR {result.simulation_result.projected_total_revenue_inr.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-500 leading-relaxed mt-3">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 inline mr-1.5" />
                  <strong>Simulation Disclaimer:</strong> All calculations are deterministic modeling exercises executed separately from the immutable historical dataset.
                </div>
              </div>
            </>
          ) : (
            <div className="p-8 text-center text-slate-400 font-mono text-xs">Running simulation model...</div>
          )}
        </div>
      </div>
    </div>
  );
};