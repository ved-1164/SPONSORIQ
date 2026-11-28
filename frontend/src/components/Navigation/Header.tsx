import React from 'react';
import { 
  Search, 
  Bell, 
  Settings, 
  Bot, 
  Sparkles, 
  LayoutDashboard, 
  Building2, 
  Megaphone, 
  Kanban, 
  SlidersHorizontal, 
  CreditCard, 
  CheckSquare,
  Flame
} from 'lucide-react';

interface HeaderProps {
  currentTab: string;
  onSelectTab: (tab: string) => void;
  onOpenCopilot: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentTab,
  onSelectTab,
  onOpenCopilot,
  searchQuery,
  onSearchChange,
}) => {
  const navItems = [
    { id: 'command', label: 'Command Center', icon: LayoutDashboard },
    { id: 'brands', label: 'Brands', count: '180', icon: Building2 },
    { id: 'campaigns', label: 'Campaigns', count: '6', icon: Megaphone },
    { id: 'pipeline', label: 'Deals', count: '58', icon: Kanban },
    { id: 'simulator', label: 'Simulator', icon: SlidersHorizontal },
    { id: 'collections', label: 'Collections', icon: CreditCard },
    { id: 'tasks', label: 'Tasks', icon: CheckSquare },
  ];

  return (
    <header className="w-full bg-twisty-canvas/90 backdrop-blur-md px-4 sm:px-6 py-3.5 flex items-center justify-between gap-3 border-b border-slate-200/60 sticky top-0 z-30 select-none">
      {/* Brand Wordmark & Icon */}
      <div className="flex items-center gap-2.5 shrink-0">
        <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-[#E85426] to-[#FF6B3D] flex items-center justify-center shadow-md shadow-orange-500/20">
          <Flame className="w-4.5 h-4.5 text-white fill-white" />
        </div>
        <div>
          <div className="flex items-center gap-1.5">
            <span className="font-extrabold tracking-tight text-twisty-ink text-base sm:text-lg uppercase font-sans">
              SPONSOR<span className="text-twisty-coral">IQ</span>
            </span>
            <span className="text-[10px] uppercase font-mono px-1.5 py-0.2 rounded-full bg-white text-slate-600 border border-slate-200 font-semibold shadow-xs hidden sm:inline-block">
              ✦ Twisty
            </span>
          </div>
          <p className="text-[10px] text-twisty-inkSubtle font-medium hidden sm:block">Fugacity 2026 · Income & Growth</p>
        </div>
      </div>

      {/* Center Horizontal Navigation Links - Scrollable on smaller screens */}
      <nav className="flex items-center gap-1 xl:gap-1.5 overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden py-1 px-1">
        {navItems.map((item) => {
          const active = currentTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectTab(item.id)}
              className={`px-2.5 sm:px-3 py-1.5 rounded-full text-xs font-medium transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 relative ${
                active
                  ? 'text-twisty-ink font-semibold bg-white/70 shadow-xs'
                  : 'text-twisty-inkMuted hover:text-twisty-ink hover:bg-white/50'
              }`}
            >
              <span>{item.label}</span>
              {item.count && (
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                  active ? 'bg-twisty-ink text-white' : 'bg-slate-200/80 text-slate-600'
                }`}>
                  {item.count}
                </span>
              )}
              {active && (
                <span className="absolute bottom-0 left-2.5 right-2.5 h-[2px] bg-twisty-blue rounded-full" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Right Action Bar */}
      <div className="flex items-center gap-2 shrink-0">
        {/* Pill Search Input */}
        <div className="relative w-32 xl:w-44 hidden xl:block">
          <input
            type="text"
            placeholder="Search..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full bg-[#E2E7ED] hover:bg-[#D9DFE7] focus:bg-white focus:ring-2 focus:ring-twisty-blue/30 focus:border-twisty-blue transition-all border border-transparent rounded-full pl-3.5 pr-8 py-1.5 text-xs text-twisty-ink placeholder-slate-400 font-sans outline-none"
          />
          <Search className="w-3.5 h-3.5 text-slate-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>

        {/* AI Copilot Pill */}
        <button
          onClick={onOpenCopilot}
          className="px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-full bg-twisty-coral hover:bg-twisty-coralHover text-white text-xs font-semibold shadow-sm hover:shadow transition-all flex items-center gap-1.5 shrink-0"
          title="Open AI Sponsorship Analyst"
        >
          <Bot className="w-3.5 h-3.5" />
          <span className="hidden md:inline">Ask AI</span>
          <Sparkles className="w-3 h-3 text-orange-200 animate-pulse" />
        </button>

        {/* Circular Settings Button */}
        <button 
          onClick={() => onSelectTab('simulator')}
          className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white hover:bg-slate-50 border border-slate-200/80 shadow-xs flex items-center justify-center text-slate-600 hover:text-slate-900 transition-all shrink-0"
          title="What-If Simulator"
        >
          <Settings className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
        </button>

        {/* Circular Notification Bell */}
        <button 
          onClick={() => onSelectTab('tasks')}
          className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white hover:bg-slate-50 border border-slate-200/80 shadow-xs flex items-center justify-center text-slate-600 hover:text-slate-900 transition-all relative shrink-0"
          title="Follow-ups & Tasks"
        >
          <Bell className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          <span className="w-2 h-2 rounded-full bg-twisty-coral absolute top-1.5 right-1.5 border border-white" />
        </button>

        {/* Circular User Avatar */}
        <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full overflow-hidden border-2 border-white shadow-xs bg-gradient-to-tr from-amber-400 to-rose-400 flex items-center justify-center text-white font-semibold text-xs cursor-pointer select-none shrink-0">
          KP
        </div>
      </div>
    </header>
  );
};
