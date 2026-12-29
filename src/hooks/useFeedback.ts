import { useCallback } from 'react';
import { useAudioPlayer, setAudioModeAsync } from 'expo-audio';
import * as Haptics from 'expo-haptics';

export function useFeedback(enabled: boolean) {
  const flap = useAudioPlayer(require('../../assets/sounds/flap.wav'));
  const score = useAudioPlayer(require('../../assets/sounds/score.wav'));
  const crash = useAudioPlayer(require('../../assets/sounds/crash.wav'));
  const play = useCallback((kind: 'flap' | 'score' | 'crash') => {
    if (enabled) {
      void setAudioModeAsync({ playsInSilentMode: false }).catch(() => {});
      const player = kind === 'flap' ? flap : kind === 'score' ? score : crash;
      void player.seekTo(0).then(() => player.play()).catch(() => {});
    }
    if (kind === 'crash') void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
    if (kind === 'score') void Haptics.selectionAsync().catch(() => {});
    if (kind === 'flap') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  }, [enabled, flap, score, crash]);
  return play;
}
