import React, { useMemo, useState } from 'react';
import { LayoutAnimation, View } from 'react-native';
import DraggableFlatList, { type RenderItemParams } from 'react-native-draggable-flatlist';
import { useReducedMotion } from 'react-native-reanimated';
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
import useList from '../hooks/useList';
import useItemPhoto from '../hooks/useItemPhoto';
import { removeItemPhoto } from '../services/supabase';
import { colors } from '../theme';
import { toCents } from '../utils/money';
import type { ListItem, RootStackScreenProps } from '../types';

export default function ListScreen({ route, navigation }: RootStackScreenProps<'ListScreen'>) {
  const { listId, listName } = route.params;
  const insets = useSafeAreaInsets();
  const { items, loading, missing, loadError, saveError, dismissSaveError, updateItem, addItems, removeItem, reorder } =
    useList(listId);

  const [addOpen, setAddOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<{ id: string; name: string; missing: boolean } | null>(null);
  const { uploadingId, takePhoto, removePhoto } = useItemPhoto(listId, updateItem);
  const [viewingPhotoId, setViewingPhotoId] = useState<string | null>(null);
  const viewingItem = items.find((item) => item.id === viewingPhotoId) ?? null;

  const totalCents = useMemo(
    () => items.filter((item) => item.selected).reduce((acc, item) => acc + toCents(item.price), 0),
    [items],
  );
  const checkedCount = items.filter((item) => item.selected).length;
  const missingCount = items.filter((item) => item.missing && !item.selected).length;
  const reduceMotion = useReducedMotion();

  // Ordem de leitura no mercado: o que falta pegar, o que não tinha na loja, o que já está no carrinho.
  const displayItems = useMemo(() => {
    const pending = items.filter((item) => !item.selected && !item.missing);
    const missing = items.filter((item) => !item.selected && item.missing);
    const inCart = items.filter((item) => item.selected);
    return [...pending, ...missing, ...inCart];
  }, [items]);
  const firstMissingId = displayItems.find((item) => item.missing && !item.selected)?.id;
  const firstCheckedId = displayItems.find((item) => item.selected)?.id;

  const animateRegroup = () => {
    if (!reduceMotion) LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
  };

  // Achou o item depois de marcar em falta: entra no carrinho e deixa de estar em falta.
  const toggleItem = (id: string, selected: boolean) => {
    animateRegroup();
    updateItem(id, selected ? { selected, missing: false } : { selected });
  };

  const toggleMissing = (id: string, missing: boolean) => {
    animateRegroup();
    updateItem(id, missing ? { missing, selected: false } : { missing });
  };

  const openNewItem = () => setAddOpen(true);

  const openEditItem = (item: ListItem) =>
    setEditingItem({ id: item.id, name: item.name, missing: !!item.missing && !item.selected });

  const handleRenameItem = (id: string, name: string) => {
    updateItem(id, { name });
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

  const renderItem = ({ item, drag, isActive }: RenderItemParams<ListItem>) => {
    const isFirstRow = item.id === displayItems[0]?.id;
    return (
      <View>
        {item.id === firstMissingId && groupHeader('EM FALTA', missingCount, isFirstRow)}
        {item.id === firstCheckedId && groupHeader('NO CARRINHO', checkedCount, isFirstRow)}
        <ItemRow
          item={item}
          isActive={isActive}
          drag={drag}
          onToggle={(value) => toggleItem(item.id, value)}
          onToggleMissing={(value) => toggleMissing(item.id, value)}
          onEdit={() => openEditItem(item)}
          onPrice={(price) => updateItem(item.id, { price })}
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
      <DraggableFlatList
        data={displayItems}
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
        onRename={handleRenameItem}
        onRemove={handleRemoveItem}
        onToggleMissing={(id, value) => {
          toggleMissing(id, value);
          setEditingItem(null);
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
