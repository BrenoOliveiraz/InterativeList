import React, { type ReactNode, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  Extrapolation,
  interpolate,
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Text } from './ui/text';
import { colors } from '../theme';

/** Distância (px) a partir da qual soltar o dedo confirma a ação. */
const COMMIT_AT = 96;
const MAX_DRAG = 140;
/** Volta da linha ao soltar: desacelera no fim em vez de parar seco. */
const SETTLE = { duration: 280, easing: Easing.out(Easing.cubic) };

interface SwipeToToggleProps {
  children: ReactNode;
  enabled: boolean;
  /** true: a ação desfaz (ex.: "Voltar"); muda cor e ícone do painel. */
  undo: boolean;
  label: string;
  undoLabel: string;
  onCommit: () => void;
}

/**
 * Deslizar para a esquerda e soltar depois do limite dispara a ação.
 * Feito com a mesma API de gestos da lista reordenável, para os dois
 * conviverem: só ativa após 10 px na horizontal e desiste se o dedo for na vertical
 * (rolagem) — o arrastar para reordenar continua no toque longo.
 */
export default function SwipeToToggle({ children, enabled, undo, label, undoLabel, onCommit }: SwipeToToggleProps) {
  const translateX = useSharedValue(0);
  const [armed, setArmed] = useState(false);

  useAnimatedReaction(
    () => translateX.value <= -COMMIT_AT,
    (isArmed, wasArmed) => {
      if (isArmed !== wasArmed) scheduleOnRN(setArmed, isArmed);
    },
  );

  const pan = Gesture.Pan()
    .enabled(enabled)
    // Ativa cedo na horizontal e tolera o tremor vertical natural do dedo; antes desistia
    // com 12 px, o que no aparelho fazia o gesto falhar com frequência.
    .activeOffsetX([-10, 10])
    .failOffsetY([-24, 24])
    .onUpdate((event) => {
      translateX.value = Math.max(-MAX_DRAG, Math.min(0, event.translationX));
    })
    .onEnd(() => {
      const commit = translateX.value <= -COMMIT_AT;
      translateX.value = withTiming(0, SETTLE);
      if (commit) scheduleOnRN(onCommit);
    })
    .onFinalize(() => {
      if (translateX.value !== 0) translateX.value = withTiming(0, SETTLE);
    });

  const rowStyle = useAnimatedStyle(() => ({ transform: [{ translateX: translateX.value }] }));
  const panelStyle = useAnimatedStyle(() => ({
    opacity: interpolate(translateX.value, [0, -40], [0, 1], Extrapolation.CLAMP),
  }));
  const iconStyle = useAnimatedStyle(() => ({
    transform: [{ scale: interpolate(translateX.value, [-40, -COMMIT_AT], [0.8, 1.1], Extrapolation.CLAMP) }],
  }));

  const ink = undo ? colors.paperWhite : colors.nightInk;

  return (
    <View style={styles.container}>
      <Animated.View
        pointerEvents="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={[styles.panel, { backgroundColor: undo ? colors.liftedGray : colors.shelfAmber }, panelStyle]}
      >
        <Animated.View style={iconStyle}>
          <MaterialCommunityIcons name={undo ? 'undo-variant' : 'store-remove-outline'} size={22} color={ink} />
        </Animated.View>
        <Text className="text-sm font-bold" style={{ color: ink }}>
          {armed ? (undo ? 'Solte para voltar' : 'Solte para marcar') : undo ? undoLabel : label}
        </Text>
      </Animated.View>

      <GestureDetector gesture={pan}>
        {/* Fundo opaco: linhas com fundo translúcido (ex.: em falta) não deixam o painel aparecer por trás. */}
        <Animated.View style={[styles.row, rowStyle]}>{children}</Animated.View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 8,
  },
  row: {
    backgroundColor: colors.nightInk,
    borderRadius: 8,
  },
  panel: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 8,
    paddingRight: 20,
  },
});
