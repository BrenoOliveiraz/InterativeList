import React, { useContext } from 'react';
import { DarkTheme, NavigationContainer, type Theme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Tabs from './Tabs';
import ShareListScreen from './Stacks/ShareScreen';
import AddList from './Stacks/addList';
import AuthContext from './contexts/AuthContext';
import ListScreen from './Stacks/ListItems';
import Welcome from './Stacks/Welcome';
import Login from './Stacks/login';
import FormRegister from './Stacks/register';
import { Center } from './components/ui/center';
import { Spinner } from './components/ui/spinner';
import { colors } from './theme';
import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

// Fundo escuro também nas transições entre telas (sem flash branco).
const navigationTheme: Theme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: colors.aisleCyan,
    background: colors.nightInk,
    card: colors.cartShell,
    text: colors.paperWhite,
    border: colors.aisleGray,
  },
};

export default function Routes() {
  const { user, initializing } = useContext(AuthContext);

  // Enquanto o Firebase restaura a sessão, não mostra as boas-vindas para quem já entrou.
  if (initializing) {
    return (
      <Center className="flex-1 bg-night-ink">
        <Spinner color={colors.aisleCyan} accessibilityLabel="Carregando" />
      </Center>
    );
  }

  return (
    <NavigationContainer theme={navigationTheme}>
      <Stack.Navigator
        // Trocar de conta remonta as telas, para nenhuma ficar presa aos dados da sessão anterior.
        key={user?.uid ?? 'signed-out'}
        screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.nightInk } }}
      >
        {user ? (
          <>
            <Stack.Screen name="Tabs" component={Tabs} />
            <Stack.Screen name="ShareListScreen" component={ShareListScreen} />
            <Stack.Screen name="AddList" component={AddList} />
            <Stack.Screen name="ListScreen" component={ListScreen} />
            {/* Visitante criando conta ou entrando numa conta existente */}
            <Stack.Screen name="FormRegister" component={FormRegister} />
            <Stack.Screen name="Login" component={Login} />
          </>
        ) : (
          <>
            <Stack.Screen name="Welcome" component={Welcome} />
            <Stack.Screen name="Login" component={Login} />
            <Stack.Screen name="FormRegister" component={FormRegister} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
