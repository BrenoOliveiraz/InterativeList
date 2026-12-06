import React from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { HStack } from './ui/hstack';
import { VStack } from './ui/vstack';
import { Text } from './ui/text';
import useSaldo from '../hooks/useSaldo';
import { colors } from '../theme';
import { formatBRL } from '../utils/money';

interface BalanceProps {
  /** Soma, em centavos, dos itens marcados. */
  totalCents: number;
  listId: string;
}

export default function Balance({ totalCents, listId }: BalanceProps) {
  const { saldoCents, error, onChangeText, flush } = useSaldo(listId);
  const diff = saldoCents - totalCents;
  const hasSaldo = saldoCents > 0;

  return (
    <HStack className="w-full items-center justify-between rounded-lg bg-aisle-gray px-4 py-3">
      <HStack className="shrink items-center gap-3">
        <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <MaterialCommunityIcons name="wallet" size={24} color={colors.balanceMint} />
        </View>
        <VStack className="shrink">
          <Text className="text-xs font-bold text-muted-label" importantForAccessibility="no">
            MEU SALDO
          </Text>
          <TextInput
            keyboardType="number-pad"
            value={formatBRL(saldoCents)}
            onChangeText={onChangeText}
            onBlur={flush}
            accessibilityLabel="Meu saldo"
            accessibilityHint="Quanto você tem para esta compra"
            style={styles.saldoInput}
          />
          {hasSaldo && (
            <Text
              className={`mt-1 text-xs ${diff < 0 ? 'text-deficit-coral' : 'text-surplus-green'}`}
              accessibilityLiveRegion="polite"
            >
              {diff < 0 ? `Falta ${formatBRL(-diff)}` : `Sobra ${formatBRL(diff)}`}
            </Text>
          )}
          {error && (
            <Text className="mt-1 text-xs text-deficit-coral" accessibilityLiveRegion="polite">
              {error}
            </Text>
          )}
        </VStack>
      </HStack>

      <VStack
        className="items-end"
        accessible
        accessibilityLabel={`Total dos itens marcados: ${formatBRL(totalCents)}`}
      >
        <Text className="text-xs font-bold text-muted-label">TOTAL</Text>
        <Text className="text-lg font-bold text-balance-mint" style={styles.figure}>
          {formatBRL(totalCents)}
        </Text>
      </VStack>
    </HStack>
  );
}

const styles = StyleSheet.create({
  saldoInput: {
    color: colors.paperWhite,
    borderBottomWidth: 1,
    borderBottomColor: colors.receiptGreen,
    minWidth: 110,
    minHeight: 44,
    fontSize: 18,
    fontWeight: 'bold',
    fontVariant: ['tabular-nums'],
    paddingVertical: 4,
  },
  figure: {
    fontVariant: ['tabular-nums'],
  },
});
