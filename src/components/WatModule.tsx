import React, { useEffect, useState } from 'react';
import { Clock, Zap, Play, CheckCircle2 } from 'lucide-react';
import { api } from '../api';
import type { AiFeedback, WatWord } from '../types';
import { FeedbackCard } from './FeedbackCard';

interface Props {
  onComplete: () => void;
}

export const WatModule: React.FC<Props> = ({ onComplete }) => {
  const [words, setWords] = useState<WatWord[]>([]);
  const [week, setWeek] = useState(1);
  const [idx, setIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(15);
  const [started, setStarted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [currentSentence, setCurrentSentence] = useState('');
  const [responses, setResponses] = useState<Array<{ word: string; sentence: string }>>([]);
  const [feedback, setFeedback] = useState<AiFeedback | null>(null);

  const loadSession = () => {
    api.getWatSession().then((res) => {
      setWords(res.words);
      setWeek(res.week);
      setIdx(0);
      setSecondsLeft(15);
      setStarted(false);
      setDone(false);
      setCurrentSentence('');
      setResponses([]);
      setFeedback(null);
    });
  };

  useEffect(() => {
    loadSession();
  }, []);

  useEffect(() => {
    if (!started || done || submitting) return;
    if (secondsLeft <= 0) {
      advanceWord();
      return;
    }
    const timer = setInterval(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearInterval(timer);
  }, [started, done, submitting, secondsLeft]);

  const advanceWord = async () => {
    const w = words[idx];
    const nextList = [
      ...responses,
      { word: w?.word || '', sentence: currentSentence.trim() || '(Skipped)' },
    ];
    setResponses(nextList);
    setCurrentSentence('');

    if (idx + 1 < words.length) {
      setIdx((i) => i + 1);
      setSecondsLeft(15);
    } else {
      setSubmitting(true);
      try {
        const res = await api.submitModule({
          module: 'WAT',
          promptRef: `WAT ${words.length} Words (Week ${week})`,
          responseData: nextList,
          durationSeconds: words.length * 15,
          evaluateWithAi: true,
          targetCount: words.length,
          completedCount: words.length,
        });
        setFeedback(res.aiFeedback);
        setDone(true);
        onComplete();
      } finally {
        setSubmitting(false);
      }
    }
  };

  const wordObj = words[idx];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
            <Zap className="w-6 h-6 text-amber-400" />
            WAT (Word Association Test)
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Week {week} Daily Quota: {words.length} words • 15 seconds per word
          </p>
        </div>

        {started && !done && (
          <div className="flex items-center gap-3">
            <span className="text-xs px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300">
              {idx + 1} / {words.length}
            </span>
            <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-slate-900 border border-slate-800 font-mono text-sm font-semibold text-amber-400">
              <Clock className="w-4 h-4" />
              {secondsLeft}s
            </div>
          </div>
        )}
      </div>

      {!started ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-8 text-center space-y-4">
          <h2 className="text-xl font-semibold text-slate-100">
            Daily WAT Drill ({words.length} Words)
          </h2>
          <p className="text-sm text-slate-400 max-w-xl mx-auto">
            Each word appears for <strong>15 seconds</strong>. Write the first natural, positive, action-oriented thought as a short sentence and press Enter.
          </p>
          <button
            onClick={() => setStarted(true)}
            disabled={words.length === 0}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold transition"
          >
            <Play className="w-4 h-4" />
            Start WAT ({words.length} Words)
          </button>
        </div>
      ) : !done && !submitting && wordObj ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-8 text-center space-y-6">
          <div className="text-xs uppercase tracking-widest text-slate-500">
            Category: {wordObj.category}
          </div>
          <div className="text-4xl md:text-5xl font-extrabold tracking-wider text-amber-300">
            {wordObj.word}
          </div>
          <div className="max-w-xl mx-auto space-y-3">
            <input
              autoFocus
              value={currentSentence}
              onChange={(e) => setCurrentSentence(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && advanceWord()}
              placeholder="Type your natural sentence and press Enter..."
              className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-slate-100 focus:border-amber-400 outline-none"
            />
            <button
              onClick={advanceWord}
              className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm"
            >
              {idx + 1 < words.length ? 'Next Word →' : 'Finish & Evaluate'}
            </button>
          </div>
        </div>
      ) : submitting ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-8 text-center text-slate-300">
          Saving {words.length} WAT responses and evaluating OLQs...
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-emerald-400 text-sm font-semibold">
            <CheckCircle2 className="w-5 h-5" />
            WAT session saved!
          </div>
          {feedback && <FeedbackCard feedback={feedback} title="WAT Psychologist Feedback" />}
          <button
            onClick={loadSession}
            className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-sm text-slate-200"
          >
            Practice Another WAT Set
          </button>
        </div>
      )}
    </div>
  );
};
