import React, { type ReactNode } from 'react';
import { HStack } from './ui/hstack';
import { VStack } from './ui/vstack';
import { Text } from './ui/text';
import { Pressable } from './ui/pressable';
import { Progress, ProgressFilledTrack } from './ui/progress';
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
      className={`mb-3 items-start rounded-2xl ${
        isActive ? 'border-2 border-aisle-cyan bg-aisle-gray' : 'bg-cart-shell'
      }`}
    >
      <Pressable
        onPress={onPress}
        onLongPress={onLongPress}
        delayLongPress={200}
        disabled={isActive}
        accessibilityRole="button"
        accessibilityLabel={`${list.name}, ${summary}`}
        accessibilityHint={onLongPress ? 'Toque e segure para mudar a ordem' : undefined}
        className={`flex-1 rounded-2xl p-4 ${action ? 'pr-0' : ''} data-[active=true]:bg-aisle-gray`}
      >
        <VStack className="gap-3">
          <Text numberOfLines={2} className="text-lg font-medium text-paper-white">
            {list.name}
          </Text>

          {total > 0 ? (
            <VStack className="gap-1">
              <Progress value={progress} className="h-1 bg-aisle-gray" accessibilityElementsHidden>
                <ProgressFilledTrack className={done ? 'bg-receipt-green' : 'bg-aisle-cyan'} />
              </Progress>
              <HStack className="items-center justify-between">
                <Text className="text-xs text-muted-label">{done ? 'Tudo comprado' : `${progress}% concluído`}</Text>
                <Text className="text-xs text-muted-label">
                  {checked}/{total} itens
                </Text>
              </HStack>
            </VStack>
          ) : (
            <Text className="text-xs text-muted-label">Nenhum item ainda</Text>
          )}
        </VStack>
      </Pressable>
      {action}
    </HStack>
  );
}
