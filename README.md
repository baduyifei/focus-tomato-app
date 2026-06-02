# Focus Tomato

Focus Tomato is a small Pomodoro web application built as a complete frontend engineering exercise. It covers requirements clarification, design spec writing, implementation planning, React development, unit testing, GitHub workflow, Vercel deployment, and final verification.

## Feature Scope

- Focus, short break, and long break phases
- Default durations: 25, 5, and 15 minutes
- Customizable durations and long break interval
- Start, pause, and reset current phase
- Today's completed focus sessions
- Today's total focus minutes
- localStorage persistence for settings, stats, and current timer state
- Built-in generated alert sounds
- Sound on/off setting
- Completion dialog when auto-start is disabled
- Automatic next phase when auto-start is enabled
- Responsive layout for Mac, iPad, and iPhone screen sizes

## Out of Scope

- Task lists
- Historical records
- Charts
- Uploaded sounds
- Browser system notifications
- Phase skip button
- React Router
- External state management libraries

## Tech Stack

- React
- TypeScript
- Vite
- Tailwind CSS
- Vitest
- Vercel

## Local Development

```bash
npm install
npm run dev
```

## Tests

```bash
npm run test
```

## Build

```bash
npm run build
```

## Deployment

This app is deployed with Vercel from the public GitHub repository `focus-tomato-app`.

Production URL: Not deployed yet.

## Manual Acceptance Checklist

- The app starts locally with `npm run dev`.
- `npm run test` passes.
- `npm run build` passes.
- Timer can start, pause, and reset.
- Reset only resets the current phase.
- A completed focus phase updates today's completed focus sessions.
- A completed focus phase updates today's focus minutes.
- Settings persist after refresh.
- Current timer state persists after refresh.
- Refresh does not compensate for elapsed time while the page was closed.
- Sound can be enabled, disabled, and selected.
- Completion dialog appears when auto-start is disabled.
- Completion dialog does not appear when auto-start is enabled.
- Layout is usable on Mac, iPad, and iPhone widths.
