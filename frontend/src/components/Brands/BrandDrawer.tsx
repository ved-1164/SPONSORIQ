import React, { useEffect, useState } from 'react';
import { 
  X, 
  Building2, 
  User, 
  Mail, 
  Phone, 
  Calendar, 
  CheckCircle2, 
  Clock, 
  TrendingUp, 
  Bot, 
  MessageSquare, 
  ShieldCheck, 
  Plus 
} from 'lucide-react';
import api from '../../api/client';

interface BrandDrawerProps {
  brandId: string | null;
  onClose: () => void;
  onOpenCopilotWithBrand: (brandName: string) => void;
  onCreateTaskForBrand: (brandId: string, brandName: string) => void;
}

export const BrandDrawer: React.FC<BrandDrawerProps> = ({
  brandId,
  onClose,
  onOpenCopilotWithBrand,
  onCreateTaskForBrand,
}) => {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!brandId) return;
    setLoading(true);
    api.get(`/brands/${brandId}`)
      .then((res) => {
        setProfile(res.data);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [brandId]);

  if (!brandId) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/40 backdrop-blur-xs flex justify-end">
      <div className="w-full max-w-xl bg-white border-l border-slate-200 h-full flex flex-col justify-between shadow-2xl animate-in slide-in-from-right duration-200">
        {/* Drawer Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-white sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-orange-50 border border-orange-200 flex items-center justify-center text-twisty-coral">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-slate-900 text-base">
                  {profile?.brand?.brand_name || 'Brand Profile'}
                </h3>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200 font-semibold">
                  #{brandId}
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium">
                {profile?.brand?.industry} • Owner: {profile?.brand?.owner_name}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {loading ? (
            <div className="p-8 text-center text-slate-400 font-mono text-xs flex items-center justify-center gap-2">
              <Clock className="w-4 h-4 animate-spin text-twisty-coral" />
              Loading 360° Profile...
            </div>
          ) : profile ? (
            <>
              {/* Score & Prioritization Breakdown */}
              {profile.score && (
                <div className="p-5 rounded-[22px] bg-[#F8FAFC] border border-slate-200/80 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900">Prioritization Score</span>
                    <span className="text-sm font-mono font-extrabold text-twisty-coral">
                      {profile.score.total_score} / 100
                    </span>
                  </div>

                  <div className="grid grid-cols-4 gap-2 text-center text-[10px] font-mono">
                    <div className="p-2.5 rounded-xl bg-white border border-slate-200 shadow-2xs">
                      <div className="text-slate-400">Qual <span className="text-[8px] text-slate-300">/35</span></div>
                      <div className="font-bold text-emerald-700 mt-0.5">{profile.score.score_breakdown.qualification.toFixed(1)}</div>
                      <div className="w-full bg-slate-100 h-1.5 rounded-full mt-1.5 overflow-hidden">
                        <div className="bg-emerald-600 h-full rounded-full" style={{ width: `${Math.min(100, (profile.score.score_breakdown.qualification / 35) * 100)}%` }} />
                      </div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-white border border-slate-200 shadow-2xs">
                      <div className="text-slate-400">Engage <span className="text-[8px] text-slate-300">/25</span></div>
                      <div className="font-bold text-cyan-700 mt-0.5">{profile.score.score_breakdown.engagement.toFixed(1)}</div>
                      <div className="w-full bg-slate-100 h-1.5 rounded-full mt-1.5 overflow-hidden">
                        <div className="bg-cyan-600 h-full rounded-full" style={{ width: `${Math.min(100, (profile.score.score_breakdown.engagement / 25) * 100)}%` }} />
                      </div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-white border border-slate-200 shadow-2xs">
                      <div className="text-slate-400">Deal <span className="text-[8px] text-slate-300">/30</span></div>
                      <div className="font-bold text-blue-700 mt-0.5">{profile.score.score_breakdown.deal_potential.toFixed(1)}</div>
                      <div className="w-full bg-slate-100 h-1.5 rounded-full mt-1.5 overflow-hidden">
                        <div className="bg-blue-600 h-full rounded-full" style={{ width: `${Math.min(100, (profile.score.score_breakdown.deal_potential / 30) * 100)}%` }} />
                      </div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-white border border-slate-200 shadow-2xs">
                      <div className="text-slate-400">Affinity <span className="text-[8px] text-slate-300">/10</span></div>
                      <div className="font-bold text-amber-600 mt-0.5">{profile.score.score_breakdown.affinity.toFixed(1)}</div>
                      <div className="w-full bg-slate-100 h-1.5 rounded-full mt-1.5 overflow-hidden">
                        <div className="bg-amber-500 h-full rounded-full" style={{ width: `${Math.min(100, (profile.score.score_breakdown.affinity / 10) * 100)}%` }} />
                      </div>
                    </div>
                  </div>

                  <div className="text-xs text-slate-600 font-mono pt-2 border-t border-slate-200/80">
                    <span className="text-slate-400 uppercase text-[10px] font-bold">Reason: </span>
                    {profile.score.reason}
                  </div>
                </div>
              )}

              {/* Commercial Opportunity State */}
              <div className="p-5 rounded-[22px] bg-[#F8FAFC] border border-slate-200/80">
                <div className="flex items-center justify-between pb-2 border-b border-slate-200/80 text-xs">
                  <span className="font-bold text-slate-900">Opportunity State</span>
                  <span className="capitalize font-mono px-2.5 py-0.5 rounded-full bg-white border border-slate-200 text-slate-700 font-semibold shadow-2xs">
                    {profile.opportunity?.stage ? profile.opportunity.stage.replace('_', ' ') : 'No Deal Created'}
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-3 text-xs font-mono">
                  <div>
                    <span className="text-slate-400 text-[10px]">Proposed Value:</span>
                    <div className="text-sm font-bold text-slate-900 mt-0.5">
                      INR {profile.opportunity?.proposed_value_inr?.toLocaleString('en-IN') || '0'}
                    </div>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10px]">Confirmed Value:</span>
                    <div className="text-sm font-bold text-emerald-700 mt-0.5">
                      INR {profile.opportunity?.confirmed_value_inr?.toLocaleString('en-IN') || '0'}
                    </div>
                  </div>
                </div>
              </div>

              {/* Contacts */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-twisty-coral" />
                  Key Decision Makers ({profile.contacts?.length || 0})
                </h4>
                <div className="space-y-2">
                  {profile.contacts?.map((c: any) => (
                    <div key={c.contact_id} className="p-3 rounded-xl bg-white border border-slate-200/80 flex items-center justify-between text-xs font-mono shadow-2xs">
                      <div>
                        <div className="text-slate-900 font-bold">{c.contact_name}</div>
                        <div className="text-[10px] text-slate-400">{c.job_title}</div>
                      </div>
                      <span className="text-[10px] text-slate-400">#{c.contact_id}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Interaction History Timeline */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                  <MessageSquare className="w-3.5 h-3.5 text-blue-600" />
                  Recent Touchpoints ({profile.recent_interactions?.length || 0})
                </h4>
                <div className="space-y-2">
                  {profile.recent_interactions?.map((i: any) => (
                    <div key={i.interaction_id} className="p-3 rounded-xl bg-white border border-slate-200/80 text-xs shadow-2xs">
                      <div className="flex items-center justify-between font-mono text-[11px]">
                        <span className="text-twisty-coral capitalize font-bold">{i.event_type.replace('_', ' ')}</span>
                        <span className="text-slate-400">{i.occurred_at ? new Date(i.occurred_at).toLocaleDateString() : ''}</span>
                      </div>
                      <div className="text-slate-600 text-[11px] mt-1">{i.summary}</div>
                      <div className="mt-1 flex items-center gap-2 text-[10px] font-mono text-slate-400">
                        <span>Channel: {i.channel}</span>
                        <span>•</span>
                        <span>Outcome: {i.outcome}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div className="text-slate-400 text-xs text-center py-8 font-mono">No brand profile details found.</div>
          )}
        </div>

        {/* Drawer Action Footer */}
        <div className="p-4 border-t border-slate-100 bg-white flex items-center gap-3">
          <button
            onClick={() => {
              if (profile?.brand?.brand_name) {
                onOpenCopilotWithBrand(profile.brand.brand_name);
              }
            }}
            className="flex-1 py-2.5 px-4 rounded-full bg-twisty-coral hover:bg-[#d4481d] text-white text-xs font-semibold shadow-sm transition-all flex items-center justify-center gap-2"
          >
            <Bot className="w-4 h-4" />
            Analyze in Copilot
          </button>

          <button
            onClick={() => {
              if (profile?.brand) {
                onCreateTaskForBrand(profile.brand.brand_id, profile.brand.brand_name);
              }
            }}
            className="py-2.5 px-4 rounded-full bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 transition-colors flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4 text-emerald-600" />
            Create Task
          </button>
        </div>
      </div>
    </div>
  );
};