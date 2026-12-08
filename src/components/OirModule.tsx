import React, { useEffect, useState } from 'react';
import { Clock, CheckCircle2, XCircle, Eye, RotateCcw } from 'lucide-react';
import { api } from '../api';
import type { OirQuestion } from '../types';

interface Props {
  onComplete: () => void;
}

export const OirModule: React.FC<Props> = ({ onComplete }) => {
  const [category, setCategory] = useState<'ALL' | 'OIR-1' | 'OIR-2'>('ALL');
  const [questions, setQuestions] = useState<OirQuestion[]>([]);
  const [week, setWeek] = useState(1);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [secondsLeft, setSecondsLeft] = useState(15 * 60);
  const [started, setStarted] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);

  const loadSession = async (cat: 'ALL' | 'OIR-1' | 'OIR-2') => {
    const res = await api.getOirSession(cat);
    setQuestions(res.questions);
    setWeek(res.week);
    setSecondsLeft(res.durationMinutes * 60);
    setCurrentIndex(0);
    setAnswers({});
    setSubmitted(false);
    setStarted(false);
  };

  useEffect(() => {
    loadSession(category);
  }, [category]);

  useEffect(() => {
    if (!started || submitted) return;
    if (secondsLeft <= 0) {
      handleSubmit();
      return;
    }
    const timer = setInterval(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearInterval(timer);
  }, [started, submitted, secondsLeft]);

  const handleSubmit = async () => {
    if (submitted || saving) return;
    setSaving(true);
    let correct = 0;
    for (const q of questions) {
      if (answers[q.id] === q.correct_index) correct += 1;
    }
    const total = questions.length || 1;
    const score10 = Number(((correct / total) * 10).toFixed(1));
    const elapsed = 15 * 60 - secondsLeft;

    try {
      await api.submitModule({
        module: 'OIR',
        subType: category,
        promptRef: `OIR Image Drill (${category}) - Week ${week}`,
        responseData: { answers, correct, total },
        score: score10,
        maxScore: 10,
        durationSeconds: Math.max(1, elapsed),
        evaluateWithAi: false,
        targetCount: total,
        completedCount: total,
      });
      setSubmitted(true);
      onComplete();
    } finally {
      setSaving(false);
    }
  };

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  };

  const q = questions[currentIndex];
  const correctCount = questions.filter((item) => answers[item.id] === item.correct_index).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
            <Eye className="w-6 h-6 text-sky-400" />
            OIR-1 & OIR-2 (Image-Based Reasoning)
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            15-minute daily visual reasoning drill • Week {week} target: {questions.length} questions
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex rounded-xl bg-slate-900 border border-slate-800 p-1 text-xs">
            {(['ALL', 'OIR-1', 'OIR-2'] as const).map((cat) => (
              <button
                key={cat}
                disabled={started && !submitted}
                onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 rounded-lg font-medium transition ${
                  category === cat
                    ? 'bg-sky-500 text-slate-950'
                    : 'text-slate-400 hover:text-slate-200 disabled:opacity-40'
                }`}
              >
                {cat === 'ALL' ? 'OIR-1 + OIR-2' : cat}
              </button>
            ))}
          </div>

          <div
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl border font-mono text-sm font-semibold ${
              secondsLeft < 120
                ? 'bg-rose-500/15 border-rose-500/40 text-rose-300'
                : 'bg-slate-900 border-slate-800 text-emerald-400'
            }`}
          >
            <Clock className="w-4 h-4" />
            {formatTime(secondsLeft)}
          </div>
        </div>
      </div>

      {!started ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-8 text-center space-y-4">
          <h2 className="text-xl font-semibold text-slate-100">
            Ready for your 15-Minute Image OIR Test?
          </h2>
          <p className="text-sm text-slate-400 max-w-xl mx-auto">
            Includes figure series, mirror & water reflections, 3x3 pattern matrices, cube nets, Venn diagrams, and spatial grids. Your score and timing are saved automatically.
          </p>
          <button
            onClick={() => setStarted(true)}
            className="px-6 py-3 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold transition"
          >
            Start 15-Min OIR Drill ({questions.length} Questions)
          </button>
        </div>
      ) : !submitted && q ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 space-y-6">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="px-2.5 py-1 rounded-md bg-sky-500/15 text-sky-300 font-semibold">
              {q.category} • {q.topic}
            </span>
            <span>
              Question {currentIndex + 1} of {questions.length}
            </span>
          </div>

          <p className="text-base font-medium text-slate-100">{q.question_text}</p>

          <div
            className="rounded-xl bg-slate-950 border border-slate-800 p-4 flex justify-center overflow-x-auto"
            dangerouslySetInnerHTML={{ __html: q.svg_markup }}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {q.options.map((opt, idx) => {
              const selected = answers[q.id] === idx;
              return (
                <button
                  key={idx}
                  onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: idx }))}
                  className={`p-3.5 rounded-xl border text-left text-sm transition flex items-center gap-3 ${
                    selected
                      ? 'border-sky-400 bg-sky-500/15 text-sky-100'
                      : 'border-slate-800 bg-slate-950/60 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <span className="w-6 h-6 rounded-full border border-current flex items-center justify-center text-xs font-semibold shrink-0">
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-slate-800">
            <button
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((i) => i - 1)}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-sm text-slate-200"
            >
              Previous
            </button>

            <div className="flex gap-2">
              {currentIndex < questions.length - 1 ? (
                <button
                  onClick={() => setCurrentIndex((i) => i + 1)}
                  className="px-5 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-sm"
                >
                  Next Question
                </button>
              ) : (
                <button
                  onClick={handleSubmit}
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm"
                >
                  {saving ? 'Saving...' : 'Submit OIR Test'}
                </button>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="rounded-2xl border border-emerald-500/30 bg-slate-900/80 p-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-slate-100">
                OIR Test Completed & Saved!
              </h2>
              <p className="text-sm text-slate-300 mt-1">
                Score: <span className="font-bold text-emerald-400">{correctCount} / {questions.length}</span> correct ({Math.round((correctCount / (questions.length || 1)) * 100)}%)
              </p>
            </div>
            <button
              onClick={() => loadSession(category)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-sm text-slate-200"
            >
              <RotateCcw className="w-4 h-4" />
              Practice Another Set
            </button>
          </div>

          <div className="space-y-4">
            {questions.map((item, idx) => {
              const userAns = answers[item.id];
              const isCorrect = userAns === item.correct_index;
              return (
                <div
                  key={item.id}
                  className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-400">
                      Q{idx + 1} • {item.category} ({item.topic})
                    </span>
                    {isCorrect ? (
                      <span className="flex items-center gap-1 text-xs text-emerald-400 font-semibold">
                        <CheckCircle2 className="w-4 h-4" /> Correct
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-xs text-rose-400 font-semibold">
                        <XCircle className="w-4 h-4" /> Incorrect
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-slate-200">{item.question_text}</p>
                  <p className="text-xs text-emerald-300">
                    Correct Answer: {item.options[item.correct_index]}
                  </p>
                  <p className="text-xs text-slate-400">{item.explanation}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
