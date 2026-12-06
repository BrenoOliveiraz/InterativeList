import React, { useState } from 'react';
import { Box, Button, HStack, Icon, IconButton, Input, ScrollView, Text, VStack, type IInputProps } from 'native-base';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Screen from '../components/Screen';
import ScreenHeader from '../components/ScreenHeader';
import { handleSaveList } from '../services/Api';
import { dataErrorMessage } from '../utils/errors';
import { formatBRL, parsePrice, toCents } from '../utils/money';
import type { ListItem, RootStackScreenProps } from '../types';

const inputStyle: IInputProps = {
  bg: 'gray.800',
  color: 'white',
  h: 12,
  px: 4,
  fontSize: 'md',
  borderRadius: 'xl',
  borderColor: 'gray.700',
  placeholderTextColor: 'gray.400',
  _focus: { borderColor: 'cyan.400', bg: 'gray.800' },
};

const AddList = ({ navigation }: RootStackScreenProps<'AddList'>) => {
  const [listName, setListName] = useState('');
  const [itemName, setItemName] = useState('');
  const [itemPrice, setItemPrice] = useState('');
  const [items, setItems] = useState<ListItem[]>([]);
  const [nameError, setNameError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleAddItem = () => {
    const name = itemName.trim();
    if (!name) return;
    setItems((prev) => [
      ...prev,
      { id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`, name, price: parsePrice(itemPrice), selected: false },
    ]);
    setItemName('');
    setItemPrice('');
  };

  const handleSave = async () => {
    if (!listName.trim()) {
      setNameError('Dê um nome para a lista.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await handleSaveList(listName, items);
      navigation.goBack();
    } catch (e) {
      setError(e instanceof Error && !('code' in e) ? e.message : dataErrorMessage(e, 'Não foi possível salvar a lista. Tente de novo.'));
      setSaving(false);
    }
  };

  return (
    <Screen>
      <ScreenHeader title="Nova lista" onBack={() => navigation.goBack()} />

      <VStack space={1}>
        <Input
          {...inputStyle}
          placeholder="Nome da lista (ex.: Mercado da semana)"
          value={listName}
          onChangeText={(text) => {
            setListName(text);
            setNameError(null);
          }}
          borderColor={nameError ? 'red.500' : 'gray.700'}
          accessibilityLabel="Nome da lista"
          maxLength={60}
        />
        {nameError && (
          <Text color="red.400" fontSize="xs" accessibilityLiveRegion="polite">{nameError}</Text>
        )}
      </VStack>

      <HStack alignItems="center" space={2} mt={4}>
        <Input
          {...inputStyle}
          flex={3}
          placeholder="Item"
          value={itemName}
          onChangeText={setItemName}
          returnKeyType="done"
          onSubmitEditing={handleAddItem}
          accessibilityLabel="Nome do item"
          maxLength={80}
        />
        <Input
          {...inputStyle}
          flex={2}
          placeholder="R$ (opcional)"
          value={itemPrice}
          onChangeText={setItemPrice}
          keyboardType="decimal-pad"
          accessibilityLabel="Preço do item, opcional"
        />
        <IconButton
          onPress={handleAddItem}
          isDisabled={!itemName.trim()}
          accessibilityLabel="Adicionar item à lista"
          bg="cyan.400"
          _pressed={{ bg: 'cyan.500' }}
          _disabled={{ bg: 'gray.700', opacity: 1 }}
          borderRadius="xl"
          w={12}
          h={12}
          icon={<Icon as={MaterialCommunityIcons} name="plus" color="gray.900" size="md" />}
        />
      </HStack>

      <ScrollView mt={4} flex={1} bg="gray.800" borderRadius="2xl" p={3} keyboardShouldPersistTaps="handled">
        {items.length > 0 ? (
          items.map((item) => (
            <HStack key={item.id} mb={2} pl={4} pr={1} minH={12} bg="gray.700" borderRadius="lg" alignItems="center">
              <Text color="white" flex={1} numberOfLines={2}>{item.name}</Text>
              {item.price !== null && item.price !== undefined && (
                <Text color="gray.300" mx={2} style={{ fontVariant: ['tabular-nums'] }}>
                  {formatBRL(toCents(item.price))}
                </Text>
              )}
              <IconButton
                onPress={() => setItems((prev) => prev.filter((i) => i.id !== item.id))}
                accessibilityLabel={`Remover ${item.name}`}
                variant="ghost"
                borderRadius="full"
                p={3}
                _pressed={{ bg: 'gray.600' }}
                icon={<Icon as={MaterialCommunityIcons} name="close" color="gray.300" size="sm" />}
              />
            </HStack>
          ))
        ) : (
          <Text color="gray.400" p={2}>
            Nenhum item ainda. Você também pode adicionar itens depois, dentro da lista.
          </Text>
        )}
      </ScrollView>

      {error && (
        <Text color="red.400" fontSize="sm" mt={3} accessibilityLiveRegion="polite" accessibilityRole="alert">
          {error}
        </Text>
      )}

      <Box py={4} w="100%">
        <Button
          onPress={handleSave}
          isLoading={saving}
          isLoadingText="Salvando…"
          bg="cyan.400"
          _pressed={{ bg: 'cyan.500' }}
          _loading={{ bg: 'cyan.400', _text: { color: 'gray.900' } }}
          _spinner={{ color: 'gray.900' }}
          w="100%"
          h={12}
          borderRadius="2xl"
          _text={{ color: 'gray.900', fontWeight: 'bold', fontSize: 'md' }}
        >
          Salvar lista
        </Button>
      </Box>
    </Screen>
  );
};

export default AddList;
