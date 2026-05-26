import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Habit } from '../types';
import { CheckButton } from './CheckButton';
import { VolumeCounter } from './VolumeCounter';
import { COLORS, SPACING, RADIUS } from '../constants/theme';
import { useAppStore } from '../store/useAppStore';
import { useCelebration } from '../hooks/useCelebration';
import { todayStr } from '../store/selectors';

interface Props {
  habit: Habit;
}

export function HabitRow({ habit }: Props) {
  const { trigger } = useCelebration();
  const toggleCompletion = useAppStore(s => s.toggleCompletion);
  const incrementVolume = useAppStore(s => s.incrementVolume);
  const decrementVolume = useAppStore(s => s.decrementVolume);
  const archiveHabit = useAppStore(s => s.archiveHabit);
  const completions = useAppStore(s => s.completions);
  const checkChallengeProgress = useAppStore(s => s.checkChallengeProgress);

  const today = todayStr();
  const key = `${habit.id}::${today}`;
  const count = completions[key]?.count ?? 0;
  const done = count >= habit.volumeTarget;

  async function handleToggle() {
    const celType = toggleCompletion(habit.id, today);
    if (celType) {
      await trigger(celType);
      checkChallengeProgress();
    }
  }

  async function handleIncrement() {
    const celType = incrementVolume(habit.id, today);
    if (celType) {
      await trigger(celType);
      checkChallengeProgress();
    }
  }

  function handleDecrement() {
    decrementVolume(habit.id, today);
  }

  return (
    <View style={[styles.row, done && styles.rowDone]}>
      <Text style={styles.emoji}>{habit.emoji}</Text>
      <Text style={[styles.label, done && styles.labelDone]} numberOfLines={2}>{habit.label}</Text>

      <View style={styles.action}>
        {habit.type === 'daily' ? (
          <CheckButton done={done} isToday onPress={handleToggle} />
        ) : (
          <VolumeCounter
            count={count}
            target={habit.volumeTarget}
            onIncrement={handleIncrement}
            onDecrement={handleDecrement}
          />
        )}
      </View>

      <Pressable style={styles.del} onPress={() => archiveHabit(habit.id)} hitSlop={8}>
        <Text style={styles.delText}>×</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    paddingVertical: SPACING.md,
    paddingLeft: SPACING.md,
    paddingRight: SPACING.sm,
    marginBottom: SPACING.sm,
    gap: SPACING.sm,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  rowDone: {
    borderColor: COLORS.purple + '44',
  },
  emoji: { fontSize: 22, width: 28, textAlign: 'center' },
  label: { flex: 1, color: COLORS.text, fontSize: 14, fontWeight: '500', marginRight: SPACING.sm },
  labelDone: { color: COLORS.textMuted, textDecorationLine: 'line-through' },
  action: {},
  del: { paddingLeft: SPACING.xs },
  delText: { color: COLORS.textDim, fontSize: 22, lineHeight: 24 },
});
