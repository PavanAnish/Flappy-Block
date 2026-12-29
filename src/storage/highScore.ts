import AsyncStorage from '@react-native-async-storage/async-storage';

const BEST = '@flappy-block/best';
const SOUND = '@flappy-block/sound';

export async function loadSettings() {
  const values = await AsyncStorage.multiGet([BEST, SOUND]);
  const parsed = Number(values[0][1] ?? 0);
  return { best: Number.isFinite(parsed) && parsed >= 0 ? Math.floor(parsed) : 0, sound: values[1][1] !== 'off' };
}

export async function saveBest(best: number) { await AsyncStorage.setItem(BEST, String(best)); }
export async function saveSound(sound: boolean) { await AsyncStorage.setItem(SOUND, sound ? 'on' : 'off'); }
