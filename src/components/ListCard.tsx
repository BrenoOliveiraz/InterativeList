import React, { type ReactNode, useEffect, useState } from 'react';
import { Pressable } from 'react-native';
import { HStack } from './ui/hstack';
import { VStack } from './ui/vstack';
import { Text } from './ui/text';
import { Progress, ProgressFilledTrack } from './ui/progress';
import type { ShoppingList } from '../types';

interface ListCardProps {
  list: ShoppingList;
  onPress: () => void;
  onLongPress?: () => void;
  isActive?: boolean;
  /** Ação à direita (menu, sair da lista…). */
  action?: ReactNode;
  /** Logo depois do nome (ex.: a pasta de participantes). */
  accessory?: ReactNode;
}

export default function ListCard({ list, onPress, onLongPress, isActive = false, action, accessory }: ListCardProps) {
  const total = list.items?.length ?? 0;
  const checked = list.items?.filter((item) => item.selected).length ?? 0;
  const progress = total > 0 ? Math.round((checked / total) * 100) : 0;
  const done = total > 0 && checked === total;

  const summary = total === 0 ? 'lista vazia' : `${checked} de ${total} itens comprados`;

  // Estado de toque próprio: quando o toque longo vira arrasto, o gesto da lista assume
  // e o "soltar" pode não chegar ao Pressable. Zerar ao começar o arrasto evita que o card
  // continue destacado depois de solto.
  const [pressed, setPressed] = useState(false);
  useEffect(() => {
    if (isActive) setPressed(false);
  }, [isActive]);

  const surface = isActive
    ? 'border-aisle-cyan bg-aisle-gray'
    : pressed
      ? 'border-transparent bg-aisle-gray'
      : 'border-transparent bg-cart-shell';

  return (
    <HStack className={`mb-3 items-start rounded-2xl border-2 ${surface}`}>
      <Pressable
        onPress={onPress}
        onLongPress={onLongPress}
        delayLongPress={250}
        onPressIn={() => setPressed(true)}
        onPressOut={() => setPressed(false)}
        accessibilityRole="button"
        accessibilityLabel={`${list.name}, ${summary}`}
        accessibilityHint={onLongPress ? 'Toque e segure para mudar a ordem' : undefined}
        style={{
          flex: 1,
          borderRadius: 16,
          padding: 14,
          paddingRight: action ? 0 : 14,
        }}
      >
        <VStack className="gap-3">
          <HStack className="min-h-11 items-center gap-3">
            {/* shrink, e não flex-1: a pasta fica colada logo depois do nome, sem ir para a ponta. */}
            <Text numberOfLines={2} className="shrink text-lg font-medium text-paper-white">
              {list.name}
            </Text>
            {accessory}
          </HStack>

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
