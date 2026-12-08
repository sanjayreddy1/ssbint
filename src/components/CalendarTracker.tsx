import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, CheckCircle2 } from 'lucide-react';
import { api, getLocalDateKey } from '../api';
import { FeedbackCard } from './FeedbackCard';

export const CalendarTracker: React.FC = () => {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth()); // 0-indexed
  const [daysData, setDaysData] = useState<Record<string, any>>({});
  const [selectedDate, setSelectedDate] = useState(getLocalDateKey());
  const [dayDetails, setDayDetails] = useState<{ submissions: any[]; gdSessions: any[] } | null>(null);
  const [loadingDay, setLoadingDay] = useState(false);

  const monthStr = `${year}-${String(month + 1).padStart(2, '0')}`;

  useEffect(() => {
    api.getCalendar(monthStr).then((res) => setDaysData(res.days)).catch(console.error);
  }, [monthStr]);

  useEffect(() => {
    setLoadingDay(true);
    api
      .getDayDetails(selectedDate)
      .then((res) => setDayDetails(res))
      .catch(console.error)
      .finally(() => setLoadingDay(false));
  }, [selectedDate]);

  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const prevMonth = () => {
    if (month === 0) {
      setYear((y) => y - 1);
      setMonth(11);
    } else {
      setMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (month === 11) {
      setYear((y) => y + 1);
      setMonth(0);
    } else {
      setMonth((m) => m + 1);
    }
  };

  const monthLabel = new Date(year, month, 1).toLocaleString('default', {
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
            <CalendarIcon className="w-6 h-6 text-emerald-400" />
            Preparation Calendar & History
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Track daily consistency and click any date to inspect stored responses & AI OLQ feedback.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-xl p-1">
          <button onClick={prevMonth} className="p-2 hover:bg-slate-800 rounded-lg text-slate-300">
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="px-3 text-sm font-semibold text-slate-100 min-w-[140px] text-center">
            {monthLabel}
          </span>
          <button onClick={nextMonth} className="p-2 hover:bg-slate-800 rounded-lg text-slate-300">
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendar Grid */}
        <div className="lg:col-span-2 rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
          <div className="grid grid-cols-7 gap-2 text-center text-xs font-semibold text-slate-500 mb-3">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
              <div key={d}>{d}</div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-2">
            {Array.from({ length: firstDayOfMonth }).map((_, idx) => (
              <div key={`empty-${idx}`} className="h-20 rounded-xl bg-slate-950/30" />
            ))}

            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const dayNum = idx + 1;
              const dateKey = `${monthStr}-${String(dayNum).padStart(2, '0')}`;
              const info = daysData[dateKey];
              const doneTasks = info?.tasks?.filter((t: any) => t.completed === 1).length || 0;
              const isSelected = selectedDate === dateKey;
              const isToday = getLocalDateKey() === dateKey;

              return (
                <button
                  key={dateKey}
                  onClick={() => setSelectedDate(dateKey)}
                  className={`h-20 rounded-xl border p-2 flex flex-col justify-between text-left transition ${
                    isSelected
                      ? 'border-emerald-400 bg-emerald-500/15'
                      : doneTasks > 0
                      ? 'border-emerald-500/30 bg-emerald-950/20 hover:border-emerald-500/50'
                      : 'border-slate-800 bg-slate-950/60 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span
                      className={`text-xs font-semibold ${
                        isToday ? 'text-emerald-400 underline' : 'text-slate-300'
                      }`}
                    >
                      {dayNum}
                    </span>
                    {doneTasks > 0 && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                  </div>

                  {doneTasks > 0 ? (
                    <div className="space-y-0.5">
                      <div className="text-[10px] font-medium text-emerald-300">
                        {doneTasks} task{doneTasks > 1 ? 's' : ''}
                      </div>
                      {info?.avgScore !== null && (
                        <div className="text-[10px] text-slate-400">Avg {info.avgScore}/10</div>
                      )}
                    </div>
                  ) : (
                    <div className="text-[10px] text-slate-600">—</div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Date Details */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 space-y-4 max-h-[640px] overflow-y-auto">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h2 className="font-semibold text-slate-100">Logs for {selectedDate}</h2>
            <span className="text-xs text-slate-400">
              {(dayDetails?.submissions.length || 0) + (dayDetails?.gdSessions.length || 0)} entries
            </span>
          </div>

          {loadingDay ? (
            <p className="text-sm text-slate-400">Loading saved records...</p>
          ) : (dayDetails?.submissions.length || 0) === 0 && (dayDetails?.gdSessions.length || 0) === 0 ? (
            <p className="text-sm text-slate-500">No drills recorded on this date.</p>
          ) : (
            <div className="space-y-4">
              {dayDetails?.submissions.map((sub) => (
                <div key={sub.id} className="space-y-2 rounded-xl bg-slate-950/70 border border-slate-800 p-3.5">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-sky-300">{sub.module}</span>
                    {sub.score !== null && (
                      <span className="text-xs px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300">
                        {sub.score}/{sub.max_score || 10}
                      </span>
                    )}
                  </div>
                  {sub.prompt_ref && <p className="text-xs text-slate-400">{sub.prompt_ref}</p>}
                  {sub.ai_feedback && <FeedbackCard feedback={sub.ai_feedback} title="Stored AI Feedback" />}
                </div>
              ))}

              {dayDetails?.gdSessions.map((gd) => (
                <div key={gd.id} className="space-y-2 rounded-xl bg-slate-950/70 border border-slate-800 p-3.5">
                  <div className="text-sm font-semibold text-purple-300">Voice GD: {gd.topic}</div>
                  <p className="text-xs text-slate-400">
                    {gd.transcript?.length || 0} spoken turns recorded
                  </p>
                  {gd.ai_feedback && <FeedbackCard feedback={gd.ai_feedback} title="GTO GD Feedback" />}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
