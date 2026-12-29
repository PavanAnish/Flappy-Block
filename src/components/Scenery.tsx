import React from 'react';
import { View, StyleSheet } from 'react-native';
import { CONFIG } from '../game/gameConfig';

function Cloud({ left, top, scale = 1 }: { left: number; top: number; scale?: number }) {
  return <View style={[s.cloud, { left, top, transform: [{ scale }] }]}>
    <View style={s.cloudLobe} /><View style={s.cloudLobeSmall} />
  </View>;
}
export function Scenery({ width, height }: { width: number; height: number }) {
  return <View pointerEvents="none" style={StyleSheet.absoluteFill}>
    <Cloud left={width * 0.05} top={height * 0.23} scale={0.8} />
    <Cloud left={width * 0.67} top={height * 0.16} scale={0.65} />
    <Cloud left={width * 0.44} top={height * 0.57} scale={0.55} />
    <View style={[s.hill, { left: -width * 0.35, width: width * 0.95, height: width * 0.32 }]} />
    <View style={[s.hill, { left: width * 0.37, width: width * 0.95, height: width * 0.25 }]} />
    <View style={s.ground}><View style={s.grass} /><View style={s.soilLine} /></View>
  </View>;
}
const s = StyleSheet.create({
  cloud: { position: 'absolute', width: 72, height: 17, backgroundColor: '#DDF3FF', borderRadius: 20, opacity: 0.8 },
  cloudLobe: { position: 'absolute', width: 30, height: 27, left: 14, bottom: 4, borderRadius: 20, backgroundColor: '#DDF3FF' },
  cloudLobeSmall: { position: 'absolute', width: 23, height: 21, left: 38, bottom: 4, borderRadius: 18, backgroundColor: '#DDF3FF' },
  hill: { position: 'absolute', bottom: CONFIG.ground - 4, borderTopLeftRadius: 1000, borderTopRightRadius: 1000, backgroundColor: '#6AB8DB' },
  ground: { position: 'absolute', bottom: 0, left: 0, right: 0, height: CONFIG.ground, backgroundColor: '#D5B477' },
  grass: { height: 10, backgroundColor: '#66C775', borderTopWidth: 2, borderTopColor: '#23784C', borderBottomWidth: 2, borderBottomColor: '#449E59' },
  soilLine: { marginTop: 9, height: 3, backgroundColor: '#C29F61' },
});
