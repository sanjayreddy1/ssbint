import React, { useEffect, useRef, useState } from 'react';
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Clock,
  Users,
  Send,
  Sparkles,
  Play,
  Award,
} from 'lucide-react';
import { api } from '../api';
import type { AiFeedback, GdParticipant, GdTurn, PicturePrompt } from '../types';
import { FeedbackCard } from './FeedbackCard';

interface Props {
  onComplete: () => void;
}

type Stage = 'intro' | 'observe' | 'write' | 'narrate' | 'gd' | 'done';

export const PpdtGdModule: React.FC<Props> = ({ onComplete }) => {
  const [stage, setStage] = useState<Stage>('intro');
  const [picture, setPicture] = useState<PicturePrompt | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(15);

  // Character box & Story
  const [heroAge, setHeroAge] = useState('24');
  const [heroSex, setHeroSex] = useState('M');
  const [heroMood, setHeroMood] = useState('+');
  const [actionLine, setActionLine] = useState('');
  const [story, setStory] = useState('');

  // Narration & Voice
  const [narration, setNarration] = useState('');
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);

  // Multi-model Voice GD
  const [participants, setParticipants] = useState<GdParticipant[]>([]);
  const [transcript, setTranscript] = useState<GdTurn[]>([]);
  const [userGdInput, setUserGdInput] = useState('');
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [aiBusy, setAiBusy] = useState(false);
  const [feedback, setFeedback] = useState<AiFeedback | null>(null);

  useEffect(() => {
    api.getPictures('PPDT', 1).then((res) => {
      if (res.pictures[0]) setPicture(res.pictures[0]);
    });
    api.getGdParticipants().then((res) => setParticipants(res.participants));
  }, []);

  useEffect(() => {
    if (stage !== 'observe' && stage !== 'write' && stage !== 'narrate') return;
    if (secondsLeft <= 0) {
      if (stage === 'observe') {
        setStage('write');
        setSecondsLeft(240);
      } else if (stage === 'write') {
        setStage('narrate');
        setSecondsLeft(60);
      }
      return;
    }
    const t = setInterval(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearInterval(t);
  }, [stage, secondsLeft]);

  const speakText = (text: string, pitch = 1, rate = 1) => {
    if (!voiceEnabled || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.pitch = pitch;
    utter.rate = rate;
    utter.lang = 'en-IN';
    window.speechSynthesis.speak(utter);
  };

  const toggleMic = (target: 'narrate' | 'gd') => {
    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRec) {
      alert('Speech Recognition is not supported in this browser. Please type your response.');
      return;
    }
    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }
    const rec = new SpeechRec();
    rec.lang = 'en-IN';
    rec.continuous = true;
    rec.interimResults = false;
    rec.onresult = (event: any) => {
      let chunk = '';
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        chunk += event.results[i][0].transcript + ' ';
      }
      if (target === 'narrate') {
        setNarration((prev) => (prev + ' ' + chunk).trim());
      } else {
        setUserGdInput((prev) => (prev + ' ' + chunk).trim());
      }
    };
    rec.onerror = () => setIsListening(false);
    rec.onend = () => setIsListening(false);
    recognitionRef.current = rec;
    rec.start();
    setIsListening(true);
  };

  const startObservation = () => {
    setStage('observe');
    setSecondsLeft(15);
  };

  const enterGdStage = async () => {
    setStage('gd');
    const initialHistory: GdTurn[] = narration.trim()
      ? [
          {
            speaker: 'Chest No. 1 (You)',
            participantId: 'user',
            modelUsed: 'human',
            text: narration.trim(),
          },
        ]
      : [];
    setTranscript(initialHistory);
    if (participants[0]) {
      await triggerAiParticipant(participants[0].id, initialHistory, '');
    }
  };

  const triggerAiParticipant = async (
    participantId: string,
    currentHistory = transcript,
    userMessage = ''
  ) => {
    if (!picture) return;
    setAiBusy(true);
    try {
      const turn = await api.runGdTurn({
        participantId,
        topic: `${picture.title}: ${picture.theme_hint}`,
        ppdtStory: story || narration,
        history: currentHistory,
        userMessage,
      });
      const updated = [...currentHistory, turn];
      setTranscript(updated);
      speakText(turn.text, turn.voicePitch || 1, turn.voiceRate || 1);
      return updated;
    } finally {
      setAiBusy(false);
    }
  };

  const handleUserGdSpeak = async () => {
    if (!userGdInput.trim() || aiBusy) return;
    const msg = userGdInput.trim();
    setUserGdInput('');
    const nextHist: GdTurn[] = [
      ...transcript,
      { speaker: 'Chest No. 1 (You)', participantId: 'user', modelUsed: 'human', text: msg },
    ];
    setTranscript(nextHist);

    // Pick next AI participant in round-robin
    const nextP = participants[nextHist.length % (participants.length || 1)];
    if (nextP) {
      await triggerAiParticipant(nextP.id, nextHist, msg);
    }
  };

  const finishGdAndEvaluate = async () => {
    if (!picture) return;
    setAiBusy(true);
    window.speechSynthesis?.cancel();
    try {
      const res = await api.saveGdSession({
        topic: picture.title,
        ppdtStory: story || narration,
        transcript,
      });
      setFeedback(res.aiFeedback);
      setStage('done');
      onComplete();
    } finally {
      setAiBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
            <Users className="w-6 h-6 text-emerald-400" />
            PPDT, Story Writing, Narration & Voice GD
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Blurry picture perception → 4-min story → 1-min voice narration → Multi-model AI Voice GD
          </p>
        </div>

        {(stage === 'observe' || stage === 'write' || stage === 'narrate') && (
          <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 font-mono text-sm font-semibold text-amber-400">
            <Clock className="w-4 h-4" />
            {Math.floor(secondsLeft / 60)}:{String(secondsLeft % 60).padStart(2, '0')}
          </div>
        )}
      </div>

      {stage === 'intro' && picture && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-8 text-center space-y-4">
          <h2 className="text-xl font-semibold text-slate-100">
            Stage-1 Screening Simulator: {picture.title}
          </h2>
          <p className="text-sm text-slate-400 max-w-xl mx-auto">
            You will view a hazy picture for <strong>15 seconds</strong>, write a structured story in <strong>4 minutes</strong>, narrate it for <strong>1 minute</strong>, and join a live <strong>Voice Group Discussion</strong> with 3 distinct AI models.
          </p>
          <button
            onClick={startObservation}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold transition"
          >
            <Play className="w-4 h-4" />
            Begin 15s Blurry Observation
          </button>
        </div>
      )}

      {stage === 'observe' && picture && (
        <div className="rounded-2xl border border-amber-500/30 bg-slate-900/80 p-6 space-y-4 text-center">
          <div className="text-xs font-semibold uppercase tracking-wider text-amber-400">
            Observe Carefully — Image hides in {secondsLeft}s
          </div>
          <div
            className="max-w-lg mx-auto rounded-xl overflow-hidden border border-slate-700 ssb-blur"
            dangerouslySetInnerHTML={{ __html: picture.svg_markup }}
          />
          <button
            onClick={() => {
              setStage('write');
              setSecondsLeft(240);
            }}
            className="text-xs text-slate-400 hover:text-slate-200 underline"
          >
            Skip to Story Writing
          </button>
        </div>
      )}

      {stage === 'write' && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 space-y-5">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div>
              <label className="text-xs text-slate-400 block mb-1">Hero Age</label>
              <input
                value={heroAge}
                onChange={(e) => setHeroAge(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-slate-100"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1">Sex</label>
              <select
                value={heroSex}
                onChange={(e) => setHeroSex(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-slate-100"
              >
                <option value="M">Male (M)</option>
                <option value="F">Female (F)</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1">Mood</label>
              <select
                value={heroMood}
                onChange={(e) => setHeroMood(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-slate-100"
              >
                <option value="+">Positive (+)</option>
                <option value="0">Neutral (0)</option>
                <option value="-">Negative (-)</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1">Action Line</label>
              <input
                value={actionLine}
                onChange={(e) => setActionLine(e.target.value)}
                placeholder="e.g. Organizing rescue"
                className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-slate-100"
              />
            </div>
          </div>

          <div>
            <label className="text-xs text-slate-400 block mb-1.5">
              PPDT Story (What led to the situation, what is happening, and the outcome)
            </label>
            <textarea
              rows={7}
              value={story}
              onChange={(e) => setStory(e.target.value)}
              placeholder="Write your crisp, positive, action-oriented PPDT story..."
              className="w-full p-4 rounded-xl bg-slate-950 border border-slate-800 text-sm text-slate-100 focus:border-emerald-500 outline-none"
            />
          </div>

          <div className="flex justify-end">
            <button
              onClick={() => {
                setNarration(story);
                setStage('narrate');
                setSecondsLeft(60);
              }}
              className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm"
            >
              Proceed to 1-Min Narration →
            </button>
          </div>
        </div>
      )}

      {stage === 'narrate' && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-100">1-Minute Individual Narration</h2>
            <button
              onClick={() => toggleMic('narrate')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition ${
                isListening
                  ? 'bg-rose-500 text-white animate-pulse'
                  : 'bg-sky-500 hover:bg-sky-400 text-slate-950'
              }`}
            >
              {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              {isListening ? 'Stop Mic' : 'Speak Narration'}
            </button>
          </div>

          <textarea
            rows={5}
            value={narration}
            onChange={(e) => setNarration(e.target.value)}
            placeholder="Speak into your microphone or type your 1-minute narration..."
            className="w-full p-4 rounded-xl bg-slate-950 border border-slate-800 text-sm text-slate-100"
          />

          <div className="flex justify-end">
            <button
              onClick={enterGdStage}
              className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm"
            >
              Enter Multi-Model Voice GD →
            </button>
          </div>
        </div>
      )}

      {stage === 'gd' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Participants Panel */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-slate-100 text-sm">AI GD Participants</h3>
              <button
                onClick={() => {
                  setVoiceEnabled((v) => !v);
                  window.speechSynthesis?.cancel();
                }}
                className="p-2 rounded-lg bg-slate-800 text-slate-300 hover:text-white"
                title={voiceEnabled ? 'Mute AI Voices' : 'Enable AI Voices'}
              >
                {voiceEnabled ? <Volume2 className="w-4 h-4 text-emerald-400" /> : <VolumeX className="w-4 h-4" />}
              </button>
            </div>

            <div className="space-y-2.5">
              {participants.map((p) => (
                <div key={p.id} className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-sky-300">{p.name}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-400">
                      {p.model}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">{p.persona}</p>
                  <button
                    disabled={aiBusy}
                    onClick={() => triggerAiParticipant(p.id)}
                    className="text-xs text-emerald-400 hover:text-emerald-300 disabled:opacity-40 font-medium"
                  >
                    + Prompt {p.name.split(' ')[2]} to speak
                  </button>
                </div>
              ))}
            </div>

            <button
              onClick={finishGdAndEvaluate}
              disabled={aiBusy}
              className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm flex items-center justify-center gap-2"
            >
              <Award className="w-4 h-4" />
              End GD & Get GTO Feedback
            </button>
          </div>

          {/* Live Transcript & Voice Input */}
          <div className="lg:col-span-2 rounded-2xl border border-slate-800 bg-slate-900/70 p-5 flex flex-col h-[520px]">
            <div className="flex-1 overflow-y-auto space-y-3 pr-2">
              {transcript.map((turn, idx) => {
                const isUser = turn.participantId === 'user';
                return (
                  <div
                    key={idx}
                    className={`p-3.5 rounded-xl border text-sm ${
                      isUser
                        ? 'bg-emerald-500/10 border-emerald-500/30 ml-8'
                        : 'bg-slate-950/80 border-slate-800 mr-8'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className={isUser ? 'text-emerald-300 font-semibold' : 'text-sky-300 font-semibold'}>
                        {turn.speaker}
                      </span>
                      <span className="text-slate-500">{turn.modelUsed}</span>
                    </div>
                    <p className="text-slate-200 leading-relaxed">{turn.text}</p>
                  </div>
                );
              })}
              {aiBusy && (
                <div className="text-xs text-slate-400 flex items-center gap-2 animate-pulse">
                  <Sparkles className="w-3.5 h-3.5 text-sky-400" />
                  AI Candidate is formulating response...
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-slate-800 flex gap-2 mt-3">
              <button
                onClick={() => toggleMic('gd')}
                className={`p-3 rounded-xl border transition ${
                  isListening
                    ? 'bg-rose-500 border-rose-400 text-white animate-pulse'
                    : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
                title="Speak into Mic"
              >
                {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>
              <input
                value={userGdInput}
                onChange={(e) => setUserGdInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleUserGdSpeak()}
                placeholder="Speak or type your GD point to jump in..."
                className="flex-1 px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-slate-100 outline-none focus:border-emerald-500"
              />
              <button
                onClick={handleUserGdSpeak}
                disabled={aiBusy || !userGdInput.trim()}
                className="px-4 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 disabled:opacity-40 text-slate-950 font-semibold text-sm flex items-center gap-1.5"
              >
                <Send className="w-4 h-4" />
                Speak
              </button>
            </div>
          </div>
        </div>
      )}

      {stage === 'done' && feedback && (
        <div className="space-y-4">
          <FeedbackCard feedback={feedback} title="GTO & Screening Assessor Feedback" />
          <button
            onClick={() => {
              setStage('intro');
              setFeedback(null);
              setStory('');
              setNarration('');
              setTranscript([]);
            }}
            className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-sm text-slate-200"
          >
            Start Another PPDT & GD Session
          </button>
        </div>
      )}
    </div>
  );
};
