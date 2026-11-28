import React from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from 'recharts';
import { Filter, ArrowDownRight, Zap } from 'lucide-react';
import { FunnelData } from '../../types';

interface FunnelChartProps {
  funnelData: FunnelData;
}

export const FunnelChart: React.FC<FunnelChartProps> = ({ funnelData }) => {
  const { stages, channel_performance } = funnelData;

  const barColors = [
    '#3B82F6', // Sourcing
    '#6366F1', // Outreach
    '#06B6D4', // Replied
    '#10B981', // Qualified
    '#F59E0B', // Opportunities
    '#10B981', // Confirmed (Emerald)
  ];

  return (
    <div className="p-5 rounded-xl bg-obsidian-800/80 border border-obsidian-700/60 backdrop-blur-sm">
      <div className="flex items-center justify-between pb-3 border-b border-obsidian-700/60">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-risa-emerald" />
          <h3 className="text-sm font-semibold text-white tracking-tight">Sponsorship Acquisition Funnel</h3>
        </div>
        <span className="text-[10px] font-mono text-slate-400">
          Conversion Velocity: <strong className="text-risa-emerald">13.3%</strong> Brand-to-Partner
        </span>
      </div>

      {/* Stage Flow Visual */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 mt-4">
        {stages.map((stage, idx) => (
          <div key={stage.id} className="p-2.5 rounded-lg bg-obsidian-900 border border-obsidian-700/60 relative group">
            <div className="text-[10px] font-mono text-slate-400 truncate">{stage.name}</div>
            <div className="text-xl font-bold font-mono text-white mt-1">{stage.count}</div>
            <div className="flex items-center justify-between mt-1 text-[10px] font-mono">
              <span className="text-slate-500">Conv:</span>
              <span className="text-risa-cyan font-semibold">{stage.conversion_from_prev}%</span>
            </div>
            {idx < stages.length - 1 && (
              <div className="hidden lg:block absolute -right-2 top-1/2 -translate-y-1/2 z-10">
                <ArrowDownRight className="w-3.5 h-3.5 text-obsidian-600 -rotate-45" />
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Visual Bar Chart */}
      <div className="h-56 mt-6">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={stages} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <XAxis 
              dataKey="name" 
              stroke="#64748B" 
              fontSize={10} 
              tickLine={false}
              interval={0}
              tickFormatter={(val) => val.split(' ')[0]} 
            />
            <YAxis stroke="#64748B" fontSize={10} tickLine={false} />
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const data = payload[0].payload;
                  return (
                    <div className="p-2.5 rounded-lg bg-obsidian-950 border border-obsidian-700 shadow-xl text-xs font-mono">
                      <div className="font-bold text-white">{data.name}</div>
                      <div className="text-risa-emerald mt-1">Count: {data.count}</div>
                      <div className="text-slate-400">Step Conversion: {data.conversion_from_prev}%</div>
                      <div className="text-slate-400">Cumulative: {data.cumulative_conversion}%</div>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Bar dataKey="count" radius={[4, 4, 0, 0]}>
              {stages.map((_, index) => (
                <Cell key={`cell-${index}`} fill={barColors[index % barColors.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Channel Response Rate Telemetry Strip */}
      <div className="mt-4 pt-3 border-t border-obsidian-700/60 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-1.5 text-slate-400 text-[11px]">
          <Zap className="w-3.5 h-3.5 text-risa-amber" />
          <span>Channel Response Rates:</span>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-xs font-mono">
          {Object.entries(channel_performance).map(([channel, metrics]) => (
            <div key={channel} className="px-2 py-1 rounded bg-obsidian-900 border border-obsidian-800 text-[11px]">
              <span className="capitalize text-slate-400">{channel}: </span>
              <strong className="text-risa-cyan">{metrics.response_rate_pct}%</strong>
              <span className="text-[10px] text-slate-500 ml-1">({metrics.replies}/{metrics.outreach})</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
