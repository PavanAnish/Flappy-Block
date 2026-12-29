import React from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { BLOCK_COLORS, getBlockColor, type BlockColorId } from '../theme/blockColors';
import { Block } from './Block';
import { GameButton } from './GameButton';

export function ColorPicker({ visible, selected, onSelect, onClose }: {
  visible: boolean; selected: BlockColorId; onSelect: (color: BlockColorId) => void; onClose: () => void;
}) {
  return <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
    <View style={s.backdrop}>
      <Pressable accessibilityLabel="Close color picker" onPress={onClose} style={StyleSheet.absoluteFill} />
      <View style={s.card}>
        <ScrollView bounces={false} contentContainerStyle={s.content}>
          <Text style={s.eyebrow}>BLOCK STYLE</Text>
          <Text style={s.title}>Pick a color</Text>
          <View style={s.preview}>
            <Block size={54} color={selected} expression="fly" />
            <Text style={s.previewName}>{getBlockColor(selected).name}</Text>
          </View>
          <View style={s.grid}>
            {BLOCK_COLORS.map(color => {
              const active = color.id === selected;
              return <Pressable key={color.id} accessibilityRole="button" accessibilityLabel={color.name}
                accessibilityState={{ selected: active }} onPress={() => onSelect(color.id)}
                style={({ pressed }) => [s.option, active && s.active, pressed && s.pressed]}>
                <View style={[s.swatch, { backgroundColor: color.body, borderColor: color.edge }]}>
                  <View style={[s.shine, { backgroundColor: color.shine }]} />
                  {active && <Text style={s.check}>✓</Text>}
                </View>
                <Text style={s.name}>{color.name}</Text>
              </Pressable>;
            })}
          </View>
          <GameButton title="DONE" onPress={onClose} />
        </ScrollView>
      </View>
    </View>
  </Modal>;
}

const s = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(23,60,98,0.42)', justifyContent: 'center', alignItems: 'center', padding: 20 },
  card: { width: '100%', maxWidth: 380, maxHeight: '90%', backgroundColor: '#FFF8E4', borderWidth: 3, borderBottomWidth: 6, borderColor: '#819DA5', borderRadius: 25, overflow: 'hidden' },
  content: { padding: 18, gap: 10 },
  eyebrow: { color: '#315C78', fontSize: 11, fontWeight: '900', letterSpacing: 2, textAlign: 'center' },
  title: { color: '#173C62', fontSize: 30, fontWeight: '900', textAlign: 'center' },
  preview: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 14, paddingVertical: 4 },
  previewName: { color: '#173C62', fontSize: 18, fontWeight: '800' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 8, marginVertical: 4 },
  option: { width: '24%', minHeight: 78, alignItems: 'center', justifyContent: 'center', paddingVertical: 5, borderRadius: 12, borderWidth: 2, borderColor: 'transparent', gap: 4 },
  active: { backgroundColor: '#E0F1F6', borderColor: '#588CA3' },
  pressed: { opacity: 0.75 },
  swatch: { width: 37, height: 37, borderRadius: 10, borderWidth: 2, borderBottomWidth: 4, alignItems: 'center', justifyContent: 'center' },
  shine: { position: 'absolute', top: 3, left: 5, width: 13, height: 3, borderRadius: 3 },
  check: { color: '#173C62', fontSize: 20, fontWeight: '900' },
  name: { color: '#173C62', fontSize: 10, fontWeight: '700', textAlign: 'center' },
});
