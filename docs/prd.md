# TimeRoutine — PRD

_Built with Sprint Zero. Reference: TimeRoutine. Level: MVP._

## 1. Problem statement

People know what their ideal morning (or evening, or workout) routine looks like, but without structure they skip steps, lose track of time, and eventually stop doing it. Existing tools are either too simple (a checklist with no timer) or too complex (full habit trackers with analytics dashboards). We're building a focused routine runner: create a routine, add timed steps, tap start, and follow along. Streak tracking provides the motivation to show up again tomorrow.

## 2. Goals

- Enable a new user to sign up and create their first routine with 3 tasks in under 5 minutes.
- Enable a user to run a routine from start to finish with a step-by-step countdown timer.
- Enable a user to see their current streak for each routine so they know how consistent they've been.
- Enable a user to schedule routines on specific days of the week so only relevant routines appear each day.
- Persist all routine data across sessions so a user never loses their setup.

## 3. Non-goals

This build will NOT include:

- Task sharing between users
- Analytics or statistics dashboards
- Color customization — emoji icons only, no color pickers
- Sounds or audio cues when steps complete
- Weekly goals or frequency targets beyond day-of-week scheduling
- A notification or reminder system
- A pro subscription, paywall, or freemium limits
- A calendar or history view of past completions
- Routine templates or pre-built routines

## 4. Users & use cases

A professional opens the app on Monday morning. They've already set up a "Morning routine" over the weekend with steps like "Make bed" (2 min), "Stretch" (5 min), and "Journal" (10 min). They tap start, and a countdown guides them through each step. When the last step finishes, the routine is marked done and their streak ticks up to 4 days.

A student creates an "Evening wind-down" routine scheduled only for weekdays. Each night they open the app, see it in their Today view, and run through 4 steps — screen off, read, meditate, lights out. On weekends it doesn't appear because they scheduled it Monday through Friday.

A parent sets up a "Kids bedtime" routine with auto-advance on every step so they don't have to touch the phone while wrangling toddlers. The timer moves from "Brush teeth" to "Story time" to "Lights out" automatically.

## 5. User stories

### Must-have

- As a new user, I want to sign up with email and password so that I can access the product.
- As a returning user, I want to log in so that I can see my own data.
- As a signed-in user, I want my session to persist across reloads so that I don't have to log in every time.
- As a signed-in user, I want to log out so that my session ends.
- As a signed-in user, I want to create a routine with a name, emoji icon, start time, and day-of-week schedule so that I can define when and what I'll do.
- As a signed-in user, I want to add tasks to a routine — each with a name, duration, emoji icon, auto-next toggle, and notes — so that my routine has timed steps.
- As a signed-in user, I want to see a Today view that shows only the routines scheduled for today so that I know what to do right now.
- As a signed-in user, I want to run a routine and see a countdown timer for each task, advancing automatically (if auto-next is on) or on tap so that I'm guided through the routine step by step.
- As a signed-in user, I want each routine to track a streak (consecutive days completed) so that I can see my consistency.
- As a signed-in user, I want tasks to reset their "done" status daily (or per routine frequency) so that I start fresh each day.

### Should-have

- As a signed-in user, I want to edit an existing routine's name, icon, schedule, or tasks so that I can refine my routines over time.
- As a signed-in user, I want to delete a routine I no longer need so that my Today view stays clean.
- As a signed-in user, I want to reorder tasks within a routine so that the flow matches what works for me.
- As a signed-in user, I want to see my profile with my name and overall streak information so that I have a sense of progress.
- As a signed-in user, I want a settings screen where I can update my name and manage my account so that I have control over my profile.

### Nice-to-have

- As a user, I want routine templates so I can start from a pre-built routine instead of creating from scratch.
- As a user, I want a calendar view showing which days I completed each routine.
- As a user, I want custom completion sounds when a step finishes.

## 6. Acceptance criteria

**Sign up:**
- Given I am on the sign-up page, when I enter a valid email, password, and name and submit, then my account is created and I am redirected to the Today view.
- Given I enter an email that is already registered, when I submit, then I see an error message and am not signed in.

**Log in:**
- Given I am on the login page, when I enter valid credentials, then I am redirected to the Today view with my routines loaded.
- Given I enter invalid credentials, when I submit, then I see an error message.

**Session persistence:**
- Given I am logged in, when I reload the browser, then I remain logged in and see my Today view.

**Log out:**
- Given I am logged in, when I click log out, then my session ends and I am redirected to the login page.

**Create a routine:**
- Given I am on the Today view, when I tap "New routine," then I see a form with fields for name, emoji icon, start time, and day-of-week checkboxes.
- Given I fill out the routine form and submit, then the routine is saved to the database and appears in my Today view (if scheduled for today).

**Add tasks to a routine:**
- Given I am creating or editing a routine, when I tap "Add task," then I see fields for task name, duration (minutes), emoji icon, auto-next toggle, and notes.
- Given I add 3 tasks and save, then all 3 tasks are persisted in order and visible when I view the routine.

**Today view:**
- Given it is Monday and I have routines scheduled for Monday and Wednesday, when I open the Today view, then only the Monday routine is shown.
- Given a routine is shown, then I can see its name, emoji icon, start time, task count, total duration, and streak count.

**Run a routine:**
- Given I tap "Start" on a routine, when the runner opens, then I see the first task's name, emoji, and a countdown timer starting from its duration.
- Given a task's timer reaches zero and auto-next is on, then the next task starts automatically.
- Given a task's timer reaches zero and auto-next is off, then I see a "Next" button and the timer waits.
- Given all tasks are complete, then the routine is marked done for the day and the streak increments (if applicable).

**Streak tracking:**
- Given I completed a routine yesterday and complete it again today, then the streak count increments by 1.
- Given I missed a routine yesterday, when I complete it today, then the streak resets to 1.

**Daily reset:**
- Given a routine was completed yesterday, when I open the Today view today, then all tasks show as not done and the routine is ready to run again.

**Edit a routine:**
- Given I am viewing a routine, when I tap edit, then I can change its name, icon, schedule, and tasks, and changes are saved.

**Delete a routine:**
- Given I am viewing a routine, when I tap delete and confirm, then the routine is removed from my Today view and database.

**Profile:**
- Given I am signed in, when I navigate to my profile, then I see my name, email, and a summary of my streaks across routines.

**Settings:**
- Given I am on the settings page, when I update my name and save, then the change is persisted.

## 7. Risks & assumptions

**Risks:**
- Supabase Auth free tier has rate limits on sign-ups (could matter if demoing to a room of people simultaneously).
- Local SQLite means data doesn't sync across devices — acceptable for MVP, but worth noting for the demo narrative.
- Timer accuracy in a browser depends on JavaScript's `setInterval`, which can drift when tabs are backgrounded. For a demo, this is fine.

**Assumptions:**
- Users will access this in a modern browser (Chrome, Firefox, Safari, Edge). No IE support. `[ASSUMPTION]`
- One user per account — no shared routines or household accounts. `[ASSUMPTION]`
- Streak calculation uses local dates, not UTC. `[ASSUMPTION]`
- The onboarding prompt to create a "morning routine" is a UI nudge, not a forced flow — users can dismiss it. `[ASSUMPTION]`

## 8. Open questions

- Should the first-time onboarding be a guided wizard or just an empty Today view with a prominent "Create your first routine" button? `[NEEDS INPUT]`

## 9. Success metrics

**Leading indicator:** A new user creates and runs their first routine within 5 minutes of signing up.

**Lagging indicator:** A returning user has at least one routine with a streak of 3 or more days.
