import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import bcrypt from 'bcryptjs';

const DB_PATH = process.env.DB_PATH || path.join(process.cwd(), 'empower.db');

let dbInstance: Database.Database | null = null;

export function getDb(): Database.Database {
  if (!dbInstance) {
    dbInstance = new Database(DB_PATH);
    dbInstance.pragma('journal_mode = WAL');
    dbInstance.pragma('foreign_keys = ON');
    initTables(dbInstance);
  }
  return dbInstance;
}

function initTables(db: Database.Database) {
  db.exec(`
    -- Categories
    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL UNIQUE,
      slug TEXT NOT NULL UNIQUE,
      description TEXT,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    -- Users / Mentors / Admins
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      username TEXT NOT NULL UNIQUE COLLATE NOCASE,
      password_hash TEXT NOT NULL,
      display_name TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('mentor', 'admin')),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    -- Anonymous Doubts
    CREATE TABLE IF NOT EXISTS doubts (
      id TEXT PRIMARY KEY,
      reference_code TEXT NOT NULL UNIQUE COLLATE NOCASE,
      category_id TEXT NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
      handle TEXT NOT NULL DEFAULT 'Curious Student',
      content TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'answered', 'clarification_needed', 'flagged')),
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    -- Mentor Responses
    CREATE TABLE IF NOT EXISTS responses (
      id TEXT PRIMARY KEY,
      doubt_id TEXT NOT NULL UNIQUE REFERENCES doubts(id) ON DELETE CASCADE,
      mentor_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
      content TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    -- Indexes for fast lookup
    CREATE INDEX IF NOT EXISTS idx_doubts_refcode ON doubts(reference_code);
    CREATE INDEX IF NOT EXISTS idx_doubts_status ON doubts(status);
    CREATE INDEX IF NOT EXISTS idx_doubts_category ON doubts(category_id);
    CREATE INDEX IF NOT EXISTS idx_doubts_created ON doubts(created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_responses_doubt ON responses(doubt_id);
  `);

  // Seed default categories if empty
  const categoryCount = db.prepare('SELECT count(*) as count FROM categories').get() as { count: number };
  if (categoryCount.count === 0) {
    const insertCat = db.prepare('INSERT INTO categories (id, name, slug, description, sort_order) VALUES (?, ?, ?, ?, ?)');
    const initialCategories = [
      ['cat-comp-basics', 'Computer Basics', 'computer-basics', 'Hardware, Windows, keyboard shortcuts, files, and internet basics.', 1],
      ['cat-cyber-safety', 'Cyber Safety', 'cyber-safety', 'Online safety, passwords, avoiding scams, and protecting personal info.', 2],
      ['cat-ai-ml', 'AI and ML', 'ai-and-ml', 'How Artificial Intelligence, ChatGPT, robots, and algorithms work.', 3],
      ['cat-stem-careers', 'STEM Careers', 'stem-careers', 'Careers in engineering, software, science, and guidance for higher education.', 4],
      ['cat-school-subjects', 'School Subjects', 'school-subjects', 'Help with Science, Math, Computer Science, and school tech projects.', 5],
      ['cat-other', 'Other', 'other', 'Any general technology or curiosity question!', 6],
    ];

    const insertMany = db.transaction(() => {
      for (const [id, name, slug, desc, order] of initialCategories) {
        insertCat.run(id, name, slug, desc, order);
      }
    });
    insertMany();
  }

  // Seed default admin/mentor users if empty
  const userCount = db.prepare('SELECT count(*) as count FROM users').get() as { count: number };
  if (userCount.count === 0) {
    const salt = bcrypt.genSaltSync(10);
    const defaultPasswordHash = bcrypt.hashSync('empower2026!', salt);

    const insertUser = db.prepare('INSERT INTO users (id, username, password_hash, display_name, role) VALUES (?, ?, ?, ?, ?)');
    insertUser.run('usr-admin-1', 'admin', defaultPasswordHash, 'Mentor Lead (CSC-399)', 'admin');
    insertUser.run('usr-mentor-1', 'mentor', defaultPasswordHash, 'Community Mentor', 'mentor');
  }
}
