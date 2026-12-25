import React, { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  Newspaper,
  BookMarked,
  Swords,
  MessageSquareCode,
  Map,
  ShieldCheck,
  Bell,
  Settings,
  Zap,
  Cloud,
  Minimize2,
} from 'lucide-react';
import { NavTab, PillarId } from './types';
import { EXAM_MODES } from './data/examVault';
import { useAashiStore } from './hooks/useAashiStore';
import { askAashiMentor } from './services/aiMentor';
import { detectRuntimePlatform } from './services/nativeBridge';
import { CommandCentre } from './components/CommandCentre';
import { ExamIntelFeed } from './components/ExamIntelFeed';
import { KnowledgeVault } from './components/KnowledgeVault';
import { PracticeArena } from './components/PracticeArena';
import { MentorChat } from './components/MentorChat';
import { RoadmapView } from './components/RoadmapView';
import { AccountabilityView } from './components/AccountabilityView';
import { SchedulesView } from './components/SchedulesView';
import { SettingsView } from './components/SettingsView';
import { QuickSummonModal } from './components/QuickSummonModal';

const NAV_ITEMS: Array<{
  id: NavTab;
  label: string;
  mobileShow?: boolean;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'intel', label: 'Exam Intel', mobileShow: true, icon: Newspaper },
  { id: 'vault', label: 'Knowledge Vault', mobileShow: true, icon: BookMarked },
  { id: 'practice', label: 'Practice Arena', mobileShow: true, icon: Swords },
  { id: 'command', label: 'Command', mobileShow: true, icon: LayoutDashboard },
  { id: 'mentor', label: 'aashi AI', mobileShow: true, icon: MessageSquareCode },
  { id: 'roadmap', label: 'Roadmap', icon: Map },
  { id: 'accountability', label: 'Audit', icon: ShieldCheck },
  { id: 'schedules', label: 'Schedules', icon: Bell },
  { id: 'settings', label: 'Settings', mobileShow: true, icon: Settings },
];

export function App() {
  const store = useAashiStore();
  const [activeTab, setActiveTab] = useState<NavTab>('intel');
  const [sendingMentor, setSendingMentor] = useState(false);
  const [summonOpen, setSummonOpen] = useState(false);
  const runtime = detectRuntimePlatform();
  const activeModes = store.state.settings.activeExamModes || ['cds', 'afcat'];

  const handleSendMentorMessage = async (prompt: string) => {
    setActiveTab('mentor');
    store.appendMessage({
      id: `msg-u-${Date.now()}`,
      role: 'user',
      content: prompt,
      timestamp: new Date().toISOString(),
    });
    setSendingMentor(true);
    try {
      const reply = await askAashiMentor(prompt, store.state);
      store.appendMessage({
        id: `msg-a-${Date.now()}`,
        role: 'assistant',
        content: reply.content,
        suggestedTasks: reply.suggestedTasks,
        timestamp: new Date().toISOString(),
      });
    } finally {
      setSendingMentor(false);
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSummonOpen((o) => !o);
      }
    };
    window.addEventListener('keydown', onKeyDown);

    const unsubSummon = window.aashiDesktop?.onQuickSummon(() => {
      setSummonOpen(true);
    });
    const unsubTray = window.aashiDesktop?.onTrayAction((action) => {
      if (action === 'briefing') {
        handleSendMentorMessage(
          'Give me my strict 6:00 AM morning briefing for today with exact top 3 priorities and 1 high-yield exam fact.'
        );
      } else if (action === 'intel') {
        setActiveTab('intel');
      } else if (action === 'checkin') {
        setActiveTab('accountability');
      } else if (action === 'command') {
        setActiveTab('command');
      }
    });

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      unsubSummon?.();
      unsubTray?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#07090f] text-slate-100">
      {/* Desktop Left Sidebar */}
      <aside className="hidden md:flex w-60 shrink-0 flex-col border-r border-slate-800/80 bg-[#090d17] p-4">
        <div className="flex items-center gap-3 px-2 py-1 mb-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 font-bold text-slate-950 text-lg shadow-lg shadow-cyan-500/20">
            a
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-bold tracking-tight text-white text-base">
                {store.state.settings.assistantName}
              </span>
              <span className="rounded bg-cyan-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-cyan-300">
                OS
              </span>
            </div>
            <div className="text-[11px] text-slate-400">Exam &amp; Mission Assistant</div>
          </div>
        </div>

        {/* Active Exam Modes Indicator */}
        <div className="mb-3 rounded-xl border border-slate-800/90 bg-slate-950/60 p-2.5">
          <div className="text-[10px] uppercase tracking-wider text-slate-500 mb-1.5">
            Active Prep Modes
          </div>
          <div className="flex flex-wrap gap-1">
            {activeModes.map((id) => {
              const m = EXAM_MODES.find((x) => x.id === id);
              return (
                <span
                  key={id}
                  className={`rounded-md border px-1.5 py-0.5 text-[10px] font-semibold ${
                    m?.badgeClass || 'bg-slate-800 text-slate-200 border-slate-700'
                  }`}
                >
                  {m?.shortName || id.toUpperCase()}
                </span>
              );
            })}
          </div>
        </div>

        {/* Quick Summon Trigger */}
        <button
          onClick={() => setSummonOpen(true)}
          className="mb-3 flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/80 px-3 py-2 text-xs text-slate-300 hover:border-cyan-500/40 hover:text-cyan-200 transition cursor-pointer"
        >
          <span className="inline-flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5 text-cyan-400" />
            Quick Summon
          </span>
          <kbd className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-mono text-slate-400">
            Ctrl+Shift+A
          </kbd>
        </button>

        {/* Nav */}
        <nav className="flex-1 space-y-1 overflow-y-auto pr-0.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition cursor-pointer ${
                  active
                    ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30'
                    : 'text-slate-400 hover:bg-slate-900 hover:text-slate-100 border border-transparent'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Footer OS Status */}
        <div className="mt-3 space-y-2 border-t border-slate-800/80 pt-3">
          <div className="flex items-center justify-between text-[11px] text-slate-400 px-1">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              {runtime === 'electron-windows'
                ? 'Tray Daemon Active'
                : runtime === 'capacitor-android'
                  ? 'Android Native'
                  : 'Web / PWA Mode'}
            </span>
            {store.state.settings.supabaseUrl && (
              <button
                onClick={() => store.syncPush()}
                title="Sync to Supabase Cloud"
                className="text-cyan-400 hover:text-cyan-300 cursor-pointer"
              >
                <Cloud className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {runtime === 'electron-windows' && (
            <button
              onClick={() => window.aashiDesktop?.hideWindow()}
              className="w-full flex items-center justify-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900/70 px-3 py-1.5 text-[11px] text-slate-400 hover:text-white transition cursor-pointer"
            >
              <Minimize2 className="w-3 h-3" /> Hide to System Tray
            </button>
          )}
        </div>
      </aside>

      {/* Main Viewport */}
      <div className="flex flex-1 flex-col min-w-0 overflow-hidden">
        {/* Mobile Top Bar */}
        <header className="flex md:hidden items-center justify-between border-b border-slate-800/80 bg-[#090d17] px-4 py-2.5">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-400 to-blue-600 font-bold text-slate-950">
              a
            </div>
            <div>
              <div className="font-bold text-sm text-white leading-tight">aashi OS</div>
              <div className="text-[10px] text-cyan-300">
                {activeModes.map((m) => m.toUpperCase()).join(' · ')}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setActiveTab('roadmap')}
              className="rounded-lg border border-slate-800 bg-slate-900 px-2 py-1 text-[11px] text-slate-300"
            >
              Roadmap
            </button>
            <button
              onClick={() => setSummonOpen(true)}
              className="inline-flex items-center gap-1 rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-1 text-xs font-medium text-cyan-300"
            >
              <Zap className="w-3.5 h-3.5" /> Summon
            </button>
          </div>
        </header>

        {/* Scrollable Content */}
        <main className="flex-1 overflow-y-auto px-4 py-5 md:px-7 md:py-6">
          <div className="mx-auto max-w-6xl">
            {activeTab === 'intel' && (
              <ExamIntelFeed
                state={store.state}
                onToggleExamMode={store.toggleExamMode}
                onSetExamPreset={store.setExamPreset}
                onToggleBookmark={store.toggleBookmark}
                onAskMentorArticle={handleSendMentorMessage}
                onJumpToPractice={() => setActiveTab('practice')}
                onJumpToVault={() => setActiveTab('vault')}
              />
            )}

            {activeTab === 'vault' && (
              <KnowledgeVault onAskMentor={handleSendMentorMessage} />
            )}

            {activeTab === 'practice' && (
              <PracticeArena
                state={store.state}
                onRecordMcq={store.recordMcqAnswer}
                onAskMentor={handleSendMentorMessage}
              />
            )}

            {activeTab === 'command' && (
              <CommandCentre
                state={store.state}
                onAddTask={store.addTask}
                onToggleTask={store.toggleTask}
                onDeleteTask={store.deleteTask}
                onQuickMentorPrompt={handleSendMentorMessage}
              />
            )}

            {activeTab === 'mentor' && (
              <MentorChat
                state={store.state}
                sending={sendingMentor}
                onSendMessage={handleSendMentorMessage}
                onApplySuggestedTasks={store.applySuggestedTasks}
                onClearChat={store.clearChat}
              />
            )}

            {activeTab === 'roadmap' && (
              <RoadmapView
                state={store.state}
                onUpdateProgress={store.updateRoadmapProgress}
                onAddTopic={store.addRoadmapTopic}
                onDeleteTopic={store.deleteRoadmapTopic}
              />
            )}

            {activeTab === 'accountability' && (
              <AccountabilityView
                state={store.state}
                onAddCheckIn={store.addCheckIn}
                onTriggerMentorAudit={handleSendMentorMessage}
              />
            )}

            {activeTab === 'schedules' && (
              <SchedulesView
                state={store.state}
                onToggleSchedule={store.toggleSchedule}
                onUpdateTime={store.updateScheduleTime}
                onAddSchedule={store.addSchedule}
                onDeleteSchedule={store.deleteSchedule}
              />
            )}

            {activeTab === 'settings' && (
              <SettingsView
                state={store.state}
                syncStatus={store.syncStatus}
                onUpdateSettings={store.updateSettings}
                onSyncPush={store.syncPush}
                onSyncPull={store.syncPull}
                onResetAll={store.resetAllData}
              />
            )}
          </div>
        </main>

        {/* Mobile Bottom Tab Bar */}
        <nav className="flex md:hidden items-center justify-around border-t border-slate-800/80 bg-[#090d17] px-1 py-2">
          {NAV_ITEMS.filter((i) => i.mobileShow).map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center gap-0.5 rounded-lg px-2 py-1 text-[10px] font-medium ${
                  active ? 'text-cyan-300' : 'text-slate-500'
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label.split(' ')[0]}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Quick Summon Overlay (Ctrl+Shift+A / Ctrl+K) */}
      <QuickSummonModal
        open={summonOpen}
        state={store.state}
        onClose={() => setSummonOpen(false)}
        onQuickAddTask={(title: string, pillar: PillarId) =>
          store.addTask({
            title,
            pillar,
            priority: 'non_negotiable',
            durationMins: 45,
          })
        }
        onToggleTask={store.toggleTask}
        onAskMentor={handleSendMentorMessage}
      />
    </div>
  );
}

export default App;
