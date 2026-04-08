# CATAgent (Optima Learn)

CAT prep **Command Center**: onboarding, auto-tracked study metrics (simulated + local), today’s plan, calendar for mocks/PYQ, practice shortcuts, tests with handwritten upload (demo), SWOT-style summary, and a simulated prep assistant.

Stack: **Vite**, **React**, **TypeScript**, **Tailwind CSS v4**. State in **localStorage** (`optima-learn-v1`).

## What you can do in this prototype

- Complete onboarding (CAT year, daily time budget, level, working-professional Lite Plan)
- View “Your CAT Command Center” dashboard with today’s plan (Quant / VARC / LRDI)
- See auto-style activity tracking (simulated): time studied + questions solved (no manual task checkboxes)
- Schedule mocks and PYQ sessions on the weekly calendar (with a suggested mock day)
- Take a short test, upload a handwritten solution image (demo), and see summary + simulated SWOT analysis
- Ask the prep assistant (simulated) for daily focus guidance

## Not in this build (yet)

- 5-step diagnostic onboarding
- Task checkboxes + progress bar
- Streak tracker, peer pod / accountability
- Input mock scores → action plan generator
- 90-day roadmap across phases

## Run locally

```bash
npm install
npm run dev
```

Open the URL shown (e.g. `http://localhost:5173`).

## Build

```bash
npm run build
npm run preview
```

## Repo

[https://github.com/godhulivyas-build/CATAgent](https://github.com/godhulivyas-build/CATAgent)
