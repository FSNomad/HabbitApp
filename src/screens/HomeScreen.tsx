import React, { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  Pressable,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppStore } from '../store/useAppStore';
import { getTodayDoneCount, getTodayTotal, getGlobalStreak } from '../store/selectors';
import { HabitRow } from '../components/HabitRow';
import { ProgressRing } from '../components/ProgressRing';
import { StreakBadge } from '../components/StreakBadge';
import { AddHabitModal } from '../modals/AddHabitModal';
import { COLORS, SPACING, RADIUS, FONT } from '../constants/theme';
import { Habit } from '../types';

export function HomeScreen() {
  const [showAdd, setShowAdd] = useState(false);
  const habits = useAppStore(s => s.habits.filter(h => !h.archivedAt));
  const state = useAppStore(s => s);
  const done = getTodayDoneCount(state);
  const total = getTodayTotal(state);
  const streak = getGlobalStreak(state);
  const progress = total > 0 ? done / total : 0;

  const today = new Date().toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  function renderItem({ item }: { item: Habit }) {
    return <HabitRow habit={item} />;
  }

  return (
    <SafeAreaView style={styles.root}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.date}>{today}</Text>
          <Text style={styles.title}>My Habits</Text>
          {streak > 0 && <StreakBadge streak={streak} size="sm" />}
        </View>
        <ProgressRing progress={progress} done={done} total={total} size={76} />
      </View>

      {/* Progress bar */}
      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${progress * 100}%` as any }]} />
      </View>

      {/* Habit list */}
      {habits.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyEmoji}>🌱</Text>
          <Text style={styles.emptyText}>No habits yet. Add one below!</Text>
        </View>
      ) : (
        <FlatList
          data={habits}
          keyExtractor={h => h.id}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* FAB */}
      <Pressable style={styles.fab} onPress={() => setShowAdd(true)}>
        <Text style={styles.fabText}>+</Text>
      </Pressable>

      <AddHabitModal visible={showAdd} onClose={() => setShowAdd(false)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.md,
  },
  headerLeft: { flex: 1, gap: 4 },
  date: { color: COLORS.textSub, fontSize: FONT.sm },
  title: { color: COLORS.text, fontSize: FONT.xxxl, fontWeight: '800' },
  progressTrack: {
    marginHorizontal: SPACING.xl,
    height: 5,
    borderRadius: 3,
    backgroundColor: COLORS.purpleFaint,
    marginBottom: SPACING.xl,
  },
  progressFill: { height: 5, borderRadius: 3, backgroundColor: COLORS.purple },
  list: { paddingHorizontal: SPACING.xl, paddingBottom: 100 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: SPACING.md },
  emptyEmoji: { fontSize: 48 },
  emptyText: { color: COLORS.textMuted, fontSize: FONT.md, textAlign: 'center' },
  fab: {
    position: 'absolute',
    bottom: 90,
    right: SPACING.xl,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.purple,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.purple,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 8,
  },
  fabText: { color: '#fff', fontSize: 28, lineHeight: 34, fontWeight: '400' },
});
