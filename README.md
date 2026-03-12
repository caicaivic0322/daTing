# DaTing

DaTing is a local matchmaking web app focused on a guided, low-friction relationship journey. Users sign in with a phone number, complete a step-by-step profile interview, browse a limited number of daily recommendation cards, and unlock chat only after a mutual like.

## Highlights

- Phone number login with verification code flow
- Guided profile setup instead of a long raw form
- Daily recommendation feed with a 20-card browsing quota
- Mutual-like matching before chat is unlocked
- Daily chat quota capped at 10 messages
- Mobile-first UI that also works on tablet and desktop

## Core Product Rules

- Profile setup must use a question-by-question flow
- Users can browse at most 20 opposite-sex profiles per day
- Swipe left means not interested
- Swipe right or `♥` means interested
- Chat opens only after a mutual like
- Each matched user can send at most 10 messages per day

## Tech Stack

- Next.js 15
- React 19
- TypeScript
- Tailwind CSS
- Prisma
- Vitest + Testing Library

## Project Structure

```text
src/
  app/              Next.js routes and app shell
  components/       Shared UI building blocks
  features/         Auth, profile, matching, and chat modules
  lib/              Shared domain logic and server utilities
  services/         API client helpers
prisma/             Prisma schema, migrations, and seed data
docs/               Product and technical docs
tests/              Reserved for broader integration/e2e coverage
```

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Prepare environment

Copy `.env.example` to `.env` and fill in the values needed for local development.

### 3. Start the app

```bash
npm run dev
```

Open `http://localhost:3000`.

## Available Commands

```bash
npm run dev           # start local dev server
npm run build         # create production build
npm run start         # run production build locally
npm run lint          # run lint checks
npm run test          # run unit/component tests
npm run prisma:migrate
npm run prisma:seed
```

## Main User Flows

1. Log in with a phone number
2. Complete the guided profile interview
3. Enter the recommendation feed
4. Swipe left to pass or right to express interest
5. Create a match after mutual interest
6. Start a limited daily chat

## Current Pages

- `/` home page
- `/login` phone login
- `/profile/setup` guided profile onboarding
- `/discover` daily recommendation feed
- `/matches` match list
- `/chat/[id]` chat room

## Quality Checks

The project includes tests for:

- login and verification flow
- profile setup flow
- daily browsing quota logic
- matching behavior
- chat message quota behavior

## Status

This repository currently contains a working local MVP with guided onboarding, daily matching limits, and quota-aware chat behavior. It is designed as a foundation for a more complete matchmaking product.
