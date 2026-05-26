import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  TextInput,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppStore } from '../store/useAppStore';
import { ChallengeCard } from '../components/ChallengeCard';
import { COLORS, SPACING, RADIUS, FONT } from '../constants/theme';

const DURATIONS = [3, 7, 14, 21, 30];

export function ChallengesScreen() {
  const challenges = useAppStore(s => s.challenges);
  const habits = useAppStore(s => s.habits.filter(h => !h.archivedAt));
  const startChallenge = useAppStore(s => s.startChallenge);
  const abandonChallenge = useAppStore(s => s.abandonChallenge);

  const [showCreate, setShowCreate] = useState(false);
  const [title, setTitle] = useState('');
  const [duration, setDuration] = useState(7);
  const [selectedHabits, setSelectedHabits] = useState<string[]>([]);

  const active = challenges.filter(c => c.status === 'active');
  const past = challenges.filter(c => c.status !== 'active');

  function toggleHabit(id: string) {
    setSelectedHabits(prev =>
      prev.includes(id) ? prev.filter(h => h !== id) : [...prev, id]
    );
  }

  function handleCreate() {
    if (!title.trim() || selectedHabits.length === 0) return;
    startChallenge({
      title: title.trim(),
      habitIds: selectedHabits,
      durationDays: duration,
    });
    setTitle('');
    setSelectedHabits([]);
    setDuration(7);
    setShowCreate(false);
  }

  return (
    <SafeAreaView style={styles.root}>
      <View style={styles.titleBar}>
        <Text style={styles.screenTitle}>Challenges</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Active */}
        {active.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Active Challenge</Text>
            {active.map(c => (
              <ChallengeCard
                key={c.id}
                challenge={c}
                onAbandon={() => abandonChallenge(c.id)}
              />
            ))}
          </View>
        )}

        {/* Start new */}
        {active.length === 0 && (
          <Pressable style={styles.createBtn} onPress={() => setShowCreate(true)}>
            <Text style={styles.createEmoji}>🎯</Text>
            <Text style={styles.createTitle}>Start a Challenge</Text>
            <Text style={styles.createSub}>Pick your habits and set a streak goal</Text>
          </Pressable>
        )}

        {/* Past */}
        {past.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Past Challenges</Text>
            {past.map(c => <ChallengeCard key={c.id} challenge={c} />)}
          </View>
        )}

        {challenges.length === 0 && (
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>🏋️</Text>
            <Text style={styles.emptyText}>No challenges yet. Start one to level up your habits!</Text>
          </View>
        )}
      </ScrollView>

      {/* Create modal */}
      <Modal visible={showCreate} transparent animationType="slide" onRequestClose={() => setShowCreate(false)}>
        <Pressable style={styles.backdrop} onPress={() => setShowCreate(false)} />
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <Text style={styles.sheetTitle}>New Challenge</Text>

          <Text style={styles.fieldLabel}>Challenge name</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. 7-Day Mindfulness Sprint"
            placeholderTextColor={COLORS.textDim}
            value={title}
            onChangeText={setTitle}
          />

          <Text style={styles.fieldLabel}>Duration</Text>
          <View style={styles.durationRow}>
            {DURATIONS.map(d => (
              <Pressable
                key={d}
                style={[styles.durationBtn, duration === d && styles.durationBtnActive]}
                onPress={() => setDuration(d)}
              >
                <Text style={[styles.durationText, duration === d && styles.durationTextActive]}>
                  {d}d
                </Text>
              </Pressable>
            ))}
          </View>

          <Text style={styles.fieldLabel}>Include habits</Text>
          <View style={styles.habitList}>
            {habits.map(h => (
              <Pressable
                key={h.id}
                style={[styles.habitChip, selectedHabits.includes(h.id) && styles.habitChipActive]}
                onPress={() => toggleHabit(h.id)}
              >
                <Text>{h.emoji}</Text>
                <Text style={[styles.habitChipLabel, selectedHabits.includes(h.id) && styles.habitChipLabelActive]}>
                  {h.label}
                </Text>
              </Pressable>
            ))}
          </View>

          <View style={styles.actions}>
            <Pressable style={styles.cancelBtn} onPress={() => setShowCreate(false)}>
              <Text style={styles.cancelText}>Cancel</Text>
            </Pressable>
            <Pressable
              style={[styles.confirmBtn, (!title.trim() || selectedHabits.length === 0) && styles.confirmBtnDisabled]}
              onPress={handleCreate}
              disabled={!title.trim() || selectedHabits.length === 0}
            >
              <Text style={styles.confirmText}>Start Challenge</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  titleBar: { paddingHorizontal: SPACING.xl, paddingTop: SPACING.lg, paddingBottom: SPACING.sm },
  screenTitle: { color: COLORS.text, fontSize: FONT.xxl, fontWeight: '800' },
  content: { paddingHorizontal: SPACING.xl, paddingBottom: 100 },
  section: { marginTop: SPACING.md },
  sectionLabel: {
    color: COLORS.textSub,
    fontSize: FONT.sm,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: SPACING.md,
  },
  createBtn: {
    marginTop: SPACING.xl,
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xl,
    padding: SPACING.xxxl,
    alignItems: 'center',
    gap: SPACING.sm,
    borderWidth: 1.5,
    borderColor: COLORS.purple + '55',
    borderStyle: 'dashed',
  },
  createEmoji: { fontSize: 40 },
  createTitle: { color: COLORS.text, fontSize: FONT.lg, fontWeight: '700' },
  createSub: { color: COLORS.textMuted, fontSize: FONT.sm, textAlign: 'center' },
  empty: { flex: 1, paddingTop: SPACING.xxxl, alignItems: 'center', gap: SPACING.md },
  emptyEmoji: { fontSize: 48 },
  emptyText: { color: COLORS.textMuted, fontSize: FONT.md, textAlign: 'center' },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)' },
  sheet: {
    backgroundColor: COLORS.cardDark,
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    padding: SPACING.xl,
    paddingBottom: SPACING.xxxl,
  },
  handle: { width: 40, height: 4, borderRadius: 2, backgroundColor: COLORS.border, alignSelf: 'center', marginBottom: SPACING.lg },
  sheetTitle: { color: COLORS.text, fontSize: FONT.xl, fontWeight: '700', marginBottom: SPACING.lg },
  fieldLabel: { color: COLORS.textSub, fontSize: FONT.sm, fontWeight: '600', marginBottom: SPACING.sm, marginTop: SPACING.md },
  input: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.md,
    color: COLORS.text,
    fontSize: FONT.md,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  durationRow: { flexDirection: 'row', gap: SPACING.sm },
  durationBtn: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.card,
    borderWidth: 1.5,
    borderColor: COLORS.border,
  },
  durationBtnActive: { borderColor: COLORS.purple, backgroundColor: COLORS.purpleFaint },
  durationText: { color: COLORS.textMuted, fontSize: FONT.sm, fontWeight: '700' },
  durationTextActive: { color: COLORS.purple },
  habitList: { gap: SPACING.sm },
  habitChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.card,
    borderWidth: 1.5,
    borderColor: COLORS.border,
  },
  habitChipActive: { borderColor: COLORS.purple, backgroundColor: COLORS.purpleFaint },
  habitChipLabel: { color: COLORS.textMuted, fontSize: FONT.sm },
  habitChipLabelActive: { color: COLORS.purple },
  actions: { flexDirection: 'row', gap: SPACING.md, marginTop: SPACING.xl },
  cancelBtn: { flex: 1, padding: SPACING.md, borderRadius: RADIUS.md, alignItems: 'center', backgroundColor: COLORS.card },
  cancelText: { color: COLORS.textMuted, fontSize: FONT.md, fontWeight: '600' },
  confirmBtn: { flex: 2, padding: SPACING.md, borderRadius: RADIUS.md, alignItems: 'center', backgroundColor: COLORS.purple },
  confirmBtnDisabled: { opacity: 0.5 },
  confirmText: { color: '#fff', fontSize: FONT.md, fontWeight: '700' },
});
