import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  TextInput,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppStore } from '../store/useAppStore';
import { EmojiPicker } from '../components/EmojiPicker';
import { COLORS, SPACING, RADIUS, FONT } from '../constants/theme';
import { HabitType } from '../types';

const { width: W } = Dimensions.get('window');

export function OnboardingScreen() {
  const completeOnboarding = useAppStore(s => s.completeOnboarding);
  const addHabit = useAppStore(s => s.addHabit);
  const startChallenge = useAppStore(s => s.startChallenge);
  const habits = useAppStore(s => s.habits);

  const scrollRef = useRef<ScrollView>(null);
  const [page, setPage] = useState(0);

  // Habit form
  const [habitLabel, setHabitLabel] = useState('');
  const [habitEmoji, setHabitEmoji] = useState('⭐');
  const [habitAdded, setHabitAdded] = useState(false);
  const [addedHabitId, setAddedHabitId] = useState<string | null>(null);

  // Challenge form
  const [challengeTitle, setChallengeTitle] = useState('');
  const [challengeDays, setChallengeDays] = useState(3);

  function goTo(p: number) {
    setPage(p);
    scrollRef.current?.scrollTo({ x: p * W, animated: true });
  }

  function handleAddHabit() {
    if (!habitLabel.trim()) return;
    addHabit({ label: habitLabel.trim(), emoji: habitEmoji, type: 'daily', volumeTarget: 1 });
    setHabitAdded(true);
    goTo(2);
  }

  function handleStartChallenge() {
    const activeHabits = habits.filter(h => !h.archivedAt);
    if (challengeTitle.trim() && activeHabits.length > 0) {
      startChallenge({
        title: challengeTitle.trim() || `${challengeDays}-Day Challenge`,
        habitIds: activeHabits.map(h => h.id),
        durationDays: challengeDays,
      });
    }
    completeOnboarding();
  }

  return (
    <SafeAreaView style={styles.root}>
      {/* Dots */}
      <View style={styles.dots}>
        {[0, 1, 2].map(i => (
          <View key={i} style={[styles.dot, i === page && styles.dotActive]} />
        ))}
      </View>

      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        scrollEnabled={false}
        showsHorizontalScrollIndicator={false}
        style={styles.pager}
      >
        {/* Slide 1: Welcome */}
        <View style={[styles.slide, { width: W }]}>
          <Text style={styles.bigEmoji}>🌱</Text>
          <Text style={styles.headline}>Build habits that stick.</Text>
          <Text style={styles.subline}>
            Track your daily habits, build streaks, and earn rewards for staying consistent.
          </Text>
          <Pressable style={styles.primaryBtn} onPress={() => goTo(1)}>
            <Text style={styles.primaryBtnText}>Get started →</Text>
          </Pressable>
          <Pressable style={styles.skipBtn} onPress={() => completeOnboarding()}>
            <Text style={styles.skipText}>Skip for now</Text>
          </Pressable>
        </View>

        {/* Slide 2: Add first habit */}
        <View style={[styles.slide, { width: W }]}>
          <Text style={styles.slideTitle}>Add your first habit</Text>
          <Text style={styles.slideSub}>What do you want to build into your routine?</Text>

          <Text style={styles.label}>Choose an emoji</Text>
          <EmojiPicker selected={habitEmoji} onSelect={setHabitEmoji} />

          <Text style={styles.label}>Name your habit</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. Meditate for 10 minutes"
            placeholderTextColor={COLORS.textDim}
            value={habitLabel}
            onChangeText={setHabitLabel}
            returnKeyType="done"
          />

          <View style={styles.slideActions}>
            <Pressable style={styles.backBtn} onPress={() => goTo(0)}>
              <Text style={styles.backText}>← Back</Text>
            </Pressable>
            <Pressable
              style={[styles.primaryBtnSm, !habitLabel.trim() && styles.disabledBtn]}
              onPress={handleAddHabit}
              disabled={!habitLabel.trim()}
            >
              <Text style={styles.primaryBtnText}>Next →</Text>
            </Pressable>
          </View>

          <Pressable style={styles.skipBtn} onPress={() => { goTo(2); }}>
            <Text style={styles.skipText}>Skip this step</Text>
          </Pressable>
        </View>

        {/* Slide 3: Challenge CTA */}
        <View style={[styles.slide, { width: W }]}>
          <Text style={styles.bigEmoji}>🎯</Text>
          <Text style={styles.slideTitle}>Start a challenge?</Text>
          <Text style={styles.slideSub}>
            Commit to a streak goal right now. You'll be rewarded when you complete it!
          </Text>

          <Text style={styles.label}>Challenge name</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. 3-Day Kickstart"
            placeholderTextColor={COLORS.textDim}
            value={challengeTitle}
            onChangeText={setChallengeTitle}
          />

          <Text style={styles.label}>Duration</Text>
          <View style={styles.durationRow}>
            {[3, 7, 14, 21].map(d => (
              <Pressable
                key={d}
                style={[styles.durationBtn, challengeDays === d && styles.durationBtnActive]}
                onPress={() => setChallengeDays(d)}
              >
                <Text style={[styles.durationText, challengeDays === d && styles.durationTextActive]}>
                  {d}d
                </Text>
              </Pressable>
            ))}
          </View>

          <Pressable style={styles.primaryBtn} onPress={handleStartChallenge}>
            <Text style={styles.primaryBtnText}>Start Challenge 🚀</Text>
          </Pressable>

          <Pressable style={styles.skipBtn} onPress={() => completeOnboarding()}>
            <Text style={styles.skipText}>Skip challenge, start tracking</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.sm,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.border,
  },
  dotActive: { backgroundColor: COLORS.purple, width: 20 },
  pager: { flex: 1 },
  slide: {
    flex: 1,
    paddingHorizontal: SPACING.xxl,
    paddingTop: SPACING.xxxl,
    paddingBottom: SPACING.xxl,
    alignItems: 'center',
  },
  bigEmoji: { fontSize: 72, marginBottom: SPACING.xl },
  headline: { color: COLORS.text, fontSize: FONT.xxxl, fontWeight: '800', textAlign: 'center', marginBottom: SPACING.md },
  subline: { color: COLORS.textMuted, fontSize: FONT.md, textAlign: 'center', lineHeight: 24, marginBottom: SPACING.xxxl },
  slideTitle: { color: COLORS.text, fontSize: FONT.xxl, fontWeight: '800', marginBottom: SPACING.sm, alignSelf: 'flex-start' },
  slideSub: { color: COLORS.textMuted, fontSize: FONT.sm, lineHeight: 20, marginBottom: SPACING.xl, alignSelf: 'flex-start' },
  label: { color: COLORS.textSub, fontSize: FONT.sm, fontWeight: '600', marginBottom: SPACING.sm, alignSelf: 'flex-start' },
  input: {
    width: '100%',
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.md,
    color: COLORS.text,
    fontSize: FONT.md,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
  },
  primaryBtn: {
    backgroundColor: COLORS.purple,
    borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.xxxl,
    paddingVertical: SPACING.lg,
    alignItems: 'center',
    marginTop: SPACING.xl,
    width: '100%',
  },
  primaryBtnSm: {
    backgroundColor: COLORS.purple,
    borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.lg,
    alignItems: 'center',
  },
  disabledBtn: { opacity: 0.5 },
  primaryBtnText: { color: '#fff', fontSize: FONT.md, fontWeight: '700' },
  skipBtn: { marginTop: SPACING.lg, paddingVertical: SPACING.sm },
  skipText: { color: COLORS.textMuted, fontSize: FONT.sm },
  slideActions: { flexDirection: 'row', gap: SPACING.md, width: '100%', marginTop: SPACING.xl },
  backBtn: {
    flex: 1,
    paddingVertical: SPACING.lg,
    borderRadius: RADIUS.full,
    alignItems: 'center',
    backgroundColor: COLORS.card,
  },
  backText: { color: COLORS.textMuted, fontSize: FONT.md, fontWeight: '600' },
  durationRow: { flexDirection: 'row', gap: SPACING.sm, alignSelf: 'flex-start', marginBottom: SPACING.md },
  durationBtn: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.card,
    borderWidth: 1.5,
    borderColor: COLORS.border,
  },
  durationBtnActive: { borderColor: COLORS.purple, backgroundColor: COLORS.purpleFaint },
  durationText: { color: COLORS.textMuted, fontSize: FONT.md, fontWeight: '700' },
  durationTextActive: { color: COLORS.purple },
});
