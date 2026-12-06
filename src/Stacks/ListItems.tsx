import React, { useMemo, useState } from 'react';
import { Box, Button, HStack, Icon, IconButton, Pressable, Spinner, Text, VStack } from 'native-base';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import DraggableFlatList, { type RenderItemParams } from 'react-native-draggable-flatlist';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import Screen from '../components/Screen';
import ScreenHeader from '../components/ScreenHeader';
import Price from '../components/Price';
import Balance from '../components/Balance';
import Checkbox from '../components/Checkbox';
import AddItemModal from '../components/ModalItemNovo';
import useList from '../hooks/useList';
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
        alignItems="center"
        pl={1}
        pr={2}
        py={1}
        mb={2}
        borderRadius="lg"
        bg={isActive ? 'gray.600' : checked ? 'gray.800' : 'gray.700'}
        borderWidth={isActive ? 2 : 0}
        borderColor="cyan.400"
      >
        <Checkbox
          checked={checked}
          onChange={(value) => updateItem(item.id, { selected: value })}
          label={item.name}
        />

        <Pressable
          flex={1}
          minH={12}
          justifyContent="center"
          px={1}
          onPress={() => openEditItem(item)}
          onLongPress={drag}
          delayLongPress={200}
          disabled={isActive}
          accessibilityRole="button"
          accessibilityLabel={`Editar ${item.name}`}
          accessibilityHint="Toque e segure para mudar a ordem"
        >
          <Text
            fontSize="md"
            color={checked ? 'gray.400' : 'white'}
            strikeThrough={checked}
            numberOfLines={2}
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
      return <Spinner color="cyan.400" size="lg" flex={1} accessibilityLabel="Carregando itens" />;
    }

    if (loadError || missing) {
      return (
        <VStack flex={1} justifyContent="center" alignItems="center" px={8} space={4}>
          <Text color="gray.300" textAlign="center" accessibilityLiveRegion="polite">
            {missing ? 'Esta lista não existe mais ou você perdeu o acesso a ela.' : loadError}
          </Text>
          <Button variant="outline" borderColor="gray.600" h={12} onPress={() => navigation.goBack()}>
            <Text color="white">Voltar às listas</Text>
          </Button>
        </VStack>
      );
    }

    if (items.length === 0) {
      return (
        <VStack flex={1} justifyContent="center" alignItems="center" px={8} space={4}>
          <Text color="gray.300" textAlign="center">
            A lista está vazia. Adicione o primeiro item e ele aparece para todo mundo que tem acesso.
          </Text>
          <Button bg="cyan.400" _pressed={{ bg: 'cyan.500' }} h={12} px={6} onPress={openNewItem}>
            <Text color="gray.900" fontWeight="bold">Adicionar item</Text>
          </Button>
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
      <Box px={5}>
        <ScreenHeader
          title={listName}
          titleColor="cyan.400"
          onBack={() => navigation.goBack()}
          right={
            <IconButton
              onPress={openNewItem}
              accessibilityLabel="Adicionar item"
              variant="ghost"
              borderRadius="full"
              p={2}
              mr={-2}
              _pressed={{ bg: 'gray.800' }}
              icon={<Icon as={MaterialCommunityIcons} name="plus-circle" size="2xl" color="cyan.400" />}
            />
          }
        />
        {items.length > 0 && (
          <Text color="gray.400" fontSize="xs" mt={-3} mb={3} accessibilityLiveRegion="polite">
            {checkedCount} de {items.length} itens no carrinho
          </Text>
        )}
      </Box>

      {saveError && (
        <Pressable
          mx={5}
          mb={3}
          px={4}
          py={3}
          borderRadius="lg"
          bg="gray.800"
          borderWidth={1}
          borderColor="red.400"
          onPress={dismissSaveError}
          accessibilityRole="alert"
          accessibilityHint="Toque para dispensar"
        >
          <Text color="red.400" fontSize="sm">{saveError}</Text>
        </Pressable>
      )}

      <Box flex={1}>{body()}</Box>

      <Box w="full" bg="gray.800" px={5} pt={5} style={{ paddingBottom: 20 + insets.bottom }} borderTopRadius="2xl">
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
