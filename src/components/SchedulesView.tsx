import React, { useState } from 'react';
import { Bell, BellRing, Plus, Trash2, Clock } from 'lucide-react';
import { AashiState, ReminderSchedule } from '../types';
import {
  detectRuntimePlatform,
  fireNativeNotification,
  requestNotificationPermission,
} from '../services/nativeBridge';

interface Props {
  state: AashiState;
  onToggleSchedule: (id: string) => void;
  onUpdateTime: (id: string, time: string) => void;
  onAddSchedule: (input: Omit<ReminderSchedule, 'id'>) => void;
  onDeleteSchedule: (id: string) => void;
}

const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const SchedulesView: React.FC<Props> = ({
  state,
  onToggleSchedule,
  onUpdateTime,
  onAddSchedule,
  onDeleteSchedule,
}) => {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [time, setTime] = useState('07:00');
  const [testStatus, setTestStatus] = useState('');
  const runtime = detectRuntimePlatform();

  const handleTestNotification = async () => {
    const granted = await requestNotificationPermission();
    if (!granted) {
      setTestStatus('Notification permission denied by OS/browser.');
      return;
    }
    const ok = await fireNativeNotification(
      'aashi — Always-Running Alert Test',
      'Native OS notifications are active. Your 6:00 AM briefing & accountability pings will reach you here.'
    );
    setTestStatus(
      ok
        ? 'Native notification fired! Check your Windows/Android notification tray.'
        : 'Could not fire notification.'
    );
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddSchedule({
      title: title.trim(),
      body: body.trim() || 'Time to execute your scheduled block.',
      time,
      days: [0, 1, 2, 3, 4, 5, 6],
      enabled: true,
      actionType: 'custom',
    });
    setTitle('');
    setBody('');
  };

  return (
    <div className="space-y-6 pb-10">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Always-Running Schedules</h1>
          <p className="text-xs text-slate-400">
            Background reminders synced directly to{' '}
            {runtime === 'electron-windows'
              ? 'Windows System Tray Daemon'
              : runtime === 'capacitor-android'
                ? 'Android Native Alarm Scheduler'
                : 'Browser / PWA Notifications'}
            .
          </p>
        </div>
        <button
          onClick={handleTestNotification}
          className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400 transition cursor-pointer"
        >
          <BellRing className="w-4 h-4" />
          Fire Test OS Notification
        </button>
      </div>

      {testStatus && (
        <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-4 py-2.5 text-xs text-cyan-200">
          {testStatus}
        </div>
      )}

      {/* Existing Schedules */}
      <div className="space-y-2.5">
        {state.schedules.map((sched) => (
          <div
            key={sched.id}
            className={`rounded-2xl border p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between transition ${
              sched.enabled
                ? 'border-slate-800 bg-[#0c1220]'
                : 'border-slate-800/50 bg-slate-950/40 opacity-60'
            }`}
          >
            <div className="flex items-start gap-3">
              <div
                className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${
                  sched.enabled
                    ? 'border-cyan-500/30 bg-cyan-500/15 text-cyan-300'
                    : 'border-slate-800 bg-slate-900 text-slate-500'
                }`}
              >
                <Bell className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-white">{sched.title}</h3>
                <p className="text-xs text-slate-400 mt-0.5">{sched.body}</p>
                <div className="mt-2 flex flex-wrap gap-1">
                  {DAY_LABELS.map((d, idx) => (
                    <span
                      key={d}
                      className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${
                        sched.days.includes(idx)
                          ? 'bg-cyan-500/15 text-cyan-300'
                          : 'bg-slate-900 text-slate-600'
                      }`}
                    >
                      {d}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2.5 self-end sm:self-center">
              <div className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-1.5">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                <input
                  type="time"
                  value={sched.time}
                  onChange={(e) => onUpdateTime(sched.id, e.target.value)}
                  className="bg-transparent text-xs font-mono text-white focus:outline-none"
                />
              </div>

              <button
                onClick={() => onToggleSchedule(sched.id)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  sched.enabled
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    : 'bg-slate-800 text-slate-400'
                }`}
              >
                {sched.enabled ? 'Active' : 'Paused'}
              </button>

              <button
                onClick={() => onDeleteSchedule(sched.id)}
                className="rounded-lg p-1.5 text-slate-500 hover:text-rose-400 cursor-pointer"
                title="Remove schedule"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add Custom Reminder */}
      <form
        onSubmit={handleAdd}
        className="rounded-2xl border border-slate-800 bg-[#0c1220] p-5 space-y-3"
      >
        <h2 className="text-sm font-semibold text-white">Add Recurring Trigger</h2>
        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-4">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Title (e.g., Morning Medication / NCC Drill)"
            className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
          />
          <input
            type="text"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Notification message..."
            className="md:col-span-2 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
          />
          <div className="flex gap-2">
            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-mono text-white focus:border-cyan-500 focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-xl bg-cyan-500 px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400 cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Add
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
