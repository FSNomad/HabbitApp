import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppStore } from '../store/useAppStore';
import { getBarChartData, getHeatmapData, getStreak, getLongestStreak } from '../store/selectors';
import { StreakBarChart } from '../components/StreakBarChart';
import { CalendarHeatmap } from '../components/CalendarHeatmap';
import { COLORS, SPACING, RADIUS, FONT } from '../constants/theme';

function StatCard({ label, value, emoji }: { label: string; value: string | number; emoji: string }) {
  return (
    <View style={styles.statCard}>
      <Text style={styles.statEmoji}>{emoji}</Text>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

export function StatsScreen() {
  const { width } = useWindowDimensions();
  const habits = useAppStore(s => s.habits.filter(h => !h.archivedAt));
  const state = useAppStore(s => s);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const selected = habits.find(h => h.id === selectedId) ?? habits[0];

  if (!selected) {
    return (
      <SafeAreaView style={styles.root}>
        <View style={styles.titleBar}>
          <Text style={styles.screenTitle}>Stats</Text>
        </View>
        <View style={styles.empty}>
          <Text style={styles.emptyEmoji}>📊</Text>
          <Text style={styles.emptyText}>Add some habits to see your stats!</Text>
        </View>
      </SafeAreaView>
    );
  }

  const barData = getBarChartData(state, selected.id, 30);
  const heatData = getHeatmapData(state, selected.id, 91);
  const streak = getStreak(state, selected.id);
  const longest = getLongestStreak(state, selected.id);
  const totalDone = Object.values(state.completions).filter(
    e => e.habitId === selected.id && e.count >= selected.volumeTarget
  ).length;

  const chartWidth = width - SPACING.xl * 2;

  return (
    <SafeAreaView style={styles.root}>
      <View style={styles.titleBar}>
        <Text style={styles.screenTitle}>Stats</Text>
      </View>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {/* Habit picker */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.pickerRow}
        >
          {habits.map(h => (
            <Pressable
              key={h.id}
              style={[styles.chip, (selected?.id === h.id) && styles.chipActive]}
              onPress={() => setSelectedId(h.id)}
            >
              <Text style={styles.chipEmoji}>{h.emoji}</Text>
              <Text style={[styles.chipLabel, (selected?.id === h.id) && styles.chipLabelActive]}>
                {h.label}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* Stat cards */}
        <View style={styles.statsRow}>
          <StatCard label="Current streak" value={`${streak}d`} emoji="🔥" />
          <StatCard label="Longest streak" value={`${longest}d`} emoji="🏆" />
          <StatCard label="Total done" value={totalDone} emoji="✅" />
        </View>

        {/* Bar chart */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Last 30 days</Text>
          <StreakBarChart data={barData} width={chartWidth} height={120} />
        </View>

        {/* Heatmap */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Last 3 months</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <CalendarHeatmap data={heatData} cellSize={13} />
          </ScrollView>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  titleBar: { paddingHorizontal: SPACING.xl, paddingTop: SPACING.lg, paddingBottom: SPACING.sm },
  screenTitle: { color: COLORS.text, fontSize: FONT.xxl, fontWeight: '800' },
  content: { paddingBottom: 100 },
  pickerRow: {
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.sm,
    gap: SPACING.sm,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.card,
    borderWidth: 1.5,
    borderColor: COLORS.border,
  },
  chipActive: { borderColor: COLORS.purple, backgroundColor: COLORS.purpleFaint },
  chipEmoji: { fontSize: 14 },
  chipLabel: { color: COLORS.textMuted, fontSize: FONT.sm, maxWidth: 100 },
  chipLabelActive: { color: COLORS.purple },
  statsRow: {
    flexDirection: 'row',
    marginHorizontal: SPACING.xl,
    gap: SPACING.sm,
    marginTop: SPACING.md,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    alignItems: 'center',
    gap: 4,
  },
  statEmoji: { fontSize: 22 },
  statValue: { color: COLORS.text, fontSize: FONT.xl, fontWeight: '800' },
  statLabel: { color: COLORS.textMuted, fontSize: FONT.xs, textAlign: 'center' },
  section: {
    marginHorizontal: SPACING.xl,
    marginTop: SPACING.xl,
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
  },
  sectionTitle: { color: COLORS.textSub, fontSize: FONT.sm, fontWeight: '700', marginBottom: SPACING.md },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: SPACING.md },
  emptyEmoji: { fontSize: 48 },
  emptyText: { color: COLORS.textMuted, fontSize: FONT.md, textAlign: 'center' },
});
