import React, { useState } from 'react';
import { ScrollView } from 'react-native';

import { Box } from '../components/ui/box';
import { Text } from '../components/ui/text';
import Screen from '../components/Screen';
import ScreenHeader from '../components/ScreenHeader';
import TextField from '../components/TextField';
import AppButton from '../components/AppButton';
import { handleSaveList } from '../services/Api';
import { dataErrorMessage } from '../utils/errors';
import { formatBRL } from '../utils/money';
import type { RootStackScreenProps } from '../types';

/**
 * Cria a lista só com o essencial: nome e, se quiser, o orçamento.
 * Os itens são adicionados dentro da própria lista, onde já há preço, checkbox e tempo real.
 */
const AddList = ({ navigation }: RootStackScreenProps<'AddList'>) => {
  const [listName, setListName] = useState('');
  const [saldoCents, setSaldoCents] = useState(0);
  const [nameError, setNameError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSaldoChange = (text: string) => {
    const digits = text.replace(/\D/g, '').slice(0, 11);
    setSaldoCents(digits ? parseInt(digits, 10) : 0);
  };

  const handleCreate = async () => {
    const name = listName.trim();
    if (!name) {
      setNameError('Dê um nome para a lista.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const listId = await handleSaveList(name, { saldo: saldoCents / 100 });
      // Abre a lista nova no lugar desta tela: o voltar leva às listas, não ao formulário.
      navigation.replace('ListScreen', { listId, listName: name });
    } catch (e) {
      setError(
        e instanceof Error && !('code' in e)
          ? e.message
          : dataErrorMessage(e, 'Não foi possível criar a lista. Tente de novo.'),
      );
      setSaving(false);
    }
  };

  return (
    <Screen>
      <ScreenHeader title="Nova lista" onBack={() => navigation.goBack()} />

      <ScrollView style={{ flex: 1 }} keyboardShouldPersistTaps="handled">
        <TextField
          labelText="Nome da lista"
          placeHolderText="Ex.: Mercado da semana"
          value={listName}
          onChangeText={(text) => {
            setListName(text);
            setNameError(null);
          }}
          errorText={nameError}
          autoFocus
          autoCapitalize="sentences"
          returnKeyType="done"
          maxLength={60}
        />

        <TextField
          labelText="Quanto você tem para gastar? (opcional)"
          placeHolderText="R$ 0,00"
          value={saldoCents > 0 ? formatBRL(saldoCents) : ''}
          onChangeText={handleSaldoChange}
          keyboardType="number-pad"
          helperText="Enquanto você marca os itens, a lista mostra quanto ainda sobra. Dá para mudar depois."
        />

        <Text className="mt-2 text-sm text-muted-label">
          Depois de criar, você adiciona os itens e pode compartilhar a lista com quem mora com você.
        </Text>
      </ScrollView>

      {error && (
        <Text className="mb-2 text-sm text-deficit-coral" accessibilityLiveRegion="polite" accessibilityRole="alert">
          {error}
        </Text>
      )}

      <Box className="w-full py-4">
        <AppButton footer onPress={handleCreate} loading={saving} loadingText="Criando…">
          Criar lista
        </AppButton>
      </Box>
    </Screen>
  );
};

export default AddList;
