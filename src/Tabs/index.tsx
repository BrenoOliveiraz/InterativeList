import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import MyListsScreen from './MyListsScreen';
import SharedListsScreen from './sharedListScreen';
import ProfileScreen from './perfil';
import { colors } from '../theme';

const Tab = createBottomTabNavigator();

export default function Tabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.aisleCyan,
        tabBarInactiveTintColor: colors.mutedLabel,
        tabBarStyle: {
          backgroundColor: colors.cartShell,
          borderTopColor: colors.aisleGray,
        },
        tabBarLabelStyle: { fontSize: 12 },
      }}
    >
      <Tab.Screen
        name="MyListsScreen"
        component={MyListsScreen}
        options={{
          tabBarLabel: 'Minhas listas',
          tabBarIcon: ({ color, size }) => <MaterialCommunityIcons name="format-list-checks" color={color} size={size} />,
        }}
      />
      <Tab.Screen
        name="SharedListsScreen"
        component={SharedListsScreen}
        options={{
          tabBarLabel: 'Compartilhadas',
          tabBarIcon: ({ color, size }) => <MaterialCommunityIcons name="account-multiple" color={color} size={size} />,
        }}
      />
      <Tab.Screen
        name="Perfil"
        component={ProfileScreen}
        options={{
          tabBarLabel: 'Perfil',
          tabBarIcon: ({ color, size }) => <MaterialCommunityIcons name="account-circle" color={color} size={size} />,
        }}
      />
    </Tab.Navigator>
  );
}
