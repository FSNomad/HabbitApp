export type RootStackParamList = {
  Onboarding: undefined;
  Main: undefined;
  AddHabit: undefined;
};

export type TabParamList = {
  Home: undefined;
  History: undefined;
  Stats: { habitId?: string } | undefined;
  Challenges: undefined;
  Settings: undefined;
};
