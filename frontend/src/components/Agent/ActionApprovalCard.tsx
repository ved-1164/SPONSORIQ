import React, { useState } from 'react';
import { ShieldAlert, CheckCircle2, XCircle, ArrowRight, User, Calendar, AlertTriangle } from 'lucide-react';
import { ProposedAction } from '../../types';
import api from '../../api/client';

interface ActionApprovalCardProps {
  action: ProposedAction;
  onActionResolved: (approved: boolean, message: string) => void;
}

export const ActionApprovalCard: React.FC<ActionApprovalCardProps> = ({
  action,
  onActionResolved,
}) => {
  const [loading, setLoading] = useState(false);
  const [resolved, setResolved] = useState<'approved' | 'rejected' | null>(null);

  const handleApprove = async () => {
    setLoading(true);
    try {
      await api.post('/agent/approve-action', {
        action_type: 'create_task',
        action_payload: action,
        approved_by: 'SPONSOR_MANAGER'
      });
      setResolved('approved');
      onActionResolved(true, `Action approved: Task '${action.title}' created successfully.`);
    } catch (err) {
      console.error('Approval failed:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleReject = () => {
    setResolved('rejected');
    onActionResolved(false, `Action rejected: Task '${action.title}' was discarded by user.`);
  };

  if (resolved === 'approved') {
    return (
      <div className="p-4 rounded-[20px] bg-emerald-50 border border-emerald-200 text-xs font-mono text-emerald-800 flex items-center justify-between shadow-2xs">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
          <span className="font-semibold">Action Approved & Executed in Operational Database</span>
        </div>
        <span className="text-[10px] text-emerald-600">Audit Logged</span>
      </div>
    );
  }

  if (resolved === 'rejected') {
    return (
      <div className="p-4 rounded-[20px] bg-slate-100 border border-slate-200 text-xs font-mono text-slate-500 flex items-center gap-2">
        <XCircle className="w-4 h-4 text-slate-400 shrink-0" />
        <span>Action Rejected by Manager</span>
      </div>
    );
  }

  return (
    <div className="p-5 rounded-[22px] bg-[#FFFBEB] border border-amber-300 shadow-2xs space-y-3 font-mono text-xs my-2">
      <div className="flex items-center justify-between pb-2 border-b border-amber-200/80">
        <div className="flex items-center gap-2 text-amber-800">
          <ShieldAlert className="w-4 h-4 text-amber-600" />
          <span className="font-bold uppercase tracking-wider text-[11px]">Human-in-the-Loop Action Proposal</span>
        </div>
        <span className="text-[9px] uppercase px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold border border-amber-200">
          Requires Approval
        </span>
      </div>

      <div>
        <div className="text-slate-900 font-bold text-sm font-sans">{action.title}</div>
        {action.description && (
          <p className="text-slate-600 text-[11px] mt-1 font-sans">{action.description}</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-600 pt-1">
        <div className="flex items-center gap-1.5">
          <User className="w-3 h-3 text-slate-400" />
          <span>Assignee: <strong className="text-slate-900">{action.assigned_to}</strong></span>
        </div>
        <div className="flex items-center gap-1.5">
          <Calendar className="w-3 h-3 text-slate-400" />
          <span>Due: <strong className="text-slate-900">{action.due_date}</strong></span>
        </div>
        <div>
          <span>Brand: <strong className="text-slate-900">{action.brand_name || 'N/A'}</strong></span>
        </div>
        <div>
          <span>Priority: <strong className="text-amber-700 uppercase font-bold">{action.priority}</strong></span>
        </div>
      </div>

      <div className="p-3 rounded-xl bg-white border border-amber-200 text-[11px] text-slate-700">
        <strong className="text-amber-800">Data Justification:</strong> {action.reason}
      </div>

      <div className="flex items-center justify-end gap-2 pt-2 border-t border-amber-200/80">
        <button
          disabled={loading}
          onClick={handleReject}
          className="px-4 py-1.5 rounded-full bg-white hover:bg-slate-100 text-slate-600 border border-slate-200 text-xs font-semibold transition-colors"
        >
          Discard
        </button>
        <button
          disabled={loading}
          onClick={handleApprove}
          className="px-5 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-2xs transition-all flex items-center gap-1.5"
        >
          {loading ? 'Executing...' : 'Approve & Execute Task'}
        </button>
      </div>
    </div>
  );
};