import React, { useState, useEffect, useRef } from 'react';
import { 
  X, 
  Bot, 
  Sparkles, 
  Send, 
  User, 
  Clock, 
  Copy, 
  Check, 
  RotateCcw,
  Wand2,
  ChevronRight
} from 'lucide-react';
import api from '../../api/client';
import { AIChatMessage } from '../../types';
import { ActionApprovalCard } from './ActionApprovalCard';
import { MarkdownRenderer } from './MarkdownRenderer';

interface CopilotDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  initialPrompt?: string;
}

export const CopilotDrawer: React.FC<CopilotDrawerProps> = ({
  isOpen,
  onClose,
  initialPrompt,
}) => {
  const [messages, setMessages] = useState<AIChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: 
        "### Welcome to the SPONSORIQ Growth Copilot\n\n" +
        "I am your **AI Sponsorship Intelligence Analyst**, connected directly to the **Fugacity 2026** database and Groq API.\n\n" +
        "I can help you diagnose pipeline gaps, rank high-yield sponsor accounts, analyze channel ROI, and recommend immediate deal-closing actions.\n\n" +
        "*Select a suggested query below or ask any question about your sponsorship pipeline.*",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeToolTraces, setActiveToolTraces] = useState<string[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const suggestedPrompts = [
    "Which 10 brands should we prioritize this week?",
    "Why are we behind our sponsorship target?",
    "Which campaigns generate the highest conversion?",
    "Show in-flight opportunities stalled >14 days",
    "How much cash has been collected so far?",
    "What is our projected revenue if we close 4 more deals?"
  ];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, activeToolTraces, loading]);

  useEffect(() => {
    if (initialPrompt && isOpen) {
      sendMessage(initialPrompt);
    }
  }, [initialPrompt, isOpen]);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 150);
    }
  }, [isOpen]);

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleResetChat = () => {
    setMessages([
      {
        id: 'welcome-reset',
        role: 'assistant',
        content: 
          "### Session Reset\n\n" +
          "Sponsorship growth intelligence cache cleared. How can I assist your festival acquisition strategy now?",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  };

  const sendMessage = async (text: string) => {
    if (!text.trim() || loading) return;

    const userMsg: AIChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);
    setActiveToolTraces(['Consulting deterministic sponsorship engine via Groq API...']);

    try {
      const historyPayload = messages.map((m) => ({
        role: m.role,
        content: m.content
      }));

      const res = await api.post('/agent/chat', {
        message: text,
        history: historyPayload
      }, { timeout: 120000 });

      const data = res.data;
      const toolNames = data.tool_calls?.map((t: any) => t.name) || [];
      if (toolNames.length > 0) {
        setActiveToolTraces(toolNames.map((n: string) => `Executed tool: ${n}()`));
      }

      const assistantMsg: AIChatMessage = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: data.content || 'Analysis completed.',
        tool_calls: data.tool_calls,
        proposed_actions: data.proposed_actions || [],
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err: any) {
      console.error('AI chat failed:', err);
      const errMsg = err?.response?.data?.detail || err?.message || 'Connection interrupted';
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          content: 
            `**Notice:** ${errMsg}.\n\nThe deterministic database and dashboard remain operational. Please retry your query.`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setLoading(false);
      setActiveToolTraces([]);
    }
  };

  const handleActionResolved = (approved: boolean, msg: string) => {
    setMessages((prev) => [
      ...prev,
      {
        id: `sys-${Date.now()}`,
        role: 'assistant',
        content: msg,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/40 backdrop-blur-xs flex justify-end">
      <div className="w-full max-w-3xl bg-white border-l border-slate-200 h-full flex flex-col justify-between shadow-2xl animate-in slide-in-from-right duration-200">
        
        {/* ============================================================ */}
        {/* CHATBOT HEADER */}
        {/* ============================================================ */}
        <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between bg-white sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-orange-50 border border-orange-200 flex items-center justify-center text-twisty-coral shadow-2xs">
              <Bot className="w-5 h-5 text-twisty-coral" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-slate-900 text-base">SPONSORIQ AI Copilot</h3>
                <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center gap-1 font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse" />
                  Groq Active
                </span>
              </div>
              <p className="text-[11px] text-slate-500 font-medium">
                14 Deterministic Backend Tools • Fugacity 2026 Strategy Engine
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={handleResetChat}
              title="Reset conversation"
              className="p-2 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              title="Close chat"
              className="p-2 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* ============================================================ */}
        {/* MESSAGES STREAM */}
        {/* ============================================================ */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 font-sans bg-[#F8FAFC]">
          {messages.map((m) => {
            const isUser = m.role === 'user';
            const isCopied = copiedId === m.id;

            return (
              <div
                key={m.id}
                className={`flex gap-3 group ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                {!isUser && (
                  <div className="w-8 h-8 rounded-full bg-orange-50 border border-orange-200 flex items-center justify-center text-twisty-coral shrink-0 mt-1 shadow-2xs">
                    <Bot className="w-4 h-4" />
                  </div>
                )}

                <div className="max-w-[90%] sm:max-w-[85%] space-y-2">
                  {/* Bubble Container */}
                  <div
                    className={`p-4 sm:p-5 rounded-[22px] border transition-all ${
                      isUser
                        ? 'bg-twisty-coral text-white border-transparent shadow-twisty-card rounded-tr-xs'
                        : 'bg-white border-slate-200/90 text-slate-800 shadow-twisty-card rounded-tl-xs'
                    }`}
                  >
                    {/* Header Strip for Assistant Message */}
                    {!isUser && (
                      <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100 text-[10px] font-mono text-slate-400">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-slate-900">SPONSORIQ Analyst</span>
                          <span>•</span>
                          <span>{m.timestamp}</span>
                        </div>

                        {/* Quick Copy Button */}
                        <button
                          onClick={() => handleCopy(m.id, m.content)}
                          className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 text-slate-400 hover:text-slate-700"
                          title="Copy response"
                        >
                          {isCopied ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-600" />
                              <span className="text-[10px] text-emerald-600">Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              <span className="text-[10px]">Copy</span>
                            </>
                          )}
                        </button>
                      </div>
                    )}

                    {/* Tool Execution Badge Strip */}
                    {!isUser && m.tool_calls && m.tool_calls.length > 0 && (
                      <div className="mb-3 p-2 rounded-xl bg-slate-50 border border-slate-200 text-[10px] font-mono text-slate-600 flex flex-wrap items-center gap-1.5">
                        <span className="text-slate-400 font-semibold">Deterministic Tools:</span>
                        {m.tool_calls.map((t, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-0.5 rounded-full bg-white border border-slate-200 text-twisty-coral font-bold shadow-2xs"
                          >
                            {t.name}()
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Rich Markdown Output */}
                    <div className={isUser ? 'text-white font-medium' : ''}>
                      <MarkdownRenderer content={m.content} />
                    </div>
                  </div>

                  {/* Render Proposed Action Cards if any */}
                  {m.proposed_actions && m.proposed_actions.map((action, idx) => (
                    <ActionApprovalCard
                      key={idx}
                      action={action}
                      onActionResolved={handleActionResolved}
                    />
                  ))}

                  {/* Timestamp for user message */}
                  {isUser && (
                    <div className="text-[10px] font-mono text-slate-400 text-right px-1">
                      {m.timestamp}
                    </div>
                  )}
                </div>

                {isUser && (
                  <div className="w-8 h-8 rounded-full bg-twisty-coral flex items-center justify-center text-white shrink-0 mt-1 shadow-2xs">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </div>
            );
          })}

          {/* Live Loading / Tool Trace Indicator */}
          {loading && (
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center text-twisty-coral shrink-0 shadow-2xs">
                <Clock className="w-4 h-4 animate-spin" />
              </div>
              <div className="p-4 rounded-[20px] bg-white border border-slate-200 text-xs font-mono text-slate-700 flex items-center gap-3 shadow-sm">
                <div className="flex gap-1">
                  <span className="w-2 h-2 rounded-full bg-twisty-coral animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-2 h-2 rounded-full bg-twisty-coral animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-2 h-2 rounded-full bg-twisty-coral animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
                <span className="text-slate-600">
                  {activeToolTraces[0] || 'Consulting deterministic sponsorship engine via Groq...'}
                </span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* ============================================================ */}
        {/* SUGGESTED STRATEGIC QUERIES STRIP */}
        {/* ============================================================ */}
        <div className="p-3 border-t border-slate-100 bg-white">
          <div className="flex items-center gap-1.5 text-[10px] font-mono text-slate-400 mb-1.5 px-1 font-semibold">
            <Wand2 className="w-3 h-3 text-twisty-coral" />
            <span>Suggested Strategic Queries:</span>
          </div>
          <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {suggestedPrompts.map((p, idx) => (
              <button
                key={idx}
                onClick={() => sendMessage(p)}
                disabled={loading}
                className="px-3 py-1.5 rounded-full bg-slate-50 hover:bg-slate-100 border border-slate-200 text-[11px] text-slate-700 whitespace-nowrap transition-all flex items-center gap-1 font-medium shadow-2xs"
              >
                <span>{p}</span>
                <ChevronRight className="w-3 h-3 text-slate-400" />
              </button>
            ))}
          </div>
        </div>

        {/* ============================================================ */}
        {/* INPUT PROMPT BAR */}
        {/* ============================================================ */}
        <div className="p-3.5 sm:p-4 border-t border-slate-100 bg-white flex items-center gap-2">
          <input
            ref={inputRef}
            type="text"
            placeholder="Ask Groq AI Copilot (e.g. Which 10 brands should we prioritize this week?)..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                sendMessage(input);
              }
            }}
            disabled={loading}
            className="flex-1 bg-[#F1F5F9] border border-slate-200 rounded-full px-4 py-2.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-twisty-coral focus:bg-white transition-all font-sans"
          />

          <button
            onClick={() => sendMessage(input)}
            disabled={loading || !input.trim()}
            className="px-5 py-2.5 rounded-full bg-twisty-coral hover:bg-[#d4481d] text-white font-semibold text-xs disabled:opacity-40 disabled:cursor-not-allowed shadow-sm transition-all flex items-center gap-1.5"
          >
            <span>Send</span>
            <Send className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};