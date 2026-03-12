# Repository Guidelines

## Project Scope
This repository is for a local matchmaking web app that must work well on desktop, tablet, and mobile browsers. Core flows are phone sign-up/login, guided profile Q&A, daily card browsing, mutual-like matching, and limited chat.

Non-negotiable product rules:
- profile setup uses step-by-step questions, not a long raw form
- users see at most 20 opposite-sex profile cards per day within age filters
- swipe left = not interested, swipe right or `♥` = interested
- chat opens only after a mutual like
- matched users can send at most 10 messages per day

## Project Structure & Module Organization
Use this layout as the codebase grows:
- `src/app/` for routes, pages, and app shell
- `src/components/` for reusable UI such as cards, chat panels, and Q&A steps
- `src/features/` for auth, profile, matching, and chat business modules
- `src/services/` for API clients and persistence logic
- `src/styles/` for tokens, global styles, and responsive rules
- `tests/` for unit, integration, and e2e coverage
- `docs/` for product rules, flows, and design decisions

## Build, Test, and Development Commands
Standardize on a modern JS web stack and expose these commands:
- `npm install` to install dependencies
- `npm run dev` to start the local responsive web app
- `npm run build` to create the production bundle
- `npm run lint` to enforce code quality
- `npm run test` to run automated tests

Document any extra command before merging it.

## Coding Style & Naming Conventions
Use TypeScript for app code and 2-space indentation. Prefer `PascalCase` for React components, `camelCase` for functions and hooks, and `kebab-case` for route or document filenames. Keep daily card limits, match gating, and message quotas in shared domain logic, not only UI checks.

UI should feel premium, minimal, and fast. Build mobile-first layouts, then scale to tablet and desktop. Avoid clutter and inconsistent spacing.

## Testing Guidelines
Cover the main journeys: registration, profile Q&A completion, daily card quota, mutual-like creation, and daily chat limits. Name tests by behavior, for example `matching-limit.test.ts` or `chat-daily-quota.spec.ts`. Do not ship quota changes without automated tests.

## Commit & Pull Request Guidelines
Use Conventional Commits, for example `feat: add swipe card quota guard` or `fix: prevent extra daily chat messages`. PRs must include a short summary, impacted user flow, test evidence, and screenshots for UI changes across mobile and desktop breakpoints.
