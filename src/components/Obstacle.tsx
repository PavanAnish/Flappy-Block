import React from 'react';
import { View, StyleSheet } from 'react-native';
import { CONFIG } from '../game/gameConfig';

function Column({ height, bottom }: { height: number; bottom: boolean }) {
  return <View style={[s.column, { height, bottom: bottom ? 0 : undefined, top: bottom ? undefined : 0 }]}>
    <View style={s.stripe} />
    <View style={[s.cap, bottom ? { top: 0 } : { bottom: 0 }]} />
  </View>;
}
export function Obstacle({ x, gapY, gap, height }: { x: number; gapY: number; gap: number; height: number }) {
  return <View pointerEvents="none" style={{ position: 'absolute', left: x, top: 0, width: CONFIG.obstacleWidth, height: height - CONFIG.ground }}>
    <Column height={gapY} bottom={false} />
    <Column height={Math.max(0, height - CONFIG.ground - gapY - gap)} bottom />
  </View>;
}
const s = StyleSheet.create({
  column: { position: 'absolute', width: '100%', backgroundColor: '#38B66A', borderWidth: 2, borderColor: '#23784C', overflow: 'hidden' },
  stripe: { position: 'absolute', left: 6, top: 0, bottom: 0, width: 7, backgroundColor: '#66CE84' },
  cap: { position: 'absolute', left: 0, right: 0, height: 15, backgroundColor: '#52C978', borderWidth: 2, borderColor: '#23784C' },
});
