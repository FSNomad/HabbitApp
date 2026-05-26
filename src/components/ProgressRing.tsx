import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { COLORS } from '../constants/theme';

interface Props {
  progress: number; // 0-1
  size?: number;
  strokeWidth?: number;
  done: number;
  total: number;
}

export function ProgressRing({ progress, size = 80, strokeWidth = 7, done, total }: Props) {
  const r = (size - strokeWidth) / 2;
  const circ = 2 * Math.PI * r;
  const strokeDash = circ * Math.min(progress, 1);

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={COLORS.purpleFaint}
          strokeWidth={strokeWidth}
          fill="none"
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={progress === 1 ? COLORS.success : COLORS.purple}
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={`${strokeDash} ${circ}`}
          strokeLinecap="round"
          rotation={-90}
          origin={`${size / 2}, ${size / 2}`}
        />
      </Svg>
      <Text style={styles.num}>{done}</Text>
      <Text style={styles.denom}>/{total}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  num: { color: COLORS.text, fontSize: 20, fontWeight: '800', lineHeight: 22 },
  denom: { color: COLORS.textMuted, fontSize: 11, lineHeight: 13 },
});
