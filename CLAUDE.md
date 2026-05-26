# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Important: Expo Docs

Expo APIs change significantly between SDK versions. Always read the **versioned** docs before writing any Expo code:
https://docs.expo.dev/versions/v54.0.0/

## Commands

```bash
pnpm start                    # Start Metro bundler (scan QR with Expo Go on device)
pnpm start --port 8082        # Force a specific port (useful when defaults are firewall-blocked)
pnpm start --port 8082 --clear  # Clear Metro cache (required after dependency changes)
pnpm web                      # Open in browser at localhost:8082
```

No build step, no lint command, no test suite configured.

## Stack

- Expo SDK 54 / React Native 0.81.5 / React 19
- TypeScript strict mode — package manager: **pnpm**
- Navigation: `@react-navigation/native-stack` + `@react-navigation/bottom-tabs`
- State: Zustand + Immer, persisted via `@react-native-async-storage/async-storage`
- Animations: `react-native-reanimated` 4.x (requires `react-native-worklets` peer dep)
- Audio: `expo-audio` 1.x (not `expo-av` — deprecated in SDK 54)
- Safe areas: always import `SafeAreaView` from `react-native-safe-area-context`, never from `react-native`
- `SafeAreaProvider` must wrap the entire app (in `App.tsx`) for tab bar insets to work correctly

## Architecture

### State (`src/store/`)

All app state lives in a single Zustand store (`useAppStore.ts`), persisted under the key `habit-app-v1`. The store is typed as `AppStore extends AppState` and mutated via Immer draft functions.

**Core data types** (`src/types/index.ts`):
- `Habit` — `id`, `label`, `emoji`, `type: 'daily'|'volume'`, `volumeTarget`, `createdAt`, `archivedAt`
- `CompletionMap` — flat object keyed by `${habitId}::YYYY-MM-DD`, values are `{ habitId, date, count }`
- `Challenge` — `habitIds[]`, `durationDays`, `startDate/endDate`, `status`, `completedDays`
- `CelebrationType` — `'habit' | 'allDone' | 'challenge'`

`src/store/selectors.ts` contains pure derivation functions (`completionKey`, `todayStr`, `isDone`, `getTodayDoneCount`, etc.) used by both the store actions and UI components.

The store starts with demo habits and seeded completions (`INITIAL_HABITS` / `seedCompletions()`). `resetAll()` clears to empty state and sets `onboardingComplete = false`.

### Navigation (`src/navigation/`)

`RootNavigator` renders either `OnboardingScreen` or `TabNavigator` based on `onboardingComplete` from the store — no route params needed. The tab bar has 5 tabs: Home, History, Stats, Challenges, Settings.

### Celebration System

Three tiers triggered from `useCelebration` hook:
1. **`'habit'`** — single habit done: haptic `Success` + chime sound
2. **`'allDone'`** — all habits done today: 3× heavy haptic + triumph sound + `CelebrationOverlay` with confetti
3. **`'challenge'`** — challenge completed: haptic + triumph + `ChallengeDetailModal`

`CelebrationOverlay` (rendered in `App.tsx` above the navigator) polls `celebrationState` from the store. `ConfettiExplosion` uses 30 Reanimated shared-value particles.

### Audio (`src/hooks/useSoundSetup.ts`)

Uses `useAudioPlayer` hook from `expo-audio`. Players are initialised inside `useSoundSetup` (called in `AppInner`) and stored in module-level `soundRefs` so `playChime()`/`playTriumph()` can be called from anywhere. On web, `AudioContext` oscillators are used as fallback. Sound files are WAV in `assets/sounds/`.

### Web Compatibility Notes

- Zustand's ESM `.mjs` files in `node_modules` contain `import.meta.env.MODE` — these are patched directly with `sed` to replace `import.meta` with `({env:{MODE:"development"}})` since Metro serves bundles as plain `<script>`. This patch is fragile and will be lost on `pnpm install`.
- `expo-notifications` is non-functional in Expo Go (removed in SDK 53) and on web. All notification calls are guarded with `Platform.OS !== 'web'`.
- `Alert.alert` is a no-op on web — use `window.confirm` / `window.alert` with a `Platform.OS === 'web'` branch.
- All `expo-haptics` calls are guarded with `Platform.OS !== 'web'`.
