import React from 'react';
import { StyleSheet, View } from 'react-native';
import Tappable from './Tappable';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Text } from './ui/text';
import { colors, MIN_TOUCH } from '../theme';
import { MAX_QUANTITY } from '../utils/money';

interface QuantityStepperProps {
  value: number;
  onChange: (value: number) => void;
  /** Nome do item, para o leitor de tela. */
  label: string;
}

/** − 2 + com alvos de 48 px. Ajustável pelo leitor de tela (deslizar para cima/baixo). */
export default function QuantityStepper({ value, onChange, label }: QuantityStepperProps) {
  const set = (next: number) => onChange(Math.min(MAX_QUANTITY, Math.max(1, next)));

  return (
    <View
      style={styles.row}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={`Quantidade de ${label}`}
      accessibilityValue={{ min: 1, max: MAX_QUANTITY, now: value, text: `${value}` }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(event) => set(value + (event.nativeEvent.actionName === 'increment' ? 1 : -1))}
    >
      <StepButton icon="minus" disabled={value <= 1} onPress={() => set(value - 1)} />
      <Text className="min-w-12 text-center text-2xl font-bold text-paper-white">{value}</Text>
      <StepButton icon="plus" disabled={value >= MAX_QUANTITY} onPress={() => set(value + 1)} />
    </View>
  );
}

function StepButton({ icon, disabled, onPress }: { icon: 'minus' | 'plus'; disabled: boolean; onPress: () => void }) {
  return (
    <Tappable
      onPress={onPress}
      disabled={disabled}
      importantForAccessibility="no"
      style={[styles.button, disabled && styles.disabled]}
      pressedStyle={styles.pressed}
    >
      <MaterialCommunityIcons name={icon} size={22} color={colors.paperWhite} />
    </Tappable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12 },
  button: {
    width: MIN_TOUCH,
    height: MIN_TOUCH,
    borderRadius: MIN_TOUCH / 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.aisleGray,
  },
  pressed: { backgroundColor: colors.liftedGray },
  disabled: { opacity: 0.35 },
});
