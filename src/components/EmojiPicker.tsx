import React from 'react';
import { ScrollView, Pressable, Text, StyleSheet } from 'react-native';
import { COLORS, RADIUS, SPACING } from '../constants/theme';

const EMOJIS = [
  '💧','🏃','📖','🧘','📵','🎯','💪','🌱','✍️','🎨',
  '🎵','🍎','😴','🚶','🧠','💊','🌿','☀️','🔥','⭐',
  '🏋️','🤸','🧗','🚴','🏊','🎾','⚽','🏀','🏆','🧩',
];

interface Props {
  selected: string;
  onSelect: (emoji: string) => void;
}

export function EmojiPicker({ selected, onSelect }: Props) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.container}>
      {EMOJIS.map(emoji => (
        <Pressable
          key={emoji}
          style={[styles.item, emoji === selected && styles.itemSelected]}
          onPress={() => onSelect(emoji)}
        >
          <Text style={styles.emoji}>{emoji}</Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { paddingVertical: SPACING.sm, gap: SPACING.sm },
  item: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.card,
  },
  itemSelected: {
    backgroundColor: COLORS.purple,
  },
  emoji: { fontSize: 22 },
});
