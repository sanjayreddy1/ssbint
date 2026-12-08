import React, { useState } from 'react';
import { FileText, CheckCircle2 } from 'lucide-react';
import { api } from '../api';
import type { AiFeedback } from '../types';
import { FeedbackCard } from './FeedbackCard';

interface Props {
  onComplete: () => void;
}

const SD_SECTIONS = [
  { key: 'parents', label: "1. Parents' Opinion of You", placeholder: 'What do your parents think about your strengths, habits, and areas to improve?' },
  { key: 'teachers', label: "2. Teachers' / Employers' Opinion", placeholder: 'How do your mentors/teachers/superiors view your work ethic and teamwork?' },
  { key: 'friends', label: "3. Friends' / Colleagues' Opinion", placeholder: 'Why do your friends trust you and what feedback do they give you?' },
  { key: 'self', label: '4. Your Own Opinion (Strengths & Weaknesses)', placeholder: 'Be honest, balanced, and show concrete steps you take to improve weaknesses.' },
  { key: 'aim', label: '5. Qualities You Want to Develop / Future Aim', placeholder: 'What kind of officer and person do you aspire to become?' },
];

export const SdModule: React.FC<Props> = ({ onComplete }) => {
  const [form, setForm] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<AiFeedback | null>(null);

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const res = await api.submitModule({
        module: 'SD',
        promptRef: 'Self Description (5 Paragraphs)',
        responseData: form,
        durationSeconds: 900,
        evaluateWithAi: true,
        targetCount: 1,
        completedCount: 1,
      });
      setFeedback(res.aiFeedback);
      onComplete();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
          <FileText className="w-6 h-6 text-emerald-400" />
          SD (Self Description) & Psychologist Feedback
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Standard 15-minute 5-paragraph Self Description. Saved automatically and cross-checked for OLQ consistency.
        </p>
      </div>

      <div className="space-y-4">
        {SD_SECTIONS.map((sec) => (
          <div key={sec.key} className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 space-y-2">
            <label className="text-sm font-semibold text-slate-200 block">{sec.label}</label>
            <textarea
              rows={3}
              value={form[sec.key] || ''}
              onChange={(e) => setForm((prev) => ({ ...prev, [sec.key]: e.target.value }))}
              placeholder={sec.placeholder}
              className="w-full p-3 rounded-lg bg-slate-950 border border-slate-800 text-sm text-slate-100 focus:border-emerald-500 outline-none"
            />
          </div>
        ))}

        <div className="flex justify-end">
          <button
            onClick={handleSubmit}
            disabled={submitting}
            className="px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-semibold text-sm"
          >
            {submitting ? 'Analyzing Self Description...' : 'Save SD & Get Psychologist Feedback'}
          </button>
        </div>
      </div>

      {feedback && (
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-emerald-400 text-sm font-semibold">
            <CheckCircle2 className="w-5 h-5" />
            Self Description saved!
          </div>
          <FeedbackCard feedback={feedback} title="Psychologist SD Review" />
        </div>
      )}
    </div>
  );
};
