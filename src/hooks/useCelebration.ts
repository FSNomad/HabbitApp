import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useAppStore } from '../store/useAppStore';
import { playChime, playTriumph } from './useSoundSetup';
import { CelebrationType } from '../types';

export function useCelebration() {
  const showCelebration = useAppStore(s => s.showCelebration);

  async function trigger(type: CelebrationType, challengeId?: string) {
    if (type === 'habit') {
      if (Platform.OS !== 'web') {
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      }
      await playChime();
    } else if (type === 'allDone') {
      if (Platform.OS !== 'web') {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => {});
        setTimeout(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => {}), 120);
        setTimeout(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => {}), 240);
      }
      await playTriumph();
      showCelebration('allDone');
    } else if (type === 'challenge') {
      if (Platform.OS !== 'web') {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => {});
        setTimeout(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => {}), 120);
      }
      await playTriumph();
      showCelebration('challenge', challengeId);
    }
  }

  return { trigger };
}
