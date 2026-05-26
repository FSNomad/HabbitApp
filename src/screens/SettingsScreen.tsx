import React from 'react';
import {
  View,
  Text,
  Switch,
  ScrollView,
  Pressable,
  StyleSheet,
  Alert,
  Platform,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppStore } from '../store/useAppStore';
import { requestNotificationPermission } from '../hooks/useNotifications';
import { COLORS, SPACING, RADIUS, FONT } from '../constants/theme';

function SettingRow({
  label,
  sub,
  right,
}: {
  label: string;
  sub?: string;
  right: React.ReactNode;
}) {
  return (
    <View style={styles.row}>
      <View style={styles.rowLeft}>
        <Text style={styles.rowLabel}>{label}</Text>
        {sub && <Text style={styles.rowSub}>{sub}</Text>}
      </View>
      {right}
    </View>
  );
}

export function SettingsScreen() {
  const notifications = useAppStore(s => s.notifications);
  const updateNotifications = useAppStore(s => s.updateNotifications);
  const resetAll = useAppStore(s => s.resetAll);

  async function handleNotifToggle(key: 'morningEnabled' | 'eveningEnabled' | 'challengeMilestonesEnabled', val: boolean) {
    if (val && Platform.OS !== 'web') {
      const granted = await requestNotificationPermission();
      if (!granted) {
        Alert.alert('Permission needed', 'Enable notifications in your device settings.');
        return;
      }
    }
    updateNotifications({ [key]: val });
  }

  function handleReset() {
    if (Platform.OS === 'web') {
      if (window.confirm('Reset all data? This will delete all habits, completions, and challenges. This cannot be undone.')) {
        resetAll();
      }
      return;
    }
    Alert.alert(
      'Reset all data?',
      'This will delete all habits, completions, and challenges. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Reset', style: 'destructive', onPress: () => resetAll() },
      ]
    );
  }

  return (
    <SafeAreaView style={styles.root}>
      <View style={styles.titleBar}>
        <Text style={styles.screenTitle}>Settings</Text>
      </View>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

        {/* Notifications */}
        <Text style={styles.sectionHeader}>Notifications</Text>
        <View style={styles.card}>
          <SettingRow
            label="Morning reminder"
            sub={`Reminds you each day at ${notifications.morningTime}`}
            right={
              <Switch
                value={notifications.morningEnabled}
                onValueChange={v => handleNotifToggle('morningEnabled', v)}
                trackColor={{ true: COLORS.purple, false: COLORS.border }}
                thumbColor={COLORS.text}
              />
            }
          />
          {notifications.morningEnabled && (
            <View style={styles.timePicker}>
              <Text style={styles.timeLabel}>Time</Text>
              <TextInput
                style={styles.timeInput}
                value={notifications.morningTime}
                onChangeText={v => updateNotifications({ morningTime: v })}
                placeholder="HH:MM"
                placeholderTextColor={COLORS.textDim}
                keyboardType="numbers-and-punctuation"
                maxLength={5}
              />
            </View>
          )}

          <View style={styles.divider} />

          <SettingRow
            label="Evening check-in"
            sub={`Checks in with you at ${notifications.eveningTime}`}
            right={
              <Switch
                value={notifications.eveningEnabled}
                onValueChange={v => handleNotifToggle('eveningEnabled', v)}
                trackColor={{ true: COLORS.purple, false: COLORS.border }}
                thumbColor={COLORS.text}
              />
            }
          />
          {notifications.eveningEnabled && (
            <View style={styles.timePicker}>
              <Text style={styles.timeLabel}>Time</Text>
              <TextInput
                style={styles.timeInput}
                value={notifications.eveningTime}
                onChangeText={v => updateNotifications({ eveningTime: v })}
                placeholder="HH:MM"
                placeholderTextColor={COLORS.textDim}
                keyboardType="numbers-and-punctuation"
                maxLength={5}
              />
            </View>
          )}

          <View style={styles.divider} />

          <SettingRow
            label="Challenge milestones"
            sub="Alerts at challenge halfway and final day"
            right={
              <Switch
                value={notifications.challengeMilestonesEnabled}
                onValueChange={v => handleNotifToggle('challengeMilestonesEnabled', v)}
                trackColor={{ true: COLORS.purple, false: COLORS.border }}
                thumbColor={COLORS.text}
              />
            }
          />
        </View>

        {Platform.OS === 'web' && (
          <Text style={styles.webNote}>
            Push notifications are not available in the web preview. Install the app on a device to use them.
          </Text>
        )}

        {/* Data */}
        <Text style={styles.sectionHeader}>Data</Text>
        <View style={styles.card}>
          <Pressable style={styles.dangerRow} onPress={handleReset}>
            <Text style={styles.dangerText}>Reset all data</Text>
            <Text style={styles.dangerSub}>Deletes all habits and history</Text>
          </Pressable>
        </View>

        {/* About */}
        <Text style={styles.sectionHeader}>About</Text>
        <View style={styles.card}>
          <SettingRow label="Version" right={<Text style={styles.version}>1.0.0</Text>} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  titleBar: { paddingHorizontal: SPACING.xl, paddingTop: SPACING.lg, paddingBottom: SPACING.sm },
  screenTitle: { color: COLORS.text, fontSize: FONT.xxl, fontWeight: '800' },
  content: { paddingHorizontal: SPACING.xl, paddingBottom: 100 },
  sectionHeader: {
    color: COLORS.textSub,
    fontSize: FONT.sm,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginTop: SPACING.xl,
    marginBottom: SPACING.sm,
  },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: SPACING.lg,
  },
  rowLeft: { flex: 1, marginRight: SPACING.md },
  rowLabel: { color: COLORS.text, fontSize: FONT.md },
  rowSub: { color: COLORS.textMuted, fontSize: FONT.sm, marginTop: 2 },
  divider: { height: 1, backgroundColor: COLORS.border, marginLeft: SPACING.lg },
  timePicker: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.md,
    gap: SPACING.md,
  },
  timeLabel: { color: COLORS.textMuted, fontSize: FONT.sm },
  timeInput: {
    backgroundColor: COLORS.cardDark,
    borderRadius: RADIUS.sm,
    color: COLORS.text,
    fontSize: FONT.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    width: 80,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  webNote: {
    color: COLORS.textMuted,
    fontSize: FONT.sm,
    marginTop: SPACING.sm,
    fontStyle: 'italic',
  },
  dangerRow: { padding: SPACING.lg },
  dangerText: { color: COLORS.danger, fontSize: FONT.md, fontWeight: '600' },
  dangerSub: { color: COLORS.textMuted, fontSize: FONT.sm, marginTop: 2 },
  version: { color: COLORS.textMuted, fontSize: FONT.md },
});
