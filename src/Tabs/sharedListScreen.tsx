import React, { useContext, useEffect, useState } from 'react';
import { Alert, FlatList } from 'react-native';
import { useNavigation } from '@react-navigation/native';

import { VStack } from '../components/ui/vstack';
import { Text } from '../components/ui/text';
import { Spinner } from '../components/ui/spinner';
import Screen from '../components/Screen';
import ScreenHeader from '../components/ScreenHeader';
import ListCard from '../components/ListCard';
import IconAction from '../components/IconAction';
import CreateAccountPrompt from '../components/CreateAccountPrompt';
import Participants from '../components/Participants';
import useContacts from '../hooks/useContacts';
import AuthContext from '../contexts/AuthContext';
import { fetchSharedLists, leaveSharedList } from '../services/Api';
import { colors } from '../theme';
import { dataErrorMessage } from '../utils/errors';
import type { ShoppingList } from '../types';

export default function SharedListsScreen() {
  const navigation = useNavigation();
  const { user, isGuest } = useContext(AuthContext);
  const email = user?.email ?? null;
  const [sharedLists, setSharedLists] = useState<ShoppingList[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { contacts } = useContacts();

  // Reassina quando o e-mail muda (visitante que acabou de criar conta).
  useEffect(() => {
    if (!email) {
      setLoading(false);
      return undefined;
    }
    setLoading(true);
    const unsubscribe = fetchSharedLists(
      (lists) => {
        setSharedLists(lists);
        setError(null);
        setLoading(false);
      },
      (e) => {
        console.error('Erro ao carregar listas compartilhadas:', e);
        setError(dataErrorMessage(e, 'Não foi possível carregar as listas. Verifique sua conexão.'));
        setLoading(false);
      },
    );
    if (!unsubscribe) setLoading(false);
    return unsubscribe;
  }, [email]);

  const confirmLeave = (list: ShoppingList) => {
    Alert.alert(
      'Sair da lista?',
      `Você deixa de ver "${list.name}". A lista continua com quem a compartilhou, que pode convidar você de novo.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Sair',
          style: 'destructive',
          onPress: () =>
            leaveSharedList(list.id).catch((e) => Alert.alert('Não foi possível sair da lista', dataErrorMessage(e))),
        },
      ],
    );
  };

  const body = () => {
    if (isGuest) {
      return (
        <VStack className="flex-1 justify-center pb-12">
          <CreateAccountPrompt
            icon="account-multiple-outline"
            title="Receba listas da sua casa"
            body="As listas compartilhadas chegam pelo e-mail da sua conta. Crie uma para receber as listas de quem mora com você."
          />
        </VStack>
      );
    }

    if (loading) {
      return (
        <VStack className="flex-1 items-center justify-center">
          <Spinner size="large" color={colors.aisleCyan} accessibilityLabel="Carregando listas" />
        </VStack>
      );
    }

    if (error) {
      return (
        <VStack className="flex-1 items-center justify-center px-6">
          <Text className="text-center text-soft-text" accessibilityLiveRegion="polite">
            {error}
          </Text>
        </VStack>
      );
    }

    if (sharedLists.length === 0) {
      return (
        <VStack className="flex-1 items-center justify-center gap-2 px-6">
          <Text className="text-base font-medium text-paper-white">Nada compartilhado ainda</Text>
          <Text className="text-center text-muted-label">
            Quando alguém compartilhar uma lista com o seu e-mail, ela aparece aqui.
          </Text>
        </VStack>
      );
    }

    return (
      <FlatList
        data={sharedLists}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: 16 }}
        renderItem={({ item }) => (
          <ListCard
            list={item}
            accessory={<Participants list={item} contacts={contacts} />}
            onPress={() => navigation.navigate('ListScreen', { listId: item.id, listName: item.name })}
            action={
              <IconAction
                icon="exit-to-app"
                label={`Sair da lista ${item.name}`}
                color={colors.softText}
                onPress={() => confirmLeave(item)}
                className="m-1"
              />
            }
          />
        )}
      />
    );
  };

  return (
    <Screen inTabs>
      <ScreenHeader title="Compartilhadas" />
      {body()}
    </Screen>
  );
}
