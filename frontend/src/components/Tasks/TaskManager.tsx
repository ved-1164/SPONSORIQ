import React, { useState, useEffect } from 'react';
import { CheckSquare, Plus, Clock, User, Calendar, CheckCircle2, Bot, Sparkles } from 'lucide-react';
import api from '../../api/client';
import { OperationalTaskItem } from '../../types';

interface TaskManagerProps {
  initialBrandId?: string;
  initialBrandName?: string;
  onOpenCopilot: (prompt?: string) => void;
}

export const TaskManager: React.FC<TaskManagerProps> = ({
  initialBrandId,
  initialBrandName,
  onOpenCopilot,
}) => {
  const [tasks, setTasks] = useState<OperationalTaskItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [showAddModal, setShowAddModal] = useState(false);

  // Form states
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [assignedTo, setAssignedTo] = useState('Riya Kapoor');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high' | 'urgent'>('high');
  const [dueDate, setDueDate] = useState('2026-04-10');
  const [brandName, setBrandName] = useState(initialBrandName || '');
  const [brandId, setBrandId] = useState(initialBrandId || '');
  const [submitting, setSubmitting] = useState(false);

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const res = await api.get('/tasks');
      setTasks(res.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/tasks', {
        title,
        description: description || undefined,
        assigned_to: assignedTo,
        priority,
        due_date: dueDate,
        brand_name: brandName || undefined,
        brand_id: brandId || undefined,
        created_by: 'SPONSOR_MANAGER'
      });
      setShowAddModal(false);
      setTitle('');
      setDescription('');
      fetchTasks();
    } catch (err) {
      console.error('Failed to create task:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateStatus = async (taskId: string, newStatus: string) => {
    try {
      await api.patch(`/tasks/${taskId}/status`, {
        status: newStatus,
        updated_by: 'SPONSOR_MANAGER'
      });
      fetchTasks();
    } catch (err) {
      console.error('Failed to update task:', err);
    }
  };

  const filteredTasks = tasks.filter((t) => {
    if (filterStatus === 'all') return true;
    return t.status === filterStatus;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200/80">
        <div>
          <h2 className="text-xl font-semibold text-twisty-ink tracking-tight flex items-center gap-2 font-sans">
            <CheckSquare className="w-5 h-5 text-twisty-coral" />
            Sponsorship Task Execution Manager
          </h2>
          <p className="text-xs text-twisty-inkSubtle mt-0.5">
            Operational action items, follow-ups, and AI-recommended team assignments
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 rounded-full bg-twisty-coral hover:bg-twisty-coralHover text-white font-semibold text-xs flex items-center gap-1.5 shadow-sm hover:shadow transition-all"
          >
            <Plus className="w-4 h-4" />
            Create Action Item
          </button>
          <button
            onClick={() => onOpenCopilot("What specific follow-up tasks should our team execute today to accelerate closing?")}
            className="px-4 py-2 rounded-full bg-white hover:bg-slate-50 border border-slate-200 text-xs font-semibold text-twisty-ink transition-all flex items-center gap-1.5 shadow-xs"
          >
            <Bot className="w-3.5 h-3.5 text-twisty-blue" />
            Suggest Tasks via AI
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-full border border-slate-200 overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden w-full sm:w-fit">
        {['all', 'pending', 'in_progress', 'completed'].map((st) => (
          <button
            key={st}
            onClick={() => setFilterStatus(st)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium capitalize transition-all whitespace-nowrap shrink-0 ${
              filterStatus === st
                ? 'bg-white text-twisty-ink font-semibold shadow-2xs'
                : 'text-twisty-inkMuted hover:text-twisty-ink'
            }`}
          >
            {st.replace('_', ' ')} ({st === 'all' ? tasks.length : tasks.filter((t) => t.status === st).length})
          </button>
        ))}
      </div>

      {/* Task Cards List */}
      <div className="space-y-3.5">
        {loading ? (
          <div className="p-12 text-center text-twisty-inkSubtle text-xs flex items-center justify-center gap-2">
            <Clock className="w-4 h-4 animate-spin text-twisty-coral" />
            Loading Execution Tasks...
          </div>
        ) : filteredTasks.length === 0 ? (
          <div className="p-12 text-center text-twisty-inkSubtle text-xs bg-white rounded-[24px] border border-slate-200 shadow-twisty-card">
            No tasks found in this view. Click "Create Action Item" to add one.
          </div>
        ) : (
          filteredTasks.map((task) => (
            <div
              key={task.task_id}
              className="p-5 rounded-[22px] bg-white border border-slate-200/70 hover:border-slate-300 shadow-twisty-card hover:shadow-twisty-elevated transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 group"
            >
              <div className="space-y-2 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-semibold text-sm text-twisty-ink font-sans">{task.title}</span>
                  {task.brand_name && (
                    <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200 font-medium whitespace-nowrap">
                      Brand: {task.brand_name}
                    </span>
                  )}
                  <span className={`text-[10px] px-2.5 py-0.5 rounded-full uppercase font-semibold border whitespace-nowrap ${
                    task.priority === 'urgent'
                      ? 'bg-rose-50 text-rose-700 border-rose-200'
                      : task.priority === 'high'
                      ? 'bg-amber-50 text-amber-700 border-amber-200'
                      : 'bg-slate-100 text-slate-600 border-slate-200'
                  }`}>
                    {task.priority}
                  </span>
                  {task.created_by.includes('AI') && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-sky-50 text-twisty-blue border border-sky-200 inline-flex items-center gap-1 font-semibold whitespace-nowrap">
                      <Sparkles className="w-2.5 h-2.5 text-twisty-blue" />
                      AI Recommended
                    </span>
                  )}
                </div>

                {task.description && (
                  <p className="text-xs text-twisty-inkMuted leading-relaxed">{task.description}</p>
                )}

                {task.ai_recommendation_reason && (
                  <div className="text-[11px] text-sky-900 bg-sky-50/80 p-3 rounded-xl border border-sky-100">
                    <strong className="text-twisty-blue">AI Recommendation Reason:</strong> {task.ai_recommendation_reason}
                  </div>
                )}

                <div className="flex items-center gap-4 text-[11px] text-twisty-inkSubtle pt-1">
                  <span className="flex items-center gap-1 text-slate-700 font-medium">
                    <User className="w-3.5 h-3.5 text-slate-400" />
                    Assigned: {task.assigned_to}
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    Due: {task.due_date}
                  </span>
                </div>
              </div>

              {/* Status Action Buttons */}
              <div className="flex items-center gap-2 self-start md:self-auto shrink-0 text-xs">
                {task.status !== 'completed' ? (
                  <button
                    onClick={() => handleUpdateStatus(task.task_id, 'completed')}
                    className="px-3.5 py-1.5 rounded-full bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 font-semibold flex items-center gap-1.5 transition-all shadow-2xs"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Mark Completed
                  </button>
                ) : (
                  <button
                    onClick={() => handleUpdateStatus(task.task_id, 'in_progress')}
                    className="px-3.5 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-600 transition-all font-medium"
                  >
                    Reopen Task
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Create Task Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={handleCreateTask} className="bg-white border border-slate-200 rounded-[28px] max-w-md w-full p-6 space-y-4 shadow-2xl animate-in zoom-in-95 text-twisty-ink">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-twisty-ink text-sm font-sans flex items-center gap-2">
                <Plus className="w-4 h-4 text-twisty-coral" />
                Create Sponsorship Task
              </h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="text-twisty-inkSubtle hover:text-twisty-ink text-xs font-medium"
              >
                Cancel
              </button>
            </div>

            <div className="space-y-3.5 text-xs">
              <div>
                <label className="text-twisty-inkSubtle text-[11px] block mb-1 font-medium">Task Title:</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Follow up on custom booth deliverable specs"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-twisty-ink placeholder-slate-400 focus:outline-none focus:border-twisty-blue"
                />
              </div>

              <div>
                <label className="text-twisty-inkSubtle text-[11px] block mb-1 font-medium">Description (Optional):</label>
                <textarea
                  rows={2}
                  placeholder="Context, deliverable specifics, next steps..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-twisty-ink placeholder-slate-400 focus:outline-none focus:border-twisty-blue"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-twisty-inkSubtle text-[11px] block mb-1 font-medium">Assign To:</label>
                  <select
                    value={assignedTo}
                    onChange={(e) => setAssignedTo(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-twisty-ink focus:outline-none focus:border-twisty-blue"
                  >
                    <option value="Kabir Shah">Kabir Shah (Acquisition)</option>
                    <option value="Riya Kapoor">Riya Kapoor (Operations)</option>
                    <option value="Nisha Rao">Nisha Rao (Analytics)</option>
                    <option value="Meera Iyer">Meera Iyer (Activation)</option>
                  </select>
                </div>

                <div>
                  <label className="text-twisty-inkSubtle text-[11px] block mb-1 font-medium">Priority:</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-twisty-ink focus:outline-none focus:border-twisty-blue capitalize"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-twisty-inkSubtle text-[11px] block mb-1 font-medium">Due Date:</label>
                  <input
                    type="date"
                    required
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-twisty-ink focus:outline-none focus:border-twisty-blue"
                  />
                </div>

                <div>
                  <label className="text-twisty-inkSubtle text-[11px] block mb-1 font-medium">Associated Brand:</label>
                  <input
                    type="text"
                    placeholder="e.g. Mosaic Mobility"
                    value={brandName}
                    onChange={(e) => setBrandName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-twisty-ink placeholder-slate-400 focus:outline-none focus:border-twisty-blue"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="px-4 py-2 rounded-full bg-slate-100 hover:bg-slate-200 text-xs text-slate-700 font-medium transition-all"
              >
                Close
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2 rounded-full bg-twisty-coral hover:bg-twisty-coralHover text-white text-xs font-bold transition-all shadow-sm"
              >
                {submitting ? 'Creating...' : 'Create Action'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
