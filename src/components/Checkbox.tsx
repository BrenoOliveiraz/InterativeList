import React from 'react';
import { StyleSheet, View } from 'react-native';
import Tappable from './Tappable';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, MIN_TOUCH } from '../theme';

interface CheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  /** Nome lido pelo leitor de tela, ex.: o nome do item. */
  label: string;
}

/** Caixa de 24 px dentro de uma área de toque de 48 × 48. */
export default function Checkbox({ checked, onChange, label }: CheckboxProps) {
  return (
    <Tappable
      onPress={() => onChange(!checked)}
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      accessibilityLabel={label}
      style={styles.hitArea}
      pressedStyle={styles.pressed}
    >
      <View style={[styles.box, checked ? styles.boxOn : styles.boxOff]}>
        {checked && <MaterialCommunityIcons name="check-bold" size={16} color={colors.nightInk} />}
      </View>
    </Tappable>
  );
}

const styles = StyleSheet.create({
  hitArea: {
    width: MIN_TOUCH,
    height: MIN_TOUCH,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.7,
  },
  box: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxOff: {
    borderColor: colors.softText,
  },
  boxOn: {
    backgroundColor: colors.receiptGreen,
    borderColor: colors.receiptGreen,
  },
});
