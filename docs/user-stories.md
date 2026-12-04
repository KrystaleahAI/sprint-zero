# User stories

_Level: MVP. Expanded from `docs/prd.md`._

## Must-have

### Story 1 — Sign up

**Story:** As a new user, I want to sign up with email and password so that I can access the product.

**Acceptance criteria:**

- Given I am on `/signup`, when I enter a valid name, email, and password and click "Sign up," then a Supabase session is created and I land on the Today view at `/`.
- Given I am on `/signup`, when I enter an email that is already registered and click "Sign up," then I see an error message "An account with this email already exists" and remain on `/signup`.
- Given I am on `/signup`, when I enter a password shorter than 6 characters, then I see a validation message and the form does not submit.
- Given I am on `/signup`, when I have no account, then I see a "Log in" link that navigates to `/login`.

**Priority:** Must-have
**Effort:** Small

---

### Story 2 — Log in

**Story:** As a returning user, I want to log in with email and password so that I can see my own data.

**Acceptance criteria:**

- Given I am on `/login`, when I enter valid credentials and click "Log in," then a Supabase session is created and I land on the Today view at `/`.
- Given I am on `/login`, when I enter invalid credentials, then I see an error message "Invalid email or password" and remain on `/login`.
- Given I am on `/login`, then I see a "Sign up" link that navigates to `/signup`.

**Priority:** Must-have
**Effort:** Small

---

### Story 3 — Session persistence

**Story:** As a signed-in user, I want my session to persist across reloads so that I don't have to log in every time.

**Acceptance criteria:**

- Given I am logged in and on the Today view, when I reload the browser, then I remain logged in and see the Today view — not the login page.
- Given my Supabase session has expired, when I reload the browser, then I am redirected to `/login`.

**Priority:** Must-have
**Effort:** Small

---

### Story 4 — Log out

**Story:** As a signed-in user, I want to log out so that my session ends.

**Acceptance criteria:**

- Given I am logged in, when I click "Log out" (visible in the navigation or settings), then my Supabase session is destroyed and I am redirected to `/login`.
- Given I have logged out, when I navigate to `/` directly, then I am redirected to `/login`.

**Priority:** Must-have
**Effort:** Small

---

### Story 5 — Create a routine

**Story:** As a signed-in user, I want to create a routine with a name, emoji icon, start time, and day-of-week schedule so that I can define when and what I'll do.

**Acceptance criteria:**

- Given I am on the Today view, when I click "New routine," then I navigate to a creation form at `/routines/new`.
- Given I am on the creation form, then I see fields for: routine name (text), emoji icon (picker or text input), start time (time picker), and day-of-week checkboxes (Mon–Sun).
- Given I fill out all required fields (name and at least one day) and click "Save," then the routine is persisted to the database and I am returned to the Today view.
- Given the routine is scheduled for today's day of the week, then it appears on the Today view showing its name, emoji, start time, task count (0), total duration (0 min), and streak (0).

**Priority:** Must-have
**Effort:** Medium

---

### Story 6 — Add tasks to a routine

**Story:** As a signed-in user, I want to add tasks to a routine — each with a name, duration, emoji icon, auto-next toggle, and notes — so that my routine has timed steps.

**Acceptance criteria:**

- Given I am creating or editing a routine, when I click "Add task," then a new task form section appears with fields for: task name (text), duration in minutes (number), emoji icon (text input), auto-next toggle (checkbox, default off), and notes (text area, optional).
- Given I add 3 tasks with durations of 2, 5, and 10 minutes, when I save the routine, then all 3 tasks are persisted in the order I added them.
- Given I view the routine on the Today view, then the task count shows "3" and total duration shows "17 min."
- Given I save a task without a name or duration, then I see a validation message and the form does not submit.

**Priority:** Must-have
**Effort:** Medium

---

### Story 7 — Today view

**Story:** As a signed-in user, I want to see a Today view that shows only the routines scheduled for today so that I know what to do right now.

**Acceptance criteria:**

- Given it is Monday and I have a routine scheduled for Monday and another for Wednesday only, when I open `/`, then only the Monday routine is visible.
- Given a routine is visible on the Today view, then I can see: routine name, emoji icon, start time, task count, total duration, streak count, and a "Start" button.
- Given I have no routines scheduled for today, then I see an empty state message: "No routines for today. Create one?" with a link to `/routines/new`.
- Given I have no routines at all, then I see a first-time prompt: "Create your first routine" linking to `/routines/new`.

**Priority:** Must-have
**Effort:** Medium

---

### Story 8 — Run a routine (timer)

**Story:** As a signed-in user, I want to run a routine and see a countdown timer for each task, advancing automatically or on tap, so that I'm guided through the routine step by step.

**Acceptance criteria:**

- Given I tap "Start" on a routine from the Today view, then I navigate to a runner screen showing the first task's name, emoji, notes, and a countdown timer starting from its duration.
- Given a task has auto-next on and its timer reaches 0:00, then the next task starts automatically without user input.
- Given a task has auto-next off and its timer reaches 0:00, then a "Next" button appears and the timer does not advance until I tap it.
- Given I am on the last task and it completes (timer hits 0:00 and I tap "Done" or it auto-advances), then I see a completion screen showing "Routine complete!" with the routine name and updated streak.
- Given the routine is complete, when I return to the Today view, then that routine shows as "Done" for today.
- Given the timer is running, then I can see which task number I'm on (e.g., "Step 2 of 5") and a visual countdown.

**Priority:** Must-have
**Effort:** Large

---

### Story 9 — Streak tracking

**Story:** As a signed-in user, I want each routine to track a streak of consecutive days completed so that I can see my consistency.

**Acceptance criteria:**

- Given I completed a routine yesterday (based on local date) and complete it today, then the streak count increments by 1.
- Given I did not complete a routine yesterday but complete it today, then the streak resets to 1.
- Given a routine has never been completed, then its streak shows 0 on the Today view.
- Given I complete a routine, then the streak value is visible on the Today view next to that routine.

**Priority:** Must-have
**Effort:** Medium

---

### Story 10 — Daily task reset

**Story:** As a signed-in user, I want tasks to reset their "done" status daily so that I start fresh each day.

**Acceptance criteria:**

- Given I completed a routine yesterday, when I open the Today view today (a new local date), then the routine shows as not done and all tasks are ready to run again.
- Given I completed a routine earlier today, then it shows as "Done" on the Today view for the rest of today.

**Priority:** Must-have
**Effort:** Small

---

## Should-have

### Story 11 — Edit a routine

**Story:** As a signed-in user, I want to edit an existing routine's name, icon, schedule, or tasks so that I can refine my routines over time.

**Acceptance criteria:**

- Given I am viewing a routine on the Today view, when I tap on it, then I navigate to a detail/edit screen at `/routines/:id`.
- Given I am on the edit screen, when I change the routine name and click "Save," then the updated name is persisted and visible on the Today view.
- Given I am on the edit screen, when I add, remove, or reorder tasks and click "Save," then the changes are persisted.

**Priority:** Should-have
**Effort:** Medium

---

### Story 12 — Delete a routine

**Story:** As a signed-in user, I want to delete a routine I no longer need so that my Today view stays clean.

**Acceptance criteria:**

- Given I am on the edit screen for a routine, when I click "Delete" and confirm in a dialog, then the routine and its tasks are removed from the database and the Today view.
- Given I click "Delete" and cancel the confirmation, then the routine remains unchanged.

**Priority:** Should-have
**Effort:** Small

---

### Story 13 — Reorder tasks

**Story:** As a signed-in user, I want to reorder tasks within a routine so that the flow matches what works for me.

**Acceptance criteria:**

- Given I am editing a routine with 3 tasks, when I move task 3 to position 1 and save, then the tasks appear in the new order when I view or run the routine.

**Priority:** Should-have
**Effort:** Small

---

### Story 14 — Profile

**Story:** As a signed-in user, I want to see my profile with my name and overall streak information so that I have a sense of progress.

**Acceptance criteria:**

- Given I am logged in, when I navigate to `/profile`, then I see my name, email, and a list of my routines with their current streak counts.
- Given I have 3 routines with streaks of 5, 2, and 0, then all three are listed with their streak values.

**Priority:** Should-have
**Effort:** Small

---

### Story 15 — Settings

**Story:** As a signed-in user, I want a settings screen where I can update my name and manage my account so that I have control over my profile.

**Acceptance criteria:**

- Given I am logged in, when I navigate to `/settings`, then I see a form with my current name pre-filled.
- Given I change my name and click "Save," then the name is updated in the database and reflected on my profile.
- Given I am on the settings page, then I see a "Log out" button that ends my session.

**Priority:** Should-have
**Effort:** Small

---

## Nice-to-have

- As a user, I want routine templates so I can start from a pre-built routine instead of creating from scratch.
- As a user, I want a calendar view showing which days I completed each routine.
- As a user, I want custom completion sounds when a step finishes.

## Edge cases to discuss

- What happens if a user starts a routine but closes the browser mid-run? Should we save partial progress, or treat it as not completed? For MVP, treating it as not completed is simplest.
- What if a user completes the same routine twice in one day? The streak should not double-count — one completion per day per routine.
- What if a user changes the day-of-week schedule for a routine that's already showing on Today? Should it disappear immediately, or stay until the next day? Simplest: re-evaluate on next page load.
- What if the user's clock crosses midnight while running a routine? The completion should count for the day the routine was started, not the day it finishes.
- Task duration of 0 minutes — should it be allowed? Probably not. Minimum 1 minute keeps the timer meaningful.

## Questions for the team

1. Should the first-time experience be a guided wizard that walks users through creating a morning routine, or just an empty Today view with a "Create your first routine" button? The scope says "prompted to create a morning routine" — does that mean a wizard or a nudge? `[NEEDS CLARIFICATION]`
2. For the emoji icon input, should we use a native emoji picker component or a simple text field where users paste an emoji? A text field is simpler to build; a picker is easier to use.
