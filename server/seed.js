/**
 * Seed script for TimeRoutine MVP.
 *
 * Creates realistic demo data for a placeholder user. Run with:
 *   node server/seed.js
 *
 * The placeholder user_id is a fixed UUID. When testing with real Supabase auth,
 * sign up a real user and their data will be scoped to their JWT sub claim.
 *
 * Idempotent: deletes existing seed data before re-inserting.
 */

const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

// Load env
const serverEnvPath = path.join(__dirname, '.env');
const rootEnvPath = path.join(__dirname, '..', '.env');

if (!fs.existsSync(serverEnvPath) && fs.existsSync(rootEnvPath)) {
  fs.copyFileSync(rootEnvPath, serverEnvPath);
}
require('dotenv').config({ path: serverEnvPath });

const { initDb } = require('./db');

// ---------------------------------------------------------------------------
// Seed data
// ---------------------------------------------------------------------------

// Placeholder user_id — replace with a real Supabase user's sub claim for testing
const SEED_USER_ID = 'a0000000-0000-0000-0000-000000000001';
const SEED_USER_NAME = 'Sarah Chen';

// Routine IDs (fixed for idempotency)
const MORNING_ROUTINE_ID = 'r1000000-0000-0000-0000-000000000001';
const EVENING_ROUTINE_ID = 'r2000000-0000-0000-0000-000000000002';

// Task IDs
const TASK_IDS = {
  makeBed: 't1000000-0000-0000-0000-000000000001',
  stretch: 't2000000-0000-0000-0000-000000000002',
  journal: 't3000000-0000-0000-0000-000000000003',
  screenOff: 't4000000-0000-0000-0000-000000000004',
  read: 't5000000-0000-0000-0000-000000000005',
  meditate: 't6000000-0000-0000-0000-000000000006',
};

function seed() {
  const db = initDb();

  console.log('Seeding database...');

  // Clean existing seed data (order matters for foreign keys)
  db.prepare('DELETE FROM completions WHERE user_id = ?').run(SEED_USER_ID);
  db.prepare('DELETE FROM tasks WHERE routine_id IN (SELECT id FROM routines WHERE user_id = ?)').run(SEED_USER_ID);
  db.prepare('DELETE FROM routines WHERE user_id = ?').run(SEED_USER_ID);
  db.prepare('DELETE FROM profiles WHERE user_id = ?').run(SEED_USER_ID);

  // Profile
  db.prepare('INSERT INTO profiles (user_id, name) VALUES (?, ?)').run(SEED_USER_ID, SEED_USER_NAME);
  console.log('  Created profile: ' + SEED_USER_NAME);

  // Morning Routine
  db.prepare(
    'INSERT INTO routines (id, user_id, name, icon, start_time, days, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
  ).run(
    MORNING_ROUTINE_ID,
    SEED_USER_ID,
    'Morning Routine',
    '🌅',
    '07:00',
    JSON.stringify(['mon', 'tue', 'wed', 'thu', 'fri']),
    '2026-11-25T10:00:00Z'
  );

  // Morning tasks
  db.prepare(
    'INSERT INTO tasks (id, routine_id, name, icon, duration, auto_next, notes, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
  ).run(TASK_IDS.makeBed, MORNING_ROUTINE_ID, 'Make bed', '🛏️', 2, 0, 'Open the curtains too', 0);

  db.prepare(
    'INSERT INTO tasks (id, routine_id, name, icon, duration, auto_next, notes, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
  ).run(TASK_IDS.stretch, MORNING_ROUTINE_ID, 'Stretch', '🧘', 5, 1, 'Focus on hamstrings and shoulders', 1);

  db.prepare(
    'INSERT INTO tasks (id, routine_id, name, icon, duration, auto_next, notes, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
  ).run(TASK_IDS.journal, MORNING_ROUTINE_ID, 'Journal', '📝', 10, 0, 'Write 3 things you are grateful for', 2);

  console.log('  Created routine: Morning Routine (3 tasks)');

  // Evening Wind-down
  db.prepare(
    'INSERT INTO routines (id, user_id, name, icon, start_time, days, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
  ).run(
    EVENING_ROUTINE_ID,
    SEED_USER_ID,
    'Evening Wind-down',
    '🌙',
    '21:00',
    JSON.stringify(['mon', 'tue', 'wed', 'thu', 'fri']),
    '2026-11-26T14:00:00Z'
  );

  // Evening tasks
  db.prepare(
    'INSERT INTO tasks (id, routine_id, name, icon, duration, auto_next, notes, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
  ).run(TASK_IDS.screenOff, EVENING_ROUTINE_ID, 'Screens off', '📵', 1, 1, 'Put phone on charger in another room', 0);

  db.prepare(
    'INSERT INTO tasks (id, routine_id, name, icon, duration, auto_next, notes, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
  ).run(TASK_IDS.read, EVENING_ROUTINE_ID, 'Read', '📖', 15, 0, 'Fiction only, no screens', 1);

  db.prepare(
    'INSERT INTO tasks (id, routine_id, name, icon, duration, auto_next, notes, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
  ).run(TASK_IDS.meditate, EVENING_ROUTINE_ID, 'Meditate', '🧘', 10, 0, 'Box breathing: 4-4-4-4', 2);

  console.log('  Created routine: Evening Wind-down (3 tasks)');

  // Completions — create a streak for the morning routine
  // Simulate completions for the last 5 days (Nov 27 - Dec 1) to give a streak of 5
  const completionDates = ['2026-11-27', '2026-11-28', '2026-11-29', '2026-11-30', '2026-12-01'];
  for (const date of completionDates) {
    db.prepare(
      'INSERT INTO completions (id, routine_id, user_id, date) VALUES (?, ?, ?, ?)'
    ).run(crypto.randomUUID(), MORNING_ROUTINE_ID, SEED_USER_ID, date);
  }
  console.log('  Created 5 morning routine completions (streak of 5)');

  // Evening routine: completions for last 2 days
  const eveningDates = ['2026-11-30', '2026-12-01'];
  for (const date of eveningDates) {
    db.prepare(
      'INSERT INTO completions (id, routine_id, user_id, date) VALUES (?, ?, ?, ?)'
    ).run(crypto.randomUUID(), EVENING_ROUTINE_ID, SEED_USER_ID, date);
  }
  console.log('  Created 2 evening routine completions (streak of 2)');

  console.log('');
  console.log('Seed complete.');
  console.log('');
  console.log('Seed user_id: ' + SEED_USER_ID);
  console.log('Seed user name: ' + SEED_USER_NAME);
  console.log('');
  console.log('Note: This is a placeholder user. When testing with Supabase Auth,');
  console.log('sign up a real user and their data will be scoped to their JWT sub claim.');
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
