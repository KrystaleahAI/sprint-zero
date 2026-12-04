# Decisions

_Sprint Zero build compared to TimeRoutine. Level: MVP._

## Why this document exists

We're building a simplified version of TimeRoutine — a routine runner with timed steps and streak tracking. The reference is a polished mobile app with a freemium model, sounds, notifications, analytics, and calendar history. Our MVP strips all of that away to focus on the one thing that matters: create a routine with timed tasks, run it, and track your streak. Every cut below ties back to keeping the core loop tight and demoable.

## Scope decisions

### No task sharing

- **Reference does:** not applicable — TimeRoutine is single-user, no sharing
- **We chose to:** explicitly exclude sharing per the scope file
- **Reason:** the core loop is personal routine running. Sharing adds complexity with no value to the demo.

### No analytics or statistics

- **Reference does:** not explicitly present in the reference either, but many competitors offer dashboards
- **We chose to:** exclude analytics per the scope file
- **Reason:** the MVP core loop ends at "routine complete, streak updated." Analytics is a v2 feature that requires historical data to be meaningful.

### Emoji icons only, no colour customization

- **Reference does:** lets users pick a colour for each routine alongside an icon
- **We chose to:** emoji icons only, no colour picker
- **Reason:** explicitly excluded in scope. Emoji gives enough visual identity for a demo without building a colour picker component.

### No sounds or audio cues

- **Reference does:** plays a sound when a step completes, with custom sounds for Pro users
- **We chose to:** no sounds at all
- **Reason:** explicitly excluded in scope. Sounds add mobile/browser compatibility headaches and aren't part of the core loop.

### No weekly goals

- **Reference does:** lets users set a flexible weekly goal (daily or 1-6 times per week)
- **We chose to:** day-of-week scheduling only, no frequency targets
- **Reason:** explicitly excluded in scope. Day-of-week scheduling handles "which days does this routine show up" without the extra logic of weekly frequency tracking.

### No notifications or reminders

- **Reference does:** daily notifications at a user-chosen time per routine and weekday
- **We chose to:** no notification system
- **Reason:** explicitly excluded in scope. Browser push notifications require service workers and permissions — heavy machinery for an MVP demo.

### No pro subscription or paywall

- **Reference does:** free tier (3 routines, ads), Pro tier (unlimited, no ads, custom sounds)
- **We chose to:** all features available to all users, no limits, no ads
- **Reason:** explicitly excluded in scope. The MVP is a demo product, not a business — monetization adds complexity with no demo value.

### No calendar or history view

- **Reference does:** shows which routine was completed on which day in a calendar view
- **We chose to:** no calendar, no history
- **Reason:** explicitly excluded in scope. Completion data is tracked for streak calculation, but no UI to browse history. A strong v2 candidate.

### No routine templates

- **Reference does:** offers pre-built templates users can start from
- **We chose to:** users create all routines from scratch
- **Reason:** templates are a convenience feature, not part of the core loop. The onboarding prompt to create a morning routine serves a similar purpose in a lighter way.

### No progress rings on Today view

- **Reference does:** shows a visual progress ring per routine on the Today view
- **We chose to:** show task count, total duration, and streak instead — no animated ring
- **Reason:** progress rings require tracking partial completion state mid-routine. The MVP marks routines as done or not done. A progress indicator could be added in v2 without schema changes.

### Simplified offline/sync story

- **Reference does:** fully local-first, works offline, no account needed
- **We chose to:** require auth (Supabase), use local SQLite for data, no offline support
- **Reason:** the MVP core loop requires an account for data isolation. Local SQLite keeps the data layer simple. Offline support is out of scope for an MVP web app.

## Technical decisions

### Stack: React + Vite + Express + Supabase Auth + SQLite

- **We chose:** React (Vite) on the frontend, Express on the backend, Supabase for auth only, SQLite for data storage
- **Reason:** Sprint Zero v1 ships one stack. Supabase handles auth so we don't build it. SQLite removes the need for a `DATABASE_URL` and external database setup — the data lives in a local file, keeping the demo simple and self-contained.

### Testing: Playwright via MCP

- **We chose:** Playwright driven by the QA sub-agent through the Playwright MCP
- **Reason:** browser-driven tests catch the real user journey, including the auth dance. MCP means the agent drives the browser without us wiring a test framework by hand.

### Build level: MVP

- **We chose:** MVP
- **Reason:** the user wants a working product with real auth and real data to demonstrate that the concept works. Not a clickable mockup, not production-hardened — a functional demo that someone can sign up for, build a routine, and run it.

## What we'd add next

1. **Calendar and history view** — highest value per hour. The completion data already exists for streak tracking; just needs a UI to browse it by date.
2. **Progress rings on Today view** — visual polish that makes the demo feel more complete. Requires tracking which tasks within a running routine are done.
3. **Routine templates** — seed a few pre-built routines ("Morning routine," "Workout," "Evening wind-down") so new users don't start from a blank screen.
4. **Sounds on step completion** — a small addition that makes the timer feel more tangible. Browser audio APIs are well-supported.
5. **Weekly frequency goals** — "I want to do this 4 times a week" vs. "I want to do this on Monday, Wednesday, Friday." Adds flexibility without much schema change.
