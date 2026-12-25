export type PillarId = 'placement' | 'defence' | 'college_ncc';

export type ExamModeId =
  | 'cds'
  | 'afcat'
  | 'capf'
  | 'upsc'
  | 'ssc'
  | 'nda'
  | 'banking'
  | 'placement';

export type TaskPriority = 'non_negotiable' | 'high' | 'normal';

export type MentorTone = 'strict' | 'balanced' | 'brutal';

export type NavTab =
  | 'command'
  | 'intel'
  | 'vault'
  | 'practice'
  | 'mentor'
  | 'roadmap'
  | 'accountability'
  | 'schedules'
  | 'settings';

export interface DailyTask {
  id: string;
  title: string;
  pillar: PillarId;
  priority: TaskPriority;
  durationMins: number;
  scheduledTime?: string; // "HH:MM"
  completed: boolean;
  completedAt?: string;
  date: string; // YYYY-MM-DD
  notes?: string;
  blocker?: string;
}

export interface RoadmapTopic {
  id: string;
  pillar: PillarId;
  examTags?: ExamModeId[];
  category: string;
  title: string;
  targetMonth: string;
  status: 'not_started' | 'in_progress' | 'completed';
  progress: number; // 0..100
  resourceNote?: string;
  updatedAt: string;
}

export interface TimelinePhase {
  id: string;
  period: string;
  title: string;
  focus: string;
  dailyBudgetHrs: number;
  startMonth: number;
  endMonth: number;
  year: number;
}

export interface DailyCheckIn {
  id: string;
  date: string;
  plannedCount: number;
  completedCount: number;
  completionRate: number;
  studyMinutes: number;
  mood: 'locked_in' | 'steady' | 'tired' | 'slacked';
  wins: string;
  blockers: string;
  aiVerdict?: string;
  createdAt: string;
}

export interface ReminderSchedule {
  id: string;
  title: string;
  body: string;
  time: string;
  days: number[];
  enabled: boolean;
  actionType: 'briefing' | 'study_block' | 'checkin' | 'weekly_review' | 'intel_drop' | 'custom';
  pillar?: PillarId;
  lastTriggeredDate?: string;
}

export interface MentorMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  suggestedTasks?: Array<{
    title: string;
    pillar: PillarId;
    durationMins: number;
    priority: TaskPriority;
    scheduledTime?: string;
  }>;
  tasksApplied?: boolean;
}

export interface LiveNewsArticle {
  id: string;
  title: string;
  summary: string;
  source: string;
  link: string;
  publishedAt: string;
  examModes: ExamModeId[];
  tags: string[];
  isLive: boolean;
}

export interface BookmarkedIntel {
  id: string;
  title: string;
  summary: string;
  source: string;
  link?: string;
  tags: string[];
  savedAt: string;
}

export interface UserSettings {
  userName: string;
  assistantName: string;
  activeExamModes: ExamModeId[];
  dailyStudyHours: number;
  morningBriefingTime: string;
  eveningCheckinTime: string;
  mentorTone: MentorTone;
  geminiApiKey: string;
  geminiModel: string;
  supabaseUrl: string;
  supabaseAnonKey: string;
  syncProfileKey: string;
  autoStartOnBoot: boolean;
  minimizeToTray: boolean;
  globalHotkey: string;
  notificationsEnabled: boolean;
  strictEscalation: boolean;
  lastSyncedAt?: string;
}

export interface AashiState {
  tasks: DailyTask[];
  roadmap: RoadmapTopic[];
  checkins: DailyCheckIn[];
  schedules: ReminderSchedule[];
  messages: MentorMessage[];
  bookmarks: BookmarkedIntel[];
  completedMcqIds: string[];
  correctMcqCount: number;
  settings: UserSettings;
  streakDays: number;
  updatedAt: string;
}

export interface DesktopBridgeAPI {
  isElectron: boolean;
  platform: string;
  getAutoLaunch: () => Promise<boolean>;
  setAutoLaunch: (enabled: boolean) => Promise<boolean>;
  setMinimizeToTray: (enabled: boolean) => Promise<boolean>;
  sendNotification: (payload: { title: string; body: string; tag?: string }) => Promise<boolean>;
  syncSchedules: (schedules: ReminderSchedule[]) => Promise<boolean>;
  fetchUrl: (url: string) => Promise<{ ok: boolean; text?: string; error?: string }>;
  openExternal: (url: string) => Promise<void>;
  getLiveUrl: () => Promise<string>;
  setLiveUrl: (url: string) => Promise<{ ok: boolean; liveUrl: string }>;
  reloadApp: () => Promise<void>;
  hideWindow: () => Promise<void>;
  showWindow: () => Promise<void>;
  getHotkey: () => Promise<string>;
  onQuickSummon: (cb: () => void) => () => void;
  onTrayAction: (cb: (action: string) => void) => () => void;
}

declare global {
  interface Window {
    aashiDesktop?: DesktopBridgeAPI;
  }
}
