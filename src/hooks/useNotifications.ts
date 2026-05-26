import { useEffect } from 'react';
import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { useAppStore } from '../store/useAppStore';

if (Platform.OS !== 'web') {
  try {
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
        shouldShowBanner: true,
        shouldShowList: true,
      }),
    });
  } catch {}
}

export async function requestNotificationPermission(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  try {
    const { status } = await Notifications.requestPermissionsAsync();
    return status === 'granted';
  } catch {
    return false;
  }
}

export async function scheduleNotifications(settings: {
  morningEnabled: boolean;
  morningTime: string;
  eveningEnabled: boolean;
  eveningTime: string;
}) {
  if (Platform.OS === 'web') return;
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();

    if (settings.morningEnabled) {
      const [hour, minute] = settings.morningTime.split(':').map(Number);
      await Notifications.scheduleNotificationAsync({
        content: {
          title: 'Good morning! 🌅',
          body: 'Time to check off your habits for the day.',
          sound: true,
        },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour, minute } as any,
      });
    }

    if (settings.eveningEnabled) {
      const [hour, minute] = settings.eveningTime.split(':').map(Number);
      await Notifications.scheduleNotificationAsync({
        content: {
          title: 'Evening check-in 🌙',
          body: 'Have you logged all your habits today?',
          sound: true,
        },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour, minute } as any,
      });
    }
  } catch {}
}

export function useNotifications() {
  const notifications = useAppStore(s => s.notifications);

  useEffect(() => {
    scheduleNotifications(notifications);
  }, [notifications.morningEnabled, notifications.morningTime, notifications.eveningEnabled, notifications.eveningTime]);
}
