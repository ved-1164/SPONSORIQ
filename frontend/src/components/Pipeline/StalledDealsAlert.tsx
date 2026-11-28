import React, { useEffect, useState } from 'react';
import { AlertTriangle, Clock, ArrowRight } from 'lucide-react';
import api from '../../api/client';

interface StalledDealsAlertProps {
  onOpenCopilot: (prompt?: string) => void;
}

export const StalledDealsAlert: React.FC<StalledDealsAlertProps> = ({ onOpenCopilot }) => {
  const [stalled, setStalled] = useState<any[]>([]);

  useEffect(() => {
    api.get('/opportunities/stalled?threshold_days=14')
      .then((res) => {
        setStalled(res.data || []);
      })
      .catch((err) => console.error('Failed to load stalled deals:', err));
  }, []);

  if (stalled.length === 0) return null;

  return (
    <div className="p-4 rounded-[22px] bg-[#FFF7ED] border border-orange-200/80 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
      <div className="flex items-start gap-3">
        <div className="w-8 h-8 rounded-full bg-orange-100 border border-orange-200 flex items-center justify-center text-twisty-coral shrink-0 mt-0.5">
          <AlertTriangle className="w-4 h-4" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-900">Pipeline Risk Monitor:</span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-orange-100 text-twisty-coral font-bold border border-orange-200">
              {stalled.length} Inactive Deals (&gt;14 days)
            </span>
          </div>
          <p className="text-slate-600 mt-0.5 text-[11px]">
            High-ticket opportunities in negotiation or proposal stages requiring immediate follow-up to prevent deal decay.
          </p>
        </div>
      </div>

      <button
        onClick={() => onOpenCopilot("Which opportunities are currently stalled and what specific next action should we take for each?")}
        className="px-4 py-2 rounded-full bg-white hover:bg-orange-50 border border-orange-300 text-twisty-coral text-xs font-semibold shadow-2xs flex items-center gap-1.5 whitespace-nowrap self-start md:self-auto transition-colors"
      >
        <Clock className="w-3.5 h-3.5" />
        Analyze Stalled Deals with Copilot
        <ArrowRight className="w-3 h-3" />
      </button>
    </div>
  );
};