# Focus Tomato Design Spec

## 1. Purpose

Focus Tomato is a small Pomodoro web application used to practice a complete frontend development workflow from requirements clarification to deployment.

The project is intentionally scoped as a complete but not overbuilt frontend exercise. It should cover product clarification, design, implementation planning, coding, unit testing, GitHub workflow, Vercel deployment, and final verification.

The project will also be used to understand the Superpowers workflow in practice. Each major phase should explain which Superpowers skill is being used and why.

## 2. Product Scope

### In Scope

- Pomodoro timer with three phases:
  - Focus
  - Short break
  - Long break
- Default durations:
  - Focus: 25 minutes
  - Short break: 5 minutes
  - Long break: 15 minutes
- User can customize:
  - Focus duration
  - Short break duration
  - Long break duration
  - Long break interval
  - Whether to automatically start the next phase
  - Whether sound is enabled
  - Which built-in sound to use
- Timer controls:
  - Start
  - Pause
  - Reset current phase
- Today's statistics:
  - Completed focus sessions
  - Total focus minutes today
- Local persistence:
  - User settings
  - Today's statistics
  - Current timer phase, remaining time, and running state
- Refresh recovery:
  - Restore the last saved phase, remaining time, running state, settings, and statistics
  - Do not calculate elapsed time while the page was closed or refreshed
- Built-in sounds:
  - Provide 2-3 built-in alert sounds
  - Allow sound to be disabled
- Completion behavior:
  - If auto-start is disabled, show a confirmation dialog when a phase ends
  - If auto-start is enabled, switch to the next phase and start it without showing the dialog

### Out of Scope

- Task list
- Historical records
- Charts or reports
- User-uploaded custom sounds
- Browser system notifications
- Skip current phase button
- React Router
- Zustand or other external state management libraries
- Component tests
- End-to-end tests

## 3. Technology Stack

- React
- TypeScript
- Vite
- Tailwind CSS
- React built-in `useState` and `useEffect` for state management
- Vitest for unit tests
- GitHub public repository: `focus-tomato-app`
- Vercel for deployment

## 4. Application Structure

The app is a single-page React application without route-based navigation.

The layout should feel like a quiet desktop productivity tool:

- Desktop: left navigation, right content area
- iPad: similar layout with tighter spacing and responsive width constraints
- iPhone: single-column content with a mobile-friendly top or bottom navigation

The visual style should be quiet, efficient, and Apple-like:

- Clean spacing
- Light background
- Fine borders
- Restrained color use
- Lightweight motion
- Suitable for being kept open for long focus sessions

## 5. Views

### Timer View

The timer view shows:

- Current phase
- Remaining time
- Large timer display
- Start or pause control
- Reset control
- Next phase hint
- Completion dialog when needed

### Stats View

The stats view shows:

- Completed focus sessions today
- Total focus minutes today

No historical trend, chart, or task-based statistics are included in the first version.

### Settings View

The settings view allows the user to configure:

- Focus duration
- Short break duration
- Long break duration
- Long break interval
- Auto-start next phase
- Sound enabled or disabled
- Built-in alert sound

Validation is intentionally simple: duration values must be positive integers.

## 6. Suggested File Structure

```text
src/
  components/
    AppShell.tsx
    SidebarNav.tsx
    TimerDisplay.tsx
    TimerControls.tsx
    CompletionDialog.tsx
    StatCard.tsx
    SettingsForm.tsx
  hooks/
    usePomodoroTimer.ts
    useLocalStorageState.ts
  lib/
    pomodoro.ts
    storage.ts
    settingsValidation.ts
    sound.ts
    date.ts
  types/
    pomodoro.ts
  __tests__/
    pomodoro.test.ts
    storage.test.ts
    settingsValidation.test.ts
```

## 7. Module Responsibilities

### UI Components

Components render the interface and call event handlers. They should not contain the core timer rules.

### `usePomodoroTimer`

This hook connects React state and timer side effects:

- Start and pause behavior
- One-second ticking
- Phase completion handling
- Reset behavior
- Persistence triggers

### `lib/pomodoro.ts`

This module contains pure Pomodoro logic:

- Resolve current phase duration
- Decide next phase
- Apply completed focus session rules
- Calculate whether the next break is short or long

This module should be easy to unit test without rendering React components.

### `lib/storage.ts`

This module wraps localStorage access:

- Load saved app state
- Save app state
- Fall back to defaults when stored data is missing or invalid
- Store a simple version field with value `1` for the first storage schema

### `lib/settingsValidation.ts`

This module validates settings:

- Durations must be positive integers
- Long break interval must be a positive integer

### `lib/sound.ts`

This module plays built-in alert sounds and respects the sound-enabled setting.

The first version should use simple built-in generated tones instead of downloaded or user-uploaded audio files.

### `lib/date.ts`

This module handles date-sensitive statistics:

- Determine today's date key
- Reset today's statistics when the stored date is no longer today

## 8. Core State

The app state includes:

- Current phase: `focus`, `shortBreak`, or `longBreak`
- Remaining seconds
- Running state
- Completed focus sessions in the current cycle
- Today's statistics:
  - Completed focus sessions
  - Total focus minutes
- Settings:
  - Focus duration
  - Short break duration
  - Long break duration
  - Long break interval
  - Auto-start next phase
  - Sound enabled
  - Selected sound

## 9. Timer Rules

- Start begins decrementing the remaining time once per second.
- Pause stops the timer and keeps the remaining time.
- Reset restores only the current phase to its full duration.
- Reset does not affect today's statistics.
- A focus session is completed only when the focus phase naturally reaches zero.
- Pausing does not cancel a focus session.
- Resetting before the focus phase reaches zero does not count as a completed session.
- A phase completion event is handled exactly once when remaining time reaches zero.
- If the completed phase is focus:
  - Today's completed focus sessions increases by 1.
  - Today's total focus minutes increases by the configured focus duration.
- The next phase after focus is short break or long break based on the long break interval.
- If the completed phase is short break or long break:
  - Today's focus statistics do not change.
  - The next phase is focus.
- After the next phase is chosen, the app prepares that phase with its full remaining time.
- If auto-start is disabled:
  - The timer stops.
  - A completion dialog is shown.
  - Confirming the dialog only dismisses the dialog.
  - The user must press Start to begin the prepared next phase.
- If auto-start is enabled:
  - The app does not show the completion dialog.
  - The prepared next phase starts automatically.

## 10. Persistence Rules

The app saves state to localStorage when relevant state changes:

- Settings changes
- Statistics changes
- Timer phase changes
- Remaining time changes
- Running state changes

When the app opens:

- Load settings from localStorage or use defaults.
- Load today's statistics from localStorage.
- If the saved statistics date is not today, reset today's statistics to zero.
- Restore current timer phase, remaining seconds, and running state.
- Do not compensate for time elapsed while the page was closed or refreshed.

## 11. Testing Plan

Use Vitest for unit tests.

Test modules:

- `pomodoro.ts`
  - Phase switching
  - Long break interval behavior
  - Focus completion counting
  - Reset behavior
- `settingsValidation.ts`
  - Positive integer validation
  - Invalid duration rejection
  - Invalid long break interval rejection
- `storage.ts`
  - Default state fallback
  - Save and load behavior
  - Invalid stored data fallback
  - Statistics reset when date changes

Component tests and E2E tests are not part of the first version.

A manual acceptance checklist will still be used before completion.

## 12. Deployment Plan

- Create a public GitHub repository named `focus-tomato-app`.
- Push the local project to GitHub.
- Connect the GitHub repository to Vercel.
- Configure Vercel as a static Vite deployment.
- Confirm that GitHub push triggers Vercel deployment.
- Add the production URL to the README.

## 13. README Requirements

The README should include:

- Project name
- Project purpose
- Feature scope
- Technology stack
- Local development command
- Test command
- Build command
- Deployment platform
- Production URL

## 14. Acceptance Criteria

The first version is complete when:

- The app can run locally.
- `npm run test` passes.
- `npm run build` passes.
- The timer can start, pause, and reset.
- Reset only resets the current phase and does not clear today's statistics.
- A focus session is counted only when the focus phase reaches zero naturally.
- Today's completed focus sessions and total focus minutes update correctly.
- Settings can be changed and saved.
- Settings are restored after refresh.
- Current timer state is restored after refresh.
- The app does not perform cross-phase elapsed-time compensation after refresh.
- Sound can be enabled, disabled, and selected from built-in options.
- Completion dialog appears when auto-start is disabled.
- Completion dialog does not appear when auto-start is enabled.
- The layout is usable on Mac, iPad, and iPhone screen sizes.
- The project is pushed to the public GitHub repository.
- Vercel serves a reachable production URL.
- README includes project purpose, requirements, stack, commands, tests, and deployment URL.

## 15. Superpowers Workflow

The project intentionally follows the Superpowers workflow:

- `brainstorming`: clarify requirements, compare approaches, and approve design before implementation.
- Design spec: write the approved design into a persistent document.
- Spec self-review: check for placeholders, contradictions, unclear scope, and ambiguous rules.
- User review: the user reviews the spec before planning implementation.
- `writing-plans`: create a detailed implementation plan after the spec is approved.
- Implementation and verification: build against the plan, run tests, verify behavior, and deploy.

This workflow is part of the learning goal. The project should make each phase explicit instead of hiding the development process.
