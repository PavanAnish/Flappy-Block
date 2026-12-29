import { DEFAULT_COLOR, isBlockColorId, type BlockColorId } from '../theme/blockColors';
import AsyncStorage from '@react-native-async-storage/async-storage';

const BEST = '@flappy-block/best';
const SOUND = '@flappy-block/sound';
const COLOR = '@flappy-block/color';

export async function loadSettings() {
  const values = await AsyncStorage.multiGet([BEST, SOUND, COLOR]);
  const parsed = Number(values[0][1] ?? 0);
  return { best: Number.isFinite(parsed) && parsed >= 0 ? Math.floor(parsed) : 0, sound: values[1][1] !== 'off', color: isBlockColorId(values[2][1]) ? values[2][1] : DEFAULT_COLOR };
}

export async function saveBest(best: number) { await AsyncStorage.setItem(BEST, String(best)); }
export async function saveSound(sound: boolean) { await AsyncStorage.setItem(SOUND, sound ? 'on' : 'off'); }

export async function saveColor(color: BlockColorId) { await AsyncStorage.setItem(COLOR, color); }
