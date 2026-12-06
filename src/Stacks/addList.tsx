import React, { useState } from 'react';
import { ScrollView, TextInput } from 'react-native';

import { Box } from '../components/ui/box';
import { HStack } from '../components/ui/hstack';
import { Text } from '../components/ui/text';
import Screen from '../components/Screen';
import ScreenHeader from '../components/ScreenHeader';
import TextField from '../components/TextField';
import IconAction from '../components/IconAction';
import AppButton from '../components/AppButton';
import { handleSaveList } from '../services/Api';
import { colors } from '../theme';
import { dataErrorMessage } from '../utils/errors';
import { formatBRL, parsePrice, toCents } from '../utils/money';
import type { ListItem, RootStackScreenProps } from '../types';

const AddList = ({ navigation }: RootStackScreenProps<'AddList'>) => {
  const [listName, setListName] = useState('');
  const [itemName, setItemName] = useState('');
  const [itemPrice, setItemPrice] = useState('');
  const [items, setItems] = useState<ListItem[]>([]);
  const [nameError, setNameError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const canAddItem = itemName.trim().length > 0;

  const handleAddItem = () => {
    const name = itemName.trim();
    if (!name) return;
    setItems((prev) => [
      ...prev,
      {
        id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`,
        name,
        price: parsePrice(itemPrice),
        selected: false,
      },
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
      setError(
        e instanceof Error && !('code' in e)
          ? e.message
          : dataErrorMessage(e, 'Não foi possível salvar a lista. Tente de novo.'),
      );
      setSaving(false);
    }
  };

  return (
    <Screen>
      <ScreenHeader title="Nova lista" onBack={() => navigation.goBack()} />

      <TextField
        labelText="Nome da lista"
        placeHolderText="Ex.: Mercado da semana"
        value={listName}
        onChangeText={(text) => {
          setListName(text);
          setNameError(null);
        }}
        errorText={nameError}
        maxLength={60}
      />

      <Text className="mb-1 text-sm text-soft-text">Itens (opcional)</Text>
      <HStack className="items-center gap-2">
        <TextInput
          style={{ flex: 3 }}
          className="h-12 rounded-xl border border-aisle-gray bg-cart-shell px-4 text-base text-paper-white focus:border-aisle-cyan"
          placeholder="Item"
          placeholderTextColor={colors.mutedLabel}
          value={itemName}
          onChangeText={setItemName}
          returnKeyType="done"
          onSubmitEditing={handleAddItem}
          accessibilityLabel="Nome do item"
          maxLength={80}
        />
        <TextInput
          style={{ flex: 2 }}
          className="h-12 rounded-xl border border-aisle-gray bg-cart-shell px-4 text-base text-paper-white focus:border-aisle-cyan"
          placeholder="R$"
          placeholderTextColor={colors.mutedLabel}
          value={itemPrice}
          onChangeText={setItemPrice}
          keyboardType="decimal-pad"
          accessibilityLabel="Preço do item, opcional"
        />
        <IconAction
          icon="plus"
          label="Adicionar item à lista"
          onPress={handleAddItem}
          disabled={!canAddItem}
          color={canAddItem ? colors.nightInk : colors.mutedLabel}
          className={`rounded-xl ${canAddItem ? 'bg-aisle-cyan data-[active=true]:bg-aisle-cyan-strong' : 'bg-aisle-gray'}`}
        />
      </HStack>

      <ScrollView
        style={{ flex: 1, marginTop: 16 }}
        contentContainerStyle={{ padding: 12 }}
        className="rounded-2xl bg-cart-shell"
        keyboardShouldPersistTaps="handled"
      >
        {items.length > 0 ? (
          items.map((item) => (
            <HStack key={item.id} className="mb-2 min-h-12 items-center rounded-lg bg-aisle-gray pl-4 pr-1">
              <Text numberOfLines={2} className="flex-1 text-paper-white">
                {item.name}
              </Text>
              {item.price !== null && item.price !== undefined && (
                <Text className="mx-2 text-soft-text" style={{ fontVariant: ['tabular-nums'] }}>
                  {formatBRL(toCents(item.price))}
                </Text>
              )}
              <IconAction
                icon="close"
                size={20}
                label={`Remover ${item.name}`}
                color={colors.softText}
                onPress={() => setItems((prev) => prev.filter((i) => i.id !== item.id))}
                className="data-[active=true]:bg-lifted-gray"
              />
            </HStack>
          ))
        ) : (
          <Text className="p-2 text-muted-label">
            Nenhum item ainda. Você também pode adicionar itens depois, dentro da lista.
          </Text>
        )}
      </ScrollView>

      {error && (
        <Text className="mt-3 text-sm text-deficit-coral" accessibilityLiveRegion="polite" accessibilityRole="alert">
          {error}
        </Text>
      )}

      <Box className="w-full py-4">
        <AppButton footer onPress={handleSave} loading={saving} loadingText="Salvando…">
          Salvar lista
        </AppButton>
      </Box>
    </Screen>
  );
};

export default AddList;
