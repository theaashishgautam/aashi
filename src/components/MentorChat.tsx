import React, { useEffect, useRef, useState } from 'react';
import { Send, Sparkles, Check, Trash2, Bot, User, PlusCircle } from 'lucide-react';
import { AashiState, MentorMessage } from '../types';

interface Props {
  state: AashiState;
  sending: boolean;
  onSendMessage: (prompt: string) => Promise<void>;
  onApplySuggestedTasks: (messageId: string) => void;
  onClearChat: () => void;
}

const QUICK_PROMPTS = [
  'Give me my strict 6:00 AM morning briefing for today.',
  'Audit my progress and call out where I am slacking.',
  'NCC / College is packed today — give me a 90-min Minimum Viable Day.',
  'Give me a 5-question quick AFCAT/CDS GK & English drill.',
  'Design my next 7 days of DSA basics + placement project milestones.',
];

function renderFormattedText(text: string): React.ReactNode {
  // Lightweight safe bold + newline formatter
  return text.split('\n').map((line, i) => {
    const parts = line.split(/(\*\*.*?\*\*)/g);
    return (
      <div key={i} className={line.trim() === '' ? 'h-2' : 'leading-relaxed'}>
        {parts.map((part, j) => {
          if (part.startsWith('**') && part.endsWith('**')) {
            return (
              <strong key={j} className="font-semibold text-white">
                {part.slice(2, -2)}
              </strong>
            );
          }
          return <React.Fragment key={j}>{part}</React.Fragment>;
        })}
      </div>
    );
  });
}

export const MentorChat: React.FC<Props> = ({
  state,
  sending,
  onSendMessage,
  onApplySuggestedTasks,
  onClearChat,
}) => {
  const [input, setInput] = useState('');
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [state.messages.length, sending]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || sending) return;
    setInput('');
    await onSendMessage(trimmed);
  };

  return (
    <div className="flex h-[calc(100vh-8.5rem)] md:h-[calc(100vh-5rem)] flex-col rounded-2xl border border-slate-800/90 bg-[#0c1220] overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3.5 bg-slate-950/60">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500/25 to-blue-600/25 border border-cyan-500/30 text-cyan-300">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold text-white">
                {state.settings.assistantName} AI Mentor
              </h2>
              <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] font-semibold uppercase text-cyan-300">
                {state.settings.mentorTone} mode
              </span>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                  state.settings.geminiApiKey
                    ? 'bg-emerald-500/15 text-emerald-300'
                    : 'bg-amber-500/15 text-amber-300'
                }`}
              >
                {state.settings.geminiApiKey ? 'Gemini Live' : 'Offline Fallback'}
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Knows your full 2027 roadmap, today&apos;s tasks, streak &amp; check-ins automatically.
            </p>
          </div>
        </div>

        <button
          onClick={onClearChat}
          className="rounded-lg border border-slate-800 px-2.5 py-1.5 text-xs text-slate-400 hover:text-rose-300 hover:border-rose-500/30 transition cursor-pointer inline-flex items-center gap-1"
        >
          <Trash2 className="w-3.5 h-3.5" /> Reset Chat
        </button>
      </div>

      {/* Quick Prompts */}
      <div className="flex gap-2 overflow-x-auto border-b border-slate-800/80 px-4 py-2.5 bg-slate-950/30">
        {QUICK_PROMPTS.map((qp) => (
          <button
            key={qp}
            disabled={sending}
            onClick={() => onSendMessage(qp)}
            className="shrink-0 rounded-full border border-slate-800 bg-slate-900/90 px-3 py-1 text-[11px] text-slate-300 hover:border-cyan-500/40 hover:text-cyan-200 transition cursor-pointer disabled:opacity-50"
          >
            {qp}
          </button>
        ))}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {state.messages.map((msg: MentorMessage) => {
          const isUser = msg.role === 'user';
          return (
            <div
              key={msg.id}
              className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
            >
              {!isUser && (
                <div className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-cyan-500/15 border border-cyan-500/30 text-cyan-300">
                  <Sparkles className="w-3.5 h-3.5" />
                </div>
              )}

              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm ${
                  isUser
                    ? 'bg-cyan-500/20 border border-cyan-500/30 text-slate-100'
                    : 'bg-slate-900/90 border border-slate-800 text-slate-200'
                }`}
              >
                {renderFormattedText(msg.content)}

                {/* Actionable Suggested Tasks */}
                {msg.suggestedTasks && msg.suggestedTasks.length > 0 && (
                  <div className="mt-3 rounded-xl border border-cyan-500/30 bg-slate-950/80 p-3">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-semibold text-cyan-300">
                        Actionable Plan ({msg.suggestedTasks.length} tasks)
                      </span>
                      <button
                        disabled={msg.tasksApplied}
                        onClick={() => onApplySuggestedTasks(msg.id)}
                        className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition cursor-pointer ${
                          msg.tasksApplied
                            ? 'bg-emerald-500/20 text-emerald-300 cursor-default'
                            : 'bg-cyan-500 text-slate-950 hover:bg-cyan-400'
                        }`}
                      >
                        {msg.tasksApplied ? (
                          <>
                            <Check className="w-3.5 h-3.5" /> Added to Today
                          </>
                        ) : (
                          <>
                            <PlusCircle className="w-3.5 h-3.5" /> Apply to Command Centre
                          </>
                        )}
                      </button>
                    </div>
                    <ul className="space-y-1 text-xs text-slate-300">
                      {msg.suggestedTasks.map((t, idx) => (
                        <li key={idx} className="flex items-center justify-between gap-2">
                          <span>• {t.title}</span>
                          <span className="shrink-0 text-[10px] text-slate-400">
                            {t.durationMins}m
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="mt-1.5 text-[10px] text-slate-500">
                  {new Date(msg.timestamp).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </div>
              </div>

              {isUser && (
                <div className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-800 text-slate-300">
                  <User className="w-3.5 h-3.5" />
                </div>
              )}
            </div>
          );
        })}

        {sending && (
          <div className="flex items-center gap-2 text-xs text-cyan-300 pl-10">
            <span className="h-2 w-2 rounded-full bg-cyan-400 animate-ping" />
            aashi is evaluating your mission status...
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* Input */}
      <form
        onSubmit={handleSubmit}
        className="border-t border-slate-800 bg-slate-950/80 p-3 flex gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Tell aashi what you finished, where you're stuck, or ask for a replan..."
          className="flex-1 rounded-xl border border-slate-700/80 bg-slate-900 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
        />
        <button
          type="submit"
          disabled={sending || !input.trim()}
          className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-500 px-4 py-2.5 text-xs font-semibold text-slate-950 hover:bg-cyan-400 disabled:opacity-40 transition cursor-pointer"
        >
          <Send className="w-4 h-4" />
          Send
        </button>
      </form>
    </div>
  );
};
