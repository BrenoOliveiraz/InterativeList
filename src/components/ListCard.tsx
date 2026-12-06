import React, { type ReactNode } from 'react';
import { HStack, Pressable, Progress, Text, VStack } from 'native-base';
import type { ShoppingList } from '../types';

interface ListCardProps {
  list: ShoppingList;
  onPress: () => void;
  onLongPress?: () => void;
  isActive?: boolean;
  /** Ação à direita (menu, sair da lista…). */
  action?: ReactNode;
}

export default function ListCard({ list, onPress, onLongPress, isActive = false, action }: ListCardProps) {
  const total = list.items?.length ?? 0;
  const checked = list.items?.filter((item) => item.selected).length ?? 0;
  const progress = total > 0 ? Math.round((checked / total) * 100) : 0;
  const done = total > 0 && checked === total;

  const summary = total === 0 ? 'lista vazia' : `${checked} de ${total} itens comprados`;

  return (
    <HStack
      bg={isActive ? 'gray.700' : 'gray.800'}
      borderRadius="2xl"
      borderWidth={isActive ? 2 : 0}
      borderColor="cyan.400"
      mb={3}
      alignItems="flex-start"
    >
      <Pressable
        flex={1}
        p={4}
        pr={action ? 0 : 4}
        onPress={onPress}
        onLongPress={onLongPress}
        delayLongPress={200}
        disabled={isActive}
        borderRadius="2xl"
        _pressed={{ bg: 'gray.700' }}
        accessibilityRole="button"
        accessibilityLabel={`${list.name}, ${summary}`}
        accessibilityHint={onLongPress ? 'Toque e segure para mudar a ordem' : undefined}
      >
        <VStack space={3}>
          <Text fontSize="lg" color="white" fontWeight="medium" numberOfLines={2}>
            {list.name}
          </Text>

          {total > 0 ? (
            <VStack space={1}>
              <Progress
                value={progress}
                colorScheme={done ? 'green' : 'cyan'}
                bg="gray.700"
                size="xs"
                borderRadius="full"
                accessibilityElementsHidden
              />
              <HStack justifyContent="space-between" alignItems="center">
                <Text fontSize="xs" color="gray.400">
                  {done ? 'Tudo comprado' : `${progress}% concluído`}
                </Text>
                <Text fontSize="xs" color="gray.400">
                  {checked}/{total} itens
                </Text>
              </HStack>
            </VStack>
          ) : (
            <Text fontSize="xs" color="gray.400">Nenhum item ainda</Text>
          )}
        </VStack>
      </Pressable>
      {action}
    </HStack>
  );
}
