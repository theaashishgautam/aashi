import { useState, useEffect, useCallback, useRef } from 'react';
import {
  AashiState,
  BookmarkedIntel,
  DailyCheckIn,
  DailyTask,
  ExamModeId,
  MentorMessage,
  PillarId,
  ReminderSchedule,
  RoadmapTopic,
  TaskPriority,
  UserSettings,
} from '../types';
import { createInitialState, getTodayISO } from '../data/seedData';
import {
  detectRuntimePlatform,
  fireNativeNotification,
  initAndroidPushNotifications,
  syncNativeSchedules,
} from '../services/nativeBridge';
import {
  pullStateFromCloud,
  pushStateToCloud,
  registerDevicePushToken,
} from '../services/supabaseSync';

const STORAGE_KEY = 'aashi_os_state_v1';

function loadInitialState(): AashiState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AashiState>;
      const base = createInitialState();
      return {
        ...base,
        ...parsed,
        bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks : [],
        completedMcqIds: Array.isArray(parsed.completedMcqIds) ? parsed.completedMcqIds : [],
        correctMcqCount: typeof parsed.correctMcqCount === 'number' ? parsed.correctMcqCount : 0,
        settings: {
          ...base.settings,
          ...(parsed.settings || {}),
          activeExamModes:
            Array.isArray(parsed.settings?.activeExamModes) &&
            parsed.settings.activeExamModes.length > 0
              ? parsed.settings.activeExamModes
              : base.settings.activeExamModes,
        },
      };
    }
  } catch {
    // fallback to seed state
  }
  return createInitialState();
}

export function useAashiStore() {
  const [state, setState] = useState<AashiState>(loadInitialState);
  const [syncStatus, setSyncStatus] = useState<{
    busy: boolean;
    message: string;
    ok?: boolean;
  }>({ busy: false, message: 'Local storage active' });

  const stateRef = useRef(state);
  stateRef.current = state;
  const didInitialPullRef = useRef(false);
  const skipNextAutoPushRef = useRef(false);

  // Persist locally as instant cache while cloud auto-syncs
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state]);

  // Automatic Cloud-First Pull on startup (switching devices restores everything immediately)
  useEffect(() => {
    const { supabaseUrl, supabaseAnonKey, syncProfileKey } = state.settings;
    if (!supabaseUrl || !supabaseAnonKey || didInitialPullRef.current) return;
    didInitialPullRef.current = true;

    setSyncStatus({ busy: true, message: 'Restoring latest cloud state...' });
    pullStateFromCloud(supabaseUrl, supabaseAnonKey, syncProfileKey)
      .then((res) => {
        if (res.ok && res.remoteState) {
          const remoteTime = new Date(res.remoteState.updatedAt || 0).getTime();
          const localTime = new Date(stateRef.current.updatedAt || 0).getTime();
          if (remoteTime >= localTime) {
            skipNextAutoPushRef.current = true;
            setState((prev) => ({
              ...res.remoteState!,
              settings: {
                ...res.remoteState!.settings,
                geminiApiKey:
                  res.remoteState!.settings.geminiApiKey || prev.settings.geminiApiKey,
                supabaseUrl: prev.settings.supabaseUrl || res.remoteState!.settings.supabaseUrl,
                supabaseAnonKey:
                  prev.settings.supabaseAnonKey || res.remoteState!.settings.supabaseAnonKey,
                lastSyncedAt: res.syncedAt,
              },
            }));
          }
          setSyncStatus({ busy: false, ok: true, message: 'Cloud auto-sync active' });
        } else {
          setSyncStatus({ busy: false, message: 'Ready for cloud sync' });
        }
      })
      .catch(() => {
        setSyncStatus({ busy: false, ok: false, message: 'Offline (using local cache)' });
      });
  }, [
    state.settings.supabaseUrl,
    state.settings.supabaseAnonKey,
    state.settings.syncProfileKey,
  ]);

  // Automatic debounced Cloud Push on every change (zero manual sync needed)
  useEffect(() => {
    const { supabaseUrl, supabaseAnonKey } = state.settings;
    if (!supabaseUrl || !supabaseAnonKey) return;
    if (skipNextAutoPushRef.current) {
      skipNextAutoPushRef.current = false;
      return;
    }

    const timer = window.setTimeout(() => {
      pushStateToCloud(stateRef.current)
        .then((res) => {
          if (res.ok) {
            setSyncStatus({ busy: false, ok: true, message: 'Auto-synced to cloud' });
          }
        })
        .catch(() => {});
    }, 1800);

    return () => window.clearTimeout(timer);
  }, [state]);

  // Sync schedules into Electron / Android native scheduler whenever schedules change
  useEffect(() => {
    syncNativeSchedules(state.schedules).catch(() => {});
  }, [state.schedules]);

  // Sync Electron desktop startup preferences on mount
  useEffect(() => {
    const desktop = window.aashiDesktop;
    if (!desktop?.isElectron) return;
    desktop
      .getAutoLaunch()
      .then((actualAutoLaunch) => {
        setState((prev) => ({
          ...prev,
          settings: { ...prev.settings, autoStartOnBoot: actualAutoLaunch },
        }));
      })
      .catch(() => {});
  }, []);

  // Register Android FCM push token if running on Android + Supabase configured
  useEffect(() => {
    if (detectRuntimePlatform() !== 'capacitor-android') return;
    if (!state.settings.supabaseUrl || !state.settings.supabaseAnonKey) return;
    initAndroidPushNotifications((token) => {
      registerDevicePushToken(
        state.settings.supabaseUrl,
        state.settings.supabaseAnonKey,
        state.settings.syncProfileKey,
        token,
        'android'
      ).catch(() => {});
    });
  }, [
    state.settings.supabaseUrl,
    state.settings.supabaseAnonKey,
    state.settings.syncProfileKey,
  ]);

  // Browser/Web fallback background reminder check every 30s (Electron & Android run native schedulers)
  useEffect(() => {
    if (detectRuntimePlatform() !== 'web') return;
    const timer = window.setInterval(() => {
      const current = stateRef.current;
      if (!current.settings.notificationsEnabled) return;
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      const currentHHMM = `${hh}:${mm}`;
      const dayOfWeek = now.getDay();
      const today = getTodayISO();

      current.schedules.forEach((sched) => {
        if (
          sched.enabled &&
          sched.time === currentHHMM &&
          sched.days.includes(dayOfWeek) &&
          sched.lastTriggeredDate !== today
        ) {
          fireNativeNotification(sched.title, sched.body, sched.id);
          setState((prev) => ({
            ...prev,
            schedules: prev.schedules.map((s) =>
              s.id === sched.id ? { ...s, lastTriggeredDate: today } : s
            ),
          }));
        }
      });
    }, 30000);
    return () => window.clearInterval(timer);
  }, []);

  const addTask = useCallback(
    (input: {
      title: string;
      pillar: PillarId;
      priority: TaskPriority;
      durationMins: number;
      scheduledTime?: string;
      notes?: string;
      date?: string;
    }) => {
      const task: DailyTask = {
        id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: input.title.trim(),
        pillar: input.pillar,
        priority: input.priority,
        durationMins: input.durationMins,
        scheduledTime: input.scheduledTime,
        notes: input.notes,
        completed: false,
        date: input.date || getTodayISO(),
      };
      setState((prev) => ({
        ...prev,
        tasks: [task, ...prev.tasks],
        updatedAt: new Date().toISOString(),
      }));
    },
    []
  );

  const toggleTask = useCallback((taskId: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === taskId
          ? {
              ...t,
              completed: !t.completed,
              completedAt: !t.completed ? new Date().toISOString() : undefined,
            }
          : t
      ),
      updatedAt: new Date().toISOString(),
    }));
  }, []);

  const deleteTask = useCallback((taskId: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== taskId),
      updatedAt: new Date().toISOString(),
    }));
  }, []);

  const setTaskBlocker = useCallback((taskId: string, blocker: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === taskId ? { ...t, blocker } : t)),
      updatedAt: new Date().toISOString(),
    }));
  }, []);

  const updateRoadmapProgress = useCallback((topicId: string, progress: number) => {
    const clamped = Math.max(0, Math.min(100, progress));
    const status: RoadmapTopic['status'] =
      clamped === 0 ? 'not_started' : clamped === 100 ? 'completed' : 'in_progress';
    setState((prev) => ({
      ...prev,
      roadmap: prev.roadmap.map((r) =>
        r.id === topicId
          ? { ...r, progress: clamped, status, updatedAt: new Date().toISOString() }
          : r
      ),
      updatedAt: new Date().toISOString(),
    }));
  }, []);

  const addRoadmapTopic = useCallback(
    (input: {
      pillar: PillarId;
      category: string;
      title: string;
      targetMonth: string;
      resourceNote?: string;
    }) => {
      const topic: RoadmapTopic = {
        id: `rm-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        pillar: input.pillar,
        category: input.category.trim() || 'General',
        title: input.title.trim(),
        targetMonth: input.targetMonth.trim() || '2027',
        status: 'not_started',
        progress: 0,
        resourceNote: input.resourceNote?.trim() || undefined,
        updatedAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        roadmap: [...prev.roadmap, topic],
        updatedAt: new Date().toISOString(),
      }));
    },
    []
  );

  const deleteRoadmapTopic = useCallback((topicId: string) => {
    setState((prev) => ({
      ...prev,
      roadmap: prev.roadmap.filter((r) => r.id !== topicId),
      updatedAt: new Date().toISOString(),
    }));
  }, []);

  const addCheckIn = useCallback(
    (input: Omit<DailyCheckIn, 'id' | 'createdAt'>) => {
      const entry: DailyCheckIn = {
        ...input,
        id: `ci-${Date.now()}`,
        createdAt: new Date().toISOString(),
      };
      setState((prev) => {
        const filtered = prev.checkins.filter((c) => c.date !== input.date);
        const updatedCheckins = [entry, ...filtered].sort((a, b) =>
          b.date.localeCompare(a.date)
        );
        const streak =
          input.completionRate >= 60 ? Math.max(prev.streakDays + 1, 1) : 0;
        return {
          ...prev,
          checkins: updatedCheckins,
          streakDays: streak,
          updatedAt: new Date().toISOString(),
        };
      });
    },
    []
  );

  const toggleSchedule = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      schedules: prev.schedules.map((s) =>
        s.id === id ? { ...s, enabled: !s.enabled } : s
      ),
      updatedAt: new Date().toISOString(),
    }));
  }, []);

  const updateScheduleTime = useCallback((id: string, time: string) => {
    setState((prev) => ({
      ...prev,
      schedules: prev.schedules.map((s) => (s.id === id ? { ...s, time } : s)),
      updatedAt: new Date().toISOString(),
    }));
  }, []);

  const addSchedule = useCallback(
    (input: Omit<ReminderSchedule, 'id'>) => {
      const item: ReminderSchedule = {
        ...input,
        id: `sched-${Date.now()}`,
      };
      setState((prev) => ({
        ...prev,
        schedules: [...prev.schedules, item],
        updatedAt: new Date().toISOString(),
      }));
    },
    []
  );

  const deleteSchedule = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      schedules: prev.schedules.filter((s) => s.id !== id),
      updatedAt: new Date().toISOString(),
    }));
  }, []);

  const appendMessage = useCallback((msg: MentorMessage) => {
    setState((prev) => ({
      ...prev,
      messages: [...prev.messages.slice(-49), msg],
      updatedAt: new Date().toISOString(),
    }));
  }, []);

  const applySuggestedTasks = useCallback((messageId: string) => {
    const targetMsg = stateRef.current.messages.find((m) => m.id === messageId);
    if (!targetMsg?.suggestedTasks?.length || targetMsg.tasksApplied) return;
    const today = getTodayISO();
    const created: DailyTask[] = targetMsg.suggestedTasks.map((st, idx) => ({
      id: `task-ai-${Date.now()}-${idx}`,
      title: st.title,
      pillar: st.pillar,
      priority: st.priority,
      durationMins: st.durationMins,
      scheduledTime: st.scheduledTime,
      completed: false,
      date: today,
      notes: 'Assigned by aashi AI Mentor',
    }));

    setState((prev) => ({
      ...prev,
      tasks: [...created, ...prev.tasks],
      messages: prev.messages.map((m) =>
        m.id === messageId ? { ...m, tasksApplied: true } : m
      ),
      updatedAt: new Date().toISOString(),
    }));
  }, []);

  const clearChat = useCallback(() => {
    setState((prev) => ({
      ...prev,
      messages: prev.messages.slice(0, 1),
      updatedAt: new Date().toISOString(),
    }));
  }, []);

  const updateSettings = useCallback((patch: Partial<UserSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
      updatedAt: new Date().toISOString(),
    }));
  }, []);

  const toggleExamMode = useCallback((modeId: ExamModeId) => {
    setState((prev) => {
      const current = prev.settings.activeExamModes || ['cds', 'afcat'];
      const exists = current.includes(modeId);
      const next = exists
        ? current.length > 1
          ? current.filter((m) => m !== modeId)
          : current
        : [...current, modeId];
      return {
        ...prev,
        settings: { ...prev.settings, activeExamModes: next },
        updatedAt: new Date().toISOString(),
      };
    });
  }, []);

  const setExamPreset = useCallback((modes: ExamModeId[]) => {
    if (!modes.length) return;
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, activeExamModes: modes },
      updatedAt: new Date().toISOString(),
    }));
  }, []);

  const toggleBookmark = useCallback((item: Omit<BookmarkedIntel, 'savedAt'>) => {
    setState((prev) => {
      const exists = prev.bookmarks.some((b) => b.id === item.id);
      const next = exists
        ? prev.bookmarks.filter((b) => b.id !== item.id)
        : [{ ...item, savedAt: new Date().toISOString() }, ...prev.bookmarks];
      return {
        ...prev,
        bookmarks: next,
        updatedAt: new Date().toISOString(),
      };
    });
  }, []);

  const recordMcqAnswer = useCallback((mcqId: string, isCorrect: boolean) => {
    setState((prev) => {
      if (prev.completedMcqIds.includes(mcqId)) return prev;
      return {
        ...prev,
        completedMcqIds: [...prev.completedMcqIds, mcqId],
        correctMcqCount: prev.correctMcqCount + (isCorrect ? 1 : 0),
        updatedAt: new Date().toISOString(),
      };
    });
  }, []);

  const syncPush = useCallback(async () => {
    setSyncStatus({ busy: true, message: 'Pushing to Supabase...' });
    const res = await pushStateToCloud(stateRef.current);
    setSyncStatus({ busy: false, message: res.message, ok: res.ok });
    if (res.ok && res.syncedAt) {
      setState((prev) => ({
        ...prev,
        settings: { ...prev.settings, lastSyncedAt: res.syncedAt },
      }));
    }
    return res;
  }, []);

  const syncPull = useCallback(async () => {
    const { supabaseUrl, supabaseAnonKey, syncProfileKey } = stateRef.current.settings;
    setSyncStatus({ busy: true, message: 'Pulling from Supabase...' });
    const res = await pullStateFromCloud(supabaseUrl, supabaseAnonKey, syncProfileKey);
    setSyncStatus({ busy: false, message: res.message, ok: res.ok });
    if (res.ok && res.remoteState) {
      setState((prev) => ({
        ...res.remoteState!,
        settings: {
          ...res.remoteState!.settings,
          // Preserve local machine credentials if remote didn't overwrite them
          geminiApiKey: res.remoteState!.settings.geminiApiKey || prev.settings.geminiApiKey,
          supabaseUrl: prev.settings.supabaseUrl || res.remoteState!.settings.supabaseUrl,
          supabaseAnonKey:
            prev.settings.supabaseAnonKey || res.remoteState!.settings.supabaseAnonKey,
          lastSyncedAt: res.syncedAt,
        },
      }));
    }
    return res;
  }, []);

  const resetAllData = useCallback(() => {
    const fresh = createInitialState();
    setState(fresh);
  }, []);

  return {
    state,
    syncStatus,
    addTask,
    toggleTask,
    deleteTask,
    setTaskBlocker,
    updateRoadmapProgress,
    addRoadmapTopic,
    deleteRoadmapTopic,
    addCheckIn,
    toggleSchedule,
    updateScheduleTime,
    addSchedule,
    deleteSchedule,
    appendMessage,
    applySuggestedTasks,
    clearChat,
    updateSettings,
    toggleExamMode,
    setExamPreset,
    toggleBookmark,
    recordMcqAnswer,
    syncPush,
    syncPull,
    resetAllData,
  };
}
