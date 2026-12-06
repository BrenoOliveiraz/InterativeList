import React, { useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { Box, Button, Icon, IconButton, Menu, Spinner, Text, VStack } from 'native-base';
import { useNavigation } from '@react-navigation/native';
import DraggableFlatList, { type RenderItemParams } from 'react-native-draggable-flatlist';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import Screen from '../components/Screen';
import ScreenHeader from '../components/ScreenHeader';
import ListCard from '../components/ListCard';
import { fetchUserLists, handleRemoveList, handleUpdateListOrder } from '../services/Api';
import { dataErrorMessage } from '../utils/errors';
import type { ShoppingList } from '../types';

export default function MyListsScreen() {
  const navigation = useNavigation();
  const [userLists, setUserLists] = useState<ShoppingList[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = fetchUserLists(
      (lists) => {
        setUserLists(lists);
        setError(null);
        setLoading(false);
      },
      (e) => {
        console.error('Erro ao carregar listas:', e);
        setError(dataErrorMessage(e, 'Não foi possível carregar suas listas. Verifique sua conexão.'));
        setLoading(false);
      },
    );
    if (!unsubscribe) setLoading(false);
    return unsubscribe;
  }, []);

  const handleDragEnd = async ({ data }: { data: ShoppingList[] }) => {
    const previous = userLists;
    setUserLists(data);
    try {
      await handleUpdateListOrder(data);
    } catch (e) {
      setUserLists(previous);
      Alert.alert('Não foi possível salvar a ordem', dataErrorMessage(e));
    }
  };

  const confirmRemove = (list: ShoppingList) => {
    Alert.alert('Remover lista?', `"${list.name}" será apagada para todos que têm acesso. Não dá para desfazer.`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Remover',
        style: 'destructive',
        onPress: () =>
          handleRemoveList(list.id).catch((e) => Alert.alert('Não foi possível remover', dataErrorMessage(e))),
      },
    ]);
  };

  const renderItem = ({ item, drag, isActive }: RenderItemParams<ShoppingList>) => (
    <ListCard
      list={item}
      isActive={isActive}
      onLongPress={drag}
      onPress={() => navigation.navigate('ListScreen', { listId: item.id, listName: item.name })}
      action={
        <Menu
          w="48"
          bg="gray.700"
          borderColor="gray.600"
          placement="bottom right"
          trigger={(triggerProps) => (
            <IconButton
              {...triggerProps}
              accessibilityLabel={`Opções da lista ${item.name}`}
              variant="ghost"
              borderRadius="full"
              p={3}
              m={1}
              _pressed={{ bg: 'gray.700' }}
              icon={<Icon as={MaterialCommunityIcons} name="dots-vertical" size="md" color="gray.300" />}
            />
          )}
        >
          <Menu.Item
            onPress={() => navigation.navigate('ShareListScreen', { listId: item.id })}
            _text={{ color: 'white' }}
            _pressed={{ bg: 'gray.600' }}
          >
            Compartilhar
          </Menu.Item>
          <Menu.Item onPress={() => confirmRemove(item)} _text={{ color: 'red.400' }} _pressed={{ bg: 'gray.600' }}>
            Remover lista
          </Menu.Item>
        </Menu>
      }
    />
  );

  const body = () => {
    if (loading) return <Spinner color="cyan.400" size="lg" flex={1} accessibilityLabel="Carregando listas" />;

    if (error) {
      return (
        <VStack flex={1} justifyContent="center" alignItems="center" px={6}>
          <Text color="gray.300" textAlign="center" accessibilityLiveRegion="polite">{error}</Text>
        </VStack>
      );
    }

    if (userLists.length === 0) {
      return (
        <VStack flex={1} justifyContent="center" alignItems="center" px={6} space={2}>
          <Text color="white" fontSize="md" fontWeight="medium">Nenhuma lista ainda</Text>
          <Text color="gray.400" textAlign="center">
            Crie uma lista e compartilhe com quem mora com você para fazer a compra juntos.
          </Text>
        </VStack>
      );
    }

    return (
      <DraggableFlatList
        data={userLists}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        onDragEnd={handleDragEnd}
        activationDistance={20}
        contentContainerStyle={{ paddingBottom: 16 }}
      />
    );
  };

  return (
    <Screen inTabs>
      <ScreenHeader title="Minhas Listas" />
      <Box flex={1}>{body()}</Box>
      <Box py={4}>
        <Button
          onPress={() => navigation.navigate('AddList')}
          bg="cyan.400"
          _pressed={{ bg: 'cyan.500' }}
          borderRadius="2xl"
          w="100%"
          h={12}
          leftIcon={<Icon as={MaterialCommunityIcons} name="plus" size="md" color="gray.900" />}
          _text={{ color: 'gray.900', fontSize: 'md', fontWeight: 'bold' }}
        >
          Nova Lista
        </Button>
      </Box>
    </Screen>
  );
}
