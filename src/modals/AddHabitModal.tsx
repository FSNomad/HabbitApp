import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Modal,
} from 'react-native';
import { EmojiPicker } from '../components/EmojiPicker';
import { useAppStore } from '../store/useAppStore';
import { COLORS, SPACING, RADIUS, FONT } from '../constants/theme';
import { HabitType } from '../types';

interface Props {
  visible: boolean;
  onClose: () => void;
}

export function AddHabitModal({ visible, onClose }: Props) {
  const addHabit = useAppStore(s => s.addHabit);
  const [label, setLabel] = useState('');
  const [emoji, setEmoji] = useState('⭐');
  const [type, setType] = useState<HabitType>('daily');
  const [target, setTarget] = useState(3);

  function handleAdd() {
    if (!label.trim()) return;
    addHabit({ label: label.trim(), emoji, type, volumeTarget: type === 'daily' ? 1 : target });
    setLabel('');
    setEmoji('⭐');
    setType('daily');
    setTarget(3);
    onClose();
  }

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.sheetWrap}
      >
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <Text style={styles.title}>New Habit</Text>

          <Text style={styles.sectionLabel}>Choose emoji</Text>
          <EmojiPicker selected={emoji} onSelect={setEmoji} />

          <Text style={styles.sectionLabel}>Habit name</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. Drink 8 glasses of water"
            placeholderTextColor={COLORS.textDim}
            value={label}
            onChangeText={setLabel}
            returnKeyType="done"
            autoFocus={visible}
          />

          <Text style={styles.sectionLabel}>Habit type</Text>
          <View style={styles.typeRow}>
            <Pressable
              style={[styles.typeBtn, type === 'daily' && styles.typeBtnActive]}
              onPress={() => setType('daily')}
            >
              <Text style={[styles.typeBtnText, type === 'daily' && styles.typeBtnTextActive]}>
                ✓ Daily
              </Text>
              <Text style={styles.typeDesc}>Complete once a day</Text>
            </Pressable>
            <Pressable
              style={[styles.typeBtn, type === 'volume' && styles.typeBtnActive]}
              onPress={() => setType('volume')}
            >
              <Text style={[styles.typeBtnText, type === 'volume' && styles.typeBtnTextActive]}>
                123 Volume
              </Text>
              <Text style={styles.typeDesc}>Hit a count target</Text>
            </Pressable>
          </View>

          {type === 'volume' && (
            <View style={styles.targetRow}>
              <Text style={styles.sectionLabel}>Daily target</Text>
              <View style={styles.targetPicker}>
                {[2, 3, 4, 5, 8, 10].map(n => (
                  <Pressable
                    key={n}
                    style={[styles.targetNum, target === n && styles.targetNumActive]}
                    onPress={() => setTarget(n)}
                  >
                    <Text style={[styles.targetNumText, target === n && styles.targetNumTextActive]}>{n}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
          )}

          <View style={styles.actions}>
            <Pressable style={styles.cancelBtn} onPress={onClose}>
              <Text style={styles.cancelText}>Cancel</Text>
            </Pressable>
            <Pressable
              style={[styles.addBtn, !label.trim() && styles.addBtnDisabled]}
              onPress={handleAdd}
              disabled={!label.trim()}
            >
              <Text style={styles.addBtnText}>Add Habit</Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)' },
  sheetWrap: { justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: COLORS.cardDark,
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    padding: SPACING.xl,
    paddingBottom: SPACING.xxxl,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.border,
    alignSelf: 'center',
    marginBottom: SPACING.lg,
  },
  title: { color: COLORS.text, fontSize: FONT.xl, fontWeight: '700', marginBottom: SPACING.lg },
  sectionLabel: { color: COLORS.textSub, fontSize: FONT.sm, fontWeight: '600', marginBottom: SPACING.sm, marginTop: SPACING.md },
  input: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.md,
    color: COLORS.text,
    fontSize: FONT.md,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  typeRow: { flexDirection: 'row', gap: SPACING.sm },
  typeBtn: {
    flex: 1,
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.card,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  typeBtnActive: { borderColor: COLORS.purple, backgroundColor: COLORS.purpleFaint },
  typeBtnText: { color: COLORS.textMuted, fontSize: FONT.sm, fontWeight: '700', marginBottom: 2 },
  typeBtnTextActive: { color: COLORS.purple },
  typeDesc: { color: COLORS.textDim, fontSize: FONT.xs },
  targetRow: {},
  targetPicker: { flexDirection: 'row', gap: SPACING.sm },
  targetNum: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.card,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: COLORS.border,
  },
  targetNumActive: { borderColor: COLORS.purple, backgroundColor: COLORS.purpleFaint },
  targetNumText: { color: COLORS.textMuted, fontSize: FONT.md, fontWeight: '700' },
  targetNumTextActive: { color: COLORS.purple },
  actions: { flexDirection: 'row', gap: SPACING.md, marginTop: SPACING.xl },
  cancelBtn: { flex: 1, padding: SPACING.md, borderRadius: RADIUS.md, alignItems: 'center', backgroundColor: COLORS.card },
  cancelText: { color: COLORS.textMuted, fontSize: FONT.md, fontWeight: '600' },
  addBtn: { flex: 2, padding: SPACING.md, borderRadius: RADIUS.md, alignItems: 'center', backgroundColor: COLORS.purple },
  addBtnDisabled: { opacity: 0.5 },
  addBtnText: { color: '#fff', fontSize: FONT.md, fontWeight: '700' },
});
