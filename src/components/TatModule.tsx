import React, { useEffect, useState } from 'react';
import { Clock, Image as ImageIcon, Play, CheckCircle2 } from 'lucide-react';
import { api } from '../api';
import type { AiFeedback, PicturePrompt } from '../types';
import { FeedbackCard } from './FeedbackCard';

interface Props {
  onComplete: () => void;
}

type TatPhase = 'intro' | 'blurry_view' | 'writing' | 'submitting' | 'done';

export const TatModule: React.FC<Props> = ({ onComplete }) => {
  const [pictures, setPictures] = useState<PicturePrompt[]>([]);
  const [week, setWeek] = useState(1);
  const [idx, setIdx] = useState(0);
  const [phase, setPhase] = useState<TatPhase>('intro');
  const [secondsLeft, setSecondsLeft] = useState(15);
  const [currentStory, setCurrentStory] = useState('');
  const [stories, setStories] = useState<Array<{ title: string; story: string }>>([]);
  const [feedback, setFeedback] = useState<AiFeedback | null>(null);
  const [startTime, setStartTime] = useState<number>(Date.now());

  const loadSession = () => {
    api.getPictures('TAT').then((res) => {
      setPictures(res.pictures);
      setWeek(res.week);
      setIdx(0);
      setStories([]);
      setCurrentStory('');
      setFeedback(null);
      setPhase('intro');
    });
  };

  useEffect(() => {
    loadSession();
  }, []);

  useEffect(() => {
    if (phase !== 'blurry_view' && phase !== 'writing') return;
    if (secondsLeft <= 0) {
      if (phase === 'blurry_view') {
        setPhase('writing');
        setSecondsLeft(240); // 4 minutes
      } else {
        handleNextSlide();
      }
      return;
    }
    const timer = setInterval(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearInterval(timer);
  }, [phase, secondsLeft]);

  const startTest = () => {
    setStartTime(Date.now());
    setPhase('blurry_view');
    setSecondsLeft(15);
  };

  const handleNextSlide = async () => {
    const pic = pictures[idx];
    const updatedStories = [
      ...stories,
      { title: pic?.title || `Picture ${idx + 1}`, story: currentStory.trim() || '(No story written)' },
    ];
    setStories(updatedStories);
    setCurrentStory('');

    if (idx + 1 < pictures.length) {
      setIdx((i) => i + 1);
      setPhase('blurry_view');
      setSecondsLeft(15);
    } else {
      setPhase('submitting');
      const duration = Math.round((Date.now() - startTime) / 1000);
      const res = await api.submitModule({
        module: 'TAT',
        promptRef: `TAT ${pictures.length} Blurry Slides (15s view + 4m write) - Week ${week}`,
        responseData: updatedStories,
        durationSeconds: duration,
        evaluateWithAi: true,
        targetCount: pictures.length,
        completedCount: pictures.length,
      });
      setFeedback(res.aiFeedback);
      setPhase('done');
      onComplete();
    }
  };

  const pic = pictures[idx];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
            <ImageIcon className="w-6 h-6 text-purple-400" />
            TAT (Thematic Apperception Test)
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Week {week} Progressive Battery: {pictures.length} images • 15s blurry view + 4 mins writing
          </p>
        </div>

        {(phase === 'blurry_view' || phase === 'writing') && (
          <div className="flex items-center gap-3">
            <span className="text-xs px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300">
              Slide {idx + 1} / {pictures.length}
            </span>
            <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-slate-900 border border-slate-800 font-mono text-sm font-semibold text-amber-400">
              <Clock className="w-4 h-4" />
              {Math.floor(secondsLeft / 60)}:{String(secondsLeft % 60).padStart(2, '0')}
            </div>
          </div>
        )}
      </div>

      {phase === 'intro' && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-8 text-center space-y-4">
          <h2 className="text-xl font-semibold text-slate-100">
            TAT Image Battery ({pictures.length} Slides)
          </h2>
          <p className="text-sm text-slate-400 max-w-xl mx-auto">
            Each picture is displayed <strong>blurry for 15 seconds</strong>, then disappears for <strong>4 minutes</strong> of story writing. All stories are saved and evaluated by the AI Examiner.
          </p>
          <button
            onClick={startTest}
            disabled={pictures.length === 0}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-purple-500 hover:bg-purple-400 text-slate-950 font-semibold transition"
          >
            <Play className="w-4 h-4" />
            Start TAT ({pictures.length} Images)
          </button>
        </div>
      )}

      {phase === 'blurry_view' && pic && (
        <div className="rounded-2xl border border-amber-500/30 bg-slate-900/80 p-6 text-center space-y-4">
          <div className="text-xs font-semibold uppercase tracking-wider text-amber-400">
            Slide {idx + 1}: Observe Blurry Scene ({secondsLeft}s remaining)
          </div>
          <div
            className="max-w-lg mx-auto rounded-xl overflow-hidden border border-slate-700 ssb-blur"
            dangerouslySetInnerHTML={{ __html: pic.svg_markup }}
          />
          <button
            onClick={() => {
              setPhase('writing');
              setSecondsLeft(240);
            }}
            className="text-xs text-slate-400 hover:text-slate-200 underline"
          >
            Skip to 4-min Writing
          </button>
        </div>
      )}

      {phase === 'writing' && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-slate-100">
              Write Story for Slide {idx + 1} (Image Hidden)
            </h3>
            <span className="text-xs text-slate-400">Past • Present Action • Future Outcome</span>
          </div>
          <textarea
            rows={8}
            autoFocus
            value={currentStory}
            onChange={(e) => setCurrentStory(e.target.value)}
            placeholder="Describe what led to the situation, what the hero is doing right now, and the final outcome..."
            className="w-full p-4 rounded-xl bg-slate-950 border border-slate-800 text-sm text-slate-100 focus:border-purple-500 outline-none"
          />
          <div className="flex justify-end">
            <button
              onClick={handleNextSlide}
              className="px-5 py-2.5 rounded-xl bg-purple-500 hover:bg-purple-400 text-slate-950 font-semibold text-sm"
            >
              {idx + 1 < pictures.length ? 'Save & Next Slide →' : 'Submit All TAT Stories'}
            </button>
          </div>
        </div>
      )}

      {phase === 'submitting' && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-8 text-center text-slate-300">
          Saving {pictures.length} TAT stories and generating AI Examiner OLQ feedback...
        </div>
      )}

      {phase === 'done' && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-emerald-400 text-sm font-semibold">
            <CheckCircle2 className="w-5 h-5" />
            All {stories.length} TAT stories saved!
          </div>
          {feedback && <FeedbackCard feedback={feedback} title="TAT Psychologist Evaluation" />}
          <button
            onClick={loadSession}
            className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-sm text-slate-200"
          >
            Practice Another TAT Set
          </button>
        </div>
      )}
    </div>
  );
};
