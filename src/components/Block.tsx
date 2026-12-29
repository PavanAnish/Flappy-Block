import React from 'react';
import { View, StyleSheet } from 'react-native';
import { DEFAULT_COLOR, getBlockColor, type BlockColorId } from '../theme/blockColors';
import { CONFIG } from '../game/gameConfig';

export function Block({ size = CONFIG.block, expression = 'focus', color = DEFAULT_COLOR }: {
  size?: number; expression?: 'focus' | 'fly' | 'crash'; color?: BlockColorId;
}) {
  const palette = getBlockColor(color);
  return <View style={[s.body, { width: size, height: size, borderRadius: size * 0.23, backgroundColor: palette.body, borderColor: palette.edge }]}>
    <View style={[s.shine, { width: size * 0.39, height: size * 0.09, top: size * 0.13, backgroundColor: palette.shine }]} />
    <View style={s.face}>
      {[0, 1].map(i => <View key={i} style={[s.eye, { width: size * 0.2, height: size * 0.27, borderRadius: size * 0.1 }]}>
        {expression === 'crash'
          ? <View style={{ width: size * 0.16, height: size * 0.16, alignItems: 'center', justifyContent: 'center' }}>
            <View style={[s.cross, { transform: [{ rotate: '45deg' }] }]} />
            <View style={[s.cross, { transform: [{ rotate: '-45deg' }] }]} />
          </View>
          : <View style={[s.pupil, { width: size * 0.085, height: size * (expression === 'fly' ? 0.16 : 0.14), borderRadius: size * 0.05 }]} />}
      </View>)}
    </View>
    {expression !== 'focus' && <View style={[s.mouth, { width: size * 0.14, height: size * (expression === 'crash' ? 0.05 : 0.1), bottom: size * 0.11 }]} />}
  </View>;
}
const s = StyleSheet.create({
  body: { backgroundColor: '#FFD34E', borderWidth: 2, borderColor: '#AA7125', borderBottomWidth: 4, alignItems: 'center', justifyContent: 'center' },
  shine: { position: 'absolute', backgroundColor: '#FFF1A6', borderRadius: 10 },
  face: { flexDirection: 'row', gap: 3, alignItems: 'center', marginTop: 3 },
  eye: { backgroundColor: '#FFF9E9', alignItems: 'flex-end', justifyContent: 'center' },
  cross: { position: 'absolute', width: '100%', height: 2, backgroundColor: '#173C62' },
  mouth: { position: 'absolute', backgroundColor: '#173C62', borderRadius: 8 },
  pupil: { backgroundColor: '#173C62', marginRight: 1 },
});
