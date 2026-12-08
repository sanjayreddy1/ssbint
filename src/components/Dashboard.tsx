import React from 'react';
import {
  Flame,
  Target,
  Clock,
  CheckCircle2,
  Circle,
  ArrowRight,
  TrendingUp,
  Database,
  Brain,
  Shield,
} from 'lucide-react';
import type { ActiveView, DashboardData } from '../types';

interface Props {
  data: DashboardData;
  onNavigate: (view: ActiveView) => void;
}

export const Dashboard: React.FC<Props> = ({ data, onNavigate }) => {
  const { week, targets, streak, taskMap, recentSubmissions, stats, targetEntry } = data;

  const dailyChecklist: Array<{
    key: string;
    stage: 'Screening' | 'Psychology';
    title: string;
    subtitle: string;
    view: ActiveView;
  }> = [
    {
      key: 'OIR',
      stage: 'Screening',
      title: 'OIR-1 & OIR-2 (Image Reasoning)',
      subtitle: `${targets.oirMinutes} mins daily • ${targets.oirQuestions} visual questions`,
      view: 'oir',
    },
    {
      key: 'PPDT_GD',
      stage: 'Screening',
      title: 'PPDT, Story, Narration & Voice GD',
      subtitle: `${targets.ppdt} picture${targets.ppdt > 1 ? 's' : ''} • Multi-model AI voice group`,
      view: 'ppdt',
    },
    {
      key: 'TAT',
      stage: 'Psychology',
      title: 'TAT (Thematic Apperception Test)',
      subtitle: `${targets.tat} images • 15s blurry + 4 mins writing`,
      view: 'tat',
    },
    {
      key: 'WAT',
      stage: 'Psychology',
      title: 'WAT (Word Association Test)',
      subtitle: `${targets.wat} words daily • 15s per word`,
      view: 'wat',
    },
    {
      key: 'SRT',
      stage: 'Psychology',
      title: 'SRT (Situation Reaction Test)',
      subtitle: `${targets.srt} situations daily`,
      view: 'srt',
    },
    {
      key: 'SD',
      stage: 'Psychology',
      title: 'SD (Self Description) & Feedback',
      subtitle: '5-perspective self-assessment',
      view: 'sd',
    },
  ];

  const completedToday = dailyChecklist.filter((item) => taskMap[item.key]?.completed === 1).length;

  return (
    <div className="space-y-6">
      {/* Top Hero Banner */}
      <div className="rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950/30 p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-400">
              <Shield className="w-4 h-4" />
              <span>{targetEntry} • Week {week} Progressive Protocol</span>
            </div>
            <h1 className="text-2xl font-bold text-slate-50 mt-1">
              Daily SSB Command Center
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              All sessions, voice GD transcripts, and AI Examiner feedback are saved automatically.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => onNavigate('calendar')}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-sm font-medium text-slate-200 border border-slate-700 transition"
            >
              Open Prep Calendar
            </button>
            <button
              onClick={() => onNavigate('oir')}
              className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-sm font-semibold text-slate-950 transition"
            >
              Start Today&apos;s Drill
            </button>
          </div>
        </div>

        {/* Stat Pills */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
          <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-4">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Daily Streak</span>
              <Flame className="w-4 h-4 text-amber-400" />
            </div>
            <div className="text-2xl font-bold text-slate-100 mt-1">{streak} days</div>
          </div>

          <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-4">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Today&apos;s Tasks</span>
              <Target className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-2xl font-bold text-slate-100 mt-1">
              {completedToday} / {dailyChecklist.length}
            </div>
          </div>

          <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-4">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Avg OLQ Score</span>
              <TrendingUp className="w-4 h-4 text-sky-400" />
            </div>
            <div className="text-2xl font-bold text-slate-100 mt-1">
              {stats.avgScore ? `${stats.avgScore}/10` : '—'}
            </div>
          </div>

          <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-4">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Stored Practice</span>
              <Clock className="w-4 h-4 text-purple-400" />
            </div>
            <div className="text-2xl font-bold text-slate-100 mt-1">
              {stats.totalMinutes} mins <span className="text-xs font-normal text-slate-500">({stats.totalSubmissions} logs)</span>
            </div>
          </div>
        </div>
      </div>

      {/* Daily Tasks Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-100">
              Today&apos;s Daily Tasks ({data.dateKey})
            </h2>
            <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
              Week {week} Load
            </span>
          </div>

          <div className="space-y-3">
            {dailyChecklist.map((task) => {
              const done = taskMap[task.key]?.completed === 1;
              return (
                <div
                  key={task.key}
                  onClick={() => onNavigate(task.view)}
                  className={`group cursor-pointer rounded-xl border p-4 flex items-center justify-between transition ${
                    done
                      ? 'bg-emerald-950/20 border-emerald-500/30 hover:border-emerald-500/50'
                      : 'bg-slate-900/70 border-slate-800 hover:border-slate-700 hover:bg-slate-900'
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    {done ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                    ) : (
                      <Circle className="w-5 h-5 text-slate-600 group-hover:text-slate-400 shrink-0" />
                    )}
                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded ${
                            task.stage === 'Screening'
                              ? 'bg-sky-500/15 text-sky-300'
                              : 'bg-purple-500/15 text-purple-300'
                          }`}
                        >
                          {task.stage}
                        </span>
                        <h3 className="font-medium text-slate-100">{task.title}</h3>
                      </div>
                      <p className="text-xs text-slate-400 mt-1">{task.subtitle}</p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-emerald-400 group-hover:translate-x-0.5 transition" />
                </div>
              );
            })}
          </div>
        </div>

        {/* Progressive Week-Wise Scaling & Recent Activity */}
        <div className="space-y-6">
          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-100">
              <Brain className="w-4 h-4 text-sky-400" />
              <span>Week-Wise Progressive Plan</span>
            </div>
            <div className="space-y-2 text-xs">
              {[
                { w: 1, label: 'Week 1 (Current Base)', desc: 'OIR 15m • TAT 5 • WAT 10 • SRT 5' },
                { w: 2, label: 'Week 2 (Build-up)', desc: 'OIR 15m (14Q) • TAT 7 • WAT 20 • SRT 10' },
                { w: 3, label: 'Week 3 (Intensity)', desc: 'OIR 15m (18Q) • TAT 9 • WAT 35 • SRT 20' },
                { w: 4, label: 'Week 4+ (Full SSB)', desc: 'OIR 15m (22Q) • TAT 12 • WAT 60 • SRT 30' },
              ].map((row) => (
                <div
                  key={row.w}
                  className={`p-2.5 rounded-lg border ${
                    (week >= 4 && row.w === 4) || week === row.w
                      ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-200'
                      : 'bg-slate-950/60 border-slate-800 text-slate-400'
                  }`}
                >
                  <div className="font-semibold">{row.label}</div>
                  <div className="mt-0.5 opacity-85">{row.desc}</div>
                </div>
              ))}
            </div>
            <p className="text-[11px] text-slate-500">
              You can adjust your start date or test any week in Settings.
            </p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-100">
              <Database className="w-4 h-4 text-emerald-400" />
              <span>Recent Practice Logs</span>
            </div>
            {recentSubmissions.length === 0 ? (
              <p className="text-xs text-slate-500">
                No completed drills yet. Complete any Screening or Psychology module to see stored history.
              </p>
            ) : (
              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                {recentSubmissions.slice(0, 6).map((sub) => (
                  <div
                    key={sub.id}
                    className="p-2.5 rounded-lg bg-slate-950/70 border border-slate-800 flex items-center justify-between text-xs"
                  >
                    <div>
                      <div className="font-medium text-slate-200">{sub.module}</div>
                      <div className="text-slate-500">{sub.date_key} • Week {sub.week_number}</div>
                    </div>
                    {sub.score !== null && (
                      <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 font-semibold">
                        {sub.score}/{sub.max_score || 10}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
