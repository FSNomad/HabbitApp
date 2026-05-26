import { useAppStore } from '../store/useAppStore';
import { getStreak, getLongestStreak, getGlobalStreak } from '../store/selectors';

export function useHabitStreak(habitId: string) {
  return useAppStore(state => getStreak(state, habitId));
}

export function useLongestStreak(habitId: string) {
  return useAppStore(state => getLongestStreak(state, habitId));
}

export function useGlobalStreak() {
  return useAppStore(state => getGlobalStreak(state));
}
