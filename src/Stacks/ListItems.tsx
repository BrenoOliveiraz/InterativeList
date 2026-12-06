import React, { useMemo, useState } from 'react';
import { View } from 'react-native';
import DraggableFlatList, { type RenderItemParams } from 'react-native-draggable-flatlist';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Box } from '../components/ui/box';
import { HStack } from '../components/ui/hstack';
import { VStack } from '../components/ui/vstack';
import { Text } from '../components/ui/text';
import { Pressable } from '../components/ui/pressable';
import { Spinner } from '../components/ui/spinner';
import Screen from '../components/Screen';
import ScreenHeader from '../components/ScreenHeader';
import IconAction from '../components/IconAction';
import AppButton from '../components/AppButton';
import Price from '../components/Price';
import Balance from '../components/Balance';
import Checkbox from '../components/Checkbox';
import AddItemModal from '../components/ModalItemNovo';
import useList from '../hooks/useList';
import { colors } from '../theme';
import { parsePrice, toCents } from '../utils/money';
import type { ListItem, RootStackScreenProps } from '../types';

export default function ListScreen({ route, navigation }: RootStackScreenProps<'ListScreen'>) {
  const { listId, listName } = route.params;
  const insets = useSafeAreaInsets();
  const { items, loading, missing, loadError, saveError, dismissSaveError, updateItem, addItem, removeItem, reorder } =
    useList(listId);

  const [modalVisible, setModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState<{ id: string; name: string } | null>(null);

  const totalCents = useMemo(
    () => items.filter((item) => item.selected).reduce((acc, item) => acc + toCents(item.price), 0),
    [items],
  );
  const checkedCount = items.filter((item) => item.selected).length;

  const openNewItem = () => {
    setEditingItem(null);
    setModalVisible(true);
  };

  const openEditItem = (item: ListItem) => {
    setEditingItem({ id: item.id, name: item.name });
    setModalVisible(true);
  };

  const closeModal = () => {
    setModalVisible(false);
    setEditingItem(null);
  };

  const handleSaveItem = (name: string) => {
    if (editingItem) updateItem(editingItem.id, { name });
    else addItem(name);
    closeModal();
  };

  const handleRemoveItem = (id: string) => {
    removeItem(id);
    closeModal();
  };

  const renderItem = ({ item, drag, isActive }: RenderItemParams<ListItem>) => {
    const checked = !!item.selected;
    return (
      <HStack
        className={`mb-2 items-center rounded-lg py-1 pl-1 pr-2 ${
          isActive ? 'border-2 border-aisle-cyan bg-lifted-gray' : checked ? 'bg-cart-shell' : 'bg-aisle-gray'
        }`}
      >
        <Checkbox
          checked={checked}
          onChange={(value) => updateItem(item.id, { selected: value })}
          label={item.name}
        />

        <Pressable
          onPress={() => openEditItem(item)}
          onLongPress={drag}
          delayLongPress={200}
          disabled={isActive}
          accessibilityRole="button"
          accessibilityLabel={`Editar ${item.name}`}
          accessibilityHint="Toque e segure para mudar a ordem"
          className="min-h-12 flex-1 justify-center px-1"
        >
          <Text
            numberOfLines={2}
            className={`text-base ${checked ? 'text-muted-label line-through' : 'text-paper-white'}`}
          >
            {item.name}
          </Text>
        </Pressable>

        <Price
          value={parsePrice(item.price)}
          label={`Preço de ${item.name}`}
          muted={checked}
          onCommit={(price) => updateItem(item.id, { price })}
        />
      </HStack>
    );
  };

  const body = () => {
    if (loading) {
      return (
        <VStack className="flex-1 items-center justify-center">
          <Spinner size="large" color={colors.aisleCyan} accessibilityLabel="Carregando itens" />
        </VStack>
      );
    }

    if (loadError || missing) {
      return (
        <VStack className="flex-1 items-center justify-center gap-4 px-8">
          <Text className="text-center text-soft-text" accessibilityLiveRegion="polite">
            {missing ? 'Esta lista não existe mais ou você perdeu o acesso a ela.' : loadError}
          </Text>
          <AppButton variant="outline" onPress={() => navigation.goBack()}>
            Voltar às listas
          </AppButton>
        </VStack>
      );
    }

    if (items.length === 0) {
      return (
        <VStack className="flex-1 items-center justify-center gap-4 px-8">
          <Text className="text-center text-soft-text">
            A lista está vazia. Adicione o primeiro item e ele aparece para todo mundo que tem acesso.
          </Text>
          <AppButton onPress={openNewItem}>Adicionar item</AppButton>
        </VStack>
      );
    }

    return (
      <DraggableFlatList
        data={items}
        keyExtractor={(item) => `item-${item.id}`}
        renderItem={renderItem}
        onDragEnd={({ data }) => reorder(data.map((item) => item.id))}
        activationDistance={20}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 20 }}
      />
    );
  };

  return (
    <Screen padded={false} bottomInset={false}>
      <Box className="px-5">
        <ScreenHeader
          title={listName}
          titleClassName="text-aisle-cyan"
          onBack={() => navigation.goBack()}
          right={
            <IconAction
              icon="plus-circle"
              label="Adicionar item"
              size={32}
              color={colors.aisleCyan}
              onPress={openNewItem}
              className="-mr-2"
            />
          }
        />
        {items.length > 0 && (
          <Text className="-mt-3 mb-3 text-xs text-muted-label" accessibilityLiveRegion="polite">
            {checkedCount} de {items.length} itens no carrinho
          </Text>
        )}
      </Box>

      {saveError && (
        <Pressable
          onPress={dismissSaveError}
          accessibilityRole="alert"
          accessibilityHint="Toque para dispensar"
          className="mx-5 mb-3 rounded-lg border border-deficit-coral bg-cart-shell px-4 py-3"
        >
          <Text className="text-sm text-deficit-coral">{saveError}</Text>
        </Pressable>
      )}

      <View style={{ flex: 1 }}>{body()}</View>

      <Box className="w-full rounded-t-2xl bg-cart-shell px-5 pt-5" style={{ paddingBottom: 20 + insets.bottom }}>
        <Balance totalCents={totalCents} listId={listId} />
      </Box>

      <AddItemModal
        isOpen={modalVisible}
        onClose={closeModal}
        onSave={handleSaveItem}
        onRemove={handleRemoveItem}
        initialData={editingItem}
      />
    </Screen>
  );
}
