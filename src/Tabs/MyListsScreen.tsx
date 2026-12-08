import React, { type ComponentProps, useEffect, useState } from 'react';
import { Alert, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import ReorderableList, {
  type ReorderableListRenderItem,
  useIsActive,
  useReorderableDrag,
} from 'react-native-reorderable-list';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { Box } from '../components/ui/box';
import { VStack } from '../components/ui/vstack';
import { Text } from '../components/ui/text';
import { Spinner } from '../components/ui/spinner';
import { Menu, MenuItem, MenuItemLabel } from '../components/ui/menu';
import Screen from '../components/Screen';
import ScreenHeader from '../components/ScreenHeader';
import ListCard from '../components/ListCard';
import IconAction from '../components/IconAction';
import AppButton from '../components/AppButton';
import { fetchUserLists, handleRemoveList, handleUpdateListOrder } from '../services/Api';
import Participants from '../components/Participants';
import useContacts from '../hooks/useContacts';
import useReorderableData from '../hooks/useReorderableData';
import { colors } from '../theme';
import { dataErrorMessage } from '../utils/errors';
import type { ShoppingList } from '../types';

/** Card dentro da lista reordenável: pega o arraste e o estado ativo da célula. */
function ReorderableListCard(props: Omit<ComponentProps<typeof ListCard>, 'onLongPress' | 'isActive'>) {
  const drag = useReorderableDrag();
  const isActive = useIsActive();
  return <ListCard {...props} onLongPress={drag} isActive={isActive} />;
}

export default function MyListsScreen() {
  const navigation = useNavigation();
  const [userLists, setUserLists] = useState<ShoppingList[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { contacts } = useContacts();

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

  const saveOrder = async (next: ShoppingList[]) => {
    const previous = userLists;
    setUserLists(next);
    try {
      await handleUpdateListOrder(next);
    } catch (e) {
      setUserLists(previous);
      Alert.alert('Não foi possível salvar a ordem', dataErrorMessage(e));
    }
  };
  const { data, listProps } = useReorderableData(userLists, saveOrder);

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

  const renderItem: ReorderableListRenderItem<ShoppingList> = ({ item }) => (
    <ReorderableListCard
      list={item}
      accessory={<Participants list={item} contacts={contacts} />}
      onPress={() =>
        navigation.navigate('ListScreen', {
          listId: item.id,
          listName: item.name,
        })
      }
      action={
        <Menu
          placement="bottom right"
          offset={4}
          className="min-w-[192px] border-lifted-gray bg-aisle-gray"
          trigger={(triggerProps) => (
            <IconAction
              {...triggerProps}
              icon="dots-vertical"
              label={`Opções da lista ${item.name}`}
              color={colors.softText}
              className="m-1"
            />
          )}
        >
          <MenuItem
            key="share"
            textValue="Compartilhar"
            onPress={() => navigation.navigate('ShareListScreen', { listId: item.id })}
            className="min-h-12 data-[active=true]:bg-lifted-gray"
          >
            <MenuItemLabel className="text-base text-paper-white">Compartilhar</MenuItemLabel>
          </MenuItem>
          <MenuItem
            key="remove"
            textValue="Remover lista"
            onPress={() => confirmRemove(item)}
            className="min-h-12 data-[active=true]:bg-lifted-gray"
          >
            <MenuItemLabel className="text-base text-deficit-coral">Remover lista</MenuItemLabel>
          </MenuItem>
        </Menu>
      }
    />
  );

  const body = () => {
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

    if (userLists.length === 0) {
      return (
        <VStack className="flex-1 items-center justify-center gap-2 px-6">
          <Text className="text-base font-medium text-paper-white">Nenhuma lista ainda</Text>
          <Text className="text-center text-muted-label">
            Crie uma lista e compartilhe com quem mora com você para fazer a compra juntos.
          </Text>
        </VStack>
      );
    }

    return (
      <ReorderableList
        data={data}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        {...listProps}
        contentContainerStyle={{ paddingBottom: 16 }}
      />
    );
  };

  return (
    <Screen inTabs>
      <ScreenHeader title="Minhas Listas" />
      <View style={{ flex: 1 }}>{body()}</View>
      <Box className="py-4">
        <AppButton
          footer
          onPress={() => navigation.navigate('AddList')}
          leading={<MaterialCommunityIcons name="plus" size={22} color={colors.paperWhite} />}
        >
          Nova Lista
        </AppButton>
      </Box>
    </Screen>
  );
}
