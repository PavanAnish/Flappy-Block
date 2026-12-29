import React from 'react';
import { View, StyleSheet } from 'react-native';
import { CONFIG } from '../game/gameConfig';

export function Block({ size = CONFIG.block }: { size?: number }) {
  return <View style={[s.body, { width: size, height: size, borderRadius: size * 0.23 }]}>
    <View style={[s.shine, { width: size * 0.39, height: size * 0.09, top: size * 0.13 }]} />
    <View style={s.face}>
      {[0, 1].map(i => <View key={i} style={[s.eye, { width: size * 0.2, height: size * 0.27, borderRadius: size * 0.1 }]}>
        <View style={[s.pupil, { width: size * 0.085, height: size * 0.14, borderRadius: size * 0.05 }]} />
      </View>)}
    </View>
  </View>;
}
const s = StyleSheet.create({
  body: { backgroundColor: '#FFD34E', borderWidth: 2, borderColor: '#AA7125', borderBottomWidth: 4, alignItems: 'center', justifyContent: 'center' },
  shine: { position: 'absolute', backgroundColor: '#FFF1A6', borderRadius: 10 },
  face: { flexDirection: 'row', gap: 3, alignItems: 'center', marginTop: 3 },
  eye: { backgroundColor: '#FFF9E9', alignItems: 'flex-end', justifyContent: 'center' },
  pupil: { backgroundColor: '#173C62', marginRight: 1 },
});
