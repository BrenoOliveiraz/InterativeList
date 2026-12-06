import React, { useEffect, useState } from 'react';
import { Alert, FlatList } from 'react-native';
import { Icon, IconButton, Spinner, Text, VStack } from 'native-base';
import { useNavigation } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import Screen from '../components/Screen';
import ScreenHeader from '../components/ScreenHeader';
import ListCard from '../components/ListCard';
import { fetchSharedLists, leaveSharedList } from '../services/Api';
import { dataErrorMessage } from '../utils/errors';
import type { ShoppingList } from '../types';

export default function SharedListsScreen() {
  const navigation = useNavigation();
  const [sharedLists, setSharedLists] = useState<ShoppingList[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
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
  }, []);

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
    if (loading) return <Spinner color="cyan.400" size="lg" flex={1} accessibilityLabel="Carregando listas" />;

    if (error) {
      return (
        <VStack flex={1} justifyContent="center" alignItems="center" px={6}>
          <Text color="gray.300" textAlign="center" accessibilityLiveRegion="polite">{error}</Text>
        </VStack>
      );
    }

    if (sharedLists.length === 0) {
      return (
        <VStack flex={1} justifyContent="center" alignItems="center" px={6} space={2}>
          <Text color="white" fontSize="md" fontWeight="medium">Nada compartilhado ainda</Text>
          <Text color="gray.400" textAlign="center">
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
            onPress={() => navigation.navigate('ListScreen', { listId: item.id, listName: item.name })}
            action={
              <IconButton
                onPress={() => confirmLeave(item)}
                accessibilityLabel={`Sair da lista ${item.name}`}
                variant="ghost"
                borderRadius="full"
                p={3}
                m={1}
                _pressed={{ bg: 'gray.700' }}
                icon={<Icon as={MaterialCommunityIcons} name="exit-to-app" size="md" color="gray.300" />}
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
