import React from 'react';
import { View, Text, SectionList, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppStore } from '../store/useAppStore';
import { getHistoryByWeek } from '../store/selectors';
import { COLORS, SPACING, RADIUS, FONT } from '../constants/theme';
import { Habit } from '../types';

function DayEntry({ date, entries }: {
  date: string;
  entries: { habit: Habit; count: number }[];
}) {
  const d = new Date(date + 'T00:00:00');
  const label = d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
  const doneCount = entries.filter(e => e.count >= e.habit.volumeTarget).length;

  return (
    <View style={styles.day}>
      <View style={styles.dayHeader}>
        <Text style={styles.dayLabel}>{label}</Text>
        <Text style={styles.dayScore}>{doneCount}/{entries.length}</Text>
      </View>
      <View style={styles.dots}>
        {entries.map(({ habit, count }) => {
          const done = count >= habit.volumeTarget;
          return (
            <View key={habit.id} style={styles.dotRow}>
              <View style={[styles.dot, done && styles.dotDone]} />
              <Text style={styles.dotEmoji}>{habit.emoji}</Text>
              <Text style={[styles.dotLabel, done && styles.dotLabelDone]} numberOfLines={1}>
                {habit.label}
              </Text>
              {habit.type === 'volume' && (
                <Text style={styles.dotCount}>{count}/{habit.volumeTarget}</Text>
              )}
            </View>
          );
        })}
      </View>
    </View>
  );
}

export function HistoryScreen() {
  const state = useAppStore(s => s);
  const sections = getHistoryByWeek(state);

  if (sections.length === 0 || sections.every(s => s.data.length === 0)) {
    return (
      <SafeAreaView style={styles.root}>
        <View style={styles.titleBar}>
          <Text style={styles.screenTitle}>History</Text>
        </View>
        <View style={styles.empty}>
          <Text style={styles.emptyEmoji}>📋</Text>
          <Text style={styles.emptyText}>No history yet. Start completing habits!</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.root}>
      <View style={styles.titleBar}>
        <Text style={styles.screenTitle}>History</Text>
      </View>
      <SectionList
        sections={sections}
        keyExtractor={item => item.date}
        renderItem={({ item }) => (
          <DayEntry date={item.date} entries={item.entries} />
        )}
        renderSectionHeader={({ section }) => (
          <Text style={styles.sectionHeader}>{section.title}</Text>
        )}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  titleBar: { paddingHorizontal: SPACING.xl, paddingTop: SPACING.lg, paddingBottom: SPACING.sm },
  screenTitle: { color: COLORS.text, fontSize: FONT.xxl, fontWeight: '800' },
  list: { paddingHorizontal: SPACING.xl, paddingBottom: 100 },
  sectionHeader: {
    color: COLORS.textSub,
    fontSize: FONT.sm,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.sm,
  },
  day: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
  },
  dayHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  dayLabel: { color: COLORS.text, fontSize: FONT.sm, fontWeight: '700' },
  dayScore: { color: COLORS.textSub, fontSize: FONT.sm, fontWeight: '600' },
  dots: { gap: 6 },
  dotRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.border,
  },
  dotDone: { backgroundColor: COLORS.purple },
  dotEmoji: { fontSize: 13 },
  dotLabel: { flex: 1, color: COLORS.textMuted, fontSize: FONT.sm },
  dotLabelDone: { color: COLORS.text },
  dotCount: { color: COLORS.textSub, fontSize: FONT.xs },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: SPACING.md },
  emptyEmoji: { fontSize: 48 },
  emptyText: { color: COLORS.textMuted, fontSize: FONT.md, textAlign: 'center' },
});
