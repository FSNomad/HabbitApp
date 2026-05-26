import React, { useEffect } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSequence,
  withTiming,
  withSpring,
} from 'react-native-reanimated';
import { COLORS } from '../constants/theme';

interface Props {
  done: boolean;
  isToday?: boolean;
  size?: number;
  onPress: () => void;
}

export function CheckButton({ done, isToday, size = 28, onPress }: Props) {
  const scale = useSharedValue(1);
  const opacity = useSharedValue(done ? 1 : 0);

  useEffect(() => {
    opacity.value = withTiming(done ? 1 : 0, { duration: 200 });
  }, [done]);

  function handlePress() {
    scale.value = withSequence(
      withSpring(1.35, { damping: 6, stiffness: 300 }),
      withSpring(1, { damping: 8, stiffness: 200 })
    );
    onPress();
  }

  const animStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const checkStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));

  const borderColor = done ? COLORS.purple : isToday ? COLORS.purple : COLORS.border;
  const bg = done ? COLORS.purple : 'transparent';

  return (
    <Pressable onPress={handlePress} hitSlop={6}>
      <Animated.View
        style={[
          styles.box,
          { width: size, height: size, borderRadius: size * 0.28, borderColor, backgroundColor: bg },
          animStyle,
        ]}
      >
        <Animated.Text style={[styles.check, checkStyle]}>✓</Animated.Text>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  box: {
    borderWidth: 1.8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  check: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 17,
  },
});
