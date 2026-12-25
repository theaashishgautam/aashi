import React, { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  ExternalLink,
  Newspaper,
  RefreshCw,
  Sparkles,
  Shield,
  Flame,
  Mic,
  Radio,
  BookOpen,
} from 'lucide-react';
import { AashiState, BookmarkedIntel, ExamModeId, LiveNewsArticle } from '../types';
import {
  DEFENCE_HARDWARE,
  EXAM_MODES,
  LECTURETTE_BANK,
  MULTI_EXAM_CAPSULES,
  PAST_BATTLES,
} from '../data/examVault';
import { fetchLiveExamIntel } from '../services/newsEngine';

interface Props {
  state: AashiState;
  onToggleExamMode: (mode: ExamModeId) => void;
  onSetExamPreset: (modes: ExamModeId[]) => void;
  onToggleBookmark: (item: Omit<BookmarkedIntel, 'savedAt'>) => void;
  onAskMentorArticle: (prompt: string) => void;
  onJumpToPractice: () => void;
  onJumpToVault: () => void;
}

const PRESETS: Array<{ label: string; modes: ExamModeId[] }> = [
  { label: 'CDS + AFCAT (Defence)', modes: ['cds', 'afcat'] },
  { label: 'CDS + AFCAT + Placements', modes: ['cds', 'afcat', 'placement'] },
  { label: 'UPSC CSE Mode', modes: ['upsc'] },
  { label: 'CAPF (AC) Mode', modes: ['capf'] },
  { label: 'SSC Mode', modes: ['ssc'] },
  { label: 'Banking / RBI', modes: ['banking'] },
];

function getDayOfYear(): number {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const diff = now.getTime() - start.getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24));
}

export const ExamIntelFeed: React.FC<Props> = ({
  state,
  onToggleExamMode,
  onSetExamPreset,
  onToggleBookmark,
  onAskMentorArticle,
  onJumpToPractice,
  onJumpToVault,
}) => {
  const activeModes = state.settings.activeExamModes || ['cds', 'afcat'];
  const [articles, setArticles] = useState<LiveNewsArticle[]>([]);
  const [liveCount, setLiveCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'feed' | 'bookmarks'>('feed');
  const [lastUpdated, setLastUpdated] = useState<string>('');

  const isDefenceMode = activeModes.some((m) => ['cds', 'afcat', 'nda', 'capf'].includes(m));
  const daySeed = getDayOfYear();

  const dailyHardware = DEFENCE_HARDWARE[daySeed % DEFENCE_HARDWARE.length];
  const dailyBattle = PAST_BATTLES[daySeed % PAST_BATTLES.length];
  const dailyLecturette = LECTURETTE_BANK[daySeed % LECTURETTE_BANK.length];
  const dailyCapsule = useMemo(() => {
    const matching = MULTI_EXAM_CAPSULES.filter((c) =>
      c.examModes.some((m) => activeModes.includes(m))
    );
    const pool = matching.length ? matching : MULTI_EXAM_CAPSULES;
    return pool[daySeed % pool.length];
  }, [activeModes, daySeed]);

  const loadFeed = async () => {
    setLoading(true);
    try {
      const res = await fetchLiveExamIntel(activeModes);
      setArticles(res.articles);
      setLiveCount(res.liveCount);
      setLastUpdated(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFeed();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeModes.join(',')]);

  const openArticle = (url: string) => {
    if (!url) return;
    if (window.aashiDesktop?.openExternal) {
      window.aashiDesktop.openExternal(url);
    } else {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  };

  const bookmarkedIds = new Set(state.bookmarks.map((b) => b.id));

  return (
    <div className="space-y-5 pb-10">
      {/* Top Mode Switcher Hero */}
      <div className="rounded-2xl border border-slate-800/90 bg-gradient-to-br from-[#0e172a] via-[#0b1120] to-[#080d18] p-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-cyan-400">
              <Radio className="w-3.5 h-3.5 animate-pulse" />
              Live Exam Intelligence Engine
            </div>
            <h1 className="mt-1 text-xl font-bold text-white">
              Exam-Mode News, Defence Intel &amp; Daily Drops
            </h1>
            <p className="mt-0.5 text-xs text-slate-400">
              Toggle any exam mode below — aashi automatically curates live web news, battles, hardware, editorials &amp; daily practice for it.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={loadFeed}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-500 px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400 disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              {loading ? 'Scanning Web...' : 'Refresh Live Intel'}
            </button>
          </div>
        </div>

        {/* Quick One-Tap Presets */}
        <div className="mt-4 flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] text-slate-500 mr-1">Quick Switch:</span>
          {PRESETS.map((p) => (
            <button
              key={p.label}
              onClick={() => onSetExamPreset(p.modes)}
              className="rounded-lg border border-slate-800 bg-slate-950/80 px-2.5 py-1 text-[11px] text-slate-300 hover:border-cyan-500/40 hover:text-cyan-200 transition cursor-pointer"
            >
              {p.label}
            </button>
          ))}
        </div>

        {/* Multi-Select Exam Mode Pills */}
        <div className="mt-3 flex flex-wrap gap-2">
          {EXAM_MODES.map((mode) => {
            const active = activeModes.includes(mode.id);
            return (
              <button
                key={mode.id}
                onClick={() => onToggleExamMode(mode.id)}
                className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  active
                    ? `${mode.badgeClass} shadow-sm`
                    : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                }`}
                title={mode.focusSummary}
              >
                {active ? '● ' : ''}
                {mode.shortName}
              </button>
            );
          })}
        </div>
      </div>

      {/* Today's Automated Exam Capsules (Auto-tailored by active Exam Mode!) */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {isDefenceMode ? (
          <>
            {/* Card 1: Daily Defence Hardware / Small Knowledge */}
            <div className="rounded-2xl border border-amber-500/25 bg-[#0c1220] p-4 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-amber-300">
                  <span className="inline-flex items-center gap-1">
                    <Shield className="w-3.5 h-3.5" /> Today&apos;s Defence Intel
                  </span>
                  <span className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px]">
                    {dailyHardware.service}
                  </span>
                </div>
                <h3 className="mt-2 text-sm font-bold text-white">{dailyHardware.name}</h3>
                <p className="mt-0.5 text-[11px] text-slate-400">{dailyHardware.specs}</p>
                <ul className="mt-2.5 space-y-1.5 text-xs text-slate-300">
                  {dailyHardware.examFacts.slice(0, 2).map((f, i) => (
                    <li key={i}>• {f}</li>
                  ))}
                </ul>
              </div>
              <button
                onClick={onJumpToVault}
                className="mt-3 text-left text-xs font-medium text-amber-300 hover:text-amber-200 cursor-pointer"
              >
                Explore all Jets, Missiles, Ranks &amp; Medals →
              </button>
            </div>

            {/* Card 2: Daily Past Battle Spotlight */}
            <div className="rounded-2xl border border-rose-500/25 bg-[#0c1220] p-4 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-rose-300">
                  <span className="inline-flex items-center gap-1">
                    <Flame className="w-3.5 h-3.5" /> Past Battle Spotlight
                  </span>
                  <span className="rounded bg-rose-500/15 px-1.5 py-0.5 text-[10px]">
                    {dailyBattle.year}
                  </span>
                </div>
                <h3 className="mt-2 text-sm font-bold text-white">{dailyBattle.name}</h3>
                <p className="mt-0.5 text-[11px] text-amber-300/90 font-medium">
                  {dailyBattle.heroesAndMedals}
                </p>
                <p className="mt-2 text-xs text-slate-300 leading-relaxed">
                  {dailyBattle.summary}
                </p>
              </div>
              <button
                onClick={() =>
                  onAskMentorArticle(
                    `Give me a crisp CDS/AFCAT & SSB briefing on "${dailyBattle.name} (${dailyBattle.year})" with key tactical lessons and 3 probable GK questions.`
                  )
                }
                className="mt-3 text-left text-xs font-medium text-rose-300 hover:text-rose-200 cursor-pointer"
              >
                Ask aashi for SSB talking points →
              </button>
            </div>

            {/* Card 3: Daily 3-Min SSB Lecturette */}
            <div className="rounded-2xl border border-cyan-500/25 bg-[#0c1220] p-4 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-cyan-300">
                  <span className="inline-flex items-center gap-1">
                    <Mic className="w-3.5 h-3.5" /> Today&apos;s SSB Lecturette
                  </span>
                  <span className="rounded bg-cyan-500/15 px-1.5 py-0.5 text-[10px]">
                    3 MIN SPEECH
                  </span>
                </div>
                <h3 className="mt-2 text-sm font-bold text-white">{dailyLecturette.title}</h3>
                <p className="mt-1.5 text-xs text-slate-300 italic">
                  &ldquo;{dailyLecturette.openingHook}&rdquo;
                </p>
                <p className="mt-2 text-xs text-slate-400">
                  India Angle: {dailyLecturette.indiaAngle}
                </p>
              </div>
              <button
                onClick={onJumpToPractice}
                className="mt-3 text-left text-xs font-medium text-cyan-300 hover:text-cyan-200 cursor-pointer"
              >
                Open 3-Min Lecturette Timer &amp; Full Blueprint →
              </button>
            </div>
          </>
        ) : (
          /* Non-Defence Primary Modes (UPSC / SSC / Banking / Placements) */
          <div className="lg:col-span-3 rounded-2xl border border-indigo-500/25 bg-[#0c1220] p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-300">
                <BookOpen className="w-4 h-4" />
                Today&apos;s High-Yield {dailyCapsule.category} Capsule
              </div>
              <button
                onClick={onJumpToVault}
                className="text-xs font-medium text-cyan-300 hover:text-cyan-200 cursor-pointer"
              >
                Open Full Knowledge Vault →
              </button>
            </div>
            <h3 className="mt-2 text-base font-bold text-white">{dailyCapsule.title}</h3>
            <ul className="mt-2.5 grid grid-cols-1 gap-2 md:grid-cols-2 text-xs text-slate-300">
              {dailyCapsule.keyPoints.map((pt, i) => (
                <li
                  key={i}
                  className="rounded-xl border border-slate-800 bg-slate-950/60 p-2.5"
                >
                  • {pt}
                </li>
              ))}
            </ul>
            <p className="mt-2.5 text-xs text-amber-300/90">Exam Tip: {dailyCapsule.examTip}</p>
          </div>
        )}
      </div>

      {/* Live Web News Feed vs Saved Bookmarks Tabs */}
      <div className="rounded-2xl border border-slate-800/90 bg-[#0c1220] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setViewMode('feed')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${
                viewMode === 'feed'
                  ? 'bg-cyan-500 text-slate-950'
                  : 'border border-slate-800 bg-slate-900 text-slate-300'
              }`}
            >
              <Newspaper className="w-3.5 h-3.5" />
              Live Web Feed ({articles.length})
            </button>
            <button
              onClick={() => setViewMode('bookmarks')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${
                viewMode === 'bookmarks'
                  ? 'bg-cyan-500 text-slate-950'
                  : 'border border-slate-800 bg-slate-900 text-slate-300'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" />
              Saved Revision Notes ({state.bookmarks.length})
            </button>
          </div>

          <div className="flex items-center gap-2 text-[11px] text-slate-400">
            <span
              className={`h-2 w-2 rounded-full ${
                liveCount > 0 ? 'bg-emerald-400' : 'bg-amber-400'
              }`}
            />
            {liveCount > 0
              ? `Live RSS connected (${liveCount} web articles · ${lastUpdated})`
              : 'Offline / Curated Intel Fallback Active'}
          </div>
        </div>

        {viewMode === 'feed' ? (
          <div className="space-y-3">
            {loading && (
              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-8 text-center text-xs text-cyan-300">
                Pulling live exam-relevant headlines from across the web for{' '}
                {activeModes.map((m) => m.toUpperCase()).join(' + ')}...
              </div>
            )}

            {!loading &&
              articles.map((art) => {
                const isSaved = bookmarkedIds.has(art.id);
                return (
                  <article
                    key={art.id}
                    className="rounded-xl border border-slate-800/90 bg-slate-950/65 p-4 hover:border-slate-700 transition"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {art.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-md border border-cyan-500/25 bg-cyan-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-cyan-300"
                          >
                            {tag}
                          </span>
                        ))}
                        <span className="text-[11px] text-slate-400">· {art.source}</span>
                      </div>
                      <span className="text-[11px] text-slate-500">
                        {new Date(art.publishedAt).toLocaleDateString()}
                      </span>
                    </div>

                    <h3 className="mt-2 text-sm font-semibold text-white leading-snug">
                      {art.title}
                    </h3>
                    <p className="mt-1 text-xs text-slate-400 leading-relaxed">{art.summary}</p>

                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <button
                        onClick={() => openArticle(art.link)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] font-medium text-slate-200 hover:border-cyan-500/40 hover:text-cyan-200 cursor-pointer"
                      >
                        <ExternalLink className="w-3 h-3" /> Read Full Article
                      </button>

                      <button
                        onClick={() =>
                          onAskMentorArticle(
                            `Break down this news article for my active exam modes (${activeModes
                              .map((m) => m.toUpperCase())
                              .join(', ')}): "${art.title}" (Source: ${
                              art.source
                            }). Give me: 1) Exam-ready bullet notes, 2) Static GK / background link, 3) Two probable MCQs or an SSB/Mains angle.`
                          )
                        }
                        className="inline-flex items-center gap-1 rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-1 text-[11px] font-medium text-cyan-300 hover:bg-cyan-500/20 cursor-pointer"
                      >
                        <Sparkles className="w-3 h-3" /> Exam Breakdown by aashi
                      </button>

                      <button
                        onClick={() =>
                          onToggleBookmark({
                            id: art.id,
                            title: art.title,
                            summary: art.summary,
                            source: art.source,
                            link: art.link,
                            tags: art.tags,
                          })
                        }
                        className={`ml-auto inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-medium cursor-pointer ${
                          isSaved
                            ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                            : 'border border-slate-800 text-slate-400 hover:text-white'
                        }`}
                      >
                        {isSaved ? (
                          <>
                            <BookmarkCheck className="w-3.5 h-3.5" /> Saved
                          </>
                        ) : (
                          <>
                            <Bookmark className="w-3.5 h-3.5" /> Save Note
                          </>
                        )}
                      </button>
                    </div>
                  </article>
                );
              })}
          </div>
        ) : (
          <div className="space-y-3">
            {state.bookmarks.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-800 p-8 text-center text-xs text-slate-500">
                No saved current affairs yet. Bookmark important live articles to build your personal revision sheet.
              </div>
            ) : (
              state.bookmarks.map((bm) => (
                <div
                  key={bm.id}
                  className="rounded-xl border border-slate-800 bg-slate-950/70 p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] text-cyan-300 font-medium">{bm.source}</span>
                    <button
                      onClick={() =>
                        onToggleBookmark({
                          id: bm.id,
                          title: bm.title,
                          summary: bm.summary,
                          source: bm.source,
                          link: bm.link,
                          tags: bm.tags,
                        })
                      }
                      className="text-[11px] text-rose-400 hover:underline cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                  <h4 className="mt-1 text-sm font-semibold text-white">{bm.title}</h4>
                  <p className="mt-1 text-xs text-slate-400">{bm.summary}</p>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};
