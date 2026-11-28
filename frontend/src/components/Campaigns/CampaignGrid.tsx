import React, { useState } from 'react';
import { Megaphone, Mail, Share2, UserCheck, Globe, Users, Info } from 'lucide-react';
import { CampaignMetric } from '../../types';
import { BenchmarkMatrix } from './BenchmarkMatrix';

interface CampaignGridProps {
  campaigns: CampaignMetric[];
  onOpenCopilot: (prompt?: string) => void;
}

export const CampaignGrid: React.FC<CampaignGridProps> = ({ campaigns, onOpenCopilot }) => {
  const [activeView, setActiveView] = useState<'cards' | 'matrix'>('cards');

  const getChannelIcon = (channel: string) => {
    switch (channel.toLowerCase()) {
      case 'email':
        return Mail;
      case 'linkedin':
        return Share2;
      case 'introduction':
        return UserCheck;
      case 'web_inbound':
        return Globe;
      default:
        return Megaphone;
    }
  };

  const getChannelBadge = (campaign: CampaignMetric) => {
    if (campaign.channel === 'web_inbound') {
      return {
        label: 'Inbound Web Form',
        classes: 'bg-cyan-50 text-cyan-800 border-cyan-200'
      };
    }
    if (campaign.channel === 'introduction') {
      return {
        label: 'Warm Referral',
        classes: 'bg-emerald-50 text-emerald-800 border-emerald-200'
      };
    }
    return {
      label: 'Outbound Outreach',
      classes: 'bg-slate-100 text-slate-700 border-slate-200'
    };
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header and View Switcher */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-twisty-coral/10 flex items-center justify-center text-twisty-coral">
              <Megaphone className="w-4 h-4" />
            </div>
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">
              Sponsor Acquisition Campaigns
            </h2>
          </div>
          <p className="text-xs text-slate-500 font-medium mt-1">
            6 acquisition programs benchmarking outbound outreach vs. inbound partner leads for Fugacity 2026
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="p-1 rounded-full bg-white border border-slate-200 flex items-center gap-1 shadow-2xs">
            <button
              onClick={() => setActiveView('cards')}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                activeView === 'cards'
                  ? 'bg-twisty-coral text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Campaign Cards
            </button>
            <button
              onClick={() => setActiveView('matrix')}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                activeView === 'matrix'
                  ? 'bg-twisty-coral text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Benchmark Matrix
            </button>
          </div>

          <button
            onClick={() => onOpenCopilot("Compare our 6 acquisition campaigns: why are warm referrals outperforming cold outreach?")}
            className="px-4 py-2 rounded-full bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-2xs transition-all"
          >
            Compare in AI Copilot
          </button>
        </div>
      </div>

      {/* Explanatory Channel Architecture Notice */}
      <div className="p-4 rounded-[22px] bg-blue-50/70 border border-blue-200/80 text-xs text-slate-700 flex items-start gap-3 shadow-2xs">
        <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
        <div className="space-y-0.5">
          <strong className="text-slate-900 font-bold">Channel Architecture Distinction:</strong>
          <span className="text-slate-600 block text-[11px] leading-relaxed">
            • <strong>Outbound Campaigns (SC01, SC03, SC06)</strong>: Measure cold response rates (17.0% cold email to 61.1% LinkedIn InMail).<br />
            • <strong>Inbound & Referrals (SC02, SC04, SC05)</strong>: Partner-initiated form submissions & creator referrals where 100% of received inquiries initiated active dialogue, achieving up to 78.9% qualification.
          </span>
        </div>
      </div>

      {activeView === 'matrix' ? (
        <BenchmarkMatrix campaigns={campaigns} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {campaigns.map((c) => {
            const Icon = getChannelIcon(c.channel);
            const badge = getChannelBadge(c);
            const isInbound = c.channel === 'web_inbound' || c.channel === 'introduction';

            return (
              <div
                key={c.campaign_id}
                className="p-5 rounded-[24px] bg-white border border-slate-200/80 hover:border-twisty-coral/50 hover:shadow-twisty-card transition-all flex flex-col justify-between shadow-2xs"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-[#F8FAFC] border border-slate-200/80 flex items-center justify-center text-twisty-coral shrink-0 shadow-2xs">
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <span className="font-bold text-sm text-slate-900">{c.campaign_name}</span>
                        <div className="text-[10px] font-mono text-slate-400">#{c.campaign_id} • Owner: {c.owner_name}</div>
                      </div>
                    </div>
                    <span className={`text-[9px] font-mono uppercase px-2.5 py-0.5 rounded-full border whitespace-nowrap shrink-0 font-semibold ${badge.classes}`}>
                      {badge.label}
                    </span>
                  </div>

                  <p className="text-xs text-slate-500 mt-3 line-clamp-2 leading-relaxed">{c.objective}</p>

                  {/* Funnel Metrics Grid */}
                  <div className="grid grid-cols-3 gap-2 mt-4 text-center font-mono text-xs">
                    <div className="p-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200/60">
                      <div className="text-slate-400 text-[10px] font-medium">{isInbound ? 'Inquiries' : 'Attempts'}</div>
                      <div className="font-bold text-slate-900 mt-0.5">{c.attempts_count}</div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200/60">
                      <div className="text-slate-400 text-[10px] font-medium">{isInbound ? 'Engaged' : 'Response'}</div>
                      <div className="font-bold text-twisty-coral mt-0.5">{c.response_rate_pct}%</div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200/60">
                      <div className="text-slate-400 text-[10px] font-medium">Qualified</div>
                      <div className="font-bold text-emerald-700 mt-0.5">{c.brands_qualified} <span className="text-[9px] text-slate-400">({c.qualification_rate_pct}%)</span></div>
                    </div>
                  </div>
                </div>

                {/* Financial Summary */}
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-mono">
                  <div>
                    <span className="text-slate-400 text-[10px] font-medium">Confirmed Revenue:</span>
                    <div className="font-bold text-emerald-700">
                      {c.confirmed_value_inr > 0 ? `INR ${c.confirmed_value_inr.toLocaleString('en-IN')}` : 'INR 0'}
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-slate-400 text-[10px] font-medium">Confirmed Deals:</span>
                    <div className="font-bold text-slate-900">{c.confirmed_deals} deals</div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};