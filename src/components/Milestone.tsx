import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text } from 'react-native';

export function Milestone({ score }: { score: number }) {
  const progress = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const animation = Animated.timing(progress, { toValue: 1, duration: 1500, useNativeDriver: true });
    animation.start();
    return () => animation.stop();
  }, [progress]);
  return <Animated.View pointerEvents="none" style={[s.banner, {
    opacity: progress.interpolate({ inputRange: [0, 0.12, 0.78, 1], outputRange: [0, 1, 1, 0] }),
    transform: [{ scale: progress.interpolate({ inputRange: [0, 0.12, 0.2, 1], outputRange: [0.6, 1.1, 1, 1] }) }],
  }]}><Text style={s.label}>{score} POINTS!</Text></Animated.View>;
}
const s = StyleSheet.create({
  banner: { position: 'absolute', top: '27%', alignSelf: 'center', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 18, backgroundColor: '#FFD34E', borderWidth: 2, borderBottomWidth: 4, borderColor: '#A76B26' },
  label: { color: '#173C62', fontWeight: '900', fontSize: 18, letterSpacing: 1.5 },
});
