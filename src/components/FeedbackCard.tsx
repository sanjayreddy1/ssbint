import React from 'react';
import { Award, CheckCircle2, AlertTriangle, Sparkles, Lightbulb } from 'lucide-react';
import type { AiFeedback } from '../types';

interface Props {
  feedback: AiFeedback;
  title?: string;
}

export const FeedbackCard: React.FC<Props> = ({ feedback, title = 'SSB Examiner Assessment' }) => {
  return (
    <div className="rounded-xl border border-emerald-500/30 bg-slate-900/80 p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Award className="w-5 h-5 text-emerald-400" />
          <h3 className="font-semibold text-slate-100">{title}</h3>
          {feedback.modelUsed && (
            <span className="text-xs px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 border border-slate-700">
              {feedback.modelUsed}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2 px-3 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30">
          <span className="text-xs text-emerald-300 uppercase tracking-wider">OLQ Rating</span>
          <span className="text-lg font-bold text-emerald-400">{feedback.overall_score}/10</span>
        </div>
      </div>

      <div className="rounded-lg bg-slate-950/60 border border-slate-800/80 p-3.5">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
          Examiner Verdict
        </div>
        <p className="text-sm text-slate-200 leading-relaxed">{feedback.summary}</p>
      </div>

      {feedback.olqs_demonstrated?.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {feedback.olqs_demonstrated.map((olq, idx) => (
            <span
              key={idx}
              className="text-xs px-2.5 py-1 rounded-md bg-sky-500/10 text-sky-300 border border-sky-500/25"
            >
              {olq}
            </span>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-lg bg-slate-950/60 border border-slate-800 p-3.5 space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-400">
            <CheckCircle2 className="w-4 h-4" />
            Observed Strengths
          </div>
          <ul className="space-y-1.5 text-sm text-slate-300">
            {feedback.strengths?.map((s, i) => (
              <li key={i} className="flex gap-2">
                <span className="text-emerald-500">•</span>
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-lg bg-slate-950/60 border border-slate-800 p-3.5 space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-400">
            <AlertTriangle className="w-4 h-4" />
            Areas to Improve
          </div>
          <ul className="space-y-1.5 text-sm text-slate-300">
            {feedback.improvements?.map((s, i) => (
              <li key={i} className="flex gap-2">
                <span className="text-amber-500">•</span>
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {feedback.examiner_hints && feedback.examiner_hints.length > 0 && (
        <div className="rounded-lg bg-sky-950/25 border border-sky-500/25 p-3.5 space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-sky-400">
            <Lightbulb className="w-4 h-4" />
            Examiner Hints & Tactical Guidance
          </div>
          <ul className="space-y-1.5 text-sm text-slate-300">
            {feedback.examiner_hints.map((hint, i) => (
              <li key={i} className="flex gap-2">
                <span className="text-sky-400">→</span>
                <span>{hint}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {feedback.model_example && (
        <div className="rounded-lg bg-slate-950/80 border border-slate-800 p-3.5 space-y-1">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-purple-400">
            <Sparkles className="w-3.5 h-3.5" />
            Officer-Grade Benchmark
          </div>
          <p className="text-sm text-slate-300 italic">{feedback.model_example}</p>
        </div>
      )}
    </div>
  );
};
