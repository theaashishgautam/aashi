import React, { useMemo, useState } from 'react';
import {
  Search,
  Shield,
  Flame,
  Award,
  BookOpen,
  Sparkles,
  Crosshair,
  Building2,
} from 'lucide-react';
import {
  CAPF_FORCES,
  DEFENCE_HARDWARE,
  GALLANTRY_MEDALS,
  JOINT_EXERCISES,
  MILITARY_COMMANDS,
  MULTI_EXAM_CAPSULES,
  PAST_BATTLES,
  TRISERVICE_RANKS,
} from '../data/examVault';

interface Props {
  onAskMentor: (prompt: string) => void;
}

type VaultTab = 'hardware' | 'battles' | 'ranks_medals' | 'exercises_capf' | 'multi_exam';

export const KnowledgeVault: React.FC<Props> = ({ onAskMentor }) => {
  const [tab, setTab] = useState<VaultTab>('hardware');
  const [search, setSearch] = useState('');
  const [hwFilter, setHwFilter] = useState<string>('All');

  const q = search.trim().toLowerCase();

  const filteredHardware = useMemo(() => {
    return DEFENCE_HARDWARE.filter((item) => {
      if (hwFilter !== 'All' && item.category !== hwFilter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.specs.toLowerCase().includes(q) ||
        item.service.toLowerCase().includes(q) ||
        item.examFacts.some((f) => f.toLowerCase().includes(q))
      );
    });
  }, [hwFilter, q]);

  const filteredBattles = useMemo(() => {
    if (!q) return PAST_BATTLES;
    return PAST_BATTLES.filter(
      (b) =>
        b.name.toLowerCase().includes(q) ||
        b.war.toLowerCase().includes(q) ||
        b.heroesAndMedals.toLowerCase().includes(q) ||
        b.summary.toLowerCase().includes(q)
    );
  }, [q]);

  const filteredCapsules = useMemo(() => {
    if (!q) return MULTI_EXAM_CAPSULES;
    return MULTI_EXAM_CAPSULES.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        c.keyPoints.some((p) => p.toLowerCase().includes(q))
    );
  }, [q]);

  return (
    <div className="space-y-5 pb-10">
      {/* Header + Search */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Exam Knowledge Vault</h1>
          <p className="text-xs text-slate-400">
            Zero-fluff built-in encyclopedia: Jets, Missiles, Warships, Past Battles, Tri-Service Ranks, Medals, Exercises, CAPF, UPSC Polity &amp; SSC Static GK.
          </p>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Rafale, BrahMos, Rezang La, 42nd..."
            className="w-full rounded-xl border border-slate-700 bg-slate-950 pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Vault Section Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'hardware', label: 'Jets, Missiles & Navy', icon: Shield },
          { id: 'battles', label: 'Past Battles & Ops', icon: Flame },
          { id: 'ranks_medals', label: 'Ranks, Commands & Medals', icon: Award },
          { id: 'exercises_capf', label: 'Exercises & CAPF Forces', icon: Crosshair },
          { id: 'multi_exam', label: 'UPSC / SSC / RBI / CS', icon: BookOpen },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id as VaultTab)}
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

      {/* TAB 1: Defence Hardware */}
      {tab === 'hardware' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {[
              'All',
              'Fighter Jets & Aircraft',
              'Missiles & Air Defence',
              'Navy Ships & Submarines',
              'Helicopters & Army',
            ].map((cat) => (
              <button
                key={cat}
                onClick={() => setHwFilter(cat)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-medium cursor-pointer ${
                  hwFilter === cat
                    ? 'bg-amber-500/20 border border-amber-500/40 text-amber-300'
                    : 'border border-slate-800 bg-slate-900 text-slate-400'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
            {filteredHardware.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-slate-800/90 bg-[#0c1220] p-4 flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-md bg-amber-500/15 border border-amber-500/30 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
                      {item.category}
                    </span>
                    <span className="text-[11px] font-semibold text-cyan-300">{item.service}</span>
                  </div>
                  <h3 className="mt-2 text-sm font-bold text-white">{item.name}</h3>
                  <div className="text-[11px] text-slate-400">
                    Origin: <span className="text-slate-300">{item.origin}</span>
                  </div>
                  <div className="mt-1 rounded-lg bg-slate-950/70 border border-slate-800/80 px-2.5 py-1.5 text-[11px] text-cyan-200/90 font-mono">
                    {item.specs}
                  </div>
                  <ul className="mt-2.5 space-y-1.5 text-xs text-slate-300">
                    {item.examFacts.map((fact, idx) => (
                      <li key={idx}>• {fact}</li>
                    ))}
                  </ul>
                </div>

                <button
                  onClick={() =>
                    onAskMentor(
                      `Quiz me with 3 tricky CDS/AFCAT questions on "${item.name}" and tell me any latest 2025-2026 induction updates about it.`
                    )
                  }
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-cyan-300 hover:text-cyan-200 cursor-pointer"
                >
                  <Sparkles className="w-3 h-3" /> Quiz me on {item.name} →
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: Past Battles & Military History */}
      {tab === 'battles' && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredBattles.map((battle) => (
            <div
              key={battle.id}
              className="rounded-2xl border border-slate-800/90 bg-[#0c1220] p-5 flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="rounded-md bg-rose-500/15 border border-rose-500/30 px-2 py-0.5 text-[10px] font-semibold text-rose-300">
                    {battle.war}
                  </span>
                  <span className="text-xs font-mono text-slate-400">{battle.year}</span>
                </div>
                <h3 className="mt-2 text-base font-bold text-white">{battle.name}</h3>
                <p className="mt-1 text-xs font-semibold text-amber-300">
                  {battle.heroesAndMedals}
                </p>
                <p className="mt-2 text-xs text-slate-300 leading-relaxed">{battle.summary}</p>
                <ul className="mt-2.5 space-y-1 text-xs text-slate-400">
                  {battle.examAndSsbPoints.map((pt, i) => (
                    <li key={i}>▸ {pt}</li>
                  ))}
                </ul>
              </div>

              <button
                onClick={() =>
                  onAskMentor(
                    `Give me an SSB interview & CDS GK deep-dive on "${battle.name}" — why did India win or hold, and how should I cite it in SSB Personal Interview?`
                  )
                }
                className="inline-flex items-center gap-1 text-[11px] font-medium text-rose-300 hover:text-rose-200 cursor-pointer"
              >
                <Sparkles className="w-3 h-3" /> SSB Interview Angle →
              </button>
            </div>
          ))}
        </div>
      )}

      {/* TAB 3: Tri-Service Ranks, Commands & Gallantry Medals */}
      {tab === 'ranks_medals' && (
        <div className="space-y-5">
          {/* Equivalent Ranks Table */}
          <div className="rounded-2xl border border-slate-800 bg-[#0c1220] p-5 overflow-x-auto">
            <h2 className="text-sm font-bold text-white mb-3">
              Tri-Service Commissioned Officer Equivalent Ranks
            </h2>
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400">
                  <th className="py-2 pr-3">#</th>
                  <th className="py-2 pr-3 text-emerald-300">Indian Army</th>
                  <th className="py-2 pr-3 text-cyan-300">Indian Navy</th>
                  <th className="py-2 text-sky-300">Indian Air Force</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {TRISERVICE_RANKS.map((row) => (
                  <tr key={row.level} className="hover:bg-slate-900/50">
                    <td className="py-2 pr-3 font-mono text-slate-500">{row.level}</td>
                    <td className="py-2 pr-3 font-medium text-slate-100">{row.army}</td>
                    <td className="py-2 pr-3 font-medium text-slate-100">{row.navy}</td>
                    <td className="py-2 font-medium text-slate-100">{row.iaf}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Gallantry Awards */}
          <div className="rounded-2xl border border-slate-800 bg-[#0c1220] p-5">
            <h2 className="text-sm font-bold text-white mb-3">
              Gallantry Awards &amp; Medals (Order of Precedence)
            </h2>
            <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 lg:grid-cols-3">
              {GALLANTRY_MEDALS.map((m) => (
                <div
                  key={m.name}
                  className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-amber-300">
                      #{m.order} {m.name}
                    </span>
                    <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-300">
                      {m.category}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-slate-400">{m.fact}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Military Commands & HQs */}
          <div className="rounded-2xl border border-slate-800 bg-[#0c1220] p-5">
            <h2 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
              <Building2 className="w-4 h-4 text-cyan-400" />
              All 18 Indian Armed Forces Commands &amp; Headquarters
            </h2>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {MILITARY_COMMANDS.map((cmd) => (
                <div
                  key={`${cmd.service}-${cmd.name}`}
                  className="rounded-xl border border-slate-800 bg-slate-950/60 px-3 py-2 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="text-xs font-semibold text-white">{cmd.name}</div>
                    <div className="text-[11px] text-cyan-300">{cmd.hq}</div>
                  </div>
                  <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-semibold text-slate-300">
                    {cmd.service}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: Joint Exercises & CAPF Forces */}
      {tab === 'exercises_capf' && (
        <div className="space-y-5">
          <div className="rounded-2xl border border-slate-800 bg-[#0c1220] p-5">
            <h2 className="text-sm font-bold text-white mb-3">
              High-Frequency Joint Military Exercises (CDS / AFCAT / SSC Favorite)
            </h2>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {JOINT_EXERCISES.map((ex) => (
                <div
                  key={ex.name}
                  className="rounded-xl border border-slate-800 bg-slate-950/70 p-3"
                >
                  <div className="text-xs font-bold text-cyan-300">{ex.name}</div>
                  <div className="mt-1 text-xs text-white">Partner: {ex.country}</div>
                  <div className="text-[11px] text-slate-400">Service: {ex.service}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-[#0c1220] p-5">
            <h2 className="text-sm font-bold text-white mb-3">
              Central Armed Police Forces (CAPF) &amp; Assam Rifles Quick Sheet
            </h2>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {CAPF_FORCES.map((f) => (
                <div
                  key={f.force}
                  className="rounded-xl border border-emerald-500/20 bg-slate-950/70 p-3.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-emerald-300">{f.force}</span>
                    <span className="text-[11px] font-mono text-slate-400">Est. {f.raised}</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-200">{f.role}</p>
                  <p className="mt-1 text-[11px] text-slate-400 italic">Motto: {f.motto}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: UPSC / SSC / Banking / Placements Knowledge Capsules */}
      {tab === 'multi_exam' && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredCapsules.map((cap) => (
            <div
              key={cap.id}
              className="rounded-2xl border border-slate-800 bg-[#0c1220] p-5 flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-md bg-indigo-500/15 border border-indigo-500/30 px-2 py-0.5 text-[10px] font-semibold text-indigo-300">
                    {cap.category}
                  </span>
                  <div className="flex gap-1">
                    {cap.examModes.map((m) => (
                      <span
                        key={m}
                        className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] uppercase text-slate-300"
                      >
                        {m}
                      </span>
                    ))}
                  </div>
                </div>
                <h3 className="mt-2 text-sm font-bold text-white">{cap.title}</h3>
                <ul className="mt-2.5 space-y-1.5 text-xs text-slate-300">
                  {cap.keyPoints.map((pt, i) => (
                    <li key={i}>• {pt}</li>
                  ))}
                </ul>
              </div>
              <div className="border-t border-slate-800 pt-2.5 flex items-center justify-between gap-2">
                <span className="text-[11px] text-amber-300/90">{cap.examTip}</span>
                <button
                  onClick={() =>
                    onAskMentor(
                      `Give me 3 rapid-fire exam questions and mnemonics to master "${cap.title}".`
                    )
                  }
                  className="shrink-0 text-[11px] font-semibold text-cyan-300 hover:text-cyan-200 cursor-pointer"
                >
                  Drill Me →
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
