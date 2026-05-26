import { Platform } from 'react-native';
import { useAudioPlayer, AudioPlayer } from 'expo-audio';

type SoundRefs = {
  chime: AudioPlayer | null;
  triumph: AudioPlayer | null;
};

export const soundRefs: SoundRefs = { chime: null, triumph: null };

const chimeSource = require('../../assets/sounds/chime.wav');
const triumphSource = require('../../assets/sounds/triumph.wav');

export function useSoundSetup() {
  const chime = useAudioPlayer(Platform.OS !== 'web' ? chimeSource : null);
  const triumph = useAudioPlayer(Platform.OS !== 'web' ? triumphSource : null);

  if (Platform.OS !== 'web') {
    soundRefs.chime = chime;
    soundRefs.triumph = triumph;
  }
}

export async function playChime() {
  try {
    if (soundRefs.chime) {
      await soundRefs.chime.seekTo(0);
      soundRefs.chime.play();
    } else if (Platform.OS === 'web') {
      playWebBeep(880, 0.15, 'sine');
    }
  } catch {}
}

export async function playTriumph() {
  try {
    if (soundRefs.triumph) {
      await soundRefs.triumph.seekTo(0);
      soundRefs.triumph.play();
    } else if (Platform.OS === 'web') {
      playWebFanfare();
    }
  } catch {}
}

function playWebBeep(freq: number, duration: number, type: OscillatorType = 'sine') {
  try {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.value = freq;
    osc.type = type;
    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + duration);
  } catch {}
}

function playWebFanfare() {
  const notes = [523, 659, 784, 1047];
  notes.forEach((freq, i) => {
    setTimeout(() => playWebBeep(freq, 0.25), i * 120);
  });
}
