import React, { useEffect, useRef, useState } from 'react';
import { Keyboard, StyleSheet, TextInput, View } from 'react-native';
import Animated, { Easing, FadeIn, FadeOut, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { HStack } from './ui/hstack';
import { VStack } from './ui/vstack';
import { Text } from './ui/text';
import { Pressable } from './ui/pressable';
import useSaldo from '../hooks/useSaldo';
import { colors } from '../theme';
import { formatBRL } from '../utils/money';

interface BalanceProps {
  /** Soma, em centavos, dos itens marcados. */
  totalCents: number;
  listId: string;
  /** Falso enquanto os itens carregam: evita mostrar a variação da carga inicial. */
  ready: boolean;
}

const DELTA_VISIBLE_MS = 1600;

/**
 * Painel de dinheiro no rodapé da lista. O número principal é o que sobra (ou falta):
 * é ele que muda quando um item é marcado. Uma barra mostra quanto do saldo já está no
 * carrinho, e cada marcação mostra por um instante quanto saiu ou voltou.
 */
export default function Balance({ totalCents, listId, ready }: BalanceProps) {
  const { saldoCents, error, onChangeText, flush } = useSaldo(listId);
  const [editing, setEditing] = useState(false);
  const inputRef = useRef<React.ComponentRef<typeof TextInput>>(null);

  const hasSaldo = saldoCents > 0;
  const remaining = saldoCents - totalCents;
  const over = hasSaldo && remaining < 0;

  // ─── Variação a cada marcação ("−R$ 10,00") ────────────────────────────────
  const [delta, setDelta] = useState<{ key: number; cents: number } | null>(null);
  const previousTotal = useRef<number | null>(null);

  useEffect(() => {
    if (!ready) return;
    if (previousTotal.current !== null && totalCents !== previousTotal.current) {
      // Dinheiro que sai do saldo quando o total sobe: mostrado como negativo.
      setDelta({ key: Date.now(), cents: previousTotal.current - totalCents });
    }
    previousTotal.current = totalCents;
  }, [totalCents, ready]);

  useEffect(() => {
    if (!delta) return;
    const timeout = setTimeout(() => setDelta(null), DELTA_VISIBLE_MS);
    return () => clearTimeout(timeout);
  }, [delta]);

  // ─── Barra de consumo do saldo ─────────────────────────────────────────────
  const ratio = hasSaldo ? Math.min(totalCents / saldoCents, 1) : 0;
  const fill = useSharedValue(ratio);
  useEffect(() => {
    fill.value = withTiming(ratio, { duration: 350, easing: Easing.out(Easing.exp) });
  }, [ratio, fill]);
  const fillStyle = useAnimatedStyle(() => ({ width: `${fill.value * 100}%` }));

  // ─── Edição do saldo ───────────────────────────────────────────────────────
  useEffect(() => {
    // Android: fechar o teclado não tira o foco; força o blur para encerrar a edição.
    const subscription = Keyboard.addListener('keyboardDidHide', () => {
      if (inputRef.current?.isFocused()) inputRef.current.blur();
    });
    return () => subscription.remove();
  }, []);

  const finishEditing = () => {
    flush();
    setEditing(false);
  };

  const heroLabel = !hasSaldo ? 'NO CARRINHO' : over ? 'FALTA' : 'SOBRA';
  const heroCents = !hasSaldo ? totalCents : Math.abs(remaining);
  const heroColor = !hasSaldo ? 'text-balance-mint' : over ? 'text-deficit-coral' : 'text-surplus-green';
  const heroA11y = !hasSaldo
    ? `No carrinho: ${formatBRL(totalCents)}`
    : over
      ? `Falta ${formatBRL(-remaining)} para cobrir o carrinho`
      : `Sobra ${formatBRL(remaining)} do saldo`;

  return (
    <VStack className="gap-3">
      <HStack className="items-end justify-between gap-4">
        {/* Número principal: o que muda ao marcar itens */}
        <VStack className="shrink">
          <Text className="text-xs font-bold text-muted-label" importantForAccessibility="no">
            {heroLabel}
          </Text>
          <HStack className="items-center gap-2">
            <Text
              className={`text-3xl font-bold ${heroColor}`}
              style={styles.figure}
              accessibilityLabel={heroA11y}
              accessibilityLiveRegion="polite"
            >
              {formatBRL(heroCents)}
            </Text>
            {delta && (
              <Animated.View
                key={delta.key}
                entering={FadeIn.duration(150)}
                exiting={FadeOut.duration(400)}
                accessibilityElementsHidden
                importantForAccessibility="no-hide-descendants"
              >
                <Text
                  className={`text-sm font-bold ${delta.cents < 0 ? 'text-deficit-coral' : 'text-surplus-green'}`}
                  style={styles.figure}
                >
                  {delta.cents < 0 ? '−' : '+'}
                  {formatBRL(Math.abs(delta.cents))}
                </Text>
              </Animated.View>
            )}
          </HStack>
        </VStack>

        {/* Saldo: secundário, editável com um toque */}
        {editing ? (
          <VStack className="items-end">
            <Text className="text-xs font-bold text-muted-label" importantForAccessibility="no">
              SALDO
            </Text>
            <TextInput
              ref={inputRef}
              autoFocus
              keyboardType="number-pad"
              value={formatBRL(saldoCents)}
              onChangeText={onChangeText}
              onBlur={finishEditing}
              onSubmitEditing={finishEditing}
              returnKeyType="done"
              selectTextOnFocus
              accessibilityLabel="Saldo para esta compra"
              style={styles.saldoInput}
            />
          </VStack>
        ) : hasSaldo ? (
          <Pressable
            onPress={() => setEditing(true)}
            accessibilityRole="button"
            accessibilityLabel={`Saldo ${formatBRL(saldoCents)}. Toque para alterar`}
            className="min-h-12 items-end justify-center rounded-lg px-2 data-[active=true]:bg-aisle-gray"
          >
            <Text className="text-xs font-bold text-muted-label">SALDO</Text>
            <HStack className="items-center gap-1">
              <Text className="text-base text-paper-white" style={styles.figure}>
                {formatBRL(saldoCents)}
              </Text>
              <MaterialCommunityIcons name="pencil" size={14} color={colors.mutedLabel} />
            </HStack>
          </Pressable>
        ) : (
          <Pressable
            onPress={() => setEditing(true)}
            accessibilityRole="button"
            accessibilityHint="Informe quanto você tem para ver quanto sobra"
            className="min-h-12 flex-row items-center gap-2 rounded-xl border border-lifted-gray px-3 data-[active=true]:bg-aisle-gray"
          >
            <MaterialCommunityIcons name="wallet-outline" size={18} color={colors.aisleCyan} />
            <Text className="text-sm font-medium text-paper-white">Definir saldo</Text>
          </Pressable>
        )}
      </HStack>

      {hasSaldo && (
        <VStack className="gap-1">
          <View
            style={styles.track}
            accessibilityRole="progressbar"
            accessibilityLabel="Parte do saldo já no carrinho"
            accessibilityValue={{ min: 0, max: 100, now: Math.round(ratio * 100) }}
          >
            <Animated.View
              style={[styles.fill, { backgroundColor: over ? colors.deficitCoral : colors.receiptGreen }, fillStyle]}
            />
          </View>
          <HStack className="justify-between">
            <Text className="text-xs text-muted-label" style={styles.figure}>
              {formatBRL(totalCents)} no carrinho
            </Text>
            <Text className="text-xs text-muted-label" style={styles.figure}>
              {over ? 'acima do saldo' : `${Math.round(ratio * 100)}% do saldo`}
            </Text>
          </HStack>
        </VStack>
      )}

      {error && (
        <Text className="text-xs text-deficit-coral" accessibilityLiveRegion="polite">
          {error}
        </Text>
      )}
    </VStack>
  );
}

const styles = StyleSheet.create({
  figure: {
    fontVariant: ['tabular-nums'],
  },
  saldoInput: {
    color: colors.paperWhite,
    borderBottomWidth: 1,
    borderBottomColor: colors.aisleCyan,
    minWidth: 110,
    minHeight: 44,
    fontSize: 16,
    textAlign: 'right',
    fontVariant: ['tabular-nums'],
    paddingVertical: 4,
  },
  track: {
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.aisleGray,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 3,
  },
});
