import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, AppState, Platform, Pressable, StatusBar, StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { ColorPicker } from './src/components/ColorPicker';
import { DEFAULT_COLOR, getBlockColor, type BlockColorId } from './src/theme/blockColors';
import { Block } from './src/components/Block';
import { Obstacle } from './src/components/Obstacle';
import { ScoreBurst } from './src/components/ScoreBurst';
import { ScoreBoard, BestProgress } from './src/components/ScoreBoard';
import { FlyingBlock } from './src/components/FlyingBlock';
import { Milestone } from './src/components/Milestone';
import { CrashFlash } from './src/components/CrashFlash';
import { GameButton } from './src/components/GameButton';
import { Scenery } from './src/components/Scenery';
import { CONFIG } from './src/game/gameConfig';
import { useGameLoop } from './src/hooks/useGameLoop';
import { useFeedback } from './src/hooks/useFeedback';
import { loadSettings, saveBest, saveSound, saveColor } from './src/storage/highScore';

function HeroBlock({ color }: { color: BlockColorId }) {
  const palette = getBlockColor(color);
  const bob = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const animation = Animated.loop(Animated.sequence([
      Animated.timing(bob, { toValue: 1, duration: 1050, useNativeDriver: true }),
      Animated.timing(bob, { toValue: 0, duration: 1050, useNativeDriver: true }),
    ]));
    animation.start();
    return () => animation.stop();
  }, [bob]);
  return <View style={s.heroStage} pointerEvents="none">
    <View style={s.halo} />
    <View style={s.trail}><View style={[s.trailDot, { backgroundColor: palette.trail, width: 7, height: 7 }]} /><View style={[s.trailDot, { backgroundColor: palette.trail, width: 11, height: 11 }]} /><View style={[s.trailDot, { backgroundColor: palette.trail, width: 15, height: 15 }]} /></View>
    <Animated.View style={{ transform: [{ translateY: bob.interpolate({ inputRange: [0, 1], outputRange: [5, -9] }) }, { rotate: bob.interpolate({ inputRange: [0, 1], outputRange: ['-9deg', '3deg'] }) }] }}>
      <Block size={88} color={color} />
    </Animated.View>
    <Text style={s.spark}>✦</Text>
  </View>;
}

export default function App() {
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [best, setBest] = useState(0);
  const bestRef = useRef(0);
  const [sound, setSound] = useState(true);
  const [color, setColor] = useState<BlockColorId>(DEFAULT_COLOR);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [record, setRecord] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [flapId, setFlapId] = useState(0);
  const [milestone, setMilestone] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const feedback = useFeedback(sound);
  useEffect(() => {
    let mounted = true;
    void loadSettings().then(settings => {
      if (!mounted) return;
      bestRef.current = settings.best; setBest(settings.best); setSound(settings.sound); setColor(settings.color);
    }).catch(() => {}).finally(() => { if (mounted) setLoaded(true); });
    return () => { mounted = false; };
  }, []);
  const onScore = useCallback((score: number) => {
    feedback('score');
    if ([10, 25, 50].includes(score)) setMilestone(score);
  }, [feedback]);
  useEffect(() => {
    if (!milestone) return;
    const timer = setTimeout(() => setMilestone(0), 1600);
    return () => clearTimeout(timer);
  }, [milestone]);
  const onCrash = useCallback((score: number) => {
    feedback('crash');
    const isRecord = score > bestRef.current;
    setRecord(isRecord);
    if (isRecord) {
      bestRef.current = score; setBest(score);
      void saveBest(score).catch(() => {});
    }
  }, [feedback]);
  const game = useGameLoop(size.width, size.height, onScore, onCrash);
  useEffect(() => {
    const sub = AppState.addEventListener('change', state => { if (state !== 'active') game.pause(); });
    return () => sub.remove();
  }, [game.pause]);
  const onLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    if (size.width && size.height && (width !== size.width || height !== size.height)) game.home();
    setSize({ width, height });
  };
  const start = () => {
    setRecord(false); setShowHint(true); setMilestone(0); setFlapId(0); game.start();
  };
  const replay = () => {
    setRecord(false); setShowHint(true); setMilestone(0); setFlapId(id => id + 1);
    feedback('flap'); game.start(true);
  };
  const jump = () => {
    setShowHint(false); setFlapId(id => id + 1); feedback('flap'); game.jump();
  };
  const selectColor = (next: BlockColorId) => {
    setColor(next);
    void saveColor(next).catch(() => {});
  };
  const toggleSound = () => {
    const value = !sound;
    setSound(value); void saveSound(value).catch(() => {});
  };
  const { width, height } = size;
  const score = game.world?.score ?? 0;
  return <SafeAreaProvider><SafeAreaView style={s.safe}>
    <StatusBar barStyle="dark-content" />
    <View style={s.field} onLayout={onLayout}>
      {width > 0 && <Scenery width={width} height={height} moving={game.phase === 'home' || game.phase === 'playing' || game.phase === 'ready'} />}
      {game.phase === 'home' && <View style={s.home}>
        <View style={s.topbar}>
          <View style={s.brand}><View style={s.brandMark} /><Text style={s.brandText}>ARCADE</Text></View>
          <View style={s.menuActions}>
            <Pressable accessibilityRole="button" accessibilityLabel="Choose block color" onPress={() => setPickerOpen(true)} style={s.colorButton}>
              <View style={[s.colorDot, { backgroundColor: getBlockColor(color).body, borderColor: getBlockColor(color).edge }]} />
              <Text style={s.colorButtonText}>COLORS</Text>
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel={sound ? 'Mute sound' : 'Enable sound'} onPress={toggleSound} style={s.iconButton}>
              <Text style={s.iconText}>{sound ? '♫' : '×'}</Text>
            </Pressable>
          </View>
        </View>
        <View style={s.homeContent}>
          <Text style={s.eyebrow}>ONE-TOUCH ARCADE</Text>
          <Text style={s.title}>FLAPPY{ '\n' }BLOCK</Text>
          <HeroBlock color={color} />
          <Text style={s.tagline}>Avoid obstacles. Beat your best.</Text>
          <View style={s.homeActions}>
            <GameButton title="PLAY" onPress={start} />
            <View style={s.bestPill}><Text style={s.bestLabel}>BEST</Text><Text style={s.bestValue}>{loaded ? best : '—'}</Text></View>
          </View>
        </View>
      </View>}
      <ColorPicker visible={pickerOpen && game.phase === 'home'} selected={color} onSelect={selectColor} onClose={() => setPickerOpen(false)} />
      {game.phase !== 'home' && game.world && <>
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          {game.world.obstacles.map(o => <Obstacle key={o.id} x={o.x} gapY={o.gapY} gap={game.world!.gap} height={height} />)}
          <View style={{ position: 'absolute', left: game.world.x, top: Math.max(0, Math.min(height - CONFIG.ground - CONFIG.block, game.world.y)) }}><FlyingBlock color={color} flapId={flapId} crashed={game.phase === 'over'} velocity={game.world.velocity} /></View>
          {score > 0 && <ScoreBurst key={score} x={game.world.x} y={game.world.y} />}
        </View>
        {game.phase === 'ready' && <View pointerEvents="none" style={s.countdown}>
          <Text style={s.readyLabel}>GET READY</Text><Text style={s.countNumber}>{game.countdown}</Text>
        </View>}
        {game.phase === 'playing' && milestone > 0 && <Milestone key={milestone} score={milestone} />}
        {game.phase === 'playing' && showHint && <View pointerEvents="none" style={s.hint}><Text style={s.hintText}>TAP TO FLY</Text></View>}
        {game.phase === 'playing' && <Pressable accessibilityRole="button" accessibilityLabel="Tap to fly" {...(Platform.OS === 'web' ? { onPress: jump } : { onPressIn: jump })} style={StyleSheet.absoluteFill} />}
        <View pointerEvents="box-none" style={s.hud}>
          <View style={s.hudSide}>
            {(game.phase === 'playing' || game.phase === 'ready') && <Pressable accessibilityRole="button" accessibilityLabel="Pause game" onPress={game.pause} style={s.iconButton}><Text style={s.pauseIcon}>Ⅱ</Text></Pressable>}
          </View>
          <ScoreBoard score={score} />
          <View style={[s.hudSide, s.hudRight]}><BestProgress score={score} best={best} /></View>
        </View>
        {game.phase === 'over' && <CrashFlash />}
        {(game.phase === 'paused' || game.phase === 'over') && <View style={s.overlay}>
          <View style={s.card}>
            <Text style={s.eyebrow}>{game.phase === 'paused' ? 'TAKE A BREATHER' : record ? 'NEW RECORD' : 'RUN COMPLETE'}</Text>
            <Text style={s.cardTitle}>{game.phase === 'paused' ? 'Paused' : 'Game Over'}</Text>
            {game.phase === 'over' && <View style={s.results}>
              <View style={s.result}><Text style={s.bestLabel}>SCORE</Text><Text style={s.resultValue}>{score}</Text></View>
              <View style={s.divider} />
              <View style={s.result}><Text style={s.bestLabel}>BEST</Text><Text style={s.resultValue}>{best}</Text></View>
            </View>}
            <GameButton title={game.phase === 'paused' ? 'RESUME' : 'PLAY AGAIN'} onPress={game.phase === 'paused' ? game.resume : replay} />
            <GameButton title="HOME" secondary onPress={game.home} />
          </View>
        </View>}
      </>}
    </View>
  </SafeAreaView></SafeAreaProvider>;
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#86C9F5' },
  field: { flex: 1, backgroundColor: '#86C9F5', overflow: 'hidden' },
  home: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, paddingHorizontal: 24, paddingBottom: CONFIG.ground + 8 },
  topbar: { height: 58, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  brandMark: { width: 13, height: 13, borderRadius: 3, backgroundColor: '#FFD34E', borderWidth: 2, borderColor: '#A76B26' },
  brandText: { fontSize: 12, fontWeight: '900', letterSpacing: 2, color: '#173C62' },
  menuActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  colorButton: { height: 44, flexDirection: 'row', alignItems: 'center', gap: 7, paddingHorizontal: 10, borderRadius: 15, backgroundColor: '#FFF8E4', borderColor: '#7296A5', borderWidth: 2, borderBottomWidth: 3 },
  colorDot: { width: 18, height: 18, borderRadius: 5, borderWidth: 2 },
  colorButtonText: { color: '#173C62', fontSize: 11, fontWeight: '900', letterSpacing: 1 },
  iconButton: { width: 44, height: 44, borderRadius: 15, backgroundColor: '#FFF8E4', borderColor: '#7296A5', borderWidth: 2, borderBottomWidth: 3, alignItems: 'center', justifyContent: 'center' },
  iconText: { fontSize: 25, fontWeight: '900', color: '#173C62', lineHeight: 30 },
  pauseIcon: { fontSize: 22, fontWeight: '900', color: '#173C62' },
  homeContent: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 6 },
  eyebrow: { color: '#315C78', fontSize: 11, fontWeight: '900', letterSpacing: 2.2, textAlign: 'center' },
  title: { fontSize: 52, lineHeight: 49, fontWeight: '900', letterSpacing: 1, textAlign: 'center', color: '#173C62', textShadowColor: '#BCE8FF', textShadowOffset: { width: 0, height: 3 }, textShadowRadius: 1 },
  heroStage: { height: 144, width: 220, alignItems: 'center', justifyContent: 'center' },
  halo: { position: 'absolute', width: 120, height: 120, borderRadius: 60, backgroundColor: '#B6E4FC', opacity: 0.65 },
  trail: { position: 'absolute', left: 3, top: 77, flexDirection: 'row', alignItems: 'center', gap: 6 },
  trailDot: { borderRadius: 4, backgroundColor: '#FFF0A5' },
  spark: { position: 'absolute', right: 20, top: 18, color: '#FFF4B0', fontSize: 22 },
  tagline: { fontSize: 16, fontWeight: '600', color: '#173C62', textAlign: 'center' },
  homeActions: { width: '100%', maxWidth: 320, alignItems: 'stretch', gap: 12, marginTop: 12 },
  bestPill: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 9, alignSelf: 'center', paddingHorizontal: 18, paddingVertical: 7, borderRadius: 20, backgroundColor: '#C1E7FA' },
  bestLabel: { fontSize: 11, fontWeight: '900', letterSpacing: 1.6, color: '#315C78' },
  bestValue: { fontSize: 18, fontWeight: '900', color: '#173C62' },
  hint: { position: 'absolute', top: '64%', alignSelf: 'center', backgroundColor: '#FFF8E4', borderRadius: 14, paddingHorizontal: 16, paddingVertical: 9 },
  hintText: { color: '#173C62', fontSize: 13, fontWeight: '900', letterSpacing: 1.5 },
  hud: { position: 'absolute', top: 12, left: 16, right: 16, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' },
  hudSide: { width: 74 },
  hudRight: { alignItems: 'flex-end' },
  countdown: { position: 'absolute', top: '33%', alignSelf: 'center', alignItems: 'center' },
  readyLabel: { color: '#173C62', fontSize: 15, fontWeight: '900', letterSpacing: 2 },
  countNumber: { color: '#173C62', fontSize: 72, fontWeight: '900', textShadowColor: '#FFF8E4', textShadowOffset: { width: 0, height: 3 }, textShadowRadius: 2 },
  overlay: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: 'rgba(23,60,98,0.32)', alignItems: 'center', justifyContent: 'center', padding: 24 },
  card: { width: '100%', maxWidth: 340, backgroundColor: '#FFF8E4', borderRadius: 25, borderWidth: 3, borderBottomWidth: 6, borderColor: '#819DA5', padding: 22, gap: 12 },
  cardTitle: { fontSize: 34, fontWeight: '900', color: '#173C62', textAlign: 'center' },
  results: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginVertical: 4 },
  result: { flex: 1, alignItems: 'center' },
  resultValue: { fontSize: 30, fontWeight: '900', color: '#173C62' },
  divider: { width: 2, height: 38, backgroundColor: '#D9D5BD' },
});
