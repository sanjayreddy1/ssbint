export interface ProgressiveTargets {
  week: number;
  oirMinutes: number;
  oirQuestions: number;
  ppdt: number;
  tat: number;
  wat: number;
  srt: number;
  sd: number;
}

export interface AiFeedback {
  overall_score: number;
  olqs_demonstrated: string[];
  strengths: string[];
  improvements: string[];
  examiner_hints?: string[];
  model_example?: string;
  summary: string;
  modelUsed?: string;
}

export interface DailyTaskRecord {
  id: number;
  date_key: string;
  module: string;
  completed: number;
  target_count: number;
  completed_count: number;
}

export interface SubmissionRecord {
  id: number;
  date_key: string;
  week_number: number;
  module: string;
  sub_type: string | null;
  prompt_ref: string;
  score: number | null;
  max_score: number | null;
  duration_seconds: number;
  ai_feedback: AiFeedback | null;
  response?: unknown;
  created_at: string;
}

export interface DashboardData {
  dateKey: string;
  week: number;
  targets: ProgressiveTargets;
  streak: number;
  targetEntry: string;
  startDate: string;
  taskMap: Record<string, DailyTaskRecord>;
  recentSubmissions: SubmissionRecord[];
  stats: {
    totalSubmissions: number;
    avgScore: number;
    totalMinutes: number;
  };
}

export interface OirQuestion {
  id: number;
  category: 'OIR-1' | 'OIR-2';
  topic: string;
  difficulty: number;
  question_text: string;
  svg_markup: string;
  options: string[];
  correct_index: number;
  explanation: string;
}

export interface PicturePrompt {
  id: number;
  test_type: 'PPDT' | 'TAT' | 'BOTH';
  title: string;
  theme_hint: string;
  svg_markup: string;
  difficulty: number;
}

export interface WatWord {
  id: number;
  word: string;
  difficulty: number;
  category: string;
}

export interface SrtSituation {
  id: number;
  situation: string;
  difficulty: number;
  olq_focus: string;
}

export interface GdParticipant {
  id: string;
  name: string;
  provider: string;
  model: string;
  persona: string;
  voicePitch: number;
  voiceRate: number;
}

export interface GdTurn {
  speaker: string;
  participantId: string;
  modelUsed: string;
  text: string;
  voicePitch?: number;
  voiceRate?: number;
}

export type ActiveView =
  | 'dashboard'
  | 'calendar'
  | 'oir'
  | 'ppdt'
  | 'tat'
  | 'wat'
  | 'srt'
  | 'sd'
  | 'settings';
