const { Router } = require('express');
const { getDb } = require('../db');
const auth = require('../middleware/auth');

const router = Router();

// Helper: compute streak for a routine from today
function computeStreak(routineId) {
  const db = getDb();
  const today = formatDate(new Date());
  const rows = db
    .prepare('SELECT date FROM completions WHERE routine_id = ? ORDER BY date DESC')
    .all(routineId);

  if (rows.length === 0) return 0;

  const dates = new Set(rows.map((r) => r.date));
  let streak = 0;
  let current = new Date(today + 'T00:00:00');

  if (dates.has(today)) {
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

function formatDate(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

// ---------------------------------------------------------------------------
// GET /api/profile
// ---------------------------------------------------------------------------
router.get('/', auth, (req, res) => {
  try {
    const db = getDb();
    let profile = db.prepare('SELECT * FROM profiles WHERE user_id = ?').get(req.user.id);

    // Auto-create if not found
    if (!profile) {
      const name = req.user.email ? req.user.email.split('@')[0] : 'User';
      db.prepare('INSERT INTO profiles (user_id, name) VALUES (?, ?)').run(req.user.id, name);
      profile = db.prepare('SELECT * FROM profiles WHERE user_id = ?').get(req.user.id);
    }

    // Build routines_summary
    const routines = db
      .prepare('SELECT id, name FROM routines WHERE user_id = ?')
      .all(req.user.id);

    const routines_summary = routines.map((r) => ({
      routine_id: r.id,
      name: r.name,
      streak: computeStreak(r.id),
    }));

    res.json({
      user_id: profile.user_id,
      name: profile.name,
      email: req.user.email,
      routines_summary,
    });
  } catch (err) {
    console.error('GET /api/profile error:', err);
    res.status(500).json({ error: 'server_error', message: 'Internal server error.' });
  }
});

// ---------------------------------------------------------------------------
// PUT /api/profile
// ---------------------------------------------------------------------------
router.put('/', auth, (req, res) => {
  try {
    const db = getDb();
    let profile = db.prepare('SELECT * FROM profiles WHERE user_id = ?').get(req.user.id);

    if (!profile) {
      const name = req.body.name || (req.user.email ? req.user.email.split('@')[0] : 'User');
      db.prepare('INSERT INTO profiles (user_id, name) VALUES (?, ?)').run(req.user.id, name);
      profile = { user_id: req.user.id, name };
    } else {
      const name = req.body.name !== undefined ? req.body.name : profile.name;
      db.prepare('UPDATE profiles SET name = ? WHERE user_id = ?').run(name, req.user.id);
      profile = { ...profile, name };
    }

    res.json({
      user_id: profile.user_id,
      name: profile.name,
      email: req.user.email,
    });
  } catch (err) {
    console.error('PUT /api/profile error:', err);
    res.status(500).json({ error: 'server_error', message: 'Internal server error.' });
  }
});

module.exports = router;
