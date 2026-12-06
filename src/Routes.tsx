import React, { useContext } from 'react';
import { DarkTheme, NavigationContainer, type Theme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Tabs from './Tabs';
import ShareListScreen from './Stacks/ShareScreen';
import AddList from './Stacks/addList';
import AuthContext from './contexts/AuthContext';
import ListScreen from './Stacks/ListItems';
import InitialScreen from './Stacks/InitialScreen';
import Login from './Stacks/login';
import FormRegister from './Stacks/register';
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
  const { user } = useContext(AuthContext);

  return (
    <NavigationContainer theme={navigationTheme}>
      <Stack.Navigator screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.nightInk } }}>
        {user ? (
          <>
            <Stack.Screen name="Tabs" component={Tabs} />
            <Stack.Screen name="ShareListScreen" component={ShareListScreen} />
            <Stack.Screen name="AddList" component={AddList} />
            <Stack.Screen name="ListScreen" component={ListScreen} />
          </>
        ) : (
          <>
            <Stack.Screen name="InitialScreen" component={InitialScreen} />
            <Stack.Screen name="Login" component={Login} />
            <Stack.Screen name="FormRegister" component={FormRegister} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
