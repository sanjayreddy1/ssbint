import type {
  DashboardData,
  OirQuestion,
  PicturePrompt,
  WatWord,
  SrtSituation,
  GdParticipant,
  GdTurn,
  AiFeedback,
} from './types';

async function apiFetch<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(err || `Request failed (${res.status})`);
  }
  return res.json();
}

export function getLocalDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const api = {
  getDashboard: (date = getLocalDateKey()) =>
    apiFetch<DashboardData>(`/api/dashboard?date=${encodeURIComponent(date)}`),

  getCalendar: (month: string) =>
    apiFetch<{
      month: string;
      days: Record<
        string,
        {
          tasks: Array<{ module: string; completed: number; completed_count: number; target_count: number }>;
          submissionsCount: number;
          avgScore: number | null;
        }
      >;
    }>(`/api/calendar?month=${encodeURIComponent(month)}`),

  getDayDetails: (dateKey: string) =>
    apiFetch<{
      dateKey: string;
      submissions: any[];
      gdSessions: any[];
    }>(`/api/day/${encodeURIComponent(dateKey)}`),

  getOirSession: (category: 'ALL' | 'OIR-1' | 'OIR-2' = 'ALL') =>
    apiFetch<{ week: number; durationMinutes: number; questions: OirQuestion[] }>(
      `/api/oir/session?category=${category}`
    ),

  getPictures: (type: 'PPDT' | 'TAT', count?: number) =>
    apiFetch<{ week: number; count: number; pictures: PicturePrompt[] }>(
      `/api/pictures?type=${type}${count ? `&count=${count}` : ''}`
    ),

  getWatSession: (count?: number) =>
    apiFetch<{ week: number; count: number; words: WatWord[] }>(
      `/api/wat/session${count ? `?count=${count}` : ''}`
    ),

  getSrtSession: (count?: number) =>
    apiFetch<{ week: number; count: number; situations: SrtSituation[] }>(
      `/api/srt/session${count ? `?count=${count}` : ''}`
    ),

  submitModule: (payload: {
    dateKey?: string;
    module: string;
    subType?: string;
    promptRef?: string;
    responseData: unknown;
    score?: number | null;
    maxScore?: number | null;
    durationSeconds?: number;
    evaluateWithAi?: boolean;
    targetCount?: number;
    completedCount?: number;
  }) =>
    apiFetch<{
      id: number;
      dateKey: string;
      week: number;
      score: number | null;
      maxScore: number | null;
      aiFeedback: AiFeedback | null;
    }>('/api/submissions', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getGdParticipants: () =>
    apiFetch<{ participants: GdParticipant[] }>('/api/gd/participants'),

  runGdTurn: (payload: {
    participantId: string;
    topic: string;
    ppdtStory: string;
    history: GdTurn[];
    userMessage?: string;
  }) =>
    apiFetch<GdTurn>('/api/gd/turn', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  saveGdSession: (payload: {
    dateKey?: string;
    topic: string;
    ppdtStory: string;
    transcript: GdTurn[];
  }) =>
    apiFetch<{ id: number; aiFeedback: AiFeedback }>('/api/gd/save', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getSettings: () =>
    apiFetch<{
      start_date: string;
      week_override: string;
      target_entry: string;
      current_week: number;
      targets: DashboardData['targets'];
      hasGroq: boolean;
      hasGemini: boolean;
      dbPath: string;
    }>('/api/settings'),

  saveSettings: (payload: Record<string, string>) =>
    apiFetch<{ ok: true; current_week: number; targets: DashboardData['targets'] }>('/api/settings', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};
