import React from 'react';
import { Text, StyleSheet, View } from 'react-native';

export function ScoreBoard({ score }: { score: number }) {
  return <View pointerEvents="none" style={s.box}>
    <Text style={s.label}>SCORE</Text><Text style={s.score}>{score}</Text>
  </View>;
}
const s = StyleSheet.create({
  box: { alignItems: 'center' },
  label: { color: '#173C62', fontWeight: '800', fontSize: 10, letterSpacing: 2 },
  score: { color: '#173C62', fontSize: 38, fontWeight: '900', lineHeight: 44 },
});
