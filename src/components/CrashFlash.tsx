import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet } from 'react-native';

export function CrashFlash() {
  const fade = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    const animation = Animated.timing(fade, { toValue: 0, duration: 260, useNativeDriver: true });
    animation.start();
    return () => animation.stop();
  }, [fade]);
  return <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: '#FFF8E4', opacity: fade }]} />;
}
