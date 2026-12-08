import React from 'react';
import { ActivityIndicator, Image } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { HStack } from './ui/hstack';
import { VStack } from './ui/vstack';
import { Text } from './ui/text';
import { Pressable } from './ui/pressable';
import Checkbox from './Checkbox';
import Price from './Price';
import SwipeToToggle from './SwipeToToggle';
import { colors } from '../theme';
import { formatBRL, itemQuantity, itemTotalCents, parsePrice } from '../utils/money';
import type { ListItem } from '../types';

interface ItemRowProps {
  item: ListItem;
  isActive: boolean;
  drag: () => void;
  onToggle: (selected: boolean) => void;
  onToggleMissing: (missing: boolean) => void;
  onEdit: () => void;
  onPrice: (price: number | null) => void;
  /** Abre o ajuste de quantidade. */
  onQuantity: () => void;
  /** Foto sendo enviada para este item. */
  uploadingPhoto?: boolean;
  onTakePhoto: () => void;
  onOpenPhoto: () => void;
}

/**
 * Linha de item. Deslizar para a esquerda marca "em falta" (ou desfaz); o mesmo comando
 * existe no modal de edição e como ação de acessibilidade, porque gesto não é descobrível.
 */
export default function ItemRow({
  item,
  isActive,
  drag,
  onToggle,
  onToggleMissing,
  onEdit,
  onPrice,
  onQuantity,
  uploadingPhoto = false,
  onTakePhoto,
  onOpenPhoto,
}: ItemRowProps) {
  const checked = !!item.selected;
  const missing = !!item.missing;
  const quantity = itemQuantity(item);
  const hasPrice = parsePrice(item.price) !== null;

  const rowClass = isActive
    ? 'border border-aisle-cyan bg-lifted-gray'
    : missing
      ? 'border border-shelf-amber/30 bg-shelf-amber/10'
      : checked
        ? 'bg-cart-shell'
        : 'bg-aisle-gray';

  return (
    <SwipeToToggle
      enabled={!isActive && !checked}
      undo={missing}
      label="Em falta"
      undoLabel="Voltar à lista"
      onCommit={() => onToggleMissing(!missing)}
    >
      <HStack className={`items-center rounded-lg py-1 pl-1 pr-2 ${rowClass}`}>
        <Checkbox checked={checked} onChange={onToggle} label={item.name} />

        <Pressable
          onPress={onQuantity}
          accessibilityRole="button"
          accessibilityLabel={`Quantidade de ${item.name}: ${quantity}`}
          accessibilityHint="Toque para mudar a quantidade"
          className="h-12 min-w-10 items-center justify-center rounded-md px-1 data-[active=true]:bg-cart-shell"
        >
          <Text
            className={`text-sm font-bold ${
              quantity > 1 ? (checked ? 'text-muted-label' : 'text-aisle-cyan') : 'text-muted-label'
            }`}
          >
            {quantity}×
          </Text>
        </Pressable>

        <Pressable
          onPress={onEdit}
          onLongPress={drag}
          delayLongPress={250}
          accessibilityRole="button"
          accessibilityLabel={`Editar ${item.name}${missing ? ', em falta' : ''}`}
          accessibilityHint="Toque e segure para mudar a ordem. Deslize para a esquerda para marcar em falta"
          accessibilityActions={[{ name: 'toggleMissing', label: missing ? 'Voltar à lista' : 'Marcar em falta' }]}
          onAccessibilityAction={(event) => {
            if (event.nativeEvent.actionName === 'toggleMissing') onToggleMissing(!missing);
          }}
          className="min-h-12 flex-1 justify-center pr-1"
        >
          <VStack>
            <Text
              numberOfLines={2}
              className={`text-base ${
                checked ? 'text-muted-label line-through' : missing ? 'text-soft-text' : 'text-paper-white'
              }`}
            >
              {item.name}
            </Text>
            {quantity > 1 && hasPrice && !missing && (
              <Text className="text-xs text-muted-label">{formatBRL(itemTotalCents(item))} no total</Text>
            )}
            {missing && (
              <HStack className="items-center gap-1">
                <MaterialCommunityIcons name="store-remove-outline" size={13} color={colors.shelfAmber} />
                <Text className="text-xs font-medium text-shelf-amber">Em falta</Text>
              </HStack>
            )}
          </VStack>
        </Pressable>

        {uploadingPhoto ? (
          <HStack
            className="h-12 w-12 items-center justify-center"
            accessibilityLabel={`Enviando foto de ${item.name}`}
            accessibilityLiveRegion="polite"
          >
            <ActivityIndicator color={colors.softText} />
          </HStack>
        ) : item.photoUrl ? (
          <Pressable
            onPress={onOpenPhoto}
            accessibilityRole="imagebutton"
            accessibilityLabel={`Ver foto de ${item.name}`}
            className="h-12 w-12 items-center justify-center rounded-md data-[active=true]:opacity-70"
          >
            <Image
              source={{ uri: item.photoUrl }}
              style={{ width: 40, height: 40, borderRadius: 6, backgroundColor: colors.cartShell }}
              resizeMode="cover"
            />
          </Pressable>
        ) : (
          <Pressable
            onPress={onTakePhoto}
            accessibilityRole="button"
            accessibilityLabel={`Tirar foto de ${item.name}`}
            className="h-12 w-12 items-center justify-center rounded-full data-[active=true]:bg-cart-shell"
          >
            <MaterialCommunityIcons name="camera-outline" size={22} color={colors.mutedLabel} />
          </Pressable>
        )}

        <Price
          value={parsePrice(item.price)}
          label={`Preço de ${item.name}`}
          muted={checked || missing}
          onCommit={onPrice}
        />
      </HStack>
    </SwipeToToggle>
  );
}
