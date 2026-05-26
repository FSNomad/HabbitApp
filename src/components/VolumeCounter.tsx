import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { COLORS, RADIUS } from '../constants/theme';

interface Props {
  count: number;
  target: number;
  onIncrement: () => void;
  onDecrement: () => void;
}

export function VolumeCounter({ count, target, onIncrement, onDecrement }: Props) {
  const done = count >= target;
  return (
    <View style={styles.row}>
      <Pressable
        style={[styles.btn, styles.btnMinus]}
        onPress={onDecrement}
        disabled={count === 0}
      >
        <Text style={[styles.btnText, count === 0 && styles.disabled]}>−</Text>
      </Pressable>
      <View style={[styles.counter, done && styles.counterDone]}>
        <Text style={[styles.count, done && styles.countDone]}>{count}/{target}</Text>
      </View>
      <Pressable
        style={[styles.btn, styles.btnPlus, done && styles.btnDone]}
        onPress={onIncrement}
        disabled={done}
      >
        <Text style={[styles.btnText, done && styles.disabled]}>+</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  btn: {
    width: 26,
    height: 26,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.purpleFaint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnMinus: {},
  btnPlus: { backgroundColor: COLORS.purple },
  btnDone: { backgroundColor: COLORS.purpleFaint },
  btnText: { color: COLORS.text, fontSize: 16, fontWeight: '700', lineHeight: 20 },
  disabled: { color: COLORS.textDim },
  counter: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.purpleFaint,
    minWidth: 40,
    alignItems: 'center',
  },
  counterDone: { backgroundColor: COLORS.purple },
  count: { color: COLORS.textSub, fontSize: 12, fontWeight: '700' },
  countDone: { color: '#fff' },
});
