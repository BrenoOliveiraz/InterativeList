import React, { useContext, useState } from 'react';
import { View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { HStack } from '../components/ui/hstack';
import { VStack } from '../components/ui/vstack';
import { Text } from '../components/ui/text';
import Screen from '../components/Screen';
import AppButton from '../components/AppButton';
import AuthContext from '../contexts/AuthContext';
import { colors } from '../theme';
import { authErrorMessage } from '../utils/errors';
import type { RootStackScreenProps } from '../types';

/**
 * Primeira tela. O caminho principal é usar sem cadastro (visitante); a conta é pedida
 * só quando faz falta, ao compartilhar (HIG: "delay sign-in as long as possible").
 */
export default function Welcome({ navigation }: RootStackScreenProps<'Welcome'>) {
  const { continueAsGuest } = useContext(AuthContext);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Ao entrar como visitante, o Routes troca para as telas do app automaticamente.
  const handleStart = async () => {
    setLoading(true);
    setError(null);
    try {
      await continueAsGuest();
    } catch (e) {
      setError(authErrorMessage(e));
      setLoading(false);
    }
  };

  return (
    <Screen>
      <VStack className="flex-1 justify-between">
        <HStack className="mt-4 items-center gap-2">
          <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
            <MaterialCommunityIcons name="cart-variant" size={24} color={colors.aisleCyan} />
          </View>
          <Text className="text-lg font-bold text-paper-white">InterativeList</Text>
        </HStack>

        <VStack className="gap-3">
          <Text accessibilityRole="header" className="text-4xl font-bold leading-tight text-paper-white">
            A lista de compras da casa, em tempo real.
          </Text>
          <Text className="text-base text-soft-text">
            Marque o que já pegou, veja quanto sobra do orçamento e divida a lista com quem mora com você.
          </Text>
        </VStack>

        <VStack className="gap-3 pb-4">
          {error && (
            <Text className="text-sm text-deficit-coral" accessibilityLiveRegion="polite" accessibilityRole="alert">
              {error}
            </Text>
          )}
          <AppButton footer onPress={handleStart} loading={loading} loadingText="Preparando…">
            Começar agora
          </AppButton>
          <AppButton footer variant="outline" onPress={() => navigation.navigate('Login')}>
            Já tenho conta
          </AppButton>
          <Text className="text-center text-xs text-muted-label">
            Sem cadastro, suas listas ficam neste aparelho. Crie uma conta quando quiser compartilhar.
          </Text>
        </VStack>
      </VStack>
    </Screen>
  );
}
