import React, { useEffect, useRef, useState } from 'react';
import { Keyboard, StyleSheet, Text, TextInput, View } from 'react-native';
import { colors } from '../theme';
import { formatPriceInput, parsePrice } from '../utils/money';

const SAVE_DELAY_MS = 800;

interface PriceProps {
  value: number | null;
  /** Nome lido pelo leitor de tela, ex.: "Preço de Arroz". */
  label: string;
  /** Chamado quando o valor muda: 800 ms após a última tecla e ao terminar a edição. */
  onCommit: (value: number | null) => void;
  muted?: boolean;
}

/** Campo de preço em reais. Salva enquanto a pessoa digita (com atraso) e formata ao terminar. */
export default function Price({ value, label, onCommit, muted = false }: PriceProps) {
  const [text, setText] = useState(formatPriceInput(value));
  const inputRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const editing = useRef(false);
  const latestText = useRef(text);
  const lastSaved = useRef(value);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onCommitRef = useRef(onCommit);
  onCommitRef.current = onCommit;

  const save = (raw: string) => {
    if (timer.current) {
      clearTimeout(timer.current);
      timer.current = null;
    }
    const next = parsePrice(raw);
    if (next !== lastSaved.current) {
      lastSaved.current = next;
      onCommitRef.current(next);
    }
    return next;
  };

  // Atualizações de outras pessoas aparecem, mas não atropelam a digitação.
  useEffect(() => {
    lastSaved.current = value;
    if (!editing.current) setText(formatPriceInput(value));
  }, [value]);

  // No Android, fechar o teclado (voltar ou tocar fora) não tira o foco do campo.
  // Forçamos o blur para o valor ser formatado e salvo.
  useEffect(() => {
    const subscription = Keyboard.addListener('keyboardDidHide', () => {
      if (inputRef.current?.isFocused()) inputRef.current.blur();
    });
    return () => {
      subscription.remove();
      // Saiu da tela com uma alteração pendente: salva antes de desmontar.
      if (timer.current) save(latestText.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleChange = (next: string) => {
    setText(next);
    latestText.current = next;
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => save(latestText.current), SAVE_DELAY_MS);
  };

  const finishEditing = () => {
    editing.current = false;
    const next = save(latestText.current);
    const formatted = formatPriceInput(next);
    latestText.current = formatted;
    setText(formatted);
  };

  return (
    <View style={styles.field}>
      <Text style={[styles.prefix, muted && styles.muted]} accessibilityElementsHidden importantForAccessibility="no">
        R$
      </Text>
      <TextInput
        ref={inputRef}
        style={[styles.input, muted && styles.muted]}
        value={text}
        onChangeText={handleChange}
        onFocus={() => {
          editing.current = true;
        }}
        onBlur={finishEditing}
        onSubmitEditing={finishEditing}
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
