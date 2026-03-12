# Technical Plan

## 1. Recommended Stack
- Frontend: `Next.js` + `TypeScript` + `Tailwind CSS`
- Backend: `Next.js Route Handlers` or a separate `Node.js` service with `TypeScript`
- Database: `PostgreSQL`
- Auth: phone verification code login
- Realtime chat: `WebSocket` or hosted realtime service
- File storage: object storage for avatars and gallery images

This stack is pragmatic for a browser-first product, gives strong typing, and supports responsive UI and future deployment without splitting too early into too many services.

## 2. App Structure
- `src/app/`: routes and layout
- `src/features/auth/`: phone login and session flow
- `src/features/profile/`: guided Q&A, profile editing, preference management
- `src/features/matching/`: daily feed, swipe actions, match generation
- `src/features/chat/`: match list, room state, message sending
- `src/components/`: shared UI building blocks
- `src/services/`: API client, server actions, storage helpers
- `src/lib/`: domain rules, validation, quota calculation, date utilities

Put business constraints in `src/lib/domain/` so both route handlers and UI can reuse the same rules.

## 3. Backend Responsibilities
The backend must be the source of truth for:
- daily 20-card browsing limit
- opposite-sex filtering
- age-range filtering
- mutual-like match creation
- daily 10-message limit
- message authorization between matched users only

Frontend can show counters and disable actions early, but backend validation must still reject invalid requests.

## 4. Database Design
Suggested tables:
- `users`: id, phone, authStatus, createdAt
- `profiles`: userId, nickname, age, gender, city, occupation, education, bio
- `preferences`: userId, preferredMinAge, preferredMaxAge, preferredCity, intent
- `profile_media`: id, userId, url, sortOrder
- `swipes`: id, actorUserId, targetUserId, action, createdAt
- `matches`: id, userAId, userBId, matchedAt, status
- `messages`: id, matchId, senderUserId, content, createdAt
- `daily_usage`: userId, usageDate, browseCount, messageCount

Add unique and index rules early, especially on `swipes`, `matches`, `messages`, and `daily_usage`.

## 5. API Scope
Phase 1 endpoints:
- `POST /api/auth/send-code`
- `POST /api/auth/verify-code`
- `GET /api/profile`
- `POST /api/profile`
- `GET /api/recommendations`
- `POST /api/swipes`
- `GET /api/matches`
- `GET /api/matches/:id/messages`
- `POST /api/matches/:id/messages`

## 6. Frontend Experience Rules
Build mobile-first. Recommendation cards should support touch swipe and click/tap fallback. Keep the main feed single-column on phones and expand to split layouts on desktop for matches and chat. Use optimistic UI carefully for swipes, but always reconcile with server quota results.

## 7. Delivery Order
1. Project scaffold, routing, styling tokens, and auth shell
2. Guided profile Q&A and persistence
3. Recommendation feed and swipe actions
4. Match creation flow
5. Chat window and daily message quota
6. Admin and moderation features later
