import { AashiState, MentorMessage, PillarId, TaskPriority } from '../types';
import { getTodayISO } from '../data/seedData';

interface MentorResponse {
  content: string;
  suggestedTasks?: MentorMessage['suggestedTasks'];
}

function buildSystemPrompt(state: AashiState): string {
  const today = getTodayISO();
  const todayTasks = state.tasks.filter((t) => t.date === today);
  const completedToday = todayTasks.filter((t) => t.completed).length;
  const recentCheckins = state.checkins.slice(0, 5);
  const roadmapSummary = state.roadmap
    .map((r) => `- [${r.pillar}] ${r.title}: ${r.progress}% (${r.status}, target ${r.targetMonth})`)
    .join('\n');

  const toneDirective =
    state.settings.mentorTone === 'brutal'
      ? 'Be direct, sharp, and zero-excuses. Call out procrastination, over-planning, and resource-hoarding immediately, while keeping guidance constructive and grounded.'
      : state.settings.mentorTone === 'strict'
        ? 'Be a strict, disciplined personal mentor and accountability partner. No fluffy motivational speeches. Call out procrastination or overloading honestly, and give concrete next actions.'
        : 'Be calm, structured, supportive, yet firm on daily execution and consistency.';

  return `You are "${state.settings.assistantName}", ${state.settings.userName}'s always-running personal AI mentor, planning assistant, and strict accountability OS.

TONE & ROLE:
${toneDirective}
- Never suggest hoarding more courses, playlists, or PDFs. ${state.settings.userName} already has enough notes and resources — your job is to force execution using existing resources.
- Keep responses punchy, structured, and immediately actionable (bullets, exact durations, exact next action).

USER CONTEXT (2027 MISSION):
- Student in 6th Semester Engineering + active NCC cadet.
- January 2027: Republic Day preparation (NCC heavy).
- February 2027: 6th Sem Midsems.
- April 2027: 6th Sem Endsems.
- Post-April / Summer 2027: Campus Placements.
- September 2027: AFCAT 2 2027 and CDS 2 2027 exam window (plus future defence/govt exams).
- Priority 1 (Placements): Restarting DSA from basics; has basic dev knowledge and needs real projects; Core CS, resume, GitHub, interviews.
- Priority 2 (Defence & Competitive Exams): Starting AFCAT 2 & CDS 2 from basics, plus future CAPF / SSC / UPSC exams.
- ACTIVE EXAM MODES RIGHT NOW: ${(state.settings.activeExamModes || ['cds', 'afcat']).map((m) => m.toUpperCase()).join(', ')}.
  * Adapt your facts, current affairs, quiz questions, lecturettes, and exam framing to these exact active exam modes (e.g., for CDS/AFCAT emphasize Indian defence hardware, jets, missiles, tri-service ranks, past battles, medals, SSB lecturettes; for UPSC/CAPF emphasize Polity, GS I-IV, Editorial analysis, Internal Security, Paper-II essays; for SSC emphasize crisp one-liners & Static GK; for Placements emphasize DSA & Core CS).
- Non-negotiable: College 6th Sem CGPA protection & NCC responsibilities.
- Daily realistic time outside college & NCC: ~${state.settings.dailyStudyHours} hours/day.
- Morning briefing: ${state.settings.morningBriefingTime} | Evening check-in: ${state.settings.eveningCheckinTime}.

LIVE STATUS (${today}):
- Streak: ${state.streakDays} day(s)
- Today's tasks (${completedToday}/${todayTasks.length} completed):
${todayTasks.map((t) => `  * [${t.completed ? 'DONE' : 'TODO'}] (${t.pillar}, ${t.durationMins}m, ${t.priority}) ${t.title}${t.blocker ? ` — Blocker: ${t.blocker}` : ''}`).join('\n') || '  * None planned yet'}
- Recent check-ins:
${recentCheckins.map((c) => `  * ${c.date}: ${c.completionRate}% (${c.completedCount}/${c.plannedCount}), mood=${c.mood}, blockers="${c.blockers || 'none'}"`).join('\n') || '  * No past check-ins logged yet'}
- Roadmap snapshot:
${roadmapSummary}

TASK CREATION FORMAT:
Whenever you propose concrete tasks that ${state.settings.userName} should add to today's command centre, you MAY append a JSON block wrapped strictly inside <AASHI_TASKS>...</AASHI_TASKS> at the very end of your reply like:
<AASHI_TASKS>
[
  {"title": "Solve 3 easy array problems without hints", "pillar": "placement", "durationMins": 60, "priority": "non_negotiable", "scheduledTime": "06:30"}
]
</AASHI_TASKS>
Allowed pillar values: "placement", "defence", "college_ncc".
Allowed priority values: "non_negotiable", "high", "normal".
Only include <AASHI_TASKS> when adding or replanning tasks makes sense.`;
}

function parseSuggestedTasks(rawText: string): MentorResponse {
  const regex = /<AASHI_TASKS>([\s\S]*?)<\/AASHI_TASKS>/i;
  const match = rawText.match(regex);
  if (!match) {
    return { content: rawText.trim() };
  }

  const cleanedContent = rawText.replace(regex, '').trim();
  try {
    const parsed = JSON.parse(match[1].trim());
    if (Array.isArray(parsed)) {
      const validPillars: PillarId[] = ['placement', 'defence', 'college_ncc'];
      const validPriorities: TaskPriority[] = ['non_negotiable', 'high', 'normal'];
      const tasks = parsed
        .filter((item) => item && typeof item.title === 'string')
        .map((item) => ({
          title: String(item.title).slice(0, 180),
          pillar: validPillars.includes(item.pillar) ? (item.pillar as PillarId) : 'placement',
          durationMins: Math.max(10, Math.min(240, Number(item.durationMins) || 45)),
          priority: validPriorities.includes(item.priority)
            ? (item.priority as TaskPriority)
            : 'high',
          scheduledTime: typeof item.scheduledTime === 'string' ? item.scheduledTime : undefined,
        }));
      return { content: cleanedContent, suggestedTasks: tasks.length ? tasks : undefined };
    }
  } catch {
    // Ignore malformed JSON tag and return plain text
  }
  return { content: cleanedContent };
}

function generateOfflineMentorReply(prompt: string, state: AashiState): MentorResponse {
  const today = getTodayISO();
  const todayTasks = state.tasks.filter((t) => t.date === today);
  const pending = todayTasks.filter((t) => !t.completed);
  const done = todayTasks.filter((t) => t.completed);
  const lower = prompt.toLowerCase();

  if (lower.includes('morning briefing') || lower.includes('briefing')) {
    const topThree = pending.slice(0, 3);
    return {
      content: `**6:00 AM Briefing (${today}) — Offline Mentor Mode**\n\nYou have **${pending.length} pending tasks** (${done.length} already done) inside your ${state.settings.dailyStudyHours}h budget.\n\n**Today's Execution Order:**\n${
        topThree.length
          ? topThree
              .map((t, i) => `${i + 1}. **[${t.pillar.toUpperCase()}]** ${t.title} (${t.durationMins} min)`)
              .join('\n')
          : '1. Add 1 DSA basics block (60m)\n2. Add 1 Project build commit (60m)\n3. Add 1 AFCAT/CDS block (45m)'
      }\n\n**Rule for today:** Do not open YouTube or collect new PDFs until Task #1 is marked done.\n\n*(Tip: Add your free Gemini API key in Settings -> AI Brain for full adaptive AI reasoning.)*`,
    };
  }

  if (lower.includes('evening') || lower.includes('check-in') || lower.includes('accountability')) {
    const rate = todayTasks.length ? Math.round((done.length / todayTasks.length) * 100) : 0;
    const verdict =
      rate >= 80
        ? 'Solid execution today. Lock in sleep on time so 6:00 AM stays sharp.'
        : rate >= 50
          ? 'Half-finished days build half-ready results. Identify the exact blocker and move the missed Priority 1 task to tomorrow morning.'
          : 'Hard truth: you under-executed today. Stop negotiating with yourself — cut tomorrow down to 3 strict blocks and finish Task #1 before college/NCC.';
    return {
      content: `**Evening Accountability Audit (${today})**\n- **Completed:** ${done.length}/${todayTasks.length} (${rate}%)\n- **Still Pending:** ${pending.map((t) => t.title).join('; ') || 'None'}\n\n**Strict Verdict:** ${verdict}`,
    };
  }

  if (lower.includes('busy') || lower.includes('ncc') || lower.includes('exam') || lower.includes('tired')) {
    return {
      content:
        "**Minimum Viable Day Activated.**\n\nWhen NCC parades or college exams eat your day, you do **not** drop to zero — you protect the streak with a tight 75-minute survival plan:\n1. 1 Easy DSA problem from basics (35m)\n2. 20m AFCAT/CDS English or Current Affairs notes\n3. 20m College subject revision\n\nClick **Apply Tasks** below to load this survival plan into today's Command Centre.",
      suggestedTasks: [
        {
          title: 'Minimum Viable DSA: 1 Easy Array/String problem (timed 35m)',
          pillar: 'placement',
          durationMins: 35,
          priority: 'non_negotiable',
        },
        {
          title: 'Minimum Viable Defence: 20m GK / Current Affairs revision from notes',
          pillar: 'defence',
          durationMins: 20,
          priority: 'non_negotiable',
        },
      ],
    };
  }

  return {
    content: `**aashi (Local Fallback Mode)**\n\nI heard you: "${prompt}"\n\nRight now you have **${pending.length} unfinished tasks** today (${done.length} completed). Stay locked on **Priority 1 (DSA + Project)** first, then **Priority 2 (AFCAT/CDS)**.\n\nTo enable my full live Gemini AI mentor brain (free tier), open **Settings → AI Brain** and paste your Google AI Studio Gemini API key.`,
  };
}

export async function askAashiMentor(
  userPrompt: string,
  state: AashiState
): Promise<MentorResponse> {
  const apiKey = state.settings.geminiApiKey.trim();
  if (!apiKey) {
    return generateOfflineMentorReply(userPrompt, state);
  }

  const model = state.settings.geminiModel.trim() || 'gemini-2.5-flash';
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const recentHistory = state.messages.slice(-10).map((m) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }],
  }));

  const body = {
    systemInstruction: {
      parts: [{ text: buildSystemPrompt(state) }],
    },
    contents: [
      ...recentHistory,
      {
        role: 'user',
        parts: [{ text: userPrompt }],
      },
    ],
    generationConfig: {
      temperature: 0.65,
      maxOutputTokens: 1024,
    },
  };

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const errText = await res.text();
      return {
        content: `**Gemini API Error (${res.status})**\nCheck your Gemini API key or model name in Settings.\n\n\`\`\`\n${errText.slice(0, 320)}\n\`\`\``,
      };
    }

    const data = await res.json();
    const replyText: string =
      data?.candidates?.[0]?.content?.parts
        ?.map((p: { text?: string }) => p.text || '')
        .join('\n') || 'I received an empty response. Try asking again.';

    return parseSuggestedTasks(replyText);
  } catch (err) {
    const fallback = generateOfflineMentorReply(userPrompt, state);
    return {
      content: `${fallback.content}\n\n*(Network offline or unreachable: ${
        err instanceof Error ? err.message : 'unknown error'
      })*`,
      suggestedTasks: fallback.suggestedTasks,
    };
  }
}
