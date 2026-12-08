import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { db, initSchema, getDbPath } from './db.js';
import { seedDatabase } from './seed.js';
import { evaluateSsbSubmission, generateGdTurn, GD_PARTICIPANTS } from './ai.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

initSchema();
seedDatabase();

const app = express();
app.use(cors());
app.use(express.json({ limit: '2mb' }));

function getLocalDateKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getSettingsMap() {
  const rows = db.prepare('SELECT key, value FROM settings').all();
  const map = {};
  for (const r of rows) map[r.key] = r.value;
  return map;
}

function getCurrentWeek(settings) {
  if (settings.week_override && settings.week_override !== 'auto') {
    const parsed = parseInt(settings.week_override, 10);
    if (!Number.isNaN(parsed) && parsed >= 1) return parsed;
  }
  const startStr = settings.start_date || getLocalDateKey();
  const start = new Date(`${startStr}T00:00:00`);
  const now = new Date(`${getLocalDateKey()}T00:00:00`);
  const diffDays = Math.max(0, Math.floor((now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)));
  return Math.floor(diffDays / 7) + 1;
}

/**
 * Progressive week-wise quotas:
 * Week 1: OIR 15m (10+ Qs), PPDT 1, TAT 5 (15s blurry + 4m write), WAT 10, SRT 5, SD 1
 * Week 2: OIR 15m (14 Qs), PPDT 2, TAT 7, WAT 20, SRT 10, SD 1
 * Week 3: OIR 15m (18 Qs), PPDT 2, TAT 9, WAT 35, SRT 20, SD 1
 * Week 4+: OIR 15m (22 Qs), PPDT 2, TAT 12 (11+1), WAT 60, SRT 30, SD 1
 */
function getProgressiveTargets(week) {
  if (week <= 1) {
    return { week, oirMinutes: 15, oirQuestions: 10, ppdt: 1, tat: 5, wat: 10, srt: 5, sd: 1 };
  }
  if (week === 2) {
    return { week, oirMinutes: 15, oirQuestions: 14, ppdt: 2, tat: 7, wat: 20, srt: 10, sd: 1 };
  }
  if (week === 3) {
    return { week, oirMinutes: 15, oirQuestions: 18, ppdt: 2, tat: 9, wat: 35, srt: 20, sd: 1 };
  }
  return { week, oirMinutes: 15, oirQuestions: 22, ppdt: 2, tat: 12, wat: 60, srt: 30, sd: 1 };
}

function calculateStreak() {
  const rows = db.prepare(`
    SELECT DISTINCT date_key FROM daily_tasks WHERE completed = 1 ORDER BY date_key DESC
  `).all();
  if (rows.length === 0) return 0;

  const doneSet = new Set(rows.map((r) => r.date_key));
  let streak = 0;
  const cursor = new Date();
  // Allow streak to start from today or yesterday
  if (!doneSet.has(getLocalDateKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (doneSet.has(getLocalDateKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

app.get('/api/health', (_req, res) => {
  const settings = getSettingsMap();
  const week = getCurrentWeek(settings);
  res.json({
    ok: true,
    dbPath: getDbPath(),
    week,
    targets: getProgressiveTargets(week),
  });
});

app.get('/api/dashboard', (req, res) => {
  const dateKey = req.query.date || getLocalDateKey();
  const settings = getSettingsMap();
  const week = getCurrentWeek(settings);
  const targets = getProgressiveTargets(week);

  const tasks = db.prepare('SELECT * FROM daily_tasks WHERE date_key = ?').all(dateKey);
  const taskMap = {};
  for (const t of tasks) taskMap[t.module] = t;

  const recentSubmissions = db.prepare(`
    SELECT id, date_key, week_number, module, sub_type, prompt_ref, score, max_score, duration_seconds, ai_feedback_json, created_at
    FROM submissions
    ORDER BY id DESC
    LIMIT 12
  `).all().map((r) => ({
    ...r,
    ai_feedback: r.ai_feedback_json ? JSON.parse(r.ai_feedback_json) : null,
  }));

  const statsRow = db.prepare(`
    SELECT
      COUNT(*) as total_submissions,
      AVG(score) as avg_score,
      SUM(duration_seconds) as total_seconds
    FROM submissions
  `).get();

  res.json({
    dateKey,
    week,
    targets,
    streak: calculateStreak(),
    targetEntry: settings.target_entry || 'CDS / AFCAT',
    startDate: settings.start_date || dateKey,
    taskMap,
    recentSubmissions,
    stats: {
      totalSubmissions: statsRow?.total_submissions || 0,
      avgScore: statsRow?.avg_score ? Number(statsRow.avg_score.toFixed(1)) : 0,
      totalMinutes: Math.round((statsRow?.total_seconds || 0) / 60),
    },
  });
});

app.get('/api/calendar', (req, res) => {
  const now = new Date();
  const month = req.query.month || `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const likePattern = `${month}-%`;

  const tasks = db.prepare(`
    SELECT date_key, module, completed, completed_count, target_count
    FROM daily_tasks
    WHERE date_key LIKE ?
  `).all(likePattern);

  const subs = db.prepare(`
    SELECT date_key, module, score, max_score
    FROM submissions
    WHERE date_key LIKE ?
  `).all(likePattern);

  const days = {};
  for (const t of tasks) {
    if (!days[t.date_key]) days[t.date_key] = { tasks: [], submissionsCount: 0, avgScore: null, _scores: [] };
    days[t.date_key].tasks.push(t);
  }
  for (const s of subs) {
    if (!days[s.date_key]) days[s.date_key] = { tasks: [], submissionsCount: 0, avgScore: null, _scores: [] };
    days[s.date_key].submissionsCount += 1;
    if (typeof s.score === 'number') days[s.date_key]._scores.push(s.score);
  }
  for (const k of Object.keys(days)) {
    const arr = days[k]._scores;
    days[k].avgScore = arr.length ? Number((arr.reduce((a, b) => a + b, 0) / arr.length).toFixed(1)) : null;
    delete days[k]._scores;
  }

  res.json({ month, days });
});

app.get('/api/day/:dateKey', (req, res) => {
  const { dateKey } = req.params;
  const submissions = db.prepare(`
    SELECT * FROM submissions WHERE date_key = ? ORDER BY id DESC
  `).all(dateKey).map((r) => ({
    ...r,
    response: JSON.parse(r.response_json),
    ai_feedback: r.ai_feedback_json ? JSON.parse(r.ai_feedback_json) : null,
  }));

  const gdSessions = db.prepare(`
    SELECT * FROM gd_sessions WHERE date_key = ? ORDER BY id DESC
  `).all(dateKey).map((r) => ({
    ...r,
    transcript: JSON.parse(r.transcript_json),
    ai_feedback: r.ai_feedback_json ? JSON.parse(r.ai_feedback_json) : null,
  }));

  res.json({ dateKey, submissions, gdSessions });
});

app.get('/api/oir/session', (req, res) => {
  const category = req.query.category || 'ALL';
  const settings = getSettingsMap();
  const week = getCurrentWeek(settings);
  const targets = getProgressiveTargets(week);

  let rows;
  if (category === 'OIR-1' || category === 'OIR-2') {
    rows = db.prepare('SELECT * FROM oir_questions WHERE category = ? ORDER BY difficulty ASC, id ASC').all(category);
  } else {
    rows = db.prepare('SELECT * FROM oir_questions ORDER BY difficulty ASC, id ASC').all();
  }

  const questions = rows.slice(0, targets.oirQuestions).map((r) => ({
    ...r,
    options: JSON.parse(r.options_json),
  }));

  res.json({
    week,
    durationMinutes: targets.oirMinutes,
    questions,
  });
});

app.get('/api/pictures', (req, res) => {
  const type = req.query.type || 'TAT';
  const settings = getSettingsMap();
  const week = getCurrentWeek(settings);
  const targets = getProgressiveTargets(week);
  const requestedCount = parseInt(req.query.count, 10) || (type === 'PPDT' ? targets.ppdt : targets.tat);

  const all = db.prepare(`
    SELECT * FROM picture_prompts
    WHERE test_type = ? OR test_type = 'BOTH'
    ORDER BY difficulty ASC, id ASC
  `).all(type);

  // Repeat/cycle cleanly if week target exceeds seeded unique slides
  const items = [];
  for (let i = 0; i < requestedCount; i += 1) {
    items.push(all[i % all.length]);
  }

  res.json({ week, count: items.length, pictures: items });
});

app.get('/api/wat/session', (req, res) => {
  const settings = getSettingsMap();
  const week = getCurrentWeek(settings);
  const targets = getProgressiveTargets(week);
  const count = parseInt(req.query.count, 10) || targets.wat;

  const maxDiff = week >= 3 ? 3 : week === 2 ? 2 : 1;
  const rows = db.prepare(`
    SELECT * FROM wat_words
    ORDER BY CASE WHEN difficulty <= ? THEN 0 ELSE 1 END, RANDOM()
    LIMIT ?
  `).all(maxDiff, count);

  res.json({ week, count: rows.length, words: rows });
});

app.get('/api/srt/session', (req, res) => {
  const settings = getSettingsMap();
  const week = getCurrentWeek(settings);
  const targets = getProgressiveTargets(week);
  const count = parseInt(req.query.count, 10) || targets.srt;

  const maxDiff = week >= 3 ? 3 : week === 2 ? 2 : 1;
  const rows = db.prepare(`
    SELECT * FROM srt_situations
    ORDER BY CASE WHEN difficulty <= ? THEN 0 ELSE 1 END, RANDOM()
    LIMIT ?
  `).all(maxDiff, count);

  res.json({ week, count: rows.length, situations: rows });
});

app.post('/api/submissions', async (req, res) => {
  try {
    const {
      dateKey = getLocalDateKey(),
      module,
      subType = null,
      promptRef = '',
      responseData,
      score = null,
      maxScore = null,
      durationSeconds = 0,
      evaluateWithAi = true,
      targetCount = 1,
      completedCount = 1,
    } = req.body;

    const settings = getSettingsMap();
    const week = getCurrentWeek(settings);

    let aiFeedback = null;
    if (evaluateWithAi) {
      aiFeedback = await evaluateSsbSubmission({ module, promptRef, responseData });
    }

    const finalScore = score !== null ? score : (aiFeedback?.overall_score ?? null);
    const finalMax = maxScore !== null ? maxScore : (aiFeedback ? 10 : null);

    const insert = db.prepare(`
      INSERT INTO submissions (date_key, week_number, module, sub_type, prompt_ref, response_json, score, max_score, duration_seconds, ai_feedback_json)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const info = insert.run(
      dateKey,
      week,
      module,
      subType,
      promptRef,
      JSON.stringify(responseData),
      finalScore,
      finalMax,
      durationSeconds,
      aiFeedback ? JSON.stringify(aiFeedback) : null
    );

    db.prepare(`
      INSERT INTO daily_tasks (date_key, module, completed, target_count, completed_count, updated_at)
      VALUES (?, ?, 1, ?, ?, datetime('now'))
      ON CONFLICT(date_key, module) DO UPDATE SET
        completed = 1,
        completed_count = daily_tasks.completed_count + excluded.completed_count,
        target_count = excluded.target_count,
        updated_at = datetime('now')
    `).run(dateKey, module, targetCount, completedCount);

    res.json({
      id: info.lastInsertRowid,
      dateKey,
      week,
      score: finalScore,
      maxScore: finalMax,
      aiFeedback,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/gd/participants', (_req, res) => {
  res.json({ participants: GD_PARTICIPANTS });
});

app.post('/api/gd/turn', async (req, res) => {
  try {
    const { participantId, topic, ppdtStory, history = [], userMessage = '' } = req.body;
    const turn = await generateGdTurn({ participantId, topic, ppdtStory, history, userMessage });
    res.json(turn);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/gd/save', async (req, res) => {
  try {
    const { dateKey = getLocalDateKey(), topic, ppdtStory = '', transcript = [] } = req.body;
    const settings = getSettingsMap();
    const week = getCurrentWeek(settings);

    const aiFeedback = await evaluateSsbSubmission({
      module: 'PPDT Narration & Group Discussion',
      promptRef: topic,
      responseData: { ppdtStory, transcript },
    });

    const info = db.prepare(`
      INSERT INTO gd_sessions (date_key, week_number, topic, ppdt_story, transcript_json, ai_feedback_json)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(dateKey, week, topic, ppdtStory, JSON.stringify(transcript), JSON.stringify(aiFeedback));

    db.prepare(`
      INSERT INTO daily_tasks (date_key, module, completed, target_count, completed_count, updated_at)
      VALUES (?, 'PPDT_GD', 1, 1, 1, datetime('now'))
      ON CONFLICT(date_key, module) DO UPDATE SET
        completed = 1,
        completed_count = daily_tasks.completed_count + 1,
        updated_at = datetime('now')
    `).run(dateKey);

    res.json({ id: info.lastInsertRowid, aiFeedback });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/settings', (_req, res) => {
  const s = getSettingsMap();
  const week = getCurrentWeek(s);
  const hasGroq = Boolean(s.groq_api_key || process.env.GROQ_API_KEY);
  const hasGemini = Boolean(s.gemini_api_key || process.env.GEMINI_API_KEY);
  res.json({
    start_date: s.start_date || getLocalDateKey(),
    week_override: s.week_override || 'auto',
    target_entry: s.target_entry || 'CDS / AFCAT',
    current_week: week,
    targets: getProgressiveTargets(week),
    hasGroq,
    hasGemini,
    dbPath: getDbPath(),
  });
});

app.post('/api/settings', (req, res) => {
  const allowed = ['start_date', 'week_override', 'target_entry', 'groq_api_key', 'gemini_api_key'];
  const upsert = db.prepare(`
    INSERT INTO settings (key, value, updated_at) VALUES (?, ?, datetime('now'))
    ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')
  `);
  for (const key of allowed) {
    if (req.body[key] !== undefined && req.body[key] !== '') {
      upsert.run(key, String(req.body[key]));
    }
  }
  const s = getSettingsMap();
  const week = getCurrentWeek(s);
  res.json({ ok: true, current_week: week, targets: getProgressiveTargets(week) });
});

// Serve static Vite build in production (Render)
const distDir = path.resolve(__dirname, '..', 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`SSB Prep Server running on http://localhost:${PORT}`);
  console.log(`SQLite Database active at: ${getDbPath()}`);
});
