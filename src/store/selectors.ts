import { AppState, Habit } from '../types';

export const todayStr = (): string => new Date().toISOString().slice(0, 10);

export function completionKey(habitId: string, date: string): string {
  return `${habitId}::${date}`;
}

export function getCount(state: AppState, habitId: string, date: string): number {
  return state.completions[completionKey(habitId, date)]?.count ?? 0;
}

export function isDone(state: AppState, habitId: string, date: string): boolean {
  const habit = state.habits.find(h => h.id === habitId);
  if (!habit) return false;
  return getCount(state, habitId, date) >= habit.volumeTarget;
}

export function getTodayDoneCount(state: AppState): number {
  const today = todayStr();
  return state.habits
    .filter(h => !h.archivedAt)
    .filter(h => isDone(state, h.id, today)).length;
}

export function getTodayTotal(state: AppState): number {
  return state.habits.filter(h => !h.archivedAt).length;
}

export function getStreak(state: AppState, habitId: string): number {
  const habit = state.habits.find(h => h.id === habitId);
  if (!habit) return 0;
  let streak = 0;
  const date = new Date();
  for (let i = 0; i < 365; i++) {
    const d = new Date(date);
    d.setDate(d.getDate() - i);
    const ds = d.toISOString().slice(0, 10);
    const count = state.completions[completionKey(habitId, ds)]?.count ?? 0;
    if (count >= habit.volumeTarget) {
      streak++;
    } else if (i > 0) {
      break;
    }
  }
  return streak;
}

export function getLongestStreak(state: AppState, habitId: string): number {
  const habit = state.habits.find(h => h.id === habitId);
  if (!habit) return 0;
  let longest = 0;
  let current = 0;
  const keys = Object.keys(state.completions)
    .filter(k => k.startsWith(habitId + '::'))
    .map(k => k.split('::')[1])
    .sort();
  for (let i = 0; i < keys.length; i++) {
    const count = state.completions[completionKey(habitId, keys[i])]?.count ?? 0;
    if (count >= habit.volumeTarget) {
      current++;
      if (current > longest) longest = current;
    } else {
      current = 0;
    }
  }
  return longest;
}

export function getGlobalStreak(state: AppState): number {
  let streak = 0;
  const active = state.habits.filter(h => !h.archivedAt);
  if (active.length === 0) return 0;
  const date = new Date();
  for (let i = 0; i < 365; i++) {
    const d = new Date(date);
    d.setDate(d.getDate() - i);
    const ds = d.toISOString().slice(0, 10);
    const allDone = active.every(h => {
      const count = state.completions[completionKey(h.id, ds)]?.count ?? 0;
      return count >= h.volumeTarget;
    });
    if (allDone) {
      streak++;
    } else if (i > 0) {
      break;
    }
  }
  return streak;
}

export function getBarChartData(
  state: AppState,
  habitId: string,
  days: number
): { date: string; ratio: number }[] {
  const habit = state.habits.find(h => h.id === habitId);
  if (!habit) return [];
  const result = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const ds = d.toISOString().slice(0, 10);
    const count = state.completions[completionKey(habitId, ds)]?.count ?? 0;
    result.push({ date: ds, ratio: Math.min(count / habit.volumeTarget, 1) });
  }
  return result;
}

export function getHeatmapData(
  state: AppState,
  habitId: string,
  days: number
): { date: string; ratio: number }[] {
  return getBarChartData(state, habitId, days);
}

export function getHistoryByWeek(
  state: AppState
): { title: string; data: { date: string; entries: { habit: Habit; count: number }[] }[] }[] {
  const active = state.habits.filter(h => !h.archivedAt);
  const weeks: Record<string, { date: string; entries: { habit: Habit; count: number }[] }[]> = {};
  const weekLabels: Record<string, string> = {};

  for (let i = 0; i < 60; i++) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const ds = d.toISOString().slice(0, 10);
    const weekStart = new Date(d);
    weekStart.setDate(d.getDate() - d.getDay());
    const ws = weekStart.toISOString().slice(0, 10);

    if (!weeks[ws]) {
      weeks[ws] = [];
      weekLabels[ws] = i < 7 ? 'This week' : i < 14 ? 'Last week' :
        weekStart.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) + ' week';
    }

    const entries = active.map(habit => ({
      habit,
      count: state.completions[completionKey(habit.id, ds)]?.count ?? 0,
    }));
    weeks[ws].push({ date: ds, entries });
  }

  return Object.entries(weeks)
    .sort(([a], [b]) => (a < b ? 1 : -1))
    .map(([ws, data]) => ({ title: weekLabels[ws], data: data.sort((a, b) => (a.date < b.date ? 1 : -1)) }));
}
