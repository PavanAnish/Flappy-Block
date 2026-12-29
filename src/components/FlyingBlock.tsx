import React, { useEffect, useRef } from 'react';
import { Animated, View } from 'react-native';
import { type BlockColorId } from '../theme/blockColors';
import { Block } from './Block';

export function FlyingBlock({ flapId, crashed, velocity, color }: { flapId: number; crashed: boolean; velocity: number; color: BlockColorId }) {
  const squash = useRef(new Animated.Value(0)).current;
  const crash = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!flapId) return;
    squash.setValue(1);
    const animation = Animated.timing(squash, { toValue: 0, duration: 170, useNativeDriver: true });
    animation.start();
    return () => animation.stop();
  }, [flapId, squash]);
  useEffect(() => {
    if (!crashed) { crash.setValue(0); return; }
    const animation = Animated.timing(crash, { toValue: 1, duration: 320, useNativeDriver: true });
    animation.start();
    return () => animation.stop();
  }, [crashed, crash]);
  const tilt = Math.max(-14, Math.min(30, velocity * 3));
  return <Animated.View style={{ transform: [
    { rotate: crash.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '70deg'] }) },
    { scaleX: squash.interpolate({ inputRange: [0, 1], outputRange: [1, 0.86] }) },
    { scaleY: squash.interpolate({ inputRange: [0, 1], outputRange: [1, 1.18] }) },
    { scale: crash.interpolate({ inputRange: [0, 1], outputRange: [1, 0.84] }) },
  ] }}>
    <View style={{ transform: [{ rotate: tilt + 'deg' }] }}>
      <Block color={color} expression={crashed ? 'crash' : velocity < -1 ? 'fly' : 'focus'} />
    </View>
  </Animated.View>;
}
