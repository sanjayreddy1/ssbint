import React, { useEffect, useState } from 'react';
import { ShieldAlert, CheckCircle2, Clock } from 'lucide-react';
import { api } from '../api';
import type { AiFeedback, SrtSituation } from '../types';
import { FeedbackCard } from './FeedbackCard';

interface Props {
  onComplete: () => void;
}

export const SrtModule: React.FC<Props> = ({ onComplete }) => {
  const [situations, setSituations] = useState<SrtSituation[]>([]);
  const [week, setWeek] = useState(1);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [secondsElapsed, setSecondsElapsed] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<AiFeedback | null>(null);

  const loadSession = () => {
    api.getSrtSession().then((res) => {
      setSituations(res.situations);
      setWeek(res.week);
      setAnswers({});
      setSecondsElapsed(0);
      setFeedback(null);
    });
  };

  useEffect(() => {
    loadSession();
  }, []);

  useEffect(() => {
    if (feedback || situations.length === 0) return;
    const t = setInterval(() => setSecondsElapsed((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [feedback, situations.length]);

  const handleSubmit = async () => {
    setSubmitting(true);
    const payload = situations.map((s) => ({
      situation: s.situation,
      olq_focus: s.olq_focus,
      reaction: (answers[s.id] || '').trim() || '(No response)',
    }));
    try {
      const res = await api.submitModule({
        module: 'SRT',
        promptRef: `SRT ${situations.length} Situations (Week ${week})`,
        responseData: payload,
        durationSeconds: secondsElapsed,
        evaluateWithAi: true,
        targetCount: situations.length,
        completedCount: situations.length,
      });
      setFeedback(res.aiFeedback);
      onComplete();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
            <ShieldAlert className="w-6 h-6 text-rose-400" />
            SRT (Situation Reaction Test)
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Week {week} Daily Quota: {situations.length} situations • Write crisp, practical, complete actions
          </p>
        </div>

        <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-slate-900 border border-slate-800 font-mono text-sm text-slate-300">
          <Clock className="w-4 h-4 text-emerald-400" />
          {Math.floor(secondsElapsed / 60)}:{String(secondsElapsed % 60).padStart(2, '0')}
        </div>
      </div>

      {!feedback ? (
        <div className="space-y-4">
          {situations.map((s, i) => (
            <div
              key={s.id}
              className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 space-y-2.5"
            >
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span className="font-semibold text-rose-300">Situation {i + 1}</span>
                <span>Focus: {s.olq_focus}</span>
              </div>
              <p className="text-sm text-slate-100 font-medium">{s.situation}</p>
              <input
                value={answers[s.id] || ''}
                onChange={(e) => setAnswers((prev) => ({ ...prev, [s.id]: e.target.value }))}
                placeholder="Your immediate, practical reaction (e.g., Pulled chain, alerted guard, used extinguisher...)"
                className="w-full px-3.5 py-2.5 rounded-lg bg-slate-950 border border-slate-800 text-sm text-slate-100 focus:border-emerald-500 outline-none"
              />
            </div>
          ))}

          <div className="flex justify-end">
            <button
              onClick={handleSubmit}
              disabled={submitting || situations.length === 0}
              className="px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-semibold text-sm"
            >
              {submitting ? 'Evaluating with AI Psychologist...' : `Submit ${situations.length} SRTs`}
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-emerald-400 text-sm font-semibold">
            <CheckCircle2 className="w-5 h-5" />
            SRT responses saved!
          </div>
          <FeedbackCard feedback={feedback} title="SRT Psychologist Evaluation" />
          <button
            onClick={loadSession}
            className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-sm text-slate-200"
          >
            Practice Another SRT Set
          </button>
        </div>
      )}
    </div>
  );
};
