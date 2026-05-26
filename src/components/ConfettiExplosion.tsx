import React, { useEffect } from 'react';
import { StyleSheet, View, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  runOnJS,
} from 'react-native-reanimated';

const { width: W, height: H } = Dimensions.get('window');
const COLORS = ['#7C3AED', '#A78BFA', '#EDE9FE', '#10B981', '#F59E0B', '#EF4444', '#60A5FA'];
const COUNT = 40;

function randomBetween(a: number, b: number) {
  return a + Math.random() * (b - a);
}

interface Particle {
  x: number;
  y: number;
  tx: number;
  ty: number;
  color: string;
  size: number;
  rotation: number;
}

function makeParticles(): Particle[] {
  return Array.from({ length: COUNT }, () => ({
    x: W / 2,
    y: H / 2,
    tx: randomBetween(-W * 0.6, W * 0.6),
    ty: randomBetween(-H * 0.4, H * 0.1),
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
    size: randomBetween(6, 14),
    rotation: randomBetween(0, 360),
  }));
}

interface Props {
  onDone?: () => void;
}

function Particle({ p, onDone }: { p: Particle; onDone?: () => void }) {
  const tx = useSharedValue(0);
  const ty = useSharedValue(0);
  const opacity = useSharedValue(1);
  const rotate = useSharedValue(0);

  useEffect(() => {
    tx.value = withSpring(p.tx, { damping: 12, stiffness: 60 });
    ty.value = withSpring(p.ty, { damping: 12, stiffness: 60 });
    rotate.value = withTiming(p.rotation, { duration: 1500 });
    opacity.value = withTiming(0, { duration: 2000 }, (finished) => {
      if (finished && onDone) runOnJS(onDone)();
    });
  }, []);

  const style = useAnimatedStyle(() => ({
    transform: [
      { translateX: tx.value },
      { translateY: ty.value },
      { rotate: `${rotate.value}deg` },
    ],
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={[
        styles.particle,
        { width: p.size, height: p.size, backgroundColor: p.color, borderRadius: p.size * 0.3 },
        style,
      ]}
    />
  );
}

export function ConfettiExplosion({ onDone }: Props) {
  const particles = makeParticles();
  let doneCount = 0;

  function handleParticleDone() {
    doneCount++;
    if (doneCount >= COUNT && onDone) onDone();
  }

  return (
    <View style={[StyleSheet.absoluteFill, { pointerEvents: 'none' }]}>
      {particles.map((p, i) => (
        <View key={i} style={[styles.origin, { left: p.x, top: p.y }]}>
          <Particle p={p} onDone={i === 0 ? handleParticleDone : undefined} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  origin: { position: 'absolute' },
  particle: {},
});
