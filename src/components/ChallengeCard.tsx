import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Challenge } from '../types';
import { COLORS, SPACING, RADIUS, FONT } from '../constants/theme';

interface Props {
  challenge: Challenge;
  onAbandon?: () => void;
}

function daysLeft(endDate: string): number {
  const end = new Date(endDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  end.setHours(0, 0, 0, 0);
  return Math.max(0, Math.ceil((end.getTime() - today.getTime()) / 86400000));
}

export function ChallengeCard({ challenge, onAbandon }: Props) {
  const left = daysLeft(challenge.endDate);
  const progress = challenge.completedDays / challenge.durationDays;
  const isCompleted = challenge.status === 'completed';
  const isAbandoned = challenge.status === 'abandoned';

  return (
    <View style={[styles.card, isCompleted && styles.cardDone, isAbandoned && styles.cardAbandoned]}>
      <View style={styles.header}>
        <Text style={styles.emoji}>
          {isCompleted ? '🏆' : isAbandoned ? '😔' : '🎯'}
        </Text>
        <View style={styles.info}>
          <Text style={styles.title}>{challenge.title}</Text>
          <Text style={styles.sub}>
            {isCompleted
              ? `Completed! ${challenge.durationDays}-day challenge`
              : isAbandoned
                ? 'Challenge abandoned'
                : `${left} day${left !== 1 ? 's' : ''} remaining`}
          </Text>
        </View>
      </View>

      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${Math.min(progress * 100, 100)}%` as any }]} />
      </View>
      <Text style={styles.progressLabel}>
        {challenge.completedDays}/{challenge.durationDays} days completed
      </Text>

      {!isCompleted && !isAbandoned && onAbandon && (
        <Pressable style={styles.abandon} onPress={onAbandon}>
          <Text style={styles.abandonText}>Abandon challenge</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: SPACING.xl,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.purple + '44',
  },
  cardDone: { borderColor: COLORS.success + '66' },
  cardAbandoned: { borderColor: COLORS.border, opacity: 0.7 },
  header: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md, marginBottom: SPACING.lg },
  emoji: { fontSize: 28 },
  info: { flex: 1 },
  title: { color: COLORS.text, fontSize: FONT.md, fontWeight: '700', marginBottom: 2 },
  sub: { color: COLORS.textSub, fontSize: FONT.sm },
  progressTrack: { height: 6, borderRadius: 3, backgroundColor: COLORS.purpleFaint, marginBottom: SPACING.xs },
  progressFill: { height: 6, borderRadius: 3, backgroundColor: COLORS.purple },
  progressLabel: { color: COLORS.textMuted, fontSize: FONT.xs, marginTop: 2 },
  abandon: { marginTop: SPACING.md, alignSelf: 'flex-end' },
  abandonText: { color: COLORS.danger, fontSize: FONT.sm },
});
