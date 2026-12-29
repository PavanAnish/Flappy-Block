import React from 'react';
import { Text, StyleSheet, View } from 'react-native';

export function ScoreBoard({ score }: { score: number }) {
  return <View pointerEvents="none" style={s.box}>
    <Text style={s.label}>SCORE</Text><Text style={s.score}>{score}</Text>
  </View>;
}
export function BestProgress({ score, best }: { score: number; best: number }) {
  const remaining = Math.max(0, best - score);
  const record = score > best;
  const tied = best > 0 && score === best;
  return <View pointerEvents="none" style={s.progress}>
    <Text style={s.label}>{record ? 'NEW PB' : tied ? 'TIED PB' : remaining > 0 ? 'TO BEST' : 'BEST'}</Text>
    <Text style={s.number}>{record ? '+' + (score - best) : tied ? best : remaining > 0 ? remaining : best}</Text>
  </View>;
}
const s = StyleSheet.create({
  box: { alignItems: 'center' },
  label: { color: '#173C62', fontWeight: '800', fontSize: 10, letterSpacing: 1.5 },
  score: { color: '#173C62', fontSize: 38, fontWeight: '900', lineHeight: 44 },
  progress: { alignItems: 'flex-end', backgroundColor: '#C1E7FA', borderRadius: 12, paddingHorizontal: 8, paddingVertical: 4 },
  number: { color: '#173C62', fontSize: 19, fontWeight: '900' },
});
