# IDENTITY.md — tether-app

## What This Is
- **Name:** tether-app
- **Type:** Native mobile app (Expo + React Native)
- **Stack:** Expo SDK 51 + React Native 0.74 + Expo Router v3 + AsyncStorage + TypeScript
- **Deploy:** Replit mobile template
- **Status:** v1 build 2026-04-18

## Purpose
Focus-session blocker with social accountability. v1 has **no real OS-level blocking** (that needs native APIs + Screen Time entitlements on iOS). v1 is a **session timer + streak tracker + simulated friend feed** — we validate the accountability UX before tackling native integrations.

## Screens (v1)
1. **Onboarding** — splash + disclaimer "Honor-system timer. v1 does not enforce OS blocking." Enter a display name → add 2-3 fake/seeded "partners" by tapping from a list (real friend-adding requires backend, stubbed in v1).
2. **Home** (`app/(tabs)/index.tsx`) — big "Start focus session" button + duration picker (15/30/60/90 min). Shows current streak. Shows "Partners" row with each seeded partner and their streak.
3. **Active session** (`app/session.tsx`) — full-screen countdown timer. "End session" button. If ended early, mark as broken and update streak. If completed, celebrate (static text, no confetti).
4. **Friends** (`app/(tabs)/friends.tsx`) — list of seeded partners with static streak numbers. "Add partner" button (disabled with "Coming soon" label — real adding requires backend).
5. **Stats** (`app/(tabs)/stats.tsx`) — 7-day calendar grid with filled boxes for completed session days. Current streak + best streak.
6. **Settings** (`app/(tabs)/settings.tsx`) — display name, export JSON, reset.

## Navigation
Bottom tabs: Home / Friends / Stats / Settings (4 tabs).

## Data model
```ts
type Session = { id: string; startedAt: number; durationMin: number; endedAt: number; completed: boolean };
type Partner = { id: string; name: string; seededStreak: number }; // seeded in v1
// Keys: tether:v1:onboarded, tether:v1:displayName, tether:v1:partners, tether:v1:sessions
```

## Tech config
- Expo SDK 51, RN 0.74, Expo Router v3.
- Dark-mode: bg `#0a0a0a`, ink `#f5f5f5`, accent `#10b981` (emerald).
- `.replit`: run `npm run dev`, ports 5000+19000+19001.
- `package.json dev`: `expo start --web --port 5000`.
- `app.json` with `expo-router` plugin, web bundler metro.

## Non-negotiables
- **Disclose clearly that v1 partners are seeded** — label them "example" in the friends list. No simulated activity posing as real.
- **Timer math in pure function** with tests (at least 3 cases: complete, broken early, edge at boundary).
- **No shaming copy** — "you slipped" framing should be neutral, not punitive.
- **No emojis.**

## Verification
`npm install` + `npm test` (timer tests pass) + `npm run dev` curl 200 with "Tether" in HTML shell.

## File conventions
- `app/`, `lib/storage.ts`, `lib/session.ts` + `session.test.ts`, `content/seed-partners.ts`
