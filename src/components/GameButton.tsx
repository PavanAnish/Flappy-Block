import React from 'react';
import { Pressable, Text, StyleSheet } from 'react-native';

export function GameButton({ title, onPress, secondary = false }: { title: string; onPress: () => void; secondary?: boolean }) {
  return <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [
    s.button, secondary && s.secondary, pressed && s.pressed,
  ]}><Text style={[s.text, secondary && s.secondaryText]}>{title}</Text></Pressable>;
}
const s = StyleSheet.create({
  button: { backgroundColor: '#FFD34E', borderColor: '#A76B26', borderWidth: 2, borderBottomWidth: 5, borderRadius: 17, minHeight: 56, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 28 },
  secondary: { backgroundColor: '#FFF8E4', borderColor: '#91A9B3', borderBottomWidth: 3 },
  pressed: { transform: [{ scale: 0.97 }], opacity: 0.9 },
  text: { color: '#173C62', fontSize: 18, letterSpacing: 1.5, fontWeight: '900' },
  secondaryText: { fontSize: 15 },
});
