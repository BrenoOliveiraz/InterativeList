import './globals.css';
import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GluestackUIProvider } from './src/components/ui/gluestack-ui-provider';
import Routes from './src/Routes';
import { AuthProvider } from './src/contexts/AuthContext';

export default function App() {
  return (
    <SafeAreaProvider>
      {/* O app é só escuro (DESIGN.md): o provider fixa o modo e as cores semânticas. */}
      <GluestackUIProvider mode="dark">
        <AuthProvider>
          <GestureHandlerRootView style={{ flex: 1 }}>
            <StatusBar style="light" />
            <Routes />
          </GestureHandlerRootView>
        </AuthProvider>
      </GluestackUIProvider>
    </SafeAreaProvider>
  );
}
