import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { colors } from '../theme';
import { formatPriceInput, parsePrice } from '../utils/money';

interface PriceProps {
  value: number | null;
  /** Nome lido pelo leitor de tela, ex.: "Preço de Arroz". */
  label: string;
  /** Chamado uma vez, quando a pessoa termina de editar. */
  onCommit: (value: number | null) => void;
  muted?: boolean;
}

/** Campo de preço em reais. Grava ao terminar a edição, não a cada tecla. */
export default function Price({ value, label, onCommit, muted = false }: PriceProps) {
  const [text, setText] = useState(formatPriceInput(value));
  const editing = useRef(false);

  // Atualizações de outras pessoas aparecem, mas não atropelam a digitação.
  useEffect(() => {
    if (!editing.current) setText(formatPriceInput(value));
  }, [value]);

  const commit = () => {
    editing.current = false;
    const next = parsePrice(text);
    setText(formatPriceInput(next));
    if (next !== value) onCommit(next);
  };

  return (
    <View style={styles.field}>
      <Text style={[styles.prefix, muted && styles.muted]} accessibilityElementsHidden importantForAccessibility="no">
        R$
      </Text>
      <TextInput
        style={[styles.input, muted && styles.muted]}
        value={text}
        onChangeText={setText}
        onFocus={() => {
          editing.current = true;
        }}
        onBlur={commit}
        onSubmitEditing={commit}
        keyboardType="decimal-pad"
        returnKeyType="done"
        placeholder="0,00"
        placeholderTextColor={colors.mutedLabel}
        selectTextOnFocus
        maxLength={9}
        accessibilityLabel={label}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 44,
    minWidth: 92,
    paddingHorizontal: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.liftedGray,
    backgroundColor: colors.cartShell,
  },
  prefix: {
    color: colors.mutedLabel,
    fontSize: 12,
    marginRight: 4,
  },
  input: {
    flex: 1,
    minWidth: 52,
    color: colors.paperWhite,
    fontSize: 16,
    textAlign: 'right',
    fontVariant: ['tabular-nums'],
    paddingVertical: 0,
  },
  muted: {
    color: colors.mutedLabel,
  },
});
