import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  AppState,
  Habit,
  HabitType,
  Challenge,
  NotificationSettings,
  CompletionMap,
  CelebrationType,
} from '../types';
import { completionKey, todayStr, isDone, getTodayDoneCount, getTodayTotal } from './selectors';

function uid(): string {
  return Math.random().toString(36).slice(2, 10);
}

function addDays(dateStr: string, days: number): string {
  const d = new Date(dateStr);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

const SEED_DATE = todayStr();

const INITIAL_HABITS: Habit[] = [
  { id: 'h1', label: 'Drink 8 glasses of water', emoji: '💧', type: 'daily', volumeTarget: 1, createdAt: SEED_DATE, archivedAt: null },
  { id: 'h2', label: 'Exercise 30 min', emoji: '🏃', type: 'daily', volumeTarget: 1, createdAt: SEED_DATE, archivedAt: null },
  { id: 'h3', label: 'Read 20 pages', emoji: '📖', type: 'daily', volumeTarget: 1, createdAt: SEED_DATE, archivedAt: null },
  { id: 'h4', label: 'Meditate', emoji: '🧘', type: 'daily', volumeTarget: 1, createdAt: SEED_DATE, archivedAt: null },
  { id: 'h5', label: 'No social media', emoji: '📵', type: 'daily', volumeTarget: 1, createdAt: SEED_DATE, archivedAt: null },
];

function seedCompletions(): CompletionMap {
  const map: CompletionMap = {};
  const patterns: Record<string, boolean[]> = {
    h1: [true, true, false, true, false, false, false],
    h2: [true, false, true, false, true, false, false],
    h3: [false, true, true, true, false, false, false],
    h4: [true, true, true, false, false, false, false],
    h5: [false, false, true, true, true, false, false],
  };
  Object.entries(patterns).forEach(([habitId, days]) => {
    days.forEach((done, i) => {
      if (done) {
        const d = new Date();
        d.setDate(d.getDate() - (6 - i));
        const ds = d.toISOString().slice(0, 10);
        const key = completionKey(habitId, ds);
        map[key] = { habitId, date: ds, count: 1 };
      }
    });
  });
  return map;
}

const DEFAULT_NOTIFICATIONS: NotificationSettings = {
  morningEnabled: true,
  morningTime: '08:00',
  eveningEnabled: true,
  eveningTime: '21:00',
  challengeMilestonesEnabled: true,
};

interface AppStore extends AppState {
  celebrationState: { type: CelebrationType; challengeId?: string } | null;

  addHabit: (params: { label: string; emoji: string; type: HabitType; volumeTarget: number }) => void;
  archiveHabit: (id: string) => void;
  toggleCompletion: (habitId: string, date: string) => CelebrationType | null;
  incrementVolume: (habitId: string, date: string) => CelebrationType | null;
  decrementVolume: (habitId: string, date: string) => void;

  startChallenge: (params: { title: string; habitIds: string[]; durationDays: number }) => void;
  abandonChallenge: (id: string) => void;
  checkChallengeProgress: () => void;

  updateNotifications: (partial: Partial<NotificationSettings>) => void;
  completeOnboarding: () => void;

  showCelebration: (type: CelebrationType, challengeId?: string) => void;
  clearCelebration: () => void;

  resetAll: () => void;
}

export const useAppStore = create<AppStore>()(
  persist(
    immer((set, get) => ({
      habits: INITIAL_HABITS,
      completions: seedCompletions(),
      challenges: [],
      notifications: DEFAULT_NOTIFICATIONS,
      onboardingComplete: false,
      celebrationState: null,

      addHabit({ label, emoji, type, volumeTarget }) {
        set(draft => {
          draft.habits.push({
            id: uid(),
            label,
            emoji,
            type,
            volumeTarget: type === 'daily' ? 1 : volumeTarget,
            createdAt: todayStr(),
            archivedAt: null,
          });
        });
      },

      archiveHabit(id) {
        set(draft => {
          const h = draft.habits.find(h => h.id === id);
          if (h) h.archivedAt = todayStr();
        });
      },

      toggleCompletion(habitId, date) {
        let celebration: CelebrationType | null = null;
        set(draft => {
          const habit = draft.habits.find(h => h.id === habitId);
          if (!habit) return;
          const key = completionKey(habitId, date);
          const current = draft.completions[key]?.count ?? 0;
          const newCount = current >= habit.volumeTarget ? 0 : 1;
          if (newCount > 0) {
            draft.completions[key] = { habitId, date, count: newCount };
          } else {
            delete draft.completions[key];
          }
        });
        const state = get();
        const done = isDone(state, habitId, date);
        if (done) {
          if (date === todayStr()) {
            const doneCount = getTodayDoneCount(state);
            const total = getTodayTotal(state);
            celebration = doneCount === total ? 'allDone' : 'habit';
          } else {
            celebration = 'habit';
          }
        }
        return celebration;
      },

      incrementVolume(habitId, date) {
        let celebration: CelebrationType | null = null;
        set(draft => {
          const habit = draft.habits.find(h => h.id === habitId);
          if (!habit) return;
          const key = completionKey(habitId, date);
          const current = draft.completions[key]?.count ?? 0;
          if (current < habit.volumeTarget) {
            draft.completions[key] = { habitId, date, count: current + 1 };
          }
        });
        const state = get();
        const done = isDone(state, habitId, date);
        if (done) {
          if (date === todayStr()) {
            const doneCount = getTodayDoneCount(state);
            const total = getTodayTotal(state);
            celebration = doneCount === total ? 'allDone' : 'habit';
          } else {
            celebration = 'habit';
          }
        }
        return celebration;
      },

      decrementVolume(habitId, date) {
        set(draft => {
          const key = completionKey(habitId, date);
          const current = draft.completions[key]?.count ?? 0;
          if (current > 0) {
            draft.completions[key] = { habitId, date, count: current - 1 };
          }
        });
      },

      startChallenge({ title, habitIds, durationDays }) {
        const startDate = todayStr();
        set(draft => {
          draft.challenges.push({
            id: uid(),
            title,
            habitIds,
            durationDays,
            startDate,
            endDate: addDays(startDate, durationDays - 1),
            status: 'active',
            completedDays: 0,
          });
        });
      },

      abandonChallenge(id) {
        set(draft => {
          const c = draft.challenges.find(c => c.id === id);
          if (c) c.status = 'abandoned';
        });
      },

      checkChallengeProgress() {
        const state = get();
        const today = todayStr();
        state.challenges
          .filter(c => c.status === 'active')
          .forEach(challenge => {
            const allDoneToday = challenge.habitIds.every(hid =>
              isDone(state, hid, today)
            );
            if (allDoneToday) {
              set(draft => {
                const c = draft.challenges.find(c => c.id === challenge.id);
                if (!c) return;
                c.completedDays = c.completedDays + 1;
                if (c.completedDays >= c.durationDays) {
                  c.status = 'completed';
                  draft.celebrationState = { type: 'challenge', challengeId: c.id };
                }
              });
            }
            if (today > challenge.endDate && challenge.status === 'active') {
              set(draft => {
                const c = draft.challenges.find(c => c.id === challenge.id);
                if (c && c.status === 'active') c.status = 'abandoned';
              });
            }
          });
      },

      updateNotifications(partial) {
        set(draft => {
          Object.assign(draft.notifications, partial);
        });
      },

      completeOnboarding() {
        set(draft => { draft.onboardingComplete = true; });
      },

      showCelebration(type, challengeId) {
        set(draft => { draft.celebrationState = { type, challengeId }; });
      },

      clearCelebration() {
        set(draft => { draft.celebrationState = null; });
      },

      resetAll() {
        set(draft => {
          draft.habits = [];
          draft.completions = {};
          draft.challenges = [];
          draft.onboardingComplete = false;
          draft.celebrationState = null;
        });
      },
    })),
    {
      name: 'habit-app-v1',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
