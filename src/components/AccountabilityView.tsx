import React, { useMemo, useState } from 'react';
import { CheckCircle2, Flame, Sparkles, TrendingUp } from 'lucide-react';
import { AashiState, DailyCheckIn } from '../types';
import { getTodayISO } from '../data/seedData';

interface Props {
  state: AashiState;
  onAddCheckIn: (input: Omit<DailyCheckIn, 'id' | 'createdAt'>) => void;
  onTriggerMentorAudit: (prompt: string) => void;
}

export const AccountabilityView: React.FC<Props> = ({
  state,
  onAddCheckIn,
  onTriggerMentorAudit,
}) => {
  const today = getTodayISO();
  const todayTasks = useMemo(
    () => state.tasks.filter((t) => t.date === today),
    [state.tasks, today]
  );

  const plannedCount = todayTasks.length;
  const completedCount = todayTasks.filter((t) => t.completed).length;
  const completionRate = plannedCount
    ? Math.round((completedCount / plannedCount) * 100)
    : 0;
  const studyMinutes = todayTasks
    .filter((t) => t.completed)
    .reduce((acc, t) => acc + t.durationMins, 0);

  const [mood, setMood] = useState<DailyCheckIn['mood']>('steady');
  const [wins, setWins] = useState('');
  const [blockers, setBlockers] = useState('');
  const [savedBanner, setSavedBanner] = useState(false);

  const avgWeeklyRate = useMemo(() => {
    const recent = state.checkins.slice(0, 7);
    if (!recent.length) return completionRate;
    return Math.round(
      recent.reduce((acc, c) => acc + c.completionRate, 0) / recent.length
    );
  }, [state.checkins, completionRate]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onAddCheckIn({
      date: today,
      plannedCount,
      completedCount,
      completionRate,
      studyMinutes,
      mood,
      wins: wins.trim() || 'Completed scheduled blocks.',
      blockers: blockers.trim() || 'None reported.',
    });
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 3000);
  };

  return (
    <div className="space-y-6 pb-10">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Strict Accountability Log</h1>
          <p className="text-xs text-slate-400">
            Measure real execution — Planned vs. Completed, honest blockers, and weekly truth reviews.
          </p>
        </div>

        <button
          onClick={() =>
            onTriggerMentorAudit(
              'Generate my Sunday Brutal Truth Weekly Review: analyze my completion %, streak, weakest pillar between Placements and AFCAT/CDS, and tell me exactly what changes next week.'
            )
          }
          className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-400 transition cursor-pointer"
        >
          <Sparkles className="w-4 h-4" />
          Run Weekly Brutal Truth Review
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-800 bg-[#0c1220] p-4">
          <div className="text-xs text-slate-400">Today&apos;s Execution</div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-cyan-300">{completionRate}%</span>
            <span className="text-xs text-slate-400">
              ({completedCount}/{plannedCount} tasks · {(studyMinutes / 60).toFixed(1)}h)
            </span>
          </div>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-[#0c1220] p-4">
          <div className="text-xs text-slate-400">7-Day Average</div>
          <div className="mt-1 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-emerald-400" />
            <span className="text-2xl font-bold text-emerald-300">{avgWeeklyRate}%</span>
          </div>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-[#0c1220] p-4">
          <div className="text-xs text-slate-400">Current Streak (≥60% days)</div>
          <div className="mt-1 flex items-center gap-2">
            <Flame className="w-5 h-5 text-amber-400" />
            <span className="text-2xl font-bold text-amber-300">{state.streakDays} days</span>
          </div>
        </div>
      </div>

      {/* Evening Check-In Form */}
      <form
        onSubmit={handleSave}
        className="rounded-2xl border border-slate-800 bg-[#0c1220] p-5 space-y-4"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-white">
            Evening Check-In ({today})
          </h2>
          {savedBanner && (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-300">
              <CheckCircle2 className="w-4 h-4" /> Logged!
            </span>
          )}
        </div>

        <div>
          <label className="block text-xs text-slate-400 mb-2">Execution State</label>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {[
              { id: 'locked_in', label: 'Locked In' },
              { id: 'steady', label: 'Steady' },
              { id: 'tired', label: 'NCC / Exam Drained' },
              { id: 'slacked', label: 'Procrastinated' },
            ].map((opt) => (
              <button
                type="button"
                key={opt.id}
                onClick={() => setMood(opt.id as DailyCheckIn['mood'])}
                className={`rounded-xl border px-3 py-2 text-xs font-medium transition cursor-pointer ${
                  mood === opt.id
                    ? 'border-cyan-500 bg-cyan-500/20 text-cyan-200'
                    : 'border-slate-800 bg-slate-950 text-slate-400 hover:border-slate-700'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <div>
            <label className="block text-xs text-slate-400 mb-1.5">
              What actually got done today?
            </label>
            <textarea
              rows={3}
              value={wins}
              onChange={(e) => setWins(e.target.value)}
              placeholder="e.g., Solved 3 array problems cleanly, revised 20 pages of English grammar..."
              className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-xs text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1.5">
              Honest blocker / what wasted your time?
            </label>
            <textarea
              rows={3}
              value={blockers}
              onChange={(e) => setBlockers(e.target.value)}
              placeholder="e.g., Scrolled phone for 1 hr after NCC parade, avoided project setup..."
              className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-xs text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="submit"
            className="rounded-xl bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400 transition cursor-pointer"
          >
            Save Today&apos;s Check-In
          </button>
          <button
            type="button"
            onClick={() => {
              onAddCheckIn({
                date: today,
                plannedCount,
                completedCount,
                completionRate,
                studyMinutes,
                mood,
                wins: wins.trim() || 'Completed scheduled blocks.',
                blockers: blockers.trim() || 'None reported.',
              });
              onTriggerMentorAudit(
                `Evening Check-In logged for ${today}: ${completedCount}/${plannedCount} (${completionRate}%), mood=${mood}. Wins: "${wins || 'none'}". Blockers: "${blockers || 'none'}". Give me your strict verdict and adjust tomorrow's 6:00 AM plan.`
              );
            }}
            className="rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-4 py-2 text-xs font-semibold text-cyan-300 hover:bg-cyan-500/20 transition cursor-pointer"
          >
            Save &amp; Get Strict aashi Verdict →
          </button>
        </div>
      </form>

      {/* Check-In History */}
      <div className="rounded-2xl border border-slate-800 bg-[#0c1220] p-5">
        <h2 className="text-sm font-semibold text-white mb-3">Check-In History</h2>
        {state.checkins.length === 0 ? (
          <p className="text-xs text-slate-500">
            No check-ins logged yet. Log tonight&apos;s execution above to start building your consistency record.
          </p>
        ) : (
          <div className="space-y-2.5">
            {state.checkins.map((ci) => (
              <div
                key={ci.id}
                className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5 flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-white">{ci.date}</span>
                    <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] uppercase text-slate-300">
                      {ci.mood.replace('_', ' ')}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-300">
                    <span className="text-emerald-400">Wins:</span> {ci.wins}
                  </p>
                  <p className="text-xs text-slate-400">
                    <span className="text-amber-400">Blockers:</span> {ci.blockers}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <div
                    className={`text-lg font-bold font-mono ${
                      ci.completionRate >= 75
                        ? 'text-emerald-400'
                        : ci.completionRate >= 50
                          ? 'text-amber-400'
                          : 'text-rose-400'
                    }`}
                  >
                    {ci.completionRate}%
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {ci.completedCount}/{ci.plannedCount} tasks
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
