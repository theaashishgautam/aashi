import React, { useEffect, useState } from 'react';
import {
  Cloud,
  CloudDownload,
  CloudUpload,
  Cpu,
  KeyRound,
  Laptop,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { AashiState, MentorTone, UserSettings } from '../types';
import { detectRuntimePlatform } from '../services/nativeBridge';

interface Props {
  state: AashiState;
  syncStatus: { busy: boolean; message: string; ok?: boolean };
  onUpdateSettings: (patch: Partial<UserSettings>) => void;
  onSyncPush: () => Promise<unknown>;
  onSyncPull: () => Promise<unknown>;
  onResetAll: () => void;
}

export const SettingsView: React.FC<Props> = ({
  state,
  syncStatus,
  onUpdateSettings,
  onSyncPush,
  onSyncPull,
  onResetAll,
}) => {
  const { settings } = state;
  const runtime = detectRuntimePlatform();
  const [confirmReset, setConfirmReset] = useState(false);
  const [liveUrl, setLiveUrl] = useState('');
  const [liveStatus, setLiveStatus] = useState('');

  useEffect(() => {
    if (window.aashiDesktop?.getLiveUrl) {
      window.aashiDesktop.getLiveUrl().then((u) => setLiveUrl(u || '')).catch(() => {});
    } else {
      const saved = localStorage.getItem('aashi_live_url') || '';
      setLiveUrl(saved);
    }
  }, []);

  const handleSaveLiveUrl = async () => {
    const trimmed = liveUrl.trim();
    if (trimmed && !/^https?:\/\//i.test(trimmed)) {
      setLiveStatus('URL must start with https:// (e.g., https://aashi-os.vercel.app)');
      return;
    }
    if (window.aashiDesktop?.setLiveUrl) {
      const res = await window.aashiDesktop.setLiveUrl(trimmed);
      setLiveStatus(
        res.ok
          ? trimmed
            ? 'Connected! Reloading latest live version...'
            : 'Switched back to local bundled mode.'
          : 'Invalid URL.'
      );
    } else {
      localStorage.setItem('aashi_live_url', trimmed);
      if (trimmed) {
        setLiveStatus('Saved! Loading live auto-updating app...');
        window.location.href = trimmed;
      } else {
        setLiveStatus('Cleared live URL.');
      }
    }
  };

  const handleCheckUpdate = async () => {
    setLiveStatus('Fetching latest live update...');
    if (window.aashiDesktop?.reloadApp) {
      await window.aashiDesktop.reloadApp();
    } else {
      window.location.reload();
    }
  };

  const handleAutoStartToggle = async () => {
    const next = !settings.autoStartOnBoot;
    onUpdateSettings({ autoStartOnBoot: next });
    if (window.aashiDesktop?.isElectron) {
      await window.aashiDesktop.setAutoLaunch(next);
    }
  };

  const handleMinimizeToTrayToggle = async () => {
    const next = !settings.minimizeToTray;
    onUpdateSettings({ minimizeToTray: next });
    if (window.aashiDesktop?.isElectron) {
      await window.aashiDesktop.setMinimizeToTray(next);
    }
  };

  return (
    <div className="space-y-6 pb-10">
      <div>
        <h1 className="text-xl font-bold text-white">aashi OS Settings &amp; Cloud Brain</h1>
        <p className="text-xs text-slate-400">
          Configure Windows always-running tray controls, Gemini AI Mentor, and free-tier Supabase phone-laptop sync.
        </p>
      </div>

      {/* Section 0: Live Auto-Update Forever */}
      <div className="rounded-2xl border border-cyan-500/30 bg-gradient-to-br from-[#0e172a] via-[#0c1220] to-[#090f1d] p-5 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-cyan-400" />
            Live Auto-Update Forever (Zero Reinstalls)
          </h2>
          <span className="rounded-full bg-cyan-500/15 border border-cyan-500/30 px-2.5 py-0.5 text-[11px] font-semibold text-cyan-300">
            v1.2.0 · {window.location.protocol.startsWith('http') && !window.location.hostname.includes('localhost') ? 'Live Cloud Active' : 'Local Bundled (Offline Ready)'}
          </span>
        </div>

        <p className="text-xs text-slate-400">
          Connect your free hosted URL (Vercel / GitHub Pages / Cloudflare Pages). Every time an update is pushed, both your Windows Tray App and Android App auto-update on launch — with automatic offline fallback if internet is down.
        </p>

        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            type="url"
            value={liveUrl}
            onChange={(e) => setLiveUrl(e.target.value)}
            placeholder="https://your-aashi-app.vercel.app"
            className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
          />
          <button
            onClick={handleSaveLiveUrl}
            className="rounded-xl bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400 transition cursor-pointer"
          >
            Save &amp; Connect Live
          </button>
          <button
            onClick={handleCheckUpdate}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-cyan-500/40 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Check Update
          </button>
        </div>

        {liveStatus && <div className="text-xs text-cyan-300">{liveStatus}</div>}
      </div>

      {/* Section 1: Windows Desktop & Always-Running OS Controls */}
      <div className="rounded-2xl border border-slate-800 bg-[#0c1220] p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-white flex items-center gap-2">
            <Laptop className="w-4 h-4 text-cyan-400" />
            Windows Always-Running OS Controls
          </h2>
          <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-[11px] font-medium text-cyan-300">
            Runtime: {runtime}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5 flex items-center justify-between">
            <div>
              <div className="text-xs font-semibold text-white">Auto-Start on Windows Boot</div>
              <div className="text-[11px] text-slate-400">
                Launches silently into System Tray at login
              </div>
            </div>
            <button
              onClick={handleAutoStartToggle}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                settings.autoStartOnBoot
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                  : 'bg-slate-800 text-slate-400'
              }`}
            >
              {settings.autoStartOnBoot ? 'ON' : 'OFF'}
            </button>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5 flex items-center justify-between">
            <div>
              <div className="text-xs font-semibold text-white">Minimize to Tray on Close</div>
              <div className="text-[11px] text-slate-400">
                Keeps background reminders running 24/7
              </div>
            </div>
            <button
              onClick={handleMinimizeToTrayToggle}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                settings.minimizeToTray
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                  : 'bg-slate-800 text-slate-400'
              }`}
            >
              {settings.minimizeToTray ? 'ON' : 'OFF'}
            </button>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5 flex items-center justify-between">
            <div>
              <div className="text-xs font-semibold text-white">Global Summon Hotkey</div>
              <div className="text-[11px] text-slate-400">Works over any app on Windows</div>
            </div>
            <kbd className="rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-2.5 py-1 font-mono text-xs font-semibold text-cyan-300">
              {settings.globalHotkey}
            </kbd>
          </div>
        </div>
      </div>

      {/* Section 2: Gemini AI Brain (Free Tier) */}
      <div className="rounded-2xl border border-slate-800 bg-[#0c1220] p-5 space-y-4">
        <h2 className="text-sm font-semibold text-white flex items-center gap-2">
          <Cpu className="w-4 h-4 text-cyan-400" />
          AI Mentor Brain (Google Gemini Free Tier)
        </h2>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <div>
            <label className="block text-xs text-slate-400 mb-1">
              Gemini API Key (from aistudio.google.com)
            </label>
            <div className="relative">
              <KeyRound className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
              <input
                type="password"
                value={settings.geminiApiKey}
                onChange={(e) => onUpdateSettings({ geminiApiKey: e.target.value })}
                placeholder="AIzaSy..."
                className="w-full rounded-xl border border-slate-700 bg-slate-950 pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">Gemini Model</label>
            <select
              value={settings.geminiModel}
              onChange={(e) => onUpdateSettings({ geminiModel: e.target.value })}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-cyan-500 focus:outline-none"
            >
              <option value="gemini-2.5-flash">gemini-2.5-flash (Recommended Free Tier)</option>
              <option value="gemini-2.0-flash">gemini-2.0-flash</option>
              <option value="gemini-2.5-pro">gemini-2.5-pro</option>
            </select>
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">Mentor Strictness</label>
            <select
              value={settings.mentorTone}
              onChange={(e) => onUpdateSettings({ mentorTone: e.target.value as MentorTone })}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-cyan-500 focus:outline-none"
            >
              <option value="strict">Strict Mentor (Recommended — Direct Accountability)</option>
              <option value="brutal">Brutal Drill Sergeant (Zero Excuses)</option>
              <option value="balanced">Balanced (Supportive + Disciplined)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">
              Daily Study Budget Outside College &amp; NCC (hours)
            </label>
            <input
              type="number"
              min={1}
              max={10}
              step={0.5}
              value={settings.dailyStudyHours}
              onChange={(e) =>
                onUpdateSettings({ dailyStudyHours: Number(e.target.value) || 3.5 })
              }
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-cyan-500 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Section 3: Cross-Device Cloud Sync (Supabase Free Tier) */}
      <div className="rounded-2xl border border-slate-800 bg-[#0c1220] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-white flex items-center gap-2">
            <Cloud className="w-4 h-4 text-cyan-400" />
            Cross-Device Cloud Sync (Android ↔ Windows via Supabase)
          </h2>
          {settings.lastSyncedAt && (
            <span className="text-[11px] text-emerald-300">
              Last synced: {new Date(settings.lastSyncedAt).toLocaleString()}
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <div>
            <label className="block text-xs text-slate-400 mb-1">Supabase Project URL</label>
            <input
              type="url"
              value={settings.supabaseUrl}
              onChange={(e) => onUpdateSettings({ supabaseUrl: e.target.value })}
              placeholder="https://your-project-id.supabase.co"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Supabase Anon Public Key</label>
            <input
              type="password"
              value={settings.supabaseAnonKey}
              onChange={(e) => onUpdateSettings({ supabaseAnonKey: e.target.value })}
              placeholder="eyJhbGciOiJIUzI1NiIs..."
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs text-slate-400 mb-1">
              Personal Sync Key (Use the same secret key on your Android phone &amp; Windows laptop)
            </label>
            <input
              type="text"
              value={settings.syncProfileKey}
              onChange={(e) => onUpdateSettings({ syncProfileKey: e.target.value })}
              placeholder="aashish-mission-2027-secret"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-mono text-white focus:border-cyan-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            disabled={syncStatus.busy}
            onClick={onSyncPush}
            className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400 disabled:opacity-50 cursor-pointer"
          >
            <CloudUpload className="w-4 h-4" /> Push Local → Cloud
          </button>
          <button
            disabled={syncStatus.busy}
            onClick={onSyncPull}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-semibold text-slate-200 hover:border-cyan-500/40 disabled:opacity-50 cursor-pointer"
          >
            <CloudDownload className="w-4 h-4" /> Pull Cloud → Local
          </button>
          <span
            className={`text-xs ${
              syncStatus.ok === true
                ? 'text-emerald-300'
                : syncStatus.ok === false
                  ? 'text-amber-300'
                  : 'text-slate-400'
            }`}
          >
            {syncStatus.message}
          </span>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3 text-[11px] text-slate-400 flex items-start gap-2">
          <ShieldCheck className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
          <span>
            Run <code className="text-cyan-300">supabase/schema.sql</code> once in your free
            Supabase SQL Editor to enable real-time sync and 24/7 Firebase FCM push delivery. Full
            steps are in <code className="text-cyan-300">SETUP_GUIDE.md</code>.
          </span>
        </div>
      </div>

      {/* Danger Zone */}
      <div className="rounded-2xl border border-rose-500/20 bg-rose-950/10 p-4 flex items-center justify-between">
        <div>
          <div className="text-xs font-semibold text-rose-300">Reset Mission Data</div>
          <div className="text-[11px] text-slate-400">
            Restores default 2027 roadmap, schedules, and clears local check-ins.
          </div>
        </div>
        {!confirmReset ? (
          <button
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-1 rounded-xl border border-rose-500/30 px-3 py-1.5 text-xs text-rose-300 hover:bg-rose-500/15 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
        ) : (
          <div className="flex gap-2">
            <button
              onClick={() => {
                onResetAll();
                setConfirmReset(false);
              }}
              className="rounded-xl bg-rose-500 px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
            >
              Confirm Reset
            </button>
            <button
              onClick={() => setConfirmReset(false)}
              className="rounded-xl bg-slate-800 px-3 py-1.5 text-xs text-slate-300 cursor-pointer"
            >
              Cancel
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
