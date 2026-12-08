import React, { useEffect, useState } from 'react';
import { Settings as SettingsIcon, Save, Database, KeyRound } from 'lucide-react';
import { api } from '../api';

interface Props {
  onSaved: () => void;
}

export const SettingsPanel: React.FC<Props> = ({ onSaved }) => {
  const [startDate, setStartDate] = useState('');
  const [weekOverride, setWeekOverride] = useState('auto');
  const [targetEntry, setTargetEntry] = useState('CDS / AFCAT');
  const [groqKey, setGroqKey] = useState('');
  const [geminiKey, setGeminiKey] = useState('');
  const [dbPath, setDbPath] = useState('');
  const [hasGroq, setHasGroq] = useState(false);
  const [hasGemini, setHasGemini] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');

  useEffect(() => {
    api.getSettings().then((s) => {
      setStartDate(s.start_date);
      setWeekOverride(s.week_override);
      setTargetEntry(s.target_entry);
      setDbPath(s.dbPath);
      setHasGroq(s.hasGroq);
      setHasGemini(s.hasGemini);
    });
  }, []);

  const handleSave = async () => {
    const payload: Record<string, string> = {
      start_date: startDate,
      week_override: weekOverride,
      target_entry: targetEntry,
    };
    if (groqKey.trim()) payload.groq_api_key = groqKey.trim();
    if (geminiKey.trim()) payload.gemini_api_key = geminiKey.trim();

    await api.saveSettings(payload);
    setGroqKey('');
    setGeminiKey('');
    setSavedMsg('Settings saved!');
    onSaved();
    setTimeout(() => setSavedMsg(''), 3000);
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
          <SettingsIcon className="w-6 h-6 text-slate-300" />
          Prep Configuration
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Configure progressive week scaling, target SSB entry, and AI model API keys.
        </p>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-xs text-slate-400 block mb-1">Prep Start Date</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-slate-100"
            />
          </div>
          <div>
            <label className="text-xs text-slate-400 block mb-1">Progressive Week Mode</label>
            <select
              value={weekOverride}
              onChange={(e) => setWeekOverride(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-slate-100"
            >
              <option value="auto">Auto (from Start Date)</option>
              <option value="1">Week 1 (TAT 5, WAT 10, SRT 5)</option>
              <option value="2">Week 2 (TAT 7, WAT 20, SRT 10)</option>
              <option value="3">Week 3 (TAT 9, WAT 35, SRT 20)</option>
              <option value="4">Week 4+ (TAT 12, WAT 60, SRT 30)</option>
            </select>
          </div>
        </div>

        <div>
          <label className="text-xs text-slate-400 block mb-1">Target SSB Entry</label>
          <input
            value={targetEntry}
            onChange={(e) => setTargetEntry(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-slate-100"
          />
        </div>

        <div className="pt-3 border-t border-slate-800 space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-sky-400 uppercase tracking-wider">
            <KeyRound className="w-4 h-4" />
            AI Agent Keys (Groq + Gemini)
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-slate-400 block mb-1">
                Groq API Key {hasGroq ? '(Configured ✓)' : '(Not set)'}
              </label>
              <input
                type="password"
                value={groqKey}
                onChange={(e) => setGroqKey(e.target.value)}
                placeholder="Leave blank to keep current key"
                className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-slate-100"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1">
                Gemini API Key {hasGemini ? '(Configured ✓)' : '(Not set)'}
              </label>
              <input
                type="password"
                value={geminiKey}
                onChange={(e) => setGeminiKey(e.target.value)}
                placeholder="Leave blank to keep current key"
                className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-slate-100"
              />
            </div>
          </div>
        </div>

        <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-3 flex items-center gap-2.5 text-xs text-slate-400">
          <Database className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>Server storage active • All daily tasks and examiner reviews are persisted automatically.</span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-xs text-emerald-400">{savedMsg}</span>
          <button
            onClick={handleSave}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm"
          >
            <Save className="w-4 h-4" />
            Save Settings
          </button>
        </div>
      </div>
    </div>
  );
};
