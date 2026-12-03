# Emergency Skills Trainer (working title)

A web app that helps people practice what to do in an emergency through short branching scenarios and spaced repetition.

## Status

Early development. All scenario content is **draft** and has not yet been reviewed by a certified instructor. It must not be used as a substitute for a certified first-aid course.

## What works today

- Branching scenarios stored as validated data, not hard-coded screens
- Scenario player with immediate feedback and retry after harmful choices
- Spaced-repetition scheduling of skills (Leitner-style boxes), stored locally in the browser
- Automated tests for the scheduler and the scenario validator

## Tech stack

Next.js, TypeScript, Tailwind CSS, Vitest.

## Run it locally

```bash
npm install
npm run dev     # http://localhost:3000
npm test        # run the automated tests
```

## Project structure
mkdir -p docs
cat > docs/DEVLOG.md << 'EOF'
# Development log

## 2026-12-02: Foundation (Stages 1-5)

**Built**
- Project setup: Next.js, TypeScript, Tailwind, Git/GitHub
- Scenario data model: branching graph with choice quality, sources, and review status
- Validator for scenarios; playable scenario screen; scenario list and per-scenario routes
- Second scenario (hands-only CPR); retry after harmful choices
- Spaced-repetition scheduler with local progress storage

**Decisions**
- *Scenarios are data, not screens.* New content needs no UI changes, and the validator can check it automatically.
- *Content carries a review status.* Everything is "draft" and labeled as such until a certified instructor reviews it.
- *No accounts in the first version.* Progress lives in the browser, so no personal data is collected. Tradeoff: progress is tied to one device.
- *Harmful choices allow a retry.* Correcting yourself right after feedback supports learning better than ending the scenario instantly.
- *Failing resets a skill to box 0.* Simple and strict; to be revisited once there is real usage data.

**Problems and fixes**
- Folders created inside `src/app/` instead of `src/`, which broke imports. Fixed by moving them and checking the `@/` path alias.
- Files created but left empty (unsaved paste) caused "Element type is invalid" and "Module not found" errors. Fixed by writing files from the terminal and scanning for empty files with `find src -type f -size 0`.
- A stale `.next` build cache and a second dev server on port 3000 caused confusing errors. Fixed by clearing the cache and stopping old servers.
- A stray duplicate `src/app/data/` folder caused a type error; removed it.

**Next**
- Tests for the scheduler and validator (done in Stage 6)
- Accounts and a database so progress follows the user across devices
- Deploy, then recruit first testers
