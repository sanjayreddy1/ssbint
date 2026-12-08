import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const defaultDbPath = path.resolve(__dirname, 'data', 'ssb_prep.db');
const dbPath = process.env.DB_PATH
  ? path.resolve(process.cwd(), process.env.DB_PATH)
  : defaultDbPath;

fs.mkdirSync(path.dirname(dbPath), { recursive: true });

export const db = new DatabaseSync(dbPath);

// Enable WAL mode for better concurrency and reliability
db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_mode = ON;');

export function initSchema() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS oir_questions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category TEXT NOT NULL CHECK(category IN ('OIR-1', 'OIR-2')),
      topic TEXT NOT NULL,
      difficulty INTEGER NOT NULL DEFAULT 1,
      question_text TEXT NOT NULL,
      svg_markup TEXT NOT NULL,
      options_json TEXT NOT NULL,
      correct_index INTEGER NOT NULL,
      explanation TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS picture_prompts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      test_type TEXT NOT NULL CHECK(test_type IN ('PPDT', 'TAT', 'BOTH')),
      title TEXT NOT NULL,
      theme_hint TEXT NOT NULL,
      svg_markup TEXT NOT NULL,
      difficulty INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS wat_words (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      word TEXT NOT NULL UNIQUE,
      difficulty INTEGER NOT NULL DEFAULT 1,
      category TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS srt_situations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      situation TEXT NOT NULL,
      difficulty INTEGER NOT NULL DEFAULT 1,
      olq_focus TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS submissions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date_key TEXT NOT NULL,
      week_number INTEGER NOT NULL,
      module TEXT NOT NULL,
      sub_type TEXT,
      prompt_ref TEXT,
      response_json TEXT NOT NULL,
      score REAL,
      max_score REAL,
      duration_seconds INTEGER DEFAULT 0,
      ai_feedback_json TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS gd_sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date_key TEXT NOT NULL,
      week_number INTEGER NOT NULL,
      topic TEXT NOT NULL,
      ppdt_story TEXT,
      transcript_json TEXT NOT NULL,
      ai_feedback_json TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS daily_tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date_key TEXT NOT NULL,
      module TEXT NOT NULL,
      completed INTEGER NOT NULL DEFAULT 0,
      target_count INTEGER NOT NULL DEFAULT 1,
      completed_count INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT DEFAULT (datetime('now')),
      UNIQUE(date_key, module)
    );

    CREATE INDEX IF NOT EXISTS idx_submissions_date ON submissions(date_key);
    CREATE INDEX IF NOT EXISTS idx_submissions_module ON submissions(module);
    CREATE INDEX IF NOT EXISTS idx_daily_tasks_date ON daily_tasks(date_key);
  `);
}

export function getDbPath() {
  return dbPath;
}
