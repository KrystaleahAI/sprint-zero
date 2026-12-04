# Reference brief — TimeRoutine

**Company URL:** https://play.google.com/store/apps/details?id=app.timeroutine
**Repo URL:** not provided
**Language(s):** n/a

---

## What it does

TimeRoutine turns good intentions into daily routines that stick. Users build a routine (morning routine, workout, evening wind-down), break it into steps with individual durations, and tap start to be guided through with a calm countdown timer for each step. It solves the problem of knowing what you should do each morning but never doing it consistently, by turning a list of tasks into a timed, sequential flow with streak tracking to build the habit. Used by individuals who want structure in their daily routines without complexity.

## Core user flow

1. User opens the app and sees a "Today" view showing all scheduled routines with progress rings.
2. User creates a new routine — gives it a name, picks an icon and color, and sets which days of the week it runs.
3. User adds steps to the routine — each step has a name, duration, icon, and optional notes. Steps run back-to-back as an interval timer.
4. User taps "Start" on a routine. A countdown timer guides them through each step sequentially, playing a sound when it's time to move on.
5. When all steps are complete, the routine is marked done for the day. The streak counter increments.
6. User can review their calendar/history to see which routines they completed on which days.

## How it works (high level)

- Local-first mobile app — routines are stored on-device and work offline.
- Each routine is a container of ordered steps, each with its own countdown timer.
- A scheduler determines which routines appear on "Today" based on the user's day-of-week selections.
- Streak logic tracks consecutive days a routine was completed, resetting on a miss.

## Feature inventory

| Feature | What it does |
|---------|--------------|
| Routine creation | Create a named routine with icon, color, and schedule |
| Step/task creation | Add steps with name, duration, icon, and notes |
| Step timer | Countdown timer per step, steps run back-to-back (interval timer) |
| Auto-advance | Automatically moves to the next step when the timer finishes |
| Today view | Shows all routines scheduled for today with progress rings |
| Day-of-week scheduling | Pick which weekdays each routine runs on |
| Weekly goals | Set frequency goals (daily, or 1-6 times per week) |
| Reminders/notifications | Daily notification at a chosen time per routine and weekday |
| Streaks | Tracks consecutive days a routine was completed |
| Calendar and history | Shows which routine was completed on which day |
| Routine templates | Pre-built routines users can start from |
| Custom completion sounds | Choose the sound that plays when a step ends (Pro) |
| Color customization | Pick a color for each routine |
| Progress rings | Visual progress indicator on the Today view |
| Offline support | Routines stored locally, no internet needed |
| Pro subscription | Unlimited routines, no ads, custom sounds |
| Free tier limits | Up to 3 routines, with ads |
| One-time purchase option | Buy Pro permanently instead of subscribing |

## Data model (if repo provided)

n/a — no repo provided. Inferred from product behavior:

- **Routine** — name, icon, color, schedule (days of week), weekly goal, reminder time, streak count, created date
- **Step** — name, duration (seconds/minutes), icon, notes, sort order, belongs to a routine
- **Completion** — routine ID, date completed, used for streak calculation and calendar view

## Key files and folders (if repo provided)

n/a — no repo provided.

## Who it's for

The person setting it up is someone who wants to build consistent daily habits — a student, professional, or parent who knows their ideal routine but struggles to follow it without structure. The end user is the same person, guided through their routine each day by a step-by-step countdown timer.

## Things worth flagging

1. The app is local-first with no account system. Our MVP adds Supabase Auth, which is an addition to the reference, not a simplification of it.
2. The free tier caps routines at 3 — our scope excludes any subscription/paywall logic, so all features are available to all users.
3. Color customization is explicitly excluded from our scope — emoji icons only.
4. The reference has sounds, notifications, weekly goals, and a calendar/history view — all excluded from our scope. This significantly reduces the feature surface.
5. The core value of the app is the sequential step timer with auto-advance. This is the one piece that must feel right in the MVP — if the timer flow is clunky, nothing else matters.
