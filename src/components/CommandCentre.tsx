import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Clock,
  Flame,
  Play,
  Pause,
  RotateCcw,
  Plus,
  Sparkles,
  Trash2,
  AlertTriangle,
  Target,
  Shield,
  GraduationCap,
  Code2,
} from 'lucide-react';
import { AashiState, DailyTask, PillarId, TaskPriority } from '../types';
import { getTodayISO, KEY_MILESTONES, TIMELINE_2027 } from '../data/seedData';
import { fireNativeNotification } from '../services/nativeBridge';

interface Props {
  state: AashiState;
  onAddTask: (input: {
    title: string;
    pillar: PillarId;
    priority: TaskPriority;
    durationMins: number;
    scheduledTime?: string;
  }) => void;
  onToggleTask: (id: string) => void;
  onDeleteTask: (id: string) => void;
  onQuickMentorPrompt: (prompt: string) => void;
}

const PILLAR_META: Record<
  PillarId,
  { label: string; short: string; color: string; bg: string; icon: React.ReactNode }
> = {
  placement: {
    label: 'Placement (P1)',
    short: 'PLACEMENT P1',
    color: 'text-cyan-300',
    bg: 'bg-cyan-500/15 border-cyan-500/30 text-cyan-300',
    icon: <Code2 className="w-3.5 h-3.5" />,
  },
  defence: {
    label: 'AFCAT / CDS (P2)',
    short: 'DEFENCE P2',
    color: 'text-amber-300',
    bg: 'bg-amber-500/15 border-amber-500/30 text-amber-300',
    icon: <Shield className="w-3.5 h-3.5" />,
  },
  college_ncc: {
    label: 'College & NCC',
    short: 'COLLEGE / NCC',
    color: 'text-violet-300',
    bg: 'bg-violet-500/15 border-violet-500/30 text-violet-300',
    icon: <GraduationCap className="w-3.5 h-3.5" />,
  },
};

function daysUntil(dateStr: string): number {
  const target = new Date(`${dateStr}T00:00:00`);
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

function getGreeting(name: string): string {
  const h = new Date().getHours();
  if (h < 12) return `Good morning, ${name}`;
  if (h < 17) return `Afternoon execution, ${name}`;
  return `Evening lock-in, ${name}`;
}

export const CommandCentre: React.FC<Props> = ({
  state,
  onAddTask,
  onToggleTask,
  onDeleteTask,
  onQuickMentorPrompt,
}) => {
  const today = getTodayISO();
  const todayTasks = useMemo(
    () => state.tasks.filter((t) => t.date === today),
    [state.tasks, today]
  );

  const completedCount = todayTasks.filter((t) => t.completed).length;
  const completionPct = todayTasks.length
    ? Math.round((completedCount / todayTasks.length) * 100)
    : 0;
  const plannedMinutes = todayTasks.reduce((acc, t) => acc + t.durationMins, 0);
  const completedMinutes = todayTasks
    .filter((t) => t.completed)
    .reduce((acc, t) => acc + t.durationMins, 0);

  // Quick Add Task Form
  const [title, setTitle] = useState('');
  const [pillar, setPillar] = useState<PillarId>('placement');
  const [priority, setPriority] = useState<TaskPriority>('non_negotiable');
  const [durationMins, setDurationMins] = useState(45);

  // Focus Timer State
  const [focusTaskId, setFocusTaskId] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(45 * 60);
  const [timerRunning, setTimerRunning] = useState(false);

  const activeFocusTask: DailyTask | undefined = todayTasks.find(
    (t) => t.id === focusTaskId
  ) || todayTasks.find((t) => !t.completed);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          fireNativeNotification(
            'aashi — Focus Block Complete',
            activeFocusTask
              ? `Block finished: "${activeFocusTask.title}". Mark it complete or log your blocker.`
              : 'Focus block finished. Log your progress now.'
          );
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, activeFocusTask]);

  const selectFocusTask = (task: DailyTask) => {
    setFocusTaskId(task.id);
    setSecondsLeft(task.durationMins * 60);
    setTimerRunning(false);
  };

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const currentPhase = useMemo(() => {
    const now = new Date();
    const m = now.getMonth() + 1;
    const y = now.getFullYear();
    return (
      TIMELINE_2027.find((p) => p.year === y && m >= p.startMonth && m <= p.endMonth) ||
      TIMELINE_2027[0]
    );
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddTask({
      title: title.trim(),
      pillar,
      priority,
      durationMins,
    });
    setTitle('');
  };

  return (
    <div className="space-y-5 pb-10">
      {/* Top Mission Banner */}
      <div className="rounded-2xl border border-slate-800/90 bg-gradient-to-br from-[#0e1628] via-[#0b1120] to-[#080d18] p-5 shadow-xl">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-widest text-cyan-400">
              <span className="h-2 w-2 rounded-full bg-cyan-400 animate-pulse" />
              Mission 2027 · {currentPhase.period}
            </div>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-white">
              {getGreeting(state.settings.userName)}
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              <span className="text-slate-200 font-medium">{currentPhase.title}:</span>{' '}
              {currentPhase.focus}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-xl border border-slate-800 bg-slate-900/70 px-4 py-2.5 text-center">
              <div className="flex items-center justify-center gap-1 text-amber-400 font-bold text-lg">
                <Flame className="w-4 h-4" />
                {state.streakDays}d
              </div>
              <div className="text-[11px] text-slate-400">Streak</div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900/70 px-4 py-2.5 text-center">
              <div className="text-cyan-300 font-bold text-lg">{completionPct}%</div>
              <div className="text-[11px] text-slate-400">
                {completedCount}/{todayTasks.length} Done
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900/70 px-4 py-2.5 text-center">
              <div className="text-emerald-300 font-bold text-lg">
                {(completedMinutes / 60).toFixed(1)}h
              </div>
              <div className="text-[11px] text-slate-400">
                of {(plannedMinutes / 60).toFixed(1)}h planned
              </div>
            </div>
          </div>
        </div>

        {/* Countdown Strip */}
        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {KEY_MILESTONES.map((ms) => {
            const d = daysUntil(ms.date);
            return (
              <div
                key={ms.id}
                className="rounded-xl border border-slate-800/80 bg-slate-950/60 px-3 py-2 flex items-center justify-between"
              >
                <div>
                  <div className="text-[11px] text-slate-400">{ms.label}</div>
                  <div className="text-xs font-semibold text-slate-200">{ms.date}</div>
                </div>
                <span className="rounded-lg bg-slate-800/90 px-2 py-1 text-xs font-bold text-cyan-300">
                  {d > 0 ? `${d}d` : d === 0 ? 'TODAY' : 'LIVE'}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Two-Column Grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Left 2 Columns: Today's Execution Queue */}
        <div className="lg:col-span-2 space-y-4">
          <div className="rounded-2xl border border-slate-800/90 bg-[#0c1220] p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <h2 className="text-base font-semibold text-white flex items-center gap-2">
                  <Target className="w-4 h-4 text-cyan-400" />
                  Today&apos;s Command Queue ({today})
                </h2>
                <p className="text-xs text-slate-400">
                  Budget: {state.settings.dailyStudyHours}h outside college &amp; NCC. Finish P1 before anything else.
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() =>
                    onQuickMentorPrompt(
                      'Give me my strict 6:00 AM morning briefing for today with exact top 3 priorities.'
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-3 py-1.5 text-xs font-medium text-cyan-300 hover:bg-cyan-500/20 transition cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  6 AM Briefing
                </button>
                <button
                  onClick={() =>
                    onQuickMentorPrompt(
                      'Run my strict evening accountability check-in right now based on what I completed vs skipped today.'
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-xs font-medium text-amber-300 hover:bg-amber-500/20 transition cursor-pointer"
                >
                  <AlertTriangle className="w-3.5 h-3.5" />
                  Evening Audit
                </button>
              </div>
            </div>

            {/* Quick Add Form */}
            <form onSubmit={handleSubmit} className="mb-4 flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Add an executable task (e.g., Solve 3 Sliding Window problems)..."
                className="flex-1 rounded-xl border border-slate-700/80 bg-slate-950/80 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
              />
              <div className="flex gap-2">
                <select
                  value={pillar}
                  onChange={(e) => setPillar(e.target.value as PillarId)}
                  className="rounded-xl border border-slate-700/80 bg-slate-950/80 px-2.5 py-2 text-xs text-slate-200 focus:border-cyan-500 focus:outline-none"
                >
                  <option value="placement">Placement P1</option>
                  <option value="defence">Defence P2</option>
                  <option value="college_ncc">College/NCC</option>
                </select>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as TaskPriority)}
                  className="rounded-xl border border-slate-700/80 bg-slate-950/80 px-2.5 py-2 text-xs text-slate-200 focus:border-cyan-500 focus:outline-none"
                >
                  <option value="non_negotiable">Non-Negotiable</option>
                  <option value="high">High</option>
                  <option value="normal">Normal</option>
                </select>
                <input
                  type="number"
                  min={10}
                  max={240}
                  step={5}
                  value={durationMins}
                  onChange={(e) => setDurationMins(Number(e.target.value) || 30)}
                  className="w-16 rounded-xl border border-slate-700/80 bg-slate-950/80 px-2 py-2 text-xs text-center text-slate-200 focus:border-cyan-500 focus:outline-none"
                  title="Duration in minutes"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 rounded-xl bg-cyan-500 px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400 transition cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Add
                </button>
              </div>
            </form>

            {/* Task Cards */}
            <div className="space-y-2.5">
              {todayTasks.length === 0 && (
                <div className="rounded-xl border border-dashed border-slate-800 p-6 text-center text-sm text-slate-500">
                  No tasks scheduled for today yet. Add one above or ask aashi for your daily plan.
                </div>
              )}

              {todayTasks.map((task) => {
                const meta = PILLAR_META[task.pillar];
                const isFocused = activeFocusTask?.id === task.id;
                return (
                  <div
                    key={task.id}
                    className={`group rounded-xl border p-3.5 transition ${
                      task.completed
                        ? 'border-slate-800/60 bg-slate-950/40 opacity-65'
                        : isFocused
                          ? 'border-cyan-500/45 bg-cyan-950/15'
                          : 'border-slate-800 bg-slate-950/70 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <button
                        onClick={() => onToggleTask(task.id)}
                        className="mt-0.5 text-slate-400 hover:text-cyan-400 transition cursor-pointer"
                        title="Toggle completion"
                      >
                        {task.completed ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                        ) : (
                          <Circle className="w-5 h-5" />
                        )}
                      </button>

                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[10px] font-semibold ${meta.bg}`}
                          >
                            {meta.icon}
                            {meta.short}
                          </span>
                          {task.priority === 'non_negotiable' && (
                            <span className="rounded-md bg-rose-500/15 border border-rose-500/30 px-1.5 py-0.5 text-[10px] font-semibold text-rose-300">
                              NON-NEGOTIABLE
                            </span>
                          )}
                          <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                            <Clock className="w-3 h-3" />
                            {task.durationMins}m
                            {task.scheduledTime ? ` · ${task.scheduledTime}` : ''}
                          </span>
                        </div>

                        <p
                          className={`mt-1 text-sm font-medium ${
                            task.completed ? 'line-through text-slate-500' : 'text-slate-100'
                          }`}
                        >
                          {task.title}
                        </p>
                        {task.notes && (
                          <p className="mt-0.5 text-xs text-slate-400">{task.notes}</p>
                        )}
                      </div>

                      <div className="flex items-center gap-1">
                        {!task.completed && (
                          <button
                            onClick={() => selectFocusTask(task)}
                            className="rounded-lg border border-slate-800 bg-slate-900 px-2 py-1 text-[11px] text-cyan-300 hover:border-cyan-500/40 cursor-pointer"
                            title="Load into Focus Timer"
                          >
                            Focus
                          </button>
                        )}
                        <button
                          onClick={() => onDeleteTask(task.id)}
                          className="rounded-lg p-1.5 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition cursor-pointer"
                          title="Delete task"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Live Focus Engine + Pillar Progress */}
        <div className="space-y-4">
          {/* Focus Block Timer */}
          <div className="rounded-2xl border border-slate-800/90 bg-[#0c1220] p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
                Active Focus Engine
              </span>
              <span className="text-[11px] text-slate-400">
                {timerRunning ? 'LOCKED IN' : 'STANDBY'}
              </span>
            </div>

            <div className="mt-3 text-center">
              <div className="font-mono text-5xl font-bold tracking-tight text-white">
                {formatTimer(secondsLeft)}
              </div>
              <p className="mt-2 line-clamp-2 text-xs text-slate-400 min-h-[2rem]">
                {activeFocusTask
                  ? activeFocusTask.title
                  : 'All tasks completed for today!'}
              </p>
            </div>

            <div className="mt-4 flex items-center justify-center gap-2">
              <button
                onClick={() => setTimerRunning((r) => !r)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition cursor-pointer ${
                  timerRunning
                    ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                    : 'bg-cyan-500 text-slate-950 hover:bg-cyan-400'
                }`}
              >
                {timerRunning ? (
                  <>
                    <Pause className="w-3.5 h-3.5" /> Pause
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" /> Start Block
                  </>
                )}
              </button>
              <button
                onClick={() => {
                  setTimerRunning(false);
                  setSecondsLeft((activeFocusTask?.durationMins || 45) * 60);
                }}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-300 hover:bg-slate-800 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset
              </button>
            </div>

            <div className="mt-3 flex justify-center gap-1.5">
              {[25, 45, 60, 75].map((mins) => (
                <button
                  key={mins}
                  onClick={() => {
                    setTimerRunning(false);
                    setSecondsLeft(mins * 60);
                  }}
                  className="rounded-lg border border-slate-800 bg-slate-950 px-2 py-1 text-[11px] text-slate-400 hover:border-cyan-500/40 hover:text-cyan-300 cursor-pointer"
                >
                  {mins}m
                </button>
              ))}
            </div>
          </div>

          {/* 3-Pillar Mission Readiness Snapshot */}
          <div className="rounded-2xl border border-slate-800/90 bg-[#0c1220] p-5 space-y-3.5">
            <h3 className="text-sm font-semibold text-white">2027 Mission Readiness</h3>
            {(['placement', 'defence', 'college_ncc'] as PillarId[]).map((pid) => {
              const items = state.roadmap.filter((r) => r.pillar === pid);
              const avg = items.length
                ? Math.round(items.reduce((a, b) => a + b.progress, 0) / items.length)
                : 0;
              const barColor =
                pid === 'placement'
                  ? 'bg-cyan-400'
                  : pid === 'defence'
                    ? 'bg-amber-400'
                    : 'bg-violet-400';

              return (
                <div key={pid}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-300 font-medium">
                      {PILLAR_META[pid].label}
                    </span>
                    <span className="text-slate-400 font-mono">{avg}%</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${barColor} transition-all duration-500`}
                      style={{ width: `${avg}%` }}
                    />
                  </div>
                </div>
              );
            })}

            <button
              onClick={() =>
                onQuickMentorPrompt(
                  'Today NCC / College is taking more time than expected. Give me a realistic Minimum Viable Day plan so I do not break my streak.'
                )
              }
              className="mt-2 w-full rounded-xl border border-slate-700/80 bg-slate-900/90 px-3 py-2 text-xs font-medium text-slate-200 hover:border-cyan-500/40 hover:text-cyan-300 transition cursor-pointer"
            >
              Busy NCC/Exam Day? Activate Minimum Viable Day →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
