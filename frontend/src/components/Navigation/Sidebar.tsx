import React from 'react';
import { 
  LayoutDashboard, 
  Building2, 
  Megaphone, 
  Kanban, 
  SlidersHorizontal, 
  CreditCard, 
  CheckSquare, 
  Bot, 
  Sparkles,
  Calendar,
  Layers
} from 'lucide-react';

interface SidebarProps {
  currentTab: string;
  onSelectTab: (tab: string) => void;
  copilotOpen: boolean;
  onToggleCopilot: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  onSelectTab,
  copilotOpen,
  onToggleCopilot,
}) => {
  const navItems = [
    { id: 'command', label: 'Command Center', icon: LayoutDashboard, badge: 'Live' },
    { id: 'brands', label: 'Brand Intelligence', icon: Building2, count: '180' },
    { id: 'campaigns', label: 'Campaigns', icon: Megaphone, count: '6' },
    { id: 'pipeline', label: 'Deal Pipeline', icon: Kanban, count: '58' },
    { id: 'simulator', label: 'What-If Simulator', icon: SlidersHorizontal, isNew: true },
    { id: 'collections', label: 'Collections & Cash', icon: CreditCard },
    { id: 'tasks', label: 'Task Execution', icon: CheckSquare },
  ];

  return (
    <aside className="w-64 bg-obsidian-950 border-r border-obsidian-800 flex flex-col justify-between h-screen sticky top-0 select-none z-30">
      {/* Brand & Event Header */}
      <div>
        <div className="p-5 border-b border-obsidian-800/80">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-risa-emerald to-risa-cyan flex items-center justify-center shadow-glow-emerald">
              <Layers className="w-5 h-5 text-obsidian-950 font-bold" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold tracking-tight text-white text-base">SPONSOR<span className="text-risa-emerald">IQ</span></span>
                <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-risa-emerald/10 text-risa-emerald border border-risa-emerald/20">OS</span>
              </div>
              <p className="text-[11px] text-slate-400 font-mono tracking-tight">Growth Operating System</p>
            </div>
          </div>

          {/* Festival Telemetry Pill */}
          <div className="mt-4 p-2.5 rounded-lg bg-obsidian-900 border border-obsidian-800 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <Calendar className="w-3.5 h-3.5 text-risa-cyan" />
              <div>
                <div className="font-medium text-slate-200">Fugacity 2026</div>
                <div className="text-[10px] text-slate-400 font-mono">12–13 April 2026</div>
              </div>
            </div>
            <span className="w-2 h-2 rounded-full bg-risa-emerald animate-pulse" title="System Online" />
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="p-3 space-y-1">
          <div className="px-3 py-1.5 text-[10px] uppercase tracking-wider font-mono text-slate-500 font-semibold">
            Intelligence Modules
          </div>

          {navItems.map((item) => {
            const Icon = item.icon;
            const active = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectTab(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                  active
                    ? 'bg-risa-emerald/10 text-risa-emerald border border-risa-emerald/30 shadow-glow-emerald/30 font-semibold'
                    : 'text-slate-300 hover:text-white hover:bg-obsidian-800/60 border border-transparent'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon className={`w-4 h-4 ${active ? 'text-risa-emerald' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span className="text-[9px] font-mono px-1.5 py-0.5 rounded-full bg-risa-emerald/20 text-risa-emerald border border-risa-emerald/30">
                    {item.badge}
                  </span>
                )}
                {item.count && (
                  <span className="text-[10px] font-mono text-slate-400 bg-obsidian-900 px-1.5 py-0.5 rounded border border-obsidian-800">
                    {item.count}
                  </span>
                )}
                {item.isNew && (
                  <span className="text-[9px] font-mono px-1.5 py-0.5 rounded-full bg-risa-indigo/20 text-risa-indigoLight border border-risa-indigo/30">
                    Sim
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Embedded Groq Copilot Quick Bar */}
      <div className="p-3 border-t border-obsidian-800/80 bg-obsidian-950">
        <button
          onClick={onToggleCopilot}
          className={`w-full p-3 rounded-xl border flex items-center justify-between transition-all group ${
            copilotOpen
              ? 'bg-gradient-to-r from-risa-cyan/20 to-risa-indigo/20 border-risa-cyan text-white shadow-glow-cyan'
              : 'bg-obsidian-900 border-obsidian-800 text-slate-300 hover:border-risa-cyan/50 hover:text-white'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-risa-cyan/20 border border-risa-cyan/40 flex items-center justify-center text-risa-cyan group-hover:scale-105 transition-transform">
              <Bot className="w-4 h-4" />
            </div>
            <div className="text-left">
              <div className="text-xs font-semibold flex items-center gap-1.5">
                AI Copilot
                <Sparkles className="w-3 h-3 text-risa-cyan animate-pulse" />
              </div>
              <div className="text-[10px] text-slate-400 font-mono">Groq Llama 3.3 70B</div>
            </div>
          </div>
          <span className="text-[10px] font-mono text-slate-400 bg-obsidian-950 px-1.5 py-0.5 rounded border border-obsidian-800">
            {copilotOpen ? 'Active' : 'Ask'}
          </span>
        </button>

        <div className="mt-2.5 px-2 flex items-center justify-between text-[10px] text-slate-500 font-mono">
          <span>Data: Verified Immutable</span>
          <span className="text-risa-emerald">● Online</span>
        </div>
      </div>
    </aside>
  );
};
