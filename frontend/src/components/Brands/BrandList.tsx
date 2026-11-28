import React, { useState } from 'react';
import { Search, Building2, User, ChevronRight } from 'lucide-react';
import { BrandScore } from '../../types';

interface BrandListProps {
  brands: BrandScore[];
  onSelectBrand: (brandId: string) => void;
  selectedBrandId?: string;
}

export const BrandList: React.FC<BrandListProps> = ({
  brands,
  onSelectBrand,
  selectedBrandId,
}) => {
  const [search, setSearch] = useState('');
  const [selectedIndustry, setSelectedIndustry] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');

  const industries = ['all', ...Array.from(new Set(brands.map((b) => b.industry)))];
  const statuses = ['all', 'qualified', 'engaged', 'dormant', 'unreviewed', 'unqualified'];

  const filtered = brands.filter((b) => {
    const matchesSearch = b.brand_name.toLowerCase().includes(search.toLowerCase()) ||
                          b.brand_id.toLowerCase().includes(search.toLowerCase()) ||
                          b.owner_name.toLowerCase().includes(search.toLowerCase());
    const matchesIndustry = selectedIndustry === 'all' || b.industry === selectedIndustry;
    const matchesStatus = selectedStatus === 'all' || b.qualification_status === selectedStatus;
    return matchesSearch && matchesIndustry && matchesStatus;
  });

  return (
    <div className="space-y-5 max-w-7xl mx-auto pb-16">
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200/80">
        <div>
          <h2 className="text-xl font-semibold text-twisty-ink tracking-tight flex items-center gap-2 font-sans">
            <Building2 className="w-5 h-5 text-twisty-coral" />
            Brand Intelligence & Prioritization Engine
          </h2>
          <p className="text-xs text-twisty-inkSubtle mt-0.5">
            180 target commercial accounts evaluated via explainable scoring (0–100)
          </p>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative w-52">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search brands or owners..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-full pl-8 pr-3 py-1.5 text-xs text-twisty-ink placeholder-slate-400 focus:outline-none focus:border-twisty-blue focus:ring-2 focus:ring-twisty-blue/20 shadow-xs"
            />
          </div>

          <select
            value={selectedIndustry}
            onChange={(e) => setSelectedIndustry(e.target.value)}
            className="bg-white border border-slate-200 rounded-full px-3 py-1.5 text-xs text-twisty-ink focus:outline-none focus:border-twisty-blue shadow-xs font-sans"
          >
            {industries.map((ind) => (
              <option key={ind} value={ind}>
                Industry: {ind === 'all' ? 'All' : ind}
              </option>
            ))}
          </select>

          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="bg-white border border-slate-200 rounded-full px-3 py-1.5 text-xs text-twisty-ink focus:outline-none focus:border-twisty-blue shadow-xs font-sans capitalize"
          >
            {statuses.map((st) => (
              <option key={st} value={st}>
                Status: {st}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Brand Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((b) => {
          const isSelected = b.brand_id === selectedBrandId;
          return (
            <div
              key={b.brand_id}
              onClick={() => onSelectBrand(b.brand_id)}
              className={`p-5 rounded-[22px] border cursor-pointer transition-all duration-200 ${
                isSelected
                  ? 'bg-white border-twisty-coral ring-2 ring-twisty-coral/20 shadow-twisty-elevated'
                  : 'bg-white border-slate-200/70 hover:border-slate-300 shadow-twisty-card hover:shadow-twisty-elevated'
              }`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm text-twisty-ink font-sans">{b.brand_name}</span>
                    <span className="text-[10px] font-mono text-slate-400">#{b.brand_id}</span>
                  </div>
                  <div className="flex items-center gap-2 mt-1 text-[11px] text-twisty-inkSubtle">
                    <span>{b.industry}</span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <User className="w-3 h-3 text-slate-400" />
                      {b.owner_name}
                    </span>
                  </div>
                </div>

                {/* Score Pill */}
                <div className="text-right">
                  <div className="px-2.5 py-1 rounded-full bg-slate-100 border border-slate-200 flex items-center gap-1.5 shadow-2xs">
                    <span className="text-xs font-mono font-bold text-twisty-coral">{b.total_score}</span>
                    <span className="text-[9px] text-slate-500 font-mono uppercase">Score</span>
                  </div>
                </div>
              </div>

              {/* Status and Stage */}
              <div className="mt-3.5 flex items-center justify-between text-[11px]">
                <span className={`px-2.5 py-0.5 rounded-full border capitalize font-medium ${
                  b.qualification_status === 'qualified'
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : b.qualification_status === 'engaged'
                    ? 'bg-sky-50 text-sky-700 border-sky-200'
                    : 'bg-slate-100 text-slate-600 border-slate-200'
                }`}>
                  {b.qualification_status}
                </span>

                <span className="text-twisty-ink font-semibold capitalize font-mono text-[11px]">
                  {b.opportunity_stage.replace('_', ' ')}
                </span>
              </div>

              {/* Score Breakdown Bar */}
              <div className="mt-4 pt-3 border-t border-slate-100">
                <div className="flex items-center justify-between text-[10px] text-twisty-inkSubtle mb-1.5">
                  <span>Qual: {b.score_breakdown.qualification}</span>
                  <span>Eng: {b.score_breakdown.engagement}</span>
                  <span>Deal: {b.score_breakdown.deal_potential}</span>
                  <span>Fit: {b.score_breakdown.affinity}</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden flex">
                  <div style={{ width: `${(b.score_breakdown.qualification / 35) * 35}%` }} className="bg-emerald-500 h-full" />
                  <div style={{ width: `${(b.score_breakdown.engagement / 25) * 25}%` }} className="bg-sky-500 h-full" />
                  <div style={{ width: `${(b.score_breakdown.deal_potential / 30) * 30}%` }} className="bg-twisty-coral h-full" />
                  <div style={{ width: `${(b.score_breakdown.affinity / 10) * 10}%` }} className="bg-purple-500 h-full" />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
