import React, { useState } from 'react';
import { Plus, Trash2, Calendar, Code2, Shield, GraduationCap } from 'lucide-react';
import { AashiState, PillarId } from '../types';
import { TIMELINE_2027 } from '../data/seedData';

interface Props {
  state: AashiState;
  onUpdateProgress: (topicId: string, progress: number) => void;
  onAddTopic: (input: {
    pillar: PillarId;
    category: string;
    title: string;
    targetMonth: string;
    resourceNote?: string;
  }) => void;
  onDeleteTopic: (topicId: string) => void;
}

export const RoadmapView: React.FC<Props> = ({
  state,
  onUpdateProgress,
  onAddTopic,
  onDeleteTopic,
}) => {
  const [filter, setFilter] = useState<'all' | PillarId>('all');
  const [title, setTitle] = useState('');
  const [pillar, setPillar] = useState<PillarId>('placement');
  const [category, setCategory] = useState('DSA (From Basics)');
  const [targetMonth, setTargetMonth] = useState('Mar 2027');
  const [resourceNote, setResourceNote] = useState('');

  const filteredTopics =
    filter === 'all'
      ? state.roadmap
      : state.roadmap.filter((r) => r.pillar === filter);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddTopic({
      pillar,
      category,
      title,
      targetMonth,
      resourceNote,
    });
    setTitle('');
    setResourceNote('');
  };

  return (
    <div className="space-y-6 pb-10">
      {/* Header + Filter Pills */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">2027 Master Roadmap</h1>
          <p className="text-xs text-slate-400">
            Track real syllabus &amp; skill coverage — Placements (P1), AFCAT 2 &amp; CDS 2 (P2), College &amp; NCC.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'all', label: 'All Pillars' },
            { id: 'placement', label: 'Placement P1' },
            { id: 'defence', label: 'AFCAT / CDS P2' },
            { id: 'college_ncc', label: 'College & NCC' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id as 'all' | PillarId)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                filter === tab.id
                  ? 'bg-cyan-500 text-slate-950 font-semibold'
                  : 'border border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Add Roadmap Milestone */}
      <form
        onSubmit={handleAdd}
        className="rounded-2xl border border-slate-800 bg-[#0c1220] p-4 grid grid-cols-1 gap-2.5 md:grid-cols-6"
      >
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Add milestone or syllabus unit..."
          className="md:col-span-2 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
        />
        <select
          value={pillar}
          onChange={(e) => setPillar(e.target.value as PillarId)}
          className="rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs text-slate-200 focus:border-cyan-500 focus:outline-none"
        >
          <option value="placement">Placement P1</option>
          <option value="defence">Defence P2</option>
          <option value="college_ncc">College &amp; NCC</option>
        </select>
        <input
          type="text"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          placeholder="Category"
          className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-cyan-500 focus:outline-none"
        />
        <input
          type="text"
          value={targetMonth}
          onChange={(e) => setTargetMonth(e.target.value)}
          placeholder="Target (e.g., May 2027)"
          className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-cyan-500 focus:outline-none"
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1 rounded-xl bg-cyan-500 px-3 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add Milestone
        </button>
      </form>

      {/* Topic Cards */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {filteredTopics.map((topic) => {
          const badgeStyle =
            topic.pillar === 'placement'
              ? 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30'
              : topic.pillar === 'defence'
                ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                : 'bg-violet-500/15 text-violet-300 border-violet-500/30';
          const Icon =
            topic.pillar === 'placement'
              ? Code2
              : topic.pillar === 'defence'
                ? Shield
                : GraduationCap;

          return (
            <div
              key={topic.id}
              className="rounded-2xl border border-slate-800/90 bg-[#0c1220] p-4 flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-semibold ${badgeStyle}`}
                    >
                      <Icon className="w-3 h-3" />
                      {topic.category}
                    </span>
                    <span className="text-[11px] text-slate-400">{topic.targetMonth}</span>
                  </div>
                  <button
                    onClick={() => onDeleteTopic(topic.id)}
                    className="text-slate-500 hover:text-rose-400 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <h3 className="mt-2 text-sm font-semibold text-slate-100">{topic.title}</h3>
                {topic.resourceNote && (
                  <p className="mt-1 text-xs text-slate-400">Notes: {topic.resourceNote}</p>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="text-slate-400 capitalize">
                    {topic.status.replace('_', ' ')}
                  </span>
                  <span className="font-mono font-semibold text-cyan-300">
                    {topic.progress}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={topic.progress}
                  onChange={(e) => onUpdateProgress(topic.id, Number(e.target.value))}
                  className="w-full accent-cyan-400 cursor-pointer"
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Master 2027 Timeline */}
      <div className="rounded-2xl border border-slate-800/90 bg-[#0c1220] p-5">
        <h2 className="text-sm font-semibold text-white flex items-center gap-2 mb-4">
          <Calendar className="w-4 h-4 text-cyan-400" />
          Jan–Sep 2027 Operating Phases
        </h2>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {TIMELINE_2027.map((phase) => (
            <div
              key={phase.id}
              className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-cyan-300">{phase.period}</span>
                <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-300">
                  ~{phase.dailyBudgetHrs}h/day
                </span>
              </div>
              <div className="mt-1 text-sm font-semibold text-white">{phase.title}</div>
              <p className="mt-1 text-xs text-slate-400">{phase.focus}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
