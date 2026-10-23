const Database = require('better-sqlite3');
const path = require('path');
const bcrypt = require('bcryptjs');

const DB_PATH = path.join(process.cwd(), 'empower.db');
const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

console.log('Seeding Project EMPOWER database at:', DB_PATH);

// 1. Ensure schema
db.exec(`
  CREATE TABLE IF NOT EXISTS categories (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    slug TEXT NOT NULL UNIQUE,
    description TEXT,
    sort_order INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    username TEXT NOT NULL UNIQUE COLLATE NOCASE,
    password_hash TEXT NOT NULL,
    display_name TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('mentor', 'admin')),
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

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

  CREATE TABLE IF NOT EXISTS responses (
    id TEXT PRIMARY KEY,
    doubt_id TEXT NOT NULL UNIQUE REFERENCES doubts(id) ON DELETE CASCADE,
    mentor_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    content TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  -- Indexes for high performance
  CREATE INDEX IF NOT EXISTS idx_doubts_refcode ON doubts(reference_code);
  CREATE INDEX IF NOT EXISTS idx_doubts_status ON doubts(status);
  CREATE INDEX IF NOT EXISTS idx_doubts_category ON doubts(category_id);
  CREATE INDEX IF NOT EXISTS idx_doubts_created ON doubts(created_at DESC);
  CREATE INDEX IF NOT EXISTS idx_responses_doubt ON responses(doubt_id);
`);

// 2. Categories
const categories = [
  ['cat-comp-basics', 'Computer Basics', 'computer-basics', 'Hardware, Windows, keyboard shortcuts, files, and internet basics.', 1],
  ['cat-cyber-safety', 'Cyber Safety', 'cyber-safety', 'Online safety, passwords, avoiding scams, and protecting personal info.', 2],
  ['cat-ai-ml', 'AI and ML', 'ai-and-ml', 'How Artificial Intelligence, ChatGPT, robots, and algorithms work.', 3],
  ['cat-stem-careers', 'STEM Careers', 'stem-careers', 'Careers in engineering, software, science, and guidance for higher education.', 4],
  ['cat-school-subjects', 'School Subjects', 'school-subjects', 'Help with Science, Math, Computer Science, and school tech projects.', 5],
  ['cat-other', 'Other', 'other', 'Any general technology or curiosity question!', 6],
];

const insertCat = db.prepare(`
  INSERT INTO categories (id, name, slug, description, sort_order) 
  VALUES (?, ?, ?, ?, ?)
  ON CONFLICT(id) DO UPDATE SET 
    name = excluded.name, 
    slug = excluded.slug, 
    description = excluded.description, 
    sort_order = excluded.sort_order
`);
categories.forEach(c => insertCat.run(...c));

// 3. Mentors & Admins
const salt = bcrypt.genSaltSync(10);
const hash = bcrypt.hashSync('empower2026!', salt);

const insertUser = db.prepare(`
  INSERT INTO users (id, username, password_hash, display_name, role)
  VALUES (?, ?, ?, ?, ?)
  ON CONFLICT(id) DO UPDATE SET
    username = excluded.username,
    password_hash = excluded.password_hash,
    display_name = excluded.display_name,
    role = excluded.role
`);
insertUser.run('usr-admin-1', 'admin', hash, 'CSC-399 Lead Coordinator', 'admin');
insertUser.run('usr-mentor-1', 'mentor', hash, 'Community Outreach Mentor', 'mentor');

// 4. Sample Doubts & Mentor Answers
const sampleDoubts = [
  {
    id: 'dbt-101',
    code: 'EMP-7821',
    category: 'cat-cyber-safety',
    handle: 'SafeSurfer_09',
    content: 'How do I create a password that is impossible for hackers to guess, but easy for me to remember?',
    status: 'answered',
    createdAt: new Date(Date.now() - 3600000 * 48).toISOString(),
    response: 'Great question! Instead of using a short complex word with random symbols (like P@$$w0rd), use a "Passphrase" made of 4 unrelated everyday words: for example, "BluePencilDancingMango!". It has over 20 characters making it virtually impossible for computers to brute-force crack, yet your brain remembers the funny visual story. Also, never share your password with friends or write it on your school notebooks!',
  },
  {
    id: 'dbt-102',
    code: 'EMP-4390',
    category: 'cat-comp-basics',
    handle: 'TechCurious',
    content: 'What is the actual difference between RAM and Storage (SSD/Hard Drive)? My phone has 6GB RAM and 128GB Storage.',
    status: 'answered',
    createdAt: new Date(Date.now() - 3600000 * 24).toISOString(),
    response: 'Think of your brain and your school backpack! Storage (128GB) is your backpack: it stores all your heavy books, notebooks, and photos permanently, even when your phone is turned off. RAM (6GB) is your school desk surface: when you are actively studying a subject, you take that one book out of your bag and put it on your desk. More RAM means a bigger study desk so you can keep multiple apps open simultaneously without things lagging!',
  },
  {
    id: 'dbt-103',
    code: 'EMP-9125',
    category: 'cat-ai-ml',
    handle: 'FutureCoder',
    content: 'Can Artificial Intelligence think like a human brain, or is it just calculating math numbers really fast?',
    status: 'answered',
    createdAt: new Date(Date.now() - 3600000 * 12).toISOString(),
    response: 'AI does not "think", feel emotions, or have consciousness like humans. At its core, modern AI (like ChatGPT or image generators) uses complex mathematical probability and neural network matrices. It has examined billions of sentences or pictures and learned statistical patterns: "When word A appears, word B is 85% likely to follow". It is incredible pattern recognition powered by fast math calculations!',
  },
  {
    id: 'dbt-104',
    code: 'EMP-6042',
    category: 'cat-stem-careers',
    handle: 'AstroGirl',
    content: 'I am in class 9 and want to work in space exploration (like ISRO or NASA). What stream and subjects should I prepare for?',
    status: 'answered',
    createdAt: new Date(Date.now() - 3600000 * 6).toISOString(),
    response: 'That is an inspiring goal! To prepare for space agencies like ISRO, you should choose the Science stream (PCM: Physics, Chemistry, Mathematics) in 11th and 12th. Aerospace engineering, Mechanical, Electronics, and Computer Science are the top engineering degrees sought after by space organizations. Focus heavily on building a solid foundation in Mathematics and Physics right now, and try participating in astronomy clubs or model rocket competitions!',
  },
  {
    id: 'dbt-105',
    code: 'EMP-3158',
    category: 'cat-school-subjects',
    handle: 'MathWizard',
    content: 'Why do computers only understand 1s and 0s (binary)? Why not 0 to 9 like normal numbers?',
    status: 'pending',
    createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    response: null,
  },
  {
    id: 'dbt-106',
    code: 'EMP-5520',
    category: 'cat-comp-basics',
    handle: 'LinuxNovice',
    content: 'My computer screen turns completely black for 2 seconds whenever I plug in the HDMI monitor. Is my graphics card broken?',
    status: 'clarification_needed',
    createdAt: new Date(Date.now() - 3600000 * 4).toISOString(),
    response: 'Hello! This is usually normal as the display driver resets resolution, but could you tell us: does the display stay stable afterward, or does it keep flickering repeatedly? Also, is this a laptop or desktop?',
  },
];

const insertDoubt = db.prepare(`
  INSERT INTO doubts (id, reference_code, category_id, handle, content, status, created_at, updated_at)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  ON CONFLICT(id) DO UPDATE SET
    reference_code = excluded.reference_code,
    category_id = excluded.category_id,
    handle = excluded.handle,
    content = excluded.content,
    status = excluded.status
`);

const insertResp = db.prepare(`
  INSERT INTO responses (id, doubt_id, mentor_id, content, created_at, updated_at)
  VALUES (?, ?, ?, ?, ?, ?)
  ON CONFLICT(id) DO UPDATE SET
    content = excluded.content,
    mentor_id = excluded.mentor_id
`);

for (const d of sampleDoubts) {
  insertDoubt.run(d.id, d.code, d.category, d.handle, d.content, d.status, d.createdAt, d.createdAt);
  if (d.response) {
    insertResp.run('resp-' + d.id, d.id, 'usr-mentor-1', d.response, d.createdAt, d.createdAt);
  }
}

console.log('Project EMPOWER seed completed successfully!');
console.log('Admin user: "admin", Password: "empower2026!"');
console.log('Mentor user: "mentor", Password: "empower2026!"');
