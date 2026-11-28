import React, { useState } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
  ComposedChart
} from 'recharts';
import {
  TrendingUp,
  Building2,
  AlertTriangle,
  Sparkles,
  Bot,
  ArrowRight,
  Clock,
  Layers,
  ChevronDown,
  ChevronUp,
  Plus,
  ExternalLink,
  ChevronRight,
  CreditCard,
  Calendar,
  CheckCircle2,
  DollarSign,
  ArrowUpRight,
  Briefcase,
  CheckSquare,
  Receipt
} from 'lucide-react';
import { MetricCard } from './MetricCard';

interface VisualCommandCenterProps {
  analyticsData: any;
  onSelectBrand: (brandId: string) => void;
  onOpenCopilot: (prompt?: string) => void;
  onNavigateTab: (tab: string) => void;
}

export const VisualCommandCenter: React.FC<VisualCommandCenterProps> = ({
  analyticsData,
  onSelectBrand,
  onOpenCopilot,
  onNavigateTab,
}) => {
  const [expandedDeal, setExpandedDeal] = useState<string>('A003');
  const [selectedDayIndex, setSelectedDayIndex] = useState<number>(2); // Default to Tuesday/Mosaic milestone

  if (!analyticsData) {
    return (
      <div className="p-20 text-center text-slate-500 font-sans text-sm flex items-center justify-center gap-2">
        <Clock className="w-5 h-5 animate-spin text-twisty-coral" />
        Loading Sponsorship Growth Visual Intelligence...
      </div>
    );
  }

  const {
    kpi_summary,
    revenue_over_time,
    revenue_composition,
    revenue_by_category,
    revenue_pareto,
    waterfall_funnel,
    risk_matrix,
    team_performance,
    ai_insights
  } = analyticsData;

  const { actuals, targets, gaps } = kpi_summary;

  // Formatting helpers
  const formatINR = (val: number) => `INR ${(val / 100000).toFixed(1)}L`;
  const formatFullINR = (val: number) => `INR ${val.toLocaleString('en-IN')}`;

  // Twisty Signature 7-Day Income Tracker Points
  const weeklyData = [
    { day: 'S', date: 'Apr 05', label: 'Sun', height: 42, active: false, amount: 'INR 45K', brand: 'Zephyr' },
    { day: 'M', date: 'Apr 06', label: 'Mon', height: 75, active: false, amount: 'INR 90K', brand: 'Aster' },
    { day: 'T', date: 'Apr 07', label: 'Tue', height: 110, active: true, amount: 'INR 150K', brand: 'Mosaic Mobility' },
    { day: 'W', date: 'Apr 08', label: 'Wed', height: 58, active: false, amount: 'INR 70K', brand: 'Cedar' },
    { day: 'T', date: 'Apr 09', label: 'Thu', height: 85, active: false, amount: 'INR 110K', brand: 'Beardo' },
    { day: 'F', date: 'Apr 10', label: 'Fri', height: 60, active: false, amount: 'INR 80K', brand: 'Juniper' },
    { day: 'S', date: 'Apr 11', label: 'Sat', height: 95, active: false, amount: 'INR 125K', brand: 'Daybreak' },
  ];

  // Accordion Recent Deals
  const recentDeals = [
    {
      id: 'A003',
      name: 'Mosaic Mobility Partnership',
      brand: 'Mosaic Mobility',
      stage: 'Paid / Confirmed',
      value: 'INR 150,000',
      tags: ['Mobility', 'Tier-1 Metro', 'Contract Signed'],
      desc: 'Contract signed. Finalize activation onboarding pack, digital reach inventory, and issue commercial invoice.',
      location: 'Tier-1 Metro',
      time: 'Kabir Shah (Acquisition)',
      iconBg: 'bg-twisty-coral text-white',
      badgeColor: 'bg-twisty-ink text-white',
    },
    {
      id: 'A017',
      name: 'Cedar Pantry Deal',
      brand: 'Cedar Pantry',
      stage: 'Negotiating',
      value: 'INR 110,000',
      tags: ['F&B', 'Negotiating'],
      desc: 'High-margin deal in final contract review. Needs 1 closing call to confirm booth placement.',
      location: 'South Campus',
      time: 'Riya Kapoor (Ops)',
      iconBg: 'bg-twisty-ink text-white',
      badgeColor: 'bg-slate-200 text-slate-800',
    },
    {
      id: 'A005',
      name: 'Daybreak Living Activation',
      brand: 'Daybreak Living',
      stage: 'Negotiating',
      value: 'INR 96,000',
      tags: ['Consumer Tech', 'Tier 1'],
      desc: 'Proposal delivered. Follow up with updated footfall metrics to close remaining 4-deal gap.',
      location: 'North Zone',
      time: 'Nisha Rao (Analytics)',
      iconBg: 'bg-twisty-blue text-white',
      badgeColor: 'bg-slate-200 text-slate-800',
    },
    {
      id: 'A002',
      name: 'Juniper Foods Beverage Partner',
      brand: 'Juniper Foods',
      stage: 'Paid / Confirmed',
      value: 'INR 120,000',
      tags: ['F&B', 'Signed'],
      desc: 'Confirmed title sponsor for Food Village. Booth allocation confirmed.',
      location: 'Main Arena',
      time: 'Meera Iyer (Activation)',
      iconBg: 'bg-emerald-600 text-white',
      badgeColor: 'bg-twisty-ink text-white',
    }
  ];

  const leadContacts = [
    { name: 'Randy Gouse', role: 'Mosaic Mobility · Lead', badge: 'Tier 1', badgeColor: 'bg-twisty-coral text-white', brandId: 'A003' },
    { name: 'Giana Schleifer', role: 'Cedar Pantry · Director', badge: 'Closing', badgeColor: 'bg-twisty-blue text-white', brandId: 'A017' },
    { name: 'Aarav Mehta', role: 'Daybreak Living · VP Growth', badge: 'Active', badgeColor: 'bg-emerald-500 text-white', brandId: 'A005' },
  ];

  // Top Operational Tasks Snapshot
  const topTasks = [
    { id: 'T01', title: 'Follow up with Cedar Pantry on 50% Balance Settlement', brand: 'Cedar Pantry', due: 'Apr 02', priority: 'URGENT', status: 'pending', badge: 'bg-rose-50 text-rose-700 border-rose-200' },
    { id: 'T02', title: 'Send Activation Specs & Electrical Load to Mosaic Mobility', brand: 'Mosaic Mobility', due: 'Apr 03', priority: 'HIGH', status: 'in_progress', badge: 'bg-amber-50 text-amber-700 border-amber-200' },
    { id: 'T03', title: 'Closing meeting with Mosaic Mobility (EV Arena)', brand: 'Mosaic Mobility', due: 'Apr 08', priority: 'URGENT', status: 'pending', badge: 'bg-rose-50 text-rose-700 border-rose-200' },
    { id: 'T04', title: 'Review Main Stage Branding Proofs with Beardo', brand: 'Beardo', due: 'Apr 06', priority: 'HIGH', status: 'in_progress', badge: 'bg-amber-50 text-amber-700 border-amber-200' },
  ];

  // Recent Collections Payments Snapshot
  const recentPayments = [
    { brand: 'Beardo', inv: 'INV-2025-0101', amount: 200000, received: 200000, status: 'fully_paid', date: '2025-02-18' },
    { brand: 'Mosaic Mobility', inv: 'INV-2025-0102', amount: 150000, received: 75000, status: 'partially_paid', date: '2025-03-22' },
    { brand: 'Juniper Foods', inv: 'INV-2025-0103', amount: 120000, received: 120000, status: 'fully_paid', date: '2025-02-28' },
    { brand: 'Bramble Pantry', inv: 'INV-2025-0116', amount: 80000, received: 80000, status: 'fully_paid', date: '2025-04-05' },
  ];

  return (
    <div className="space-y-7 pb-20">
      {/* ============================================================ */}
      {/* 1. TWISTY HERO BENTO GRID (INCOME TRACKER + RECENT PROJECTS) */}
      {/* ============================================================ */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* ---------------------------------------------------- */}
        {/* A. INCOME TRACKER CARD (Twisty Signature) (~5 cols) */}
        {/* ---------------------------------------------------- */}
        <div className="lg:col-span-5 bg-white rounded-[28px] p-6 shadow-twisty-card border border-slate-200/60 flex flex-col justify-between relative overflow-hidden">
          <div>
            {/* Top Row: Title, Date, Subtitle */}
            <div className="flex items-start justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-base font-semibold text-twisty-ink font-sans">
                  Income Tracker
                </h3>
                <p className="text-xs text-twisty-inkSubtle mt-0.5">
                  Fugacity 2026 Commercial Pipeline
                </p>
              </div>
              <div className="flex items-center gap-1 text-xs text-twisty-inkMuted font-medium cursor-pointer hover:text-twisty-ink">
                <span>April, 2026</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </div>
            </div>

            {/* Metric Row: +85.7% badge, Deals count, Target value */}
            <div className="flex items-baseline gap-3 mt-4">
              <span className="text-2xl sm:text-3xl font-extrabold text-twisty-ink tracking-tight font-sans">
                +85.7%
              </span>
              <span className="text-xs font-mono px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 font-semibold border border-emerald-200">
                24 / 28 Deals Confirmed
              </span>
            </div>
            <div className="text-xs text-twisty-inkSubtle mt-1 font-mono">
              INR 22.4L Confirmed Value · 4-deal gap to target
            </div>
          </div>

          {/* Dribbble Twisty Signature: Lollipop Vertical Stem-and-Dot Chart */}
          <div className="mt-8 mb-4">
            <div className="relative h-44 flex items-end justify-between px-3">
              {/* Horizontal Soft Baseline */}
              <div className="absolute bottom-6 left-0 right-0 h-[1px] bg-slate-100 pointer-events-none" />

              {weeklyData.map((item, idx) => {
                const isSelected = idx === selectedDayIndex;
                return (
                  <div
                    key={idx}
                    onClick={() => setSelectedDayIndex(idx)}
                    className="flex flex-col items-center group cursor-pointer relative z-10"
                  >
                    {/* Floating Pill Tooltip */}
                    {isSelected && (
                      <div className="absolute -top-12 z-20 flex flex-col items-center animate-in fade-in zoom-in-95 duration-150">
                        <div className="bg-twisty-ink text-white font-mono font-bold text-[10px] px-2.5 py-1 rounded-full shadow-lg whitespace-nowrap">
                          {item.amount}
                        </div>
                        <div className="w-1.5 h-1.5 bg-twisty-ink rotate-45 -mt-0.5" />
                      </div>
                    )}

                    {/* Stem & Dot Container */}
                    <div 
                      className="relative flex flex-col items-center justify-end"
                      style={{ height: `${item.height}px` }}
                    >
                      {/* Top Circular Dot */}
                      <div
                        className={`w-3.5 h-3.5 rounded-full border-2 transition-all duration-200 ${
                          isSelected
                            ? 'bg-twisty-coral border-white shadow-md ring-2 ring-twisty-coral/30 scale-110'
                            : 'bg-white border-slate-300 group-hover:border-twisty-coral group-hover:scale-105'
                        }`}
                      />

                      {/* Vertical Lollipop Stem Line */}
                      <div
                        className={`w-[2px] h-full transition-colors ${
                          isSelected
                            ? 'bg-twisty-coral'
                            : 'bg-slate-200 group-hover:bg-slate-300'
                        }`}
                      />
                    </div>

                    {/* Day Letter Label */}
                    <span
                      className={`text-xs font-semibold mt-2 transition-colors ${
                        isSelected
                          ? 'text-twisty-coral font-bold'
                          : 'text-twisty-inkSubtle group-hover:text-twisty-ink'
                      }`}
                    >
                      {item.day}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Bottom Card Footer */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-twisty-inkSubtle text-[11px] font-mono">
              Selected: <strong className="text-twisty-ink">{weeklyData[selectedDayIndex].brand} ({weeklyData[selectedDayIndex].amount})</strong>
            </span>
            <button
              onClick={() => onNavigateTab('collections')}
              className="text-twisty-coral hover:text-twisty-coralHover font-medium flex items-center gap-1 text-[11px] transition-colors"
            >
              <span>Collections Ledger</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* ---------------------------------------------------- */}
        {/* B. YOUR RECENT PROJECTS (ACCORDION) (~7 cols)        */}
        {/* ---------------------------------------------------- */}
        <div className="lg:col-span-7 bg-white rounded-[28px] p-6 shadow-twisty-card border border-slate-200/60 flex flex-col justify-between">
          <div>
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-semibold text-twisty-ink font-sans">
                Your Recent Projects
              </h3>
              <button 
                onClick={() => onNavigateTab('deals')}
                className="text-xs text-twisty-coral hover:text-twisty-coralHover font-medium flex items-center gap-1"
              >
                <span>View all 58 deals</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Accordion Deal Cards */}
            <div className="mt-4 space-y-3">
              {recentDeals.map((deal) => {
                const isExpanded = expandedDeal === deal.id;

                return (
                  <div
                    key={deal.id}
                    className={`rounded-[20px] transition-all duration-200 border ${
                      isExpanded
                        ? 'bg-[#F8FAFC] border-slate-200/80 p-4 shadow-xs'
                        : 'bg-white hover:bg-slate-50/70 border-slate-100 p-3.5'
                    }`}
                  >
                    {/* Collapsed / Title Header Row */}
                    <div
                      onClick={() => setExpandedDeal(isExpanded ? '' : deal.id)}
                      className="flex items-center justify-between cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 rounded-2xl ${deal.iconBg} flex items-center justify-center font-bold text-xs shadow-xs shrink-0`}>
                          {deal.brand.substring(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <div className="text-xs font-bold text-twisty-ink font-sans flex items-center gap-2">
                            <span>{deal.name}</span>
                            <span className="text-[10px] font-mono text-slate-400 font-normal">#{deal.id}</span>
                          </div>
                          <div className="text-[11px] text-twisty-inkSubtle mt-0.5">
                            {deal.time}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <div className="text-xs font-bold text-twisty-ink font-mono">
                            {deal.value}
                          </div>
                          <div className="text-[10px] text-emerald-700 font-semibold font-mono">
                            {deal.stage}
                          </div>
                        </div>
                        <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-slate-500">
                          {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                        </div>
                      </div>
                    </div>

                    {/* Expanded Deal Content Body */}
                    {isExpanded && (
                      <div className="mt-3 pt-3 border-t border-slate-200/60 animate-in fade-in duration-150">
                        <p className="text-xs text-twisty-inkMuted leading-relaxed font-sans">
                          {deal.desc}
                        </p>

                        {/* Tag Pills */}
                        <div className="flex flex-wrap items-center gap-1.5 mt-3">
                          {deal.tags.map((tag, tIdx) => (
                            <span
                              key={tIdx}
                              className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold font-mono bg-white border border-slate-200 text-twisty-inkSubtle shadow-2xs"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>

                        {/* CTA Actions Inside Card */}
                        <div className="flex items-center justify-between mt-4 pt-2 border-t border-slate-100">
                          <button
                            onClick={() => onSelectBrand(deal.id)}
                            className="text-xs text-twisty-coral hover:text-twisty-coralHover font-medium flex items-center gap-1"
                          >
                            <span>Open 360° Profile</span>
                            <ExternalLink className="w-3 h-3" />
                          </button>

                          <button
                            onClick={() => onOpenCopilot(`Analyze the latest proposal status and closing strategy for ${deal.brand}`)}
                            className="px-3 py-1 rounded-full bg-twisty-coral text-white text-xs font-semibold shadow-xs hover:bg-twisty-coralHover transition-colors flex items-center gap-1"
                          >
                            <Bot className="w-3 h-3" />
                            <span>Ask AI Strategy</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* ============================================================ */}
      {/* 2. THREE-PANEL SECONDARY ROW: CONNECT + UPGRADE + PROGRESS   */}
      {/* ============================================================ */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
        {/* A. LET'S CONNECT PILLS (~4 cols) */}
        <div className="md:col-span-4 bg-white rounded-[28px] p-6 shadow-twisty-card border border-slate-200/60 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-semibold text-twisty-ink font-sans">
                Let's Connect
              </h3>
              <span className="text-xs text-twisty-coral font-medium">3 Hot Leads</span>
            </div>
            <p className="text-xs text-twisty-inkSubtle mt-1.5">
              High-intent sponsor brand decision-makers ready for closing dialogue.
            </p>
          </div>

          <div className="space-y-2.5 mt-4">
            {leadContacts.map((c, idx) => (
              <div 
                key={idx}
                className="w-full bg-white hover:bg-slate-50 border border-slate-200/70 rounded-full px-4 py-2.5 shadow-xs flex items-center justify-between transition-all group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-slate-200 to-slate-300 text-slate-700 font-bold text-xs flex items-center justify-center shrink-0 border border-white shadow-xs">
                    {c.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 truncate">
                      <span className="text-xs font-semibold text-twisty-ink truncate font-sans">
                        {c.name}
                      </span>
                      <span className={`text-[9px] px-1.5 py-0.2 rounded-full font-semibold font-mono ${c.badgeColor}`}>
                        {c.badge}
                      </span>
                    </div>
                    <div className="text-[10px] text-twisty-inkSubtle truncate">
                      {c.role}
                    </div>
                  </div>
                </div>

                <button 
                  onClick={() => onSelectBrand(c.brandId)}
                  className="w-7 h-7 rounded-full bg-white group-hover:bg-twisty-coral group-hover:text-white border border-slate-200 text-slate-600 flex items-center justify-center transition-all shadow-2xs shrink-0"
                  title="View 360 Profile"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* B. AI STRATEGY ANALYST (INTERACTIVE LAUNCHPAD) (~3 cols) */}
        <div className="md:col-span-3 rounded-[28px] p-6 bg-gradient-to-br from-[#FFF7ED] via-[#FFEDD5] to-[#FDBA74]/30 border border-orange-200/90 shadow-twisty-card flex flex-col justify-between relative overflow-hidden group">
          <div className="absolute right-0 bottom-0 w-32 h-32 opacity-20 pointer-events-none bg-[radial-gradient(#E85426_1.5px,transparent_1.5px)] [background-size:8px_8px]" />

          <div className="relative z-10">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white text-twisty-coral font-bold border border-orange-200/80 shadow-2xs flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-twisty-coral animate-pulse" />
                Groq Active · 14 Tools
              </span>
              <Bot className="w-4 h-4 text-twisty-coral" />
            </div>

            <h4 className="text-base font-bold text-twisty-ink tracking-tight font-sans mt-3">
              AI Strategy Analyst
            </h4>
            <p className="text-xs text-twisty-inkMuted mt-1 leading-relaxed font-sans">
              Instant pipeline diagnostics, brand prioritization & gap closure.
            </p>

            {/* Quick Action Chips */}
            <div className="space-y-1.5 mt-3">
              <button
                onClick={() => onOpenCopilot('Which 10 brands should we prioritize this week?')}
                className="w-full text-left text-[11px] font-medium text-slate-700 bg-white/80 hover:bg-white border border-orange-200/60 rounded-xl px-2.5 py-1.5 transition-all flex items-center justify-between group/chip"
              >
                <span>🎯 Prioritize top 10 brands</span>
                <ChevronRight className="w-3 h-3 text-slate-400 group-hover/chip:text-twisty-coral" />
              </button>
              <button
                onClick={() => onOpenCopilot('What are the top 3 high-yield actions to close our 4-deal gap this week?')}
                className="w-full text-left text-[11px] font-medium text-slate-700 bg-white/80 hover:bg-white border border-orange-200/60 rounded-xl px-2.5 py-1.5 transition-all flex items-center justify-between group/chip"
              >
                <span>⚡ Close 4-deal target gap</span>
                <ChevronRight className="w-3 h-3 text-slate-400 group-hover/chip:text-twisty-coral" />
              </button>
            </div>
          </div>

          <div className="relative z-10 mt-4">
            <button
              onClick={() => onOpenCopilot('Analyze our current sponsorship pipeline and give me immediate closing priorities')}
              className="w-full bg-twisty-coral hover:bg-twisty-coralHover text-white font-semibold text-xs py-2.5 px-4 rounded-full shadow-sm flex items-center justify-between transition-all"
            >
              <span className="flex items-center gap-1.5">
                <Bot className="w-3.5 h-3.5" />
                <span>Ask AI Analyst</span>
              </span>
              <Sparkles className="w-3.5 h-3.5 text-orange-200 animate-pulse" />
            </button>
          </div>
        </div>

        {/* C. PROPOSAL PROGRESS (TICK-STRIP METRICS) (~5 cols) */}
        <div className="md:col-span-5 bg-white rounded-[28px] p-6 shadow-twisty-card border border-slate-200/60 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-semibold text-twisty-ink font-sans">
                Proposal Progress
              </h3>
              <div className="flex items-center gap-1 text-xs text-twisty-inkMuted font-medium cursor-pointer hover:text-twisty-ink">
                <span>April 11, 2026</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 mt-4 text-center sm:text-left">
              <div>
                <div className="text-[11px] text-twisty-inkSubtle font-medium">Proposals sent</div>
                <div className="text-2xl sm:text-3xl font-bold text-twisty-ink mt-0.5 font-sans">64</div>
              </div>
              <div className="border-l border-slate-200 pl-4">
                <div className="text-[11px] text-twisty-inkSubtle font-medium">Interviews</div>
                <div className="text-2xl sm:text-3xl font-bold text-twisty-ink mt-0.5 font-sans">12</div>
              </div>
              <div className="border-l border-slate-200 pl-4">
                <div className="text-[11px] text-twisty-inkSubtle font-medium">Hires</div>
                <div className="text-2xl sm:text-3xl font-bold text-twisty-ink mt-0.5 font-sans">10</div>
              </div>
            </div>
          </div>

          {/* Barcode Graphic */}
          <div className="mt-6 pt-3 flex items-end justify-between gap-1 overflow-hidden h-12">
            {Array.from({ length: 22 }).map((_, i) => (
              <div key={`gray-${i}`} className="w-[2.5px] h-10 bg-slate-300 rounded-full" />
            ))}
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={`orange-${i}`} className="w-[2.5px] h-10 bg-twisty-coral rounded-full" />
            ))}
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={`dark-${i}`} className="w-[2.5px] h-10 bg-twisty-ink rounded-full" />
            ))}
          </div>
        </div>
      </div>

      {/* ============================================================ */}
      {/* 3. CORE PROMINENCE ROW: COLLECTIONS & TASKS SNAPSHOT         */}
      {/* ============================================================ */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Collections Snapshot (~6 cols) */}
        <div className="lg:col-span-6 bg-white rounded-[28px] p-6 shadow-twisty-card border border-slate-200/80 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center">
                  <Receipt className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-twisty-ink font-sans">
                    Collections & Cash Inflow
                  </h3>
                  <p className="text-[11px] text-twisty-inkSubtle">
                    Operational Financial Ledger · Fugacity 2026
                  </p>
                </div>
              </div>

              <button
                onClick={() => onNavigateTab('collections')}
                className="text-xs text-twisty-coral hover:text-twisty-coralHover font-semibold flex items-center gap-1"
              >
                <span>View Full Ledger</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Quick Metrics Strip */}
            <div className="grid grid-cols-3 gap-3 mt-4 text-center">
              <div className="p-3 rounded-2xl bg-[#F8FAFC] border border-slate-200/60">
                <div className="text-[10px] font-mono text-slate-400 font-medium">Cash Collected</div>
                <div className="text-lg font-bold text-emerald-700 font-mono mt-0.5">INR 14.98L</div>
                <div className="text-[9px] text-slate-400 mt-0.5">72.7% efficiency</div>
              </div>
              <div className="p-3 rounded-2xl bg-[#F8FAFC] border border-slate-200/60">
                <div className="text-[10px] font-mono text-slate-400 font-medium">Invoiced Total</div>
                <div className="text-lg font-bold text-slate-900 font-mono mt-0.5">INR 20.60L</div>
                <div className="text-[9px] text-slate-400 mt-0.5">20 invoice records</div>
              </div>
              <div className="p-3 rounded-2xl bg-[#F8FAFC] border border-slate-200/60">
                <div className="text-[10px] font-mono text-slate-400 font-medium">Outstanding</div>
                <div className="text-lg font-bold text-amber-700 font-mono mt-0.5">INR 5.62L</div>
                <div className="text-[9px] text-slate-400 mt-0.5">Balance due</div>
              </div>
            </div>

            {/* Recent Collections Table */}
            <div className="mt-4 space-y-2">
              {recentPayments.map((p, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-slate-50/70 border border-slate-200/60 flex items-center justify-between text-xs font-mono"
                >
                  <div>
                    <span className="font-bold text-slate-900">{p.brand}</span>
                    <span className="text-slate-400 text-[10px] ml-2">#{p.inv}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-slate-900">INR {p.received.toLocaleString('en-IN')}</span>
                    <span className={`text-[9px] px-2 py-0.5 rounded-full font-semibold uppercase ${
                      p.status === 'fully_paid'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}>
                      {p.status === 'fully_paid' ? '100% Settled' : '50% Adv'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-slate-500 text-[11px]">
              24 Confirmed Sponsor Partners · 4 Uninvoiced
            </span>
            <button
              onClick={() => onNavigateTab('collections')}
              className="px-3.5 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs transition-colors"
            >
              Open Collections Tab
            </button>
          </div>
        </div>

        {/* Tasks Snapshot (~6 cols) */}
        <div className="lg:col-span-6 bg-white rounded-[28px] p-6 shadow-twisty-card border border-slate-200/80 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-orange-50 text-twisty-coral flex items-center justify-center">
                  <CheckSquare className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-twisty-ink font-sans">
                    Action Items & Operational Tasks
                  </h3>
                  <p className="text-[11px] text-twisty-inkSubtle">
                    15 Strategic Actions · High-Priority Execution
                  </p>
                </div>
              </div>

              <button
                onClick={() => onNavigateTab('tasks')}
                className="text-xs text-twisty-coral hover:text-twisty-coralHover font-semibold flex items-center gap-1"
              >
                <span>View All Tasks</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Task Items List */}
            <div className="mt-4 space-y-2.5">
              {topTasks.map((t, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-xl bg-slate-50/70 hover:bg-slate-50 border border-slate-200/70 transition-all flex items-start justify-between gap-3 text-xs"
                >
                  <div className="space-y-1">
                    <div className="font-semibold text-slate-900 leading-snug">
                      {t.title}
                    </div>
                    <div className="flex items-center gap-2 text-[10px] text-slate-500 font-mono">
                      <span>Brand: <strong className="text-slate-700">{t.brand}</strong></span>
                      <span>•</span>
                      <span>Due: {t.due}</span>
                    </div>
                  </div>

                  <span className={`text-[9px] px-2 py-0.5 rounded-full font-mono font-bold whitespace-nowrap shrink-0 border ${t.badge}`}>
                    {t.priority}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-slate-500 text-[11px]">
              AI recommendations grounded in deal stages & velocity
            </span>
            <button
              onClick={() => onNavigateTab('tasks')}
              className="px-3.5 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs transition-colors"
            >
              Open Task Manager
            </button>
          </div>
        </div>
      </div>

      {/* ============================================================ */}
      {/* 4. PERMANENT VISIBLE SECTION: 6 ADVANCED ANALYTICS CHARTS   */}
      {/* ============================================================ */}
      <div className="space-y-6 pt-2">
        <div className="flex items-center justify-between pb-2 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-twisty-coral" />
            <h3 className="text-lg font-bold text-slate-900 tracking-tight">
              Sponsorship Performance & Growth Telemetry
            </h3>
          </div>
          <span className="text-xs text-slate-500 font-mono">SHA-256 Grounded Dataset</span>
        </div>

        {/* 4 Summary KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard
            label="Confirmed Partnerships"
            value={actuals.confirmed_partnerships}
            subValue={`/ ${targets.confirmed_partnerships_goal} goal`}
            delta={`-${gaps.partnership_gap} deals`}
            isPositiveDelta={false}
            icon={Briefcase}
            variant="emerald"
            footnote="Contractually signed deals (85.7% goal achieved)"
          />

          <MetricCard
            label="Confirmed Sponsorship Value"
            value={formatINR(actuals.confirmed_value_inr)}
            subValue={formatFullINR(actuals.confirmed_value_inr)}
            target={formatINR(targets.implied_revenue_target_inr)}
            delta={`${formatINR(gaps.revenue_gap_inr)} gap`}
            isPositiveDelta={false}
            icon={CreditCard}
            variant="cyan"
            footnote="Avg confirmed ticket: INR 93.3K"
          />

          <MetricCard
            label="Weighted Pipeline Value"
            value={formatINR(actuals.weighted_pipeline_inr)}
            subValue={`Unweighted: ${formatINR(actuals.unweighted_pipeline_inr)}`}
            delta="58 active opportunities"
            isPositiveDelta={true}
            icon={TrendingUp}
            variant="indigo"
            footnote="Probability-weighted in-flight revenue"
          />

          <MetricCard
            label="Qualified Brand Pool"
            value={actuals.qualified_brands}
            subValue={`/ ${targets.qualified_brands_goal} goal`}
            delta={`+${actuals.qualified_brands - targets.qualified_brands_goal} ahead`}
            isPositiveDelta={true}
            icon={Building2}
            variant="emerald"
            footnote="Surpassed revised qualification goal (109%)"
          />
        </div>

        {/* Row 1: Revenue vs Target Trajectory & Revenue by Industry */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Chart 1: Revenue vs Target Area */}
          <div className="lg:col-span-7 bg-white p-6 rounded-[24px] border border-slate-200/80 shadow-twisty-card">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-twisty-coral" />
                <h4 className="text-sm font-bold text-slate-900">Revenue vs Target Trajectory</h4>
              </div>
              <span className="text-[11px] font-mono text-slate-500">Target Plan: INR 26.1L</span>
            </div>
            <div className="h-64 mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={revenue_over_time} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                  <XAxis dataKey="date" stroke="#94A3B8" fontSize={11} tickLine={false} />
                  <YAxis stroke="#94A3B8" fontSize={11} tickFormatter={(val) => `₹${val/100000}L`} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#161B26', borderColor: '#161B26', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
                    formatter={(val: any) => [`INR ${val.toLocaleString('en-IN')}`, '']}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                  <Line type="monotone" dataKey="target_inr" name="Target Plan" stroke="#CBD5E1" strokeDasharray="4 4" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="confirmed_value_inr" name="Confirmed Revenue" stroke="#E85426" strokeWidth={3} dot={{ fill: '#E85426', r: 4 }} />
                  <Line type="monotone" dataKey="weighted_pipeline_inr" name="Weighted Pipeline" stroke="#5588C9" strokeWidth={2} dot={{ fill: '#5588C9', r: 3 }} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 2: Revenue Composition by Industry */}
          <div className="lg:col-span-5 bg-white p-6 rounded-[24px] border border-slate-200/80 shadow-twisty-card">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h4 className="text-sm font-bold text-slate-900">Revenue by Industry Sector</h4>
              <span className="text-[11px] text-slate-500 font-mono">Fugacity 2026</span>
            </div>
            <div className="h-64 mt-4 flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={revenue_composition}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                    nameKey="name"
                  >
                    {revenue_composition.map((_: any, idx: number) => {
                      const colors = ['#E85426', '#5588C9', '#161B26', '#10B981', '#F59E0B', '#6366F1'];
                      return <Cell key={idx} fill={colors[idx % colors.length]} />;
                    })}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#161B26', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
                    formatter={(val: any) => [`INR ${val.toLocaleString('en-IN')}`, 'Amount']}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Row 2: Stalled Deals Alert & Team Workload */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Stalled Deals Alert */}
          <div className="lg:col-span-6 bg-white p-6 rounded-[24px] border border-slate-200/80 shadow-twisty-card">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                <h4 className="text-sm font-bold text-slate-900">Stalled Deals Alert ({risk_matrix?.length || 0})</h4>
              </div>
              <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 font-bold border border-amber-200 font-mono">
                &gt; 14 Days Inactive
              </span>
            </div>
            <div className="mt-3 space-y-2 max-h-56 overflow-y-auto pr-1">
              {risk_matrix?.slice(0, 5).map((deal: any, i: number) => (
                <div key={i} className="p-3 rounded-xl bg-slate-50 border border-slate-200/60 flex items-center justify-between text-xs">
                  <div>
                    <div className="font-bold text-slate-900">{deal.brand_name}</div>
                    <div className="text-[10px] text-slate-500">{deal.stage} · {deal.owner_name}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-mono font-bold text-twisty-coral">INR {(deal.proposed_value_inr || deal.value || 0).toLocaleString('en-IN')}</div>
                    <div className="text-[10px] text-rose-600 font-mono font-medium">{deal.days_inactive || deal.days_stalled || 0}d inactive</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Team Performance Workload */}
          <div className="lg:col-span-6 bg-white p-6 rounded-[24px] border border-slate-200/80 shadow-twisty-card">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h4 className="text-sm font-bold text-slate-900">Team Workload & Deal Closures</h4>
              <span className="text-[11px] text-slate-500 font-mono">4 Acquisition Leads (Riya, Kabir, Nisha, Meera)</span>
            </div>
            <div className="h-56 mt-3">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={team_performance} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                  <XAxis dataKey="owner_name" stroke="#94A3B8" fontSize={11} tickLine={false} />
                  <YAxis stroke="#94A3B8" fontSize={11} />
                  <Tooltip contentStyle={{ backgroundColor: '#161B26', borderRadius: '12px', color: '#fff', fontSize: '12px' }} />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Bar dataKey="confirmed_partnerships" name="Confirmed Partnerships" fill="#E85426" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="opportunities_owned" name="Opportunities Owned" fill="#5588C9" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Row 3: Pipeline Qualification Funnel Drop-offs & Revenue Pareto */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Waterfall Funnel */}
          <div className="lg:col-span-7 bg-white p-6 rounded-[24px] border border-slate-200/80 shadow-twisty-card">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h4 className="text-sm font-bold text-slate-900">Pipeline Qualification Funnel</h4>
              <span className="text-[11px] text-slate-500 font-mono">180 Brands Pool</span>
            </div>
            <div className="h-56 mt-3">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={waterfall_funnel} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                  <XAxis dataKey="stage" stroke="#94A3B8" fontSize={10} tickLine={false} />
                  <YAxis stroke="#94A3B8" fontSize={11} />
                  <Tooltip contentStyle={{ backgroundColor: '#161B26', borderRadius: '12px', color: '#fff', fontSize: '12px' }} />
                  <Bar dataKey="remaining" name="Active Pool" fill="#10B981" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Pareto Concentration */}
          <div className="lg:col-span-5 bg-white p-6 rounded-[24px] border border-slate-200/80 shadow-twisty-card">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h4 className="text-sm font-bold text-slate-900">Top Revenue Drivers (Pareto)</h4>
              <span className="text-[11px] text-slate-500 font-mono">44.6% in Top 5 Deals</span>
            </div>
            <div className="mt-3 space-y-2 max-h-56 overflow-y-auto pr-1">
              {revenue_pareto?.slice(0, 5).map((deal: any, i: number) => (
                <div key={i} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/60 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-white border border-slate-200 text-slate-600 font-bold flex items-center justify-center text-[10px]">
                      {deal.rank}
                    </span>
                    <span className="font-bold text-slate-900">{deal.brand_name}</span>
                  </div>
                  <div className="text-right font-mono">
                    <div className="font-bold text-slate-900">INR {deal.value_inr?.toLocaleString('en-IN')}</div>
                    <div className="text-[10px] text-emerald-700">{deal.cumulative_pct}% cumulative</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

    </div>
  );
};