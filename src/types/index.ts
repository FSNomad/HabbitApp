export type HabitType = 'daily' | 'volume';

export interface Habit {
  id: string;
  label: string;
  emoji: string;
  type: HabitType;
  volumeTarget: number; // 1 for daily; ≥2 for volume habits
  createdAt: string;    // 'YYYY-MM-DD'
  archivedAt: string | null;
}

export interface DayEntry {
  habitId: string;
  date: string; // 'YYYY-MM-DD'
  count: number; // daily: 0|1; volume: 0..volumeTarget
}

// Key: `${habitId}::YYYY-MM-DD`
export type CompletionMap = Record<string, DayEntry>;

export type ChallengeStatus = 'active' | 'completed' | 'abandoned';

export interface Challenge {
  id: string;
  title: string;
  habitIds: string[];
  durationDays: number;
  startDate: string;
  endDate: string;
  status: ChallengeStatus;
  completedDays: number;
}

export interface NotificationSettings {
  morningEnabled: boolean;
  morningTime: string; // 'HH:MM'
  eveningEnabled: boolean;
  eveningTime: string;
  challengeMilestonesEnabled: boolean;
}

export interface AppState {
  habits: Habit[];
  completions: CompletionMap;
  challenges: Challenge[];
  notifications: NotificationSettings;
  onboardingComplete: boolean;
}

export type CelebrationType = 'habit' | 'allDone' | 'challenge';
