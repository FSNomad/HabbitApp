import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Rect, Text as SvgText, G } from 'react-native-svg';
import { COLORS } from '../constants/theme';

interface Bar {
  date: string;
  ratio: number;
}

interface Props {
  data: Bar[];
  width: number;
  height?: number;
}

export function StreakBarChart({ data, width, height = 120 }: Props) {
  if (data.length === 0) return null;
  const barW = Math.max(4, (width - 20) / data.length - 2);
  const gap = (width - 20 - barW * data.length) / Math.max(data.length - 1, 1);
  const chartH = height - 24;

  return (
    <View>
      <Svg width={width} height={height}>
        {data.map((d, i) => {
          const x = 10 + i * (barW + gap);
          const barH = Math.max(3, d.ratio * chartH);
          const y = chartH - barH;
          const fill = d.ratio === 0 ? COLORS.purpleFaint : d.ratio >= 1 ? COLORS.success : COLORS.purple;
          const isToday = i === data.length - 1;
          return (
            <G key={d.date}>
              <Rect
                x={x}
                y={y}
                width={barW}
                height={barH}
                rx={barW * 0.3}
                fill={fill}
                opacity={isToday ? 1 : 0.7}
              />
              {isToday && (
                <SvgText
                  x={x + barW / 2}
                  y={height - 4}
                  textAnchor="middle"
                  fill={COLORS.textSub}
                  fontSize={9}
                >
                  Today
                </SvgText>
              )}
            </G>
          );
        })}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({});
