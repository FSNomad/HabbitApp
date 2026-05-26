import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, RADIUS, SPACING } from '../constants/theme';

interface Props {
  streak: number;
  size?: 'sm' | 'md';
}

export function StreakBadge({ streak, size = 'md' }: Props) {
  const isHot = streak >= 3;
  return (
    <View style={[styles.badge, size === 'sm' && styles.badgeSm]}>
      <Text style={[styles.flame, size === 'sm' && styles.flameSm]}>{isHot ? '🔥' : '✨'}</Text>
      <Text style={[styles.count, size === 'sm' && styles.countSm]}>{streak}</Text>
      <Text style={[styles.label, size === 'sm' && styles.labelSm]}>day streak</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.purpleFaint,
    borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs + 2,
    gap: 4,
  },
  badgeSm: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: 3,
  },
  flame: { fontSize: 16 },
  flameSm: { fontSize: 13 },
  count: { color: COLORS.text, fontSize: 16, fontWeight: '800' },
  countSm: { fontSize: 13 },
  label: { color: COLORS.textSub, fontSize: 12 },
  labelSm: { fontSize: 11 },
});
