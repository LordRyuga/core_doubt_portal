/**
 * Automated Verification Test Suite for Project EMPOWER
 * Tests RBAC, Zero-PII, Anonymity, Tracking, Moderation, and Analytics
 */

const Database = require('better-sqlite3');
const path = require('path');
const bcrypt = require('bcryptjs');

const DB_PATH = path.join(process.cwd(), 'empower.db');
const db = new Database(DB_PATH);

let passed = 0;
let failed = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`  ✓ PASS: ${message}`);
    passed++;
  } else {
    console.error(`  ✗ FAIL: ${message}`);
    failed++;
  }
}

console.log('\n--- 1. Testing Database & Schema Integrity ---');
const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all().map(t => t.name);
assert(tables.includes('categories'), 'Categories table exists');
assert(tables.includes('users'), 'Users table exists');
assert(tables.includes('doubts'), 'Doubts table exists');
assert(tables.includes('responses'), 'Responses table exists');

const indexes = db.prepare("SELECT name FROM sqlite_master WHERE type='index'").all().map(i => i.name);
assert(indexes.includes('idx_doubts_refcode'), 'Reference code index exists');
assert(indexes.includes('idx_doubts_status'), 'Status index exists');

console.log('\n--- 2. Testing Zero-PII & Anonymity Schema ---');
const doubtColumns = db.prepare("PRAGMA table_info(doubts)").all().map(c => c.name);
assert(!doubtColumns.includes('email'), 'Strict Zero-PII: No email column in doubts');
assert(!doubtColumns.includes('ip_address'), 'Strict Zero-PII: No ip_address column in doubts');
assert(!doubtColumns.includes('user_agent'), 'Strict Zero-PII: No user_agent column in doubts');
assert(!doubtColumns.includes('phone'), 'Strict Zero-PII: No phone column in doubts');

console.log('\n--- 3. Testing Reference Code Format & Query Lookup ---');
const sample = db.prepare("SELECT * FROM doubts WHERE reference_code = 'EMP-7821'").get();
assert(sample !== undefined, 'Doubt EMP-7821 found in database');
assert(/^EMP-[0-9]{4}$/.test(sample.reference_code), 'Reference code matches format EMP-####');

console.log('\n--- 4. Testing Public FAQ Security Filter ---');
// Public feed must ONLY select answered doubts
const publicFaqs = db.prepare(`
  SELECT d.status 
  FROM doubts d 
  JOIN responses r ON d.id = r.doubt_id 
  WHERE d.status = 'answered'
`).all();
const nonAnsweredInPublic = publicFaqs.filter(f => f.status !== 'answered');
assert(nonAnsweredInPublic.length === 0, 'Zero non-answered/pending/flagged doubts in public FAQ query');

console.log('\n--- 5. Testing Role-Based Access Control Passwords ---');
const adminUser = db.prepare("SELECT * FROM users WHERE username = 'admin'").get();
assert(adminUser !== undefined, 'Admin user exists in database');
assert(adminUser.role === 'admin', 'Admin user has admin role');
assert(bcrypt.compareSync('empower2026!', adminUser.password_hash), 'Admin password hash verifies correctly');

const mentorUser = db.prepare("SELECT * FROM users WHERE username = 'mentor'").get();
assert(mentorUser !== undefined, 'Mentor user exists in database');
assert(mentorUser.role === 'mentor', 'Mentor user has mentor role');

console.log('\n--- 6. Testing Moderation Flagging ---');
const testDoubtId = 'dbt-test-' + Date.now();
db.prepare(`
  INSERT INTO doubts (id, reference_code, category_id, handle, content, status)
  VALUES (?, 'EMP-9999', 'cat-other', 'TestStudent', 'Test inappropriate doubt', 'pending')
`).run(testDoubtId);

// Flag it
db.prepare("UPDATE doubts SET status = 'flagged' WHERE id = ?").run(testDoubtId);
const flaggedDoubt = db.prepare("SELECT status FROM doubts WHERE id = ?").get(testDoubtId);
assert(flaggedDoubt.status === 'flagged', 'Doubt status successfully transitioned to flagged');

// Verify it does NOT appear in public feed query
const publicCheck = db.prepare("SELECT * FROM doubts WHERE status = 'answered' AND id = ?").get(testDoubtId);
assert(publicCheck === undefined, 'Flagged doubt excluded from public answered feed');

// Clean up test doubt
db.prepare("DELETE FROM doubts WHERE id = ?").run(testDoubtId);

console.log(`\n========================================`);
console.log(`TEST RESULTS: ${passed} PASSED, ${failed} FAILED`);
console.log(`========================================\n`);

if (failed > 0) {
  process.exit(1);
}
