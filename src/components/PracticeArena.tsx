import React, { useEffect, useMemo, useState } from 'react';
import {
  Mic,
  PenTool,
  HelpCircle,
  Play,
  Pause,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Sparkles,
  Eye,
  EyeOff,
} from 'lucide-react';
import { AashiState } from '../types';
import { LECTURETTE_BANK, WRITING_PROMPTS } from '../data/examVault';
import { EXAM_MCQ_BANK } from '../data/examMcqs';
import { fireNativeNotification } from '../services/nativeBridge';

interface Props {
  state: AashiState;
  onRecordMcq: (mcqId: string, isCorrect: boolean) => void;
  onAskMentor: (prompt: string) => void;
}

type PracticeMode = 'lecturette' | 'mcqs' | 'writing';

export const PracticeArena: React.FC<Props> = ({ state, onRecordMcq, onAskMentor }) => {
  const activeModes = state.settings.activeExamModes || ['cds', 'afcat'];
  const [tab, setTab] = useState<PracticeMode>('lecturette');

  // --- SSB 3-Minute Lecturette State ---
  const [selectedLecIdx, setSelectedLecIdx] = useState(0);
  const [lecSeconds, setLecSeconds] = useState(180);
  const [lecRunning, setLecRunning] = useState(false);
  const [showBlueprint, setShowBlueprint] = useState(true);

  const currentLec = LECTURETTE_BANK[selectedLecIdx % LECTURETTE_BANK.length];

  useEffect(() => {
    if (!lecRunning) return;
    const id = window.setInterval(() => {
      setLecSeconds((s) => {
        if (s === 31) {
          fireNativeNotification(
            'aashi — SSB Lecturette Warning Bell',
            '2 minutes 30 seconds elapsed — wrap up with your strong conclusion!'
          );
        }
        if (s <= 1) {
          setLecRunning(false);
          fireNativeNotification('aashi — Time Up (3:00)', 'Lecturette complete! Reflect on clarity and eye contact.');
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [lecRunning]);

  // --- MCQ Drill State ---
  const [showAllMcqs, setShowAllMcqs] = useState(false);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});

  const visibleMcqs = useMemo(() => {
    if (showAllMcqs) return EXAM_MCQ_BANK;
    const filtered = EXAM_MCQ_BANK.filter((q) =>
      q.examModes.some((m) => activeModes.includes(m))
    );
    return filtered.length ? filtered : EXAM_MCQ_BANK;
  }, [activeModes, showAllMcqs]);

  // --- CAPF / UPSC Writing Desk State ---
  const [selectedPromptIdx, setSelectedPromptIdx] = useState(0);
  const [essayDraft, setEssayDraft] = useState('');
  const [writeSeconds, setWriteSeconds] = useState(15 * 60);
  const [writeRunning, setWriteRunning] = useState(false);

  const currentPrompt = WRITING_PROMPTS[selectedPromptIdx % WRITING_PROMPTS.length];
  const wordCount = essayDraft.trim() ? essayDraft.trim().split(/\s+/).length : 0;

  useEffect(() => {
    if (!writeRunning) return;
    const id = window.setInterval(() => {
      setWriteSeconds((s) => {
        if (s <= 1) {
          setWriteRunning(false);
          fireNativeNotification('aashi — Writing Timer Done', '15 minutes up! Submit your answer to aashi for strict grading.');
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [writeRunning]);

  const fmt = (sec: number) =>
    `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;

  return (
    <div className="space-y-5 pb-10">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Practice &amp; Simulation Arena</h1>
          <p className="text-xs text-slate-400">
            Daily 3-min SSB/AFSB Lecturettes, exam-filtered MCQs, and CAPF/UPSC Paper-II timed writing desk.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { id: 'lecturette', label: 'SSB 3-Min Lecturette', icon: Mic },
            { id: 'mcqs', label: `Daily MCQs (${state.correctMcqCount}/${state.completedMcqIds.length})`, icon: HelpCircle },
            { id: 'writing', label: 'CAPF / UPSC Writing', icon: PenTool },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id as PracticeMode)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
                  tab === t.id
                    ? 'bg-cyan-500 text-slate-950'
                    : 'border border-slate-800 bg-[#0c1220] text-slate-300 hover:border-slate-700'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* MODE 1: SSB / AFSB 3-MINUTE LECTURETTE TRAINER */}
      {tab === 'lecturette' && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {/* Topic Selector */}
          <div className="rounded-2xl border border-slate-800 bg-[#0c1220] p-4 space-y-2">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
              SSB / AFSB High-Frequency Topics
            </div>
            {LECTURETTE_BANK.map((topic, idx) => (
              <button
                key={topic.id}
                onClick={() => {
                  setSelectedLecIdx(idx);
                  setLecRunning(false);
                  setLecSeconds(180);
                }}
                className={`w-full text-left rounded-xl border p-3 transition cursor-pointer ${
                  idx === selectedLecIdx
                    ? 'border-cyan-500/50 bg-cyan-500/10 text-white'
                    : 'border-slate-800 bg-slate-950/60 text-slate-300 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold">{topic.title}</span>
                  <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-amber-300">
                    {topic.tier}
                  </span>
                </div>
              </button>
            ))}
            <button
              onClick={() =>
                onAskMentor(
                  `Give me a brand-new trending SSB/AFSB Lecturette topic for ${activeModes
                    .map((m) => m.toUpperCase())
                    .join('/')} with Opening Hook, 3 Core Points, India/Defence Angle, and Conclusion.`
                )
              }
              className="w-full mt-2 inline-flex items-center justify-center gap-1.5 rounded-xl border border-cyan-500/30 bg-cyan-500/10 py-2 text-xs font-semibold text-cyan-300 hover:bg-cyan-500/20 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" /> Generate New AI Lecturette
            </button>
          </div>

          {/* Live 3-Min Podium + Blueprint */}
          <div className="lg:col-span-2 rounded-2xl border border-slate-800 bg-[#0c1220] p-6 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <span className="rounded-md bg-amber-500/15 border border-amber-500/30 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
                  3-MINUTE SSB LECTURETTE PODIUM
                </span>
                <h2 className="mt-2 text-lg font-bold text-white">{currentLec.title}</h2>
              </div>

              <div className="text-right">
                <div
                  className={`font-mono text-4xl font-bold ${
                    lecSeconds <= 30 ? 'text-amber-400 animate-pulse' : 'text-cyan-300'
                  }`}
                >
                  {fmt(lecSeconds)}
                </div>
                <div className="text-[11px] text-slate-400">
                  {lecSeconds <= 30 && lecSeconds > 0
                    ? '2:30 BELL — CONCLUDE NOW!'
                    : 'Warning bell fires at 00:30 left'}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setLecRunning((r) => !r)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400 cursor-pointer"
              >
                {lecRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {lecRunning ? 'Pause Speech' : 'Start 3-Min Speech'}
              </button>
              <button
                onClick={() => {
                  setLecRunning(false);
                  setLecSeconds(180);
                }}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-300 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset 3:00
              </button>
              <button
                onClick={() => setShowBlueprint((b) => !b)}
                className="ml-auto inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-300 cursor-pointer"
              >
                {showBlueprint ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                {showBlueprint ? 'Hide Hints (Real Test Mode)' : 'Show Speech Blueprint'}
              </button>
            </div>

            {showBlueprint ? (
              <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-950/70 p-4 text-xs">
                <div>
                  <span className="font-semibold text-cyan-300">1. Opening Hook (0:00–0:30):</span>
                  <p className="mt-1 text-slate-200">{currentLec.openingHook}</p>
                </div>
                <div>
                  <span className="font-semibold text-amber-300">2. Core Body Points (0:30–2:00):</span>
                  <ul className="mt-1 space-y-1 text-slate-300">
                    {currentLec.corePoints.map((pt, i) => (
                      <li key={i}>• {pt}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <span className="font-semibold text-emerald-300">3. India / Defence Context (2:00–2:30):</span>
                  <p className="mt-1 text-slate-200">{currentLec.indiaAngle}</p>
                </div>
                <div>
                  <span className="font-semibold text-violet-300">4. Crisp Conclusion (2:30–3:00):</span>
                  <p className="mt-1 text-slate-200">{currentLec.conclusion}</p>
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-cyan-500/30 bg-slate-950/50 p-8 text-center text-xs text-slate-400">
                Real SSB Mode Active — Speak aloud for 3 minutes without looking at notes! Structure: Intro → 3 Facts → India Angle → Conclusion.
              </div>
            )}
          </div>
        </div>
      )}

      {/* MODE 2: DAILY EXAM MCQs */}
      {tab === 'mcqs' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-[#0c1220] px-4 py-3">
            <div className="text-xs text-slate-300">
              Showing questions for:{' '}
              <strong className="text-cyan-300">
                {showAllMcqs
                  ? 'All Exams'
                  : activeModes.map((m) => m.toUpperCase()).join(', ')}
              </strong>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setShowAllMcqs((s) => !s)}
                className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1 text-xs text-slate-300 cursor-pointer"
              >
                {showAllMcqs ? 'Filter to Active Modes' : 'Show All Exams'}
              </button>
              <button
                onClick={() =>
                  onAskMentor(
                    `Generate 5 fresh, authentic exam-level MCQs (with answers and brief explanations) strictly for my active modes: ${activeModes
                      .map((m) => m.toUpperCase())
                      .join(', ')}.`
                  )
                }
                className="inline-flex items-center gap-1 rounded-lg bg-cyan-500 px-3 py-1 text-xs font-semibold text-slate-950 hover:bg-cyan-400 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" /> Generate 5 Fresh AI MCQs
              </button>
            </div>
          </div>

          <div className="space-y-3.5">
            {visibleMcqs.map((q, idx) => {
              const picked = selectedAnswers[q.id];
              const answered = picked !== undefined;
              return (
                <div
                  key={q.id}
                  className="rounded-2xl border border-slate-800 bg-[#0c1220] p-5 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded bg-cyan-500/15 border border-cyan-500/30 px-2 py-0.5 text-[10px] font-semibold text-cyan-300">
                      Q{idx + 1} · {q.subject}
                    </span>
                    <div className="flex gap-1">
                      {q.examModes.map((m) => (
                        <span
                          key={m}
                          className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] uppercase text-slate-400"
                        >
                          {m}
                        </span>
                      ))}
                    </div>
                  </div>

                  <p className="text-sm font-medium text-white">{q.question}</p>

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {q.options.map((opt, optIdx) => {
                      const isCorrect = optIdx === q.correctIndex;
                      const isPicked = picked === optIdx;
                      let style =
                        'border-slate-800 bg-slate-950/70 text-slate-200 hover:border-cyan-500/40';
                      if (answered) {
                        if (isCorrect) {
                          style = 'border-emerald-500 bg-emerald-500/15 text-emerald-200';
                        } else if (isPicked && !isCorrect) {
                          style = 'border-rose-500 bg-rose-500/15 text-rose-200';
                        } else {
                          style = 'border-slate-800/60 bg-slate-950/40 text-slate-500';
                        }
                      }

                      return (
                        <button
                          key={optIdx}
                          disabled={answered}
                          onClick={() => {
                            setSelectedAnswers((prev) => ({ ...prev, [q.id]: optIdx }));
                            onRecordMcq(q.id, optIdx === q.correctIndex);
                          }}
                          className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs transition cursor-pointer ${style}`}
                        >
                          <span>
                            <strong className="mr-1.5">{String.fromCharCode(65 + optIdx)}.</strong>
                            {opt}
                          </span>
                          {answered && isCorrect && (
                            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                          )}
                          {answered && isPicked && !isCorrect && (
                            <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {answered && (
                    <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3 text-xs text-slate-300">
                      <strong className="text-cyan-300">Explanation:</strong> {q.explanation}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* MODE 3: CAPF PAPER-II & UPSC MAINS WRITING DESK */}
      {tab === 'writing' && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          <div className="rounded-2xl border border-slate-800 bg-[#0c1220] p-4 space-y-2">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
              CAPF Paper-II &amp; UPSC Mains Prompts
            </div>
            {WRITING_PROMPTS.map((wp, idx) => (
              <button
                key={wp.id}
                onClick={() => {
                  setSelectedPromptIdx(idx);
                  setWriteRunning(false);
                  setWriteSeconds(15 * 60);
                }}
                className={`w-full text-left rounded-xl border p-3 transition cursor-pointer ${
                  idx === selectedPromptIdx
                    ? 'border-indigo-500/50 bg-indigo-500/15 text-white'
                    : 'border-slate-800 bg-slate-950/60 text-slate-300 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center gap-1.5 mb-1">
                  <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-emerald-300">
                    {wp.exam}
                  </span>
                  <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-cyan-300">
                    {wp.type}
                  </span>
                </div>
                <div className="text-xs font-medium">{wp.title}</div>
              </button>
            ))}
          </div>

          <div className="lg:col-span-2 rounded-2xl border border-slate-800 bg-[#0c1220] p-5 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <span className="rounded bg-indigo-500/15 border border-indigo-500/30 px-2 py-0.5 text-[10px] font-semibold text-indigo-300">
                  {currentPrompt.exam} · {currentPrompt.type}
                </span>
                <h2 className="mt-1.5 text-base font-bold text-white">{currentPrompt.title}</h2>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xl font-bold text-cyan-300">
                  {fmt(writeSeconds)}
                </span>
                <button
                  onClick={() => setWriteRunning((r) => !r)}
                  className="rounded-lg bg-cyan-500 px-3 py-1.5 text-xs font-semibold text-slate-950 cursor-pointer"
                >
                  {writeRunning ? 'Pause' : 'Start 15m'}
                </button>
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3 text-xs text-slate-300 space-y-1">
              <div className="font-semibold text-amber-300 mb-1">Recommended Structure:</div>
              {currentPrompt.framework.map((line, i) => (
                <div key={i}>• {line}</div>
              ))}
            </div>

            <textarea
              rows={9}
              value={essayDraft}
              onChange={(e) => setEssayDraft(e.target.value)}
              placeholder="Write your structured answer, essay, counter-argument, or report here..."
              className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3.5 text-sm text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none leading-relaxed"
            />

            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs text-slate-400">Word count: {wordCount} words</span>
              <button
                disabled={!essayDraft.trim()}
                onClick={() =>
                  onAskMentor(
                    `Strictly evaluate my ${currentPrompt.exam} (${currentPrompt.type}) answer on "${currentPrompt.title}" out of 20 marks. Point out structural gaps, missing constitutional/security facts, and give an improved conclusion.\n\nMy Draft (${wordCount} words):\n${essayDraft}`
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400 disabled:opacity-40 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" /> Submit to aashi for Strict Evaluation
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
