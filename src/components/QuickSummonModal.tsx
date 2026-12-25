import React, { useEffect, useRef, useState } from 'react';
import { Sparkles, Plus, X, Zap, CheckCircle2 } from 'lucide-react';
import { AashiState, PillarId } from '../types';
import { getTodayISO } from '../data/seedData';

interface Props {
  open: boolean;
  state: AashiState;
  onClose: () => void;
  onQuickAddTask: (title: string, pillar: PillarId) => void;
  onToggleTask: (id: string) => void;
  onAskMentor: (prompt: string) => void;
}

export const QuickSummonModal: React.FC<Props> = ({
  open,
  state,
  onClose,
  onQuickAddTask,
  onToggleTask,
  onAskMentor,
}) => {
  const [query, setQuery] = useState('');
  const [mode, setMode] = useState<'ask' | 'task'>('ask');
  const [pillar, setPillar] = useState<PillarId>('placement');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 40);
    } else {
      setQuery('');
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const today = getTodayISO();
  const nextPending = state.tasks.filter((t) => t.date === today && !t.completed).slice(0, 3);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = query.trim();
    if (!val) return;
    if (mode === 'task') {
      onQuickAddTask(val, pillar);
      onClose();
    } else {
      onAskMentor(val);
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 backdrop-blur-sm pt-20 px-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-2xl border border-cyan-500/40 bg-[#0b1220] shadow-2xl shadow-cyan-950/50 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-cyan-400" />
            <span className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
              aashi Quick Summon
            </span>
            <kbd className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-mono text-slate-400">
              Ctrl+Shift+A
            </kbd>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-3">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setMode('ask')}
              className={`rounded-lg px-3 py-1 text-xs font-semibold cursor-pointer ${
                mode === 'ask'
                  ? 'bg-cyan-500 text-slate-950'
                  : 'bg-slate-900 text-slate-400 border border-slate-800'
              }`}
            >
              <Sparkles className="w-3 h-3 inline mr-1" />
              Ask aashi AI
            </button>
            <button
              type="button"
              onClick={() => setMode('task')}
              className={`rounded-lg px-3 py-1 text-xs font-semibold cursor-pointer ${
                mode === 'task'
                  ? 'bg-cyan-500 text-slate-950'
                  : 'bg-slate-900 text-slate-400 border border-slate-800'
              }`}
            >
              <Plus className="w-3 h-3 inline mr-1" />
              Quick Add Task
            </button>
            {mode === 'task' && (
              <select
                value={pillar}
                onChange={(e) => setPillar(e.target.value as PillarId)}
                className="ml-auto rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-slate-200"
              >
                <option value="placement">Placement P1</option>
                <option value="defence">Defence P2</option>
                <option value="college_ncc">College/NCC</option>
              </select>
            )}
          </div>

          <div className="flex gap-2">
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                mode === 'ask'
                  ? 'Command aashi (e.g., "Replan my evening, NCC ran late")...'
                  : 'Task title to drop into today...'
              }
              className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-xl bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400 cursor-pointer"
            >
              Run
            </button>
          </div>
        </form>

        {/* Instant Task Check-Off */}
        {nextPending.length > 0 && (
          <div className="border-t border-slate-800 bg-slate-950/60 px-4 py-3">
            <div className="text-[11px] font-medium uppercase tracking-wider text-slate-400 mb-2">
              Next Pending Today (Click to Mark Done)
            </div>
            <div className="space-y-1.5">
              {nextPending.map((t) => (
                <button
                  key={t.id}
                  onClick={() => onToggleTask(t.id)}
                  className="w-full flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-2 text-left text-xs text-slate-200 hover:border-emerald-500/40 hover:text-emerald-200 transition cursor-pointer"
                >
                  <span className="truncate pr-2">{t.title}</span>
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-slate-500" />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
