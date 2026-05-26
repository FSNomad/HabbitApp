import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Rect, Text as SvgText } from 'react-native-svg';
import { COLORS } from '../constants/theme';

interface Cell {
  date: string;
  ratio: number;
}

interface Props {
  data: Cell[];
  cellSize?: number;
}

function hexWithAlpha(hex: string, alpha: number): string {
  const a = Math.round(alpha * 255).toString(16).padStart(2, '0');
  return hex + a;
}

export function CalendarHeatmap({ data, cellSize = 14 }: Props) {
  const cols = Math.ceil(data.length / 7);
  const width = cols * (cellSize + 2) + 24;
  const height = 7 * (cellSize + 2) + 20;
  const dayLabels = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

  return (
    <Svg width={width} height={height}>
      {dayLabels.map((d, i) => (
        <SvgText
          key={i}
          x={2}
          y={20 + i * (cellSize + 2) + cellSize / 2}
          fill={COLORS.textMuted}
          fontSize={8}
          alignmentBaseline="middle"
        >
          {d}
        </SvgText>
      ))}
      {data.map((cell, idx) => {
        const col = Math.floor(idx / 7);
        const row = idx % 7;
        const x = 20 + col * (cellSize + 2);
        const y = 20 + row * (cellSize + 2);
        const fill = cell.ratio === 0
          ? COLORS.purpleFaint
          : cell.ratio >= 1
            ? COLORS.success
            : hexWithAlpha(COLORS.purple, 0.3 + 0.7 * cell.ratio);
        return (
          <Rect
            key={cell.date}
            x={x}
            y={y}
            width={cellSize}
            height={cellSize}
            rx={2}
            fill={fill}
          />
        );
      })}
    </Svg>
  );
}
