import React, { type ComponentProps, useMemo, useState } from 'react';
import { View } from 'react-native';
import ReorderableList, {
  type ReorderableListRenderItem,
  useIsActive,
  useReorderableDrag,
} from 'react-native-reorderable-list';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Box } from '../components/ui/box';
import { VStack } from '../components/ui/vstack';
import { Text } from '../components/ui/text';
import { Pressable } from '../components/ui/pressable';
import { Spinner } from '../components/ui/spinner';
import Screen from '../components/Screen';
import ScreenHeader from '../components/ScreenHeader';
import IconAction from '../components/IconAction';
import AppButton from '../components/AppButton';
import Balance from '../components/Balance';
import ItemRow from '../components/ItemRow';
import AddItemsModal from '../components/AddItemsModal';
import EditItemModal from '../components/EditItemModal';
import PhotoViewer from '../components/PhotoViewer';
import QuantityModal from '../components/QuantityModal';
import useList from '../hooks/useList';
import useItemPhoto from '../hooks/useItemPhoto';
import useReorderableData from '../hooks/useReorderableData';
import { removeItemPhoto } from '../services/supabase';
import { colors } from '../theme';
import { itemQuantity, itemTotalCents } from '../utils/money';
import type { ListItem, RootStackScreenProps } from '../types';

/** Linha dentro da lista reordenável: pega o arraste e o estado ativo da célula. */
function ReorderableItemRow(props: Omit<ComponentProps<typeof ItemRow>, 'drag' | 'isActive'>) {
  const drag = useReorderableDrag();
  const isActive = useIsActive();
  return <ItemRow {...props} drag={drag} isActive={isActive} />;
}

export default function ListScreen({ route, navigation }: RootStackScreenProps<'ListScreen'>) {
  const { listId, listName } = route.params;
  const insets = useSafeAreaInsets();
  const { items, loading, missing, loadError, saveError, dismissSaveError, updateItem, addItems, removeItem, reorder } =
    useList(listId);

  const [addOpen, setAddOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<{
    id: string;
    name: string;
    missing: boolean;
    quantity: number;
  } | null>(null);
  const [quantityItemId, setQuantityItemId] = useState<string | null>(null);
  const quantityItem = items.find((item) => item.id === quantityItemId) ?? null;
  const { uploadingId, takePhoto, removePhoto } = useItemPhoto(listId, updateItem);
  const [viewingPhotoId, setViewingPhotoId] = useState<string | null>(null);
  const viewingItem = items.find((item) => item.id === viewingPhotoId) ?? null;

  const totalCents = useMemo(
    () => items.filter((item) => item.selected).reduce((acc, item) => acc + itemTotalCents(item), 0),
    [items],
  );
  const checkedCount = items.filter((item) => item.selected).length;
  const missingCount = items.filter((item) => item.missing && !item.selected).length;

  // Ordem de leitura no mercado: o que falta pegar, o que não tinha na loja, o que já está no carrinho.
  const displayItems = useMemo(() => {
    const pending = items.filter((item) => !item.selected && !item.missing);
    const missing = items.filter((item) => !item.selected && item.missing);
    const inCart = items.filter((item) => item.selected);
    return [...pending, ...missing, ...inCart];
  }, [items]);
  const firstMissingId = displayItems.find((item) => item.missing && !item.selected)?.id;
  const firstCheckedId = displayItems.find((item) => item.selected)?.id;

  const { data, listProps } = useReorderableData(displayItems, (next) => reorder(next.map((item) => item.id)));

  // Achou o item depois de marcar em falta: entra no carrinho e deixa de estar em falta.
  const toggleItem = (id: string, selected: boolean) =>
    updateItem(id, selected ? { selected, missing: false } : { selected });

  const toggleMissing = (id: string, missing: boolean) =>
    updateItem(id, missing ? { missing, selected: false } : { missing });

  const openNewItem = () => setAddOpen(true);

  const openEditItem = (item: ListItem) =>
    setEditingItem({
      id: item.id,
      name: item.name,
      missing: !!item.missing && !item.selected,
      quantity: itemQuantity(item),
    });

  const handleSaveItem = (id: string, changes: { name: string; quantity: number }) => {
    updateItem(id, changes);
    setEditingItem(null);
  };

  const handleRemoveItem = async (id: string) => {
    const photoPath = items.find((item) => item.id === id)?.photoPath;
    setEditingItem(null);
    if (await removeItem(id)) removeItemPhoto(photoPath);
  };

  const groupHeader = (label: string, count: number, isFirstRow: boolean) => (
    <Text accessibilityRole="header" className={`mb-2 text-xs font-bold text-muted-label ${isFirstRow ? '' : 'mt-4'}`}>
      {label} · {count}
    </Text>
  );

  const renderItem: ReorderableListRenderItem<ListItem> = ({ item }) => {
    const isFirstRow = item.id === data[0]?.id;
    return (
      <View>
        {item.id === firstMissingId && groupHeader('EM FALTA', missingCount, isFirstRow)}
        {item.id === firstCheckedId && groupHeader('NO CARRINHO', checkedCount, isFirstRow)}
        <ReorderableItemRow
          item={item}
          onToggle={(value) => toggleItem(item.id, value)}
          onToggleMissing={(value) => toggleMissing(item.id, value)}
          onEdit={() => openEditItem(item)}
          onPrice={(price) => updateItem(item.id, { price })}
          onQuantity={() => setQuantityItemId(item.id)}
          uploadingPhoto={uploadingId === item.id}
          onTakePhoto={() => takePhoto(item)}
          onOpenPhoto={() => setViewingPhotoId(item.id)}
        />
      </View>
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
      <ReorderableList
        data={data}
        keyExtractor={(item) => `item-${item.id}`}
        renderItem={renderItem}
        {...listProps}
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
          titleClassName="text-[28px] leading-9 font-extrabold"
          onBack={() => navigation.goBack()}
          right={
            <IconAction
              icon="plus"
              label="Adicionar item"
              size={32}
              variant="primary"
              onPress={openNewItem}
              className="-mr-2"
            />
          }
        />
        {items.length > 0 && (
          <Text className="-mt-3 mb-3 text-xs text-muted-label" accessibilityLiveRegion="polite">
            {checkedCount} de {items.length} itens no carrinho
            {missingCount > 0 ? ` · ${missingCount} em falta` : ''}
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

      <Box className="w-full rounded-t-2xl bg-cart-shell px-5 pt-4" style={{ paddingBottom: 16 + insets.bottom }}>
        <Balance totalCents={totalCents} listId={listId} ready={!loading} />
      </Box>

      <AddItemsModal
        isOpen={addOpen}
        onClose={() => setAddOpen(false)}
        items={items}
        onAdd={addItems}
        onRemove={removeItem}
      />

      <EditItemModal
        item={editingItem}
        onClose={() => setEditingItem(null)}
        onSave={handleSaveItem}
        onRemove={handleRemoveItem}
        onToggleMissing={(id, value) => {
          toggleMissing(id, value);
          setEditingItem(null);
        }}
      />

      <QuantityModal
        item={quantityItem}
        onClose={() => setQuantityItemId(null)}
        onSave={(id, quantity) => {
          updateItem(id, { quantity });
          setQuantityItemId(null);
        }}
      />

      <PhotoViewer
        item={viewingItem}
        onClose={() => setViewingPhotoId(null)}
        onRetake={(item) => {
          // Fecha antes de abrir a câmera para não empilhar telas.
          setViewingPhotoId(null);
          takePhoto(item);
        }}
        onRemove={(item) => {
          setViewingPhotoId(null);
          removePhoto(item);
        }}
      />
    </Screen>
  );
}
