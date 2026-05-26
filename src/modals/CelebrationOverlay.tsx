import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  runOnJS,
} from 'react-native-reanimated';
import { ConfettiExplosion } from '../components/ConfettiExplosion';
import { useAppStore } from '../store/useAppStore';
import { COLORS, FONT, SPACING } from '../constants/theme';

export function CelebrationOverlay() {
  const celebrationState = useAppStore(s => s.celebrationState);
  const clearCelebration = useAppStore(s => s.clearCelebration);
  const challenges = useAppStore(s => s.challenges);

  const opacity = useSharedValue(0);
  const scale = useSharedValue(0.7);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [mounted, setMounted] = useState(false);

  const isVisible = celebrationState !== null;
  const challenge = celebrationState?.challengeId
    ? challenges.find(c => c.id === celebrationState.challengeId)
    : null;

  useEffect(() => {
    if (isVisible) {
      setMounted(true);
      opacity.value = withTiming(1, { duration: 300 });
      scale.value = withSpring(1, { damping: 10, stiffness: 120 });
      timerRef.current = setTimeout(() => {
        dismiss();
      }, 3500);
    } else {
      opacity.value = withTiming(0, { duration: 250 }, (done) => {
        if (done) runOnJS(setMounted)(false);
      });
    }
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, [isVisible]);

  function dismiss() {
    if (timerRef.current) clearTimeout(timerRef.current);
    opacity.value = withTiming(0, { duration: 250 }, (done) => {
      if (done) runOnJS(clearCelebration)();
    });
    scale.value = withTiming(0.8, { duration: 250 });
  }

  const containerStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));
  const cardStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  if (!mounted && !isVisible) return null;

  const isChallenge = celebrationState?.type === 'challenge';
  const isAllDone = celebrationState?.type === 'allDone';

  return (
    <Pressable
      style={[StyleSheet.absoluteFill, { pointerEvents: isVisible ? 'auto' : 'none' }]}
      onPress={dismiss}
    >
      <Animated.View style={[StyleSheet.absoluteFill, styles.backdrop, containerStyle]}>
        <ConfettiExplosion />
        <Animated.View style={[styles.card, cardStyle]}>
          <Text style={styles.bigEmoji}>
            {isChallenge ? '🏆' : '🎉'}
          </Text>
          <Text style={styles.headline}>
            {isChallenge
              ? 'Challenge Complete!'
              : isAllDone
                ? 'All Done Today!'
                : ''}
          </Text>
          {isChallenge && challenge && (
            <Text style={styles.sub}>{challenge.title} — {challenge.durationDays} days crushed!</Text>
          )}
          {isAllDone && (
            <Text style={styles.sub}>You completed every habit today. Keep the streak alive! 🔥</Text>
          )}
          <Text style={styles.tap}>Tap anywhere to continue</Text>
        </Animated.View>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    backgroundColor: 'rgba(15,10,30,0.88)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 24,
    padding: SPACING.xxxl,
    alignItems: 'center',
    marginHorizontal: 32,
    borderWidth: 1.5,
    borderColor: COLORS.purple,
  },
  bigEmoji: { fontSize: 64, marginBottom: SPACING.md },
  headline: { color: COLORS.text, fontSize: FONT.xxl, fontWeight: '800', textAlign: 'center', marginBottom: SPACING.sm },
  sub: { color: COLORS.textSub, fontSize: FONT.md, textAlign: 'center', lineHeight: 22, marginBottom: SPACING.md },
  tap: { color: COLORS.textMuted, fontSize: FONT.sm, marginTop: SPACING.sm },
});
