import React, { useEffect, useRef } from 'react';
import { Animated, Easing, View, StyleSheet } from 'react-native';
import { CONFIG } from '../game/gameConfig';

function useDrift(moving: boolean, duration: number) {
  const progress = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    let active = true;
    let animation: Animated.CompositeAnimation | undefined;
    const run = (from: number) => {
      if (!active || !moving) return;
      animation = Animated.timing(progress, { toValue: 1, duration: Math.max(1, duration * (1 - from)), easing: Easing.linear, useNativeDriver: true });
      animation.start(({ finished }) => {
        if (finished && active) { progress.setValue(0); run(0); }
      });
    };
    progress.stopAnimation(value => { if (active) run(value); });
    return () => { active = false; animation?.stop(); };
  }, [moving, duration, progress]);
  return progress;
}

function Cloud({ left, top, scale = 1 }: { left: number; top: number; scale?: number }) {
  return <View style={[s.cloud, { left, top, transform: [{ scale }] }]}>
    <View style={s.cloudLobe} /><View style={s.cloudLobeSmall} />
  </View>;
}
export function Scenery({ width, height, moving }: { width: number; height: number; moving: boolean }) {
  const clouds = useDrift(moving, 38000);
  const hills = useDrift(moving, 80000);
  const drift = (value: Animated.Value) => value.interpolate({ inputRange: [0, 1], outputRange: [0, -width] });
  return <View pointerEvents="none" style={StyleSheet.absoluteFill}>
    <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ translateX: drift(clouds) }] }]}>
      {[0, 1, 2].map(tile => <React.Fragment key={tile}>
        <Cloud left={width * (tile + 0.05)} top={height * 0.23} scale={0.8} />
        <Cloud left={width * (tile + 0.67)} top={height * 0.16} scale={0.65} />
        <Cloud left={width * (tile + 0.44)} top={height * 0.57} scale={0.55} />
      </React.Fragment>)}
    </Animated.View>
    <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ translateX: drift(hills) }] }]}>
      {[0, 1, 2].map(tile => <React.Fragment key={tile}>
        <View style={[s.hill, { left: width * (tile + 0.01), width: width * 0.53, height: width * 0.29 }]} />
        <View style={[s.hill, { left: width * (tile + 0.45), width: width * 0.54, height: width * 0.21 }]} />
      </React.Fragment>)}
    </Animated.View>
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
