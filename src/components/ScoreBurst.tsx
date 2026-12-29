import React, { useEffect, useRef } from 'react';
import { Animated, View } from 'react-native';

export function ScoreBurst({ x, y }: { x: number; y: number }) {
  const progress = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const animation = Animated.timing(progress, { toValue: 1, duration: 480, useNativeDriver: true });
    animation.start();
    return () => animation.stop();
  }, [progress]);
  return <View pointerEvents="none" style={{ position: 'absolute', left: x + 12, top: y + 12 }}>
    {Array.from({ length: 7 }, (_, i) => {
      const angle = i * Math.PI * 2 / 7;
      return <Animated.View key={i} style={{
        position: 'absolute', width: 7, height: 7, borderRadius: 2,
        backgroundColor: i % 2 ? '#FFF8E4' : '#FFD34E',
        opacity: progress.interpolate({ inputRange: [0, 0.6, 1], outputRange: [1, 1, 0] }),
        transform: [
          { translateX: progress.interpolate({ inputRange: [0, 1], outputRange: [0, Math.cos(angle) * 48] }) },
          { translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [0, Math.sin(angle) * 48] }) },
          { scale: progress.interpolate({ inputRange: [0, 1], outputRange: [1, 0.3] }) },
        ],
      }} />;
    })}
  </View>;
}
