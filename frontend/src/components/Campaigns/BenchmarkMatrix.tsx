import React from 'react';
import { CampaignMetric } from '../../types';
import { Info } from 'lucide-react';

interface BenchmarkMatrixProps {
  campaigns: CampaignMetric[];
}

export const BenchmarkMatrix: React.FC<BenchmarkMatrixProps> = ({ campaigns }) => {
  return (
    <div className="space-y-4">
      <div className="rounded-[24px] border border-slate-200/80 bg-white overflow-hidden shadow-twisty-card">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs font-mono">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-slate-200 text-slate-500 text-[11px] uppercase tracking-wider font-semibold">
                <th className="py-3.5 px-4">Campaign Name</th>
                <th className="py-3.5 px-3">Type</th>
                <th className="py-3.5 px-3 text-right">Brands</th>
                <th className="py-3.5 px-3 text-right">Attempts</th>
                <th className="py-3.5 px-3 text-right">Replies</th>
                <th className="py-3.5 px-3 text-right">Response Rate</th>
                <th className="py-3.5 px-3 text-right">Qualified</th>
                <th className="py-3.5 px-3 text-right">Deals</th>
                <th className="py-3.5 px-3 text-right">Confirmed</th>
                <th className="py-3.5 px-4 text-right">Confirmed Revenue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {campaigns.map((c) => {
                const isInbound = c.channel === 'web_inbound' || c.channel === 'introduction';
                const typeBadgeClass = c.channel === 'web_inbound'
                  ? 'bg-cyan-50 text-cyan-800 border-cyan-200'
                  : c.channel === 'introduction'
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : 'bg-slate-100 text-slate-700 border-slate-200';

                return (
                  <tr key={c.campaign_id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="font-sans font-bold text-slate-900">{c.campaign_name}</div>
                      <div className="text-[10px] text-slate-400 capitalize">#{c.campaign_id} • {c.channel} • Owner: {c.owner_name}</div>
                    </td>
                    <td className="py-3.5 px-3">
                      <span className={`text-[10px] px-2.5 py-0.5 rounded-full border whitespace-nowrap font-semibold ${typeBadgeClass}`}>
                        {c.channel_type || (isInbound ? 'Inbound/Referral' : 'Outbound')}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 text-right font-bold text-slate-900">{c.brands_targeted}</td>
                    <td className="py-3.5 px-3 text-right text-slate-600">{c.attempts_count}</td>
                    <td className="py-3.5 px-3 text-right text-slate-600">{c.replies_count}</td>
                    <td className="py-3.5 px-3 text-right">
                      <div className="flex flex-col items-end">
                        <span className={`px-2 py-0.5 rounded-full font-bold ${
                          isInbound 
                            ? 'text-cyan-800 bg-cyan-50' 
                            : c.response_rate_pct >= 30 
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' 
                            : 'text-slate-700'
                        }`}>
                          {c.response_rate_pct}%
                        </span>
                        {isInbound && (
                          <span className="text-[9px] text-slate-400 font-sans mt-0.5">
                            {c.channel === 'web_inbound' ? 'Inbound Form' : 'Warm Intro'}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 px-3 text-right text-cyan-800 font-bold">
                      {c.brands_qualified} <span className="text-[10px] text-slate-400 font-normal">({c.qualification_rate_pct}%)</span>
                    </td>
                    <td className="py-3.5 px-3 text-right text-slate-600">{c.deals_created}</td>
                    <td className="py-3.5 px-3 text-right font-bold text-slate-900">
                      {c.confirmed_deals} <span className="text-[10px] text-slate-400 font-normal">({c.deal_conversion_rate_pct}%)</span>
                    </td>
                    <td className="py-3.5 px-4 text-right font-bold text-emerald-700">
                      {c.confirmed_value_inr > 0 ? `INR ${c.confirmed_value_inr.toLocaleString('en-IN')}` : 'INR 0'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Explanatory Footer Notice */}
      <div className="p-4 rounded-[20px] bg-slate-50 border border-slate-200/80 text-[11px] text-slate-600 font-mono flex items-start gap-2.5">
        <Info className="w-4 h-4 text-twisty-coral shrink-0 mt-0.5" />
        <span>
          <strong>Methodology Note:</strong> Outbound prospecting channels (SC01 Cold Email at 17.0%, SC03 LinkedIn at 61.1%, SC06 Past Revival at 27.3%) measure cold outreach response rate. Inbound Web Forms (SC04) and Warm Referrals (SC02, SC05) reflect partner-initiated interest where 100% of received inquiries entered active dialogue, converting into 76.5%–100% qualification.
        </span>
      </div>
    </div>
  );
};