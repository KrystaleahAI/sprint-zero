const path = require('path');
const fs = require('fs');

// ---------------------------------------------------------------------------
// .env loading — check server/.env first, then root .env, copy root to server if needed
// ---------------------------------------------------------------------------
const serverEnvPath = path.join(__dirname, '.env');
const rootEnvPath = path.join(__dirname, '..', '.env');

if (!fs.existsSync(serverEnvPath)) {
  if (fs.existsSync(rootEnvPath)) {
    fs.copyFileSync(rootEnvPath, serverEnvPath);
    console.log('Copied root .env to server/.env');
  } else {
    console.error(
      'ERROR: server/.env is missing. Copy .env.example to server/.env and fill in your Supabase credentials.'
    );
    process.exit(1);
  }
}

require('dotenv').config({ path: serverEnvPath });

// Validate required env vars
if (!process.env.SUPABASE_URL) {
  console.error('ERROR: SUPABASE_URL is not set in server/.env');
  process.exit(1);
}

// ---------------------------------------------------------------------------
// Express app
// ---------------------------------------------------------------------------
const express = require('express');
const cors = require('cors');
const { initDb } = require('./db');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

// Initialize database (synchronous with better-sqlite3)
initDb();
console.log('Database initialized.');

// Routes
const routinesRouter = require('./routes/routines');
const profileRouter = require('./routes/profile');

app.use('/api/routines', routinesRouter);
app.use('/api/profile', profileRouter);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
