import React from 'react';
import { StyleSheet, TextInput } from 'react-native';
import { Box, HStack, Icon, Text, VStack } from 'native-base';
import { MaterialCommunityIcons } from '@expo/vector-icons';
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
    <HStack
      justifyContent="space-between"
      alignItems="center"
      w="full"
      px={4}
      py={3}
      bg="gray.700"
      borderRadius="lg"
    >
      <HStack space={3} alignItems="center" flexShrink={1}>
        <Icon as={MaterialCommunityIcons} name="wallet" size="md" color="green.300" accessibilityElementsHidden />
        <VStack flexShrink={1}>
          <Text color="gray.400" fontSize="xs" fontWeight="bold" importantForAccessibility="no">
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
              color={diff < 0 ? 'red.400' : 'green.400'}
              fontSize="xs"
              mt={1}
              accessibilityLiveRegion="polite"
            >
              {diff < 0 ? `Falta ${formatBRL(-diff)}` : `Sobra ${formatBRL(diff)}`}
            </Text>
          )}
          {error && (
            <Text color="red.400" fontSize="xs" mt={1} accessibilityLiveRegion="polite">
              {error}
            </Text>
          )}
        </VStack>
      </HStack>

      <Box
        alignItems="flex-end"
        accessible
        accessibilityLabel={`Total dos itens marcados: ${formatBRL(totalCents)}`}
      >
        <Text color="gray.400" fontSize="xs" fontWeight="bold">
          TOTAL
        </Text>
        <Text color="green.300" fontSize="lg" fontWeight="bold" style={styles.figure}>
          {formatBRL(totalCents)}
        </Text>
      </Box>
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
