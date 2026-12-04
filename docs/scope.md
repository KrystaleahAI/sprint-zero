# Sprint Zero — Scope

## Reference

- **Company URL:** https://play.google.com/store/apps/details?id=app.timeroutine
- **Repo URL:** not provided

## Build level

**MVP**

Real Supabase Auth, local SQLite database for data storage, one core loop works end-to-end. The user can sign up, build a routine, and run it.

## Core loop

A user creates an account with their name and email, then gets prompted to create their first routine (a morning routine). They add 3 tasks — each with a task name, duration, emoji icon, auto-next toggle, notes, and a done status that resets daily (or per routine frequency). Once saved, they can run the routine, which displays: routine name, start time, step count, total duration, emoji icon, notes, done status (frequency-dependent), streak count, and days-per-week schedule. The user profile shows streak information, and a standard settings screen is included.

## Excludes

- No task sharing
- No analytics
- No colours — just emojis for icons
- No sounds
- No weekly goal
- No notification system
- No pro subscription
- No calendar

## Data layer

Local SQLite database for all application data. Supabase is used for authentication only. No `DATABASE_URL` required.
