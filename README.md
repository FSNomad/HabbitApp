# HabbitApp

A habit tracker built with React Native and Expo. Track daily habits, build streaks, run multi-day challenges, and get rewarded with haptics, sound, and confetti when you complete your day.

## Features

- **Habit tracking** — daily (check-off) and volume (count-based) habit types
- **Celebration system** — haptic feedback + chime on each completion; confetti + fanfare when all habits are done
- **Challenges** — start a 3-day (or longer) challenge tied to specific habits, with milestone and completion rewards
- **History** — week-grouped log of all past completions
- **Stats** — bar chart and calendar heatmap per habit, with streak summaries
- **Notifications** — optional morning and evening reminders, challenge milestone alerts
- **Onboarding** — 3-slide intro with first-habit and first-challenge setup

## Stack

- **Expo SDK 54** / React Native 0.81.5 / React 19
- **Navigation**: `@react-navigation/native-stack` + `@react-navigation/bottom-tabs`
- **State**: Zustand + Immer, persisted via `@react-native-async-storage/async-storage`
- **Animations**: `react-native-reanimated` 4.x
- **Audio**: `expo-audio` 1.x with `AudioContext` fallback on web
- **TypeScript** strict mode

## Getting Started

### Prerequisites

- Node.js 18+
- pnpm (`npm install -g pnpm`)
- [Expo Go](https://expo.dev/go) on your Android or iOS device

### Install

```bash
pnpm install
```

### Run

```bash
pnpm start --port 8082
```

Scan the QR code with Expo Go (Android) or the Camera app (iOS).

To run in browser:

```bash
pnpm web
```

## Project Structure

```
HabbitApp/
├── App.tsx                     # Root: navigation container + celebration overlay
├── src/
│   ├── types/index.ts          # Shared types (Habit, Challenge, CompletionMap, etc.)
│   ├── constants/theme.ts      # Colors, spacing, typography tokens
│   ├── store/
│   │   ├── useAppStore.ts      # Zustand store (all app state + actions)
│   │   └── selectors.ts        # Pure derivation functions
│   ├── hooks/
│   │   ├── useCelebration.ts   # Orchestrates haptic + sound + animation rewards
│   │   ├── useSoundSetup.ts    # expo-audio players + web AudioContext fallback
│   │   ├── useNotifications.ts # expo-notifications scheduling
│   │   └── useStreak.ts        # Streak calculation
│   ├── navigation/             # RootNavigator + TabNavigator
│   ├── screens/                # HomeScreen, HistoryScreen, StatsScreen, ChallengesScreen, SettingsScreen, OnboardingScreen
│   ├── modals/                 # AddHabitModal, CelebrationOverlay, ChallengeDetailModal
│   └── components/             # HabitRow, CheckButton, ProgressRing, ConfettiExplosion, StreakBarChart, CalendarHeatmap, etc.
└── assets/sounds/              # chime.wav, triumph.wav
```

## Notes

- Push notifications require a native build (not Expo Go) — `expo-notifications` was removed from Expo Go in SDK 53.
- The Zustand ESM files contain `import.meta.env` which Metro cannot handle. A Babel plugin in `babel.config.js` patches this at bundle time for web compatibility. This patch is re-applied automatically during bundling but may need attention after a clean `pnpm install`.
- All `expo-haptics` and `expo-notifications` calls are guarded with `Platform.OS !== 'web'`.
