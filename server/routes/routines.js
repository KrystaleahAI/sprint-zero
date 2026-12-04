const { Router } = require('express');
const crypto = require('crypto');
const { getDb } = require('../db');
const auth = require('../middleware/auth');

const router = Router();

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function formatDate(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function todayParam(req) {
  return req.query.today || formatDate(new Date());
}

/**
 * Compute the streak for a routine: count consecutive days backward from
 * `fromDate` (inclusive) in the completions table.
 */
function computeStreak(routineId, fromDate) {
  const db = getDb();
  const rows = db
    .prepare('SELECT date FROM completions WHERE routine_id = ? ORDER BY date DESC')
    .all(routineId);

  if (rows.length === 0) return 0;

  const dates = new Set(rows.map((r) => r.date));

  let streak = 0;
  let current = new Date(fromDate + 'T00:00:00');

  if (dates.has(fromDate)) {
    streak = 1;
    current.setDate(current.getDate() - 1);
  } else {
    current.setDate(current.getDate() - 1);
    if (!dates.has(formatDate(current))) {
      return 0;
    }
  }

  while (dates.has(formatDate(current))) {
    streak++;
    current.setDate(current.getDate() - 1);
  }

  return streak;
}

/**
 * Enrich a raw routine row with computed fields for the list endpoint.
 */
function enrichRoutine(row, today) {
  const db = getDb();
  const taskStats = db
    .prepare('SELECT COUNT(*) as cnt, COALESCE(SUM(duration),0) as dur FROM tasks WHERE routine_id = ?')
    .get(row.id);

  const completionToday = db
    .prepare('SELECT 1 as found FROM completions WHERE routine_id = ? AND date = ?')
    .get(row.id, today);

  return {
    id: row.id,
    name: row.name,
    icon: row.icon,
    start_time: row.start_time,
    days: JSON.parse(row.days),
    streak: computeStreak(row.id, today),
    task_count: taskStats ? taskStats.cnt : 0,
    total_duration: taskStats ? taskStats.dur : 0,
    completed_today: !!(completionToday && completionToday.found),
    created_at: row.created_at,
  };
}

function enrichRoutineDetail(row, today) {
  const db = getDb();
  const tasks = db
    .prepare('SELECT * FROM tasks WHERE routine_id = ? ORDER BY sort_order ASC')
    .all(row.id)
    .map((t) => ({
      id: t.id,
      name: t.name,
      icon: t.icon,
      duration: t.duration,
      auto_next: !!t.auto_next,
      notes: t.notes,
      sort_order: t.sort_order,
    }));

  const completionToday = db
    .prepare('SELECT 1 as found FROM completions WHERE routine_id = ? AND date = ?')
    .get(row.id, today);

  return {
    id: row.id,
    name: row.name,
    icon: row.icon,
    start_time: row.start_time,
    days: JSON.parse(row.days),
    streak: computeStreak(row.id, today),
    completed_today: !!(completionToday && completionToday.found),
    created_at: row.created_at,
    tasks,
  };
}

// ---------------------------------------------------------------------------
// GET /api/routines
// ---------------------------------------------------------------------------
router.get('/', auth, (req, res) => {
  try {
    const db = getDb();
    const today = todayParam(req);
    const rows = db
      .prepare('SELECT * FROM routines WHERE user_id = ? ORDER BY created_at ASC')
      .all(req.user.id);
    const result = rows.map((r) => enrichRoutine(r, today));
    res.json(result);
  } catch (err) {
    console.error('GET /api/routines error:', err);
    res.status(500).json({ error: 'server_error', message: 'Internal server error.' });
  }
});

// ---------------------------------------------------------------------------
// GET /api/routines/:id
// ---------------------------------------------------------------------------
router.get('/:id', auth, (req, res) => {
  try {
    const db = getDb();
    const today = todayParam(req);
    const row = db
      .prepare('SELECT * FROM routines WHERE id = ? AND user_id = ?')
      .get(req.params.id, req.user.id);
    if (!row) {
      return res.status(404).json({ error: 'not_found', message: 'Routine not found.' });
    }
    res.json(enrichRoutineDetail(row, today));
  } catch (err) {
    console.error('GET /api/routines/:id error:', err);
    res.status(500).json({ error: 'server_error', message: 'Internal server error.' });
  }
});

// ---------------------------------------------------------------------------
// POST /api/routines
// ---------------------------------------------------------------------------
router.post('/', auth, (req, res) => {
  try {
    const db = getDb();
    const { name, icon, start_time, days } = req.body;

    // Ensure profile exists
    const profile = db.prepare('SELECT user_id FROM profiles WHERE user_id = ?').get(req.user.id);
    if (!profile) {
      db.prepare('INSERT INTO profiles (user_id, name) VALUES (?, ?)').run(
        req.user.id,
        req.user.email ? req.user.email.split('@')[0] : 'User'
      );
    }

    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const routineIcon = icon || '📋';
    const routineStartTime = start_time || '09:00';
    const daysJson = JSON.stringify(days);

    db.prepare(
      'INSERT INTO routines (id, user_id, name, icon, start_time, days, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
    ).run(id, req.user.id, name, routineIcon, routineStartTime, daysJson, now);

    res.status(201).json({
      id,
      name,
      icon: routineIcon,
      start_time: routineStartTime,
      days,
      streak: 0,
      completed_today: false,
      created_at: now,
    });
  } catch (err) {
    console.error('POST /api/routines error:', err);
    res.status(500).json({ error: 'server_error', message: 'Internal server error.' });
  }
});

// ---------------------------------------------------------------------------
// PUT /api/routines/:id
// ---------------------------------------------------------------------------
router.put('/:id', auth, (req, res) => {
  try {
    const db = getDb();
    const row = db
      .prepare('SELECT * FROM routines WHERE id = ? AND user_id = ?')
      .get(req.params.id, req.user.id);
    if (!row) {
      return res.status(404).json({ error: 'not_found', message: 'Routine not found.' });
    }

    const name = req.body.name !== undefined ? req.body.name : row.name;
    const icon = req.body.icon !== undefined ? req.body.icon : row.icon;
    const start_time = req.body.start_time !== undefined ? req.body.start_time : row.start_time;
    const days = req.body.days !== undefined ? JSON.stringify(req.body.days) : row.days;

    db.prepare('UPDATE routines SET name = ?, icon = ?, start_time = ?, days = ? WHERE id = ?').run(
      name,
      icon,
      start_time,
      days,
      req.params.id
    );

    const today = todayParam(req);
    const completionToday = db
      .prepare('SELECT 1 as found FROM completions WHERE routine_id = ? AND date = ?')
      .get(req.params.id, today);

    res.json({
      id: row.id,
      name,
      icon,
      start_time,
      days: JSON.parse(days),
      streak: computeStreak(row.id, today),
      completed_today: !!(completionToday && completionToday.found),
      created_at: row.created_at,
    });
  } catch (err) {
    console.error('PUT /api/routines/:id error:', err);
    res.status(500).json({ error: 'server_error', message: 'Internal server error.' });
  }
});

// ---------------------------------------------------------------------------
// DELETE /api/routines/:id
// ---------------------------------------------------------------------------
router.delete('/:id', auth, (req, res) => {
  try {
    const db = getDb();
    const row = db
      .prepare('SELECT id FROM routines WHERE id = ? AND user_id = ?')
      .get(req.params.id, req.user.id);
    if (!row) {
      return res.status(404).json({ error: 'not_found', message: 'Routine not found.' });
    }

    // Manual cascading delete (sql.js doesn't reliably support ON DELETE CASCADE)
    db.prepare('DELETE FROM completions WHERE routine_id = ?').run(req.params.id);
    db.prepare('DELETE FROM tasks WHERE routine_id = ?').run(req.params.id);
    db.prepare('DELETE FROM routines WHERE id = ?').run(req.params.id);

    res.status(204).send();
  } catch (err) {
    console.error('DELETE /api/routines/:id error:', err);
    res.status(500).json({ error: 'server_error', message: 'Internal server error.' });
  }
});

// ---------------------------------------------------------------------------
// GET /api/routines/:id/tasks
// ---------------------------------------------------------------------------
router.get('/:id/tasks', auth, (req, res) => {
  try {
    const db = getDb();
    const routine = db
      .prepare('SELECT id FROM routines WHERE id = ? AND user_id = ?')
      .get(req.params.id, req.user.id);
    if (!routine) {
      return res.status(404).json({ error: 'not_found', message: 'Routine not found.' });
    }

    const tasks = db
      .prepare('SELECT * FROM tasks WHERE routine_id = ? ORDER BY sort_order ASC')
      .all(req.params.id)
      .map((t) => ({
        id: t.id,
        routine_id: t.routine_id,
        name: t.name,
        icon: t.icon,
        duration: t.duration,
        auto_next: !!t.auto_next,
        notes: t.notes,
        sort_order: t.sort_order,
      }));

    res.json(tasks);
  } catch (err) {
    console.error('GET /api/routines/:id/tasks error:', err);
    res.status(500).json({ error: 'server_error', message: 'Internal server error.' });
  }
});

// ---------------------------------------------------------------------------
// POST /api/routines/:id/tasks
// ---------------------------------------------------------------------------
router.post('/:id/tasks', auth, (req, res) => {
  try {
    const db = getDb();
    const routine = db
      .prepare('SELECT id FROM routines WHERE id = ? AND user_id = ?')
      .get(req.params.id, req.user.id);
    if (!routine) {
      return res.status(404).json({ error: 'not_found', message: 'Routine not found.' });
    }

    const { name, icon, duration, auto_next, notes } = req.body;

    // Auto-assign sort_order as next position
    const maxOrder = db
      .prepare('SELECT COALESCE(MAX(sort_order), -1) as max_order FROM tasks WHERE routine_id = ?')
      .get(req.params.id);
    const sortOrder = (maxOrder ? maxOrder.max_order : -1) + 1;

    const id = crypto.randomUUID();

    db.prepare(
      'INSERT INTO tasks (id, routine_id, name, icon, duration, auto_next, notes, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    ).run(
      id,
      req.params.id,
      name,
      icon || '✅',
      duration,
      auto_next ? 1 : 0,
      notes || '',
      sortOrder
    );

    res.status(201).json({
      id,
      routine_id: req.params.id,
      name,
      icon: icon || '✅',
      duration,
      auto_next: !!auto_next,
      notes: notes || '',
      sort_order: sortOrder,
    });
  } catch (err) {
    console.error('POST /api/routines/:id/tasks error:', err);
    res.status(500).json({ error: 'server_error', message: 'Internal server error.' });
  }
});

// ---------------------------------------------------------------------------
// PUT /api/routines/:id/tasks/:taskId
// ---------------------------------------------------------------------------
router.put('/:id/tasks/:taskId', auth, (req, res) => {
  try {
    const db = getDb();
    const routine = db
      .prepare('SELECT id FROM routines WHERE id = ? AND user_id = ?')
      .get(req.params.id, req.user.id);
    if (!routine) {
      return res.status(404).json({ error: 'not_found', message: 'Routine not found.' });
    }

    const task = db
      .prepare('SELECT * FROM tasks WHERE id = ? AND routine_id = ?')
      .get(req.params.taskId, req.params.id);
    if (!task) {
      return res.status(404).json({ error: 'not_found', message: 'Task not found.' });
    }

    const name = req.body.name !== undefined ? req.body.name : task.name;
    const icon = req.body.icon !== undefined ? req.body.icon : task.icon;
    const duration = req.body.duration !== undefined ? req.body.duration : task.duration;
    const auto_next = req.body.auto_next !== undefined ? (req.body.auto_next ? 1 : 0) : task.auto_next;
    const notes = req.body.notes !== undefined ? req.body.notes : task.notes;
    const sort_order = req.body.sort_order !== undefined ? req.body.sort_order : task.sort_order;

    db.prepare(
      'UPDATE tasks SET name = ?, icon = ?, duration = ?, auto_next = ?, notes = ?, sort_order = ? WHERE id = ?'
    ).run(name, icon, duration, auto_next, notes, sort_order, req.params.taskId);

    res.json({
      id: task.id,
      routine_id: task.routine_id,
      name,
      icon,
      duration,
      auto_next: !!auto_next,
      notes,
      sort_order,
    });
  } catch (err) {
    console.error('PUT /api/routines/:id/tasks/:taskId error:', err);
    res.status(500).json({ error: 'server_error', message: 'Internal server error.' });
  }
});

// ---------------------------------------------------------------------------
// DELETE /api/routines/:id/tasks/:taskId
// ---------------------------------------------------------------------------
router.delete('/:id/tasks/:taskId', auth, (req, res) => {
  try {
    const db = getDb();
    const routine = db
      .prepare('SELECT id FROM routines WHERE id = ? AND user_id = ?')
      .get(req.params.id, req.user.id);
    if (!routine) {
      return res.status(404).json({ error: 'not_found', message: 'Routine not found.' });
    }

    const task = db
      .prepare('SELECT id FROM tasks WHERE id = ? AND routine_id = ?')
      .get(req.params.taskId, req.params.id);
    if (!task) {
      return res.status(404).json({ error: 'not_found', message: 'Task not found.' });
    }

    db.prepare('DELETE FROM tasks WHERE id = ?').run(req.params.taskId);
    res.status(204).send();
  } catch (err) {
    console.error('DELETE /api/routines/:id/tasks/:taskId error:', err);
    res.status(500).json({ error: 'server_error', message: 'Internal server error.' });
  }
});

// ---------------------------------------------------------------------------
// POST /api/routines/:id/complete
// ---------------------------------------------------------------------------
router.post('/:id/complete', auth, (req, res) => {
  try {
    const db = getDb();
    const routine = db
      .prepare('SELECT id FROM routines WHERE id = ? AND user_id = ?')
      .get(req.params.id, req.user.id);
    if (!routine) {
      return res.status(404).json({ error: 'not_found', message: 'Routine not found.' });
    }

    const { date } = req.body;

    // Check for duplicate
    const existing = db
      .prepare('SELECT id FROM completions WHERE routine_id = ? AND date = ?')
      .get(req.params.id, date);
    if (existing) {
      return res.status(409).json({
        error: 'already_completed',
        message: 'Routine already completed for this date.',
      });
    }

    const id = crypto.randomUUID();
    db.prepare(
      'INSERT INTO completions (id, routine_id, user_id, date) VALUES (?, ?, ?, ?)'
    ).run(id, req.params.id, req.user.id, date);

    const streak = computeStreak(req.params.id, date);

    res.status(201).json({
      id,
      routine_id: req.params.id,
      date,
      streak,
    });
  } catch (err) {
    console.error('POST /api/routines/:id/complete error:', err);
    res.status(500).json({ error: 'server_error', message: 'Internal server error.' });
  }
});

module.exports = router;
