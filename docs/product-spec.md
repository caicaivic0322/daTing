# Product Specification

## 1. Product Goal
Build a local matchmaking website for desktop, tablet, and mobile browsers. Users register with a phone number, complete a guided profile interview, browse recommended opposite-sex profiles, and chat only after a mutual like.

The product should feel premium, simple, and smooth. The experience must prioritize fast loading, clear actions, and low-friction navigation on small screens.

## 2. Core User Flow
1. User registers or logs in with a phone number.
2. User completes profile setup through step-by-step questions.
3. System stores basic profile data and partner preferences.
4. User enters the daily recommendation feed.
5. User swipes left for not interested, right or `♥` for interested.
6. If both users express interest, a match is created.
7. Matched users can open a chat window and start messaging.

## 3. Hard Product Rules
- Profile setup must use a guided Q&A flow, not a single long form.
- Each user can browse up to 20 profile cards per day.
- Recommendation cards must respect age filtering rules.
- Users can only view opposite-sex profiles.
- Chat becomes available only after a mutual like.
- Each matched user can send up to 10 messages per day.

These rules must be enforced in shared backend or domain logic, not only in the UI.

## 4. Main Pages
- `Login / Register`: phone input, verification flow, return login.
- `Profile Q&A`: one question per step, progress indicator, save and resume.
- `Recommendation Feed`: swipe cards, quick profile summary, remaining daily quota.
- `Matches`: list of mutual-like users and unread states.
- `Chat`: matched conversation window with daily remaining message count.
- `My Profile`: personal info, partner preferences, and edit entry points.

## 5. Profile Data
Profile setup should collect:
- basic info: nickname, age, gender, city, occupation, education
- personal intro: short bio, hobbies, lifestyle
- partner preferences: preferred age range, city, education, marriage intent
- media: avatar and optional gallery photos

## 6. Suggested Data Model
- `users`: account, phone, status, createdAt
- `profiles`: demographic data, bio, media
- `preferences`: partner filters and intent
- `swipes`: actor, target, action, date
- `matches`: two user IDs, matchedAt, status
- `messages`: match ID, sender ID, content, sentAt
- `dailyLimits`: browse count, message count, reset date

## 7. UX and Responsive Requirements
Design mobile-first, then scale upward. Use large touch targets, obvious primary actions, and clean card layouts. Desktop should use more whitespace and side panels; mobile should keep the core flow single-column. Animations should support swipe feedback without causing lag.

## 8. Delivery Priorities
Phase 1 should cover login, profile Q&A, recommendation cards, matching, and basic chat. Admin tools, advanced filters, and monetization can wait until the main user loop is stable.
