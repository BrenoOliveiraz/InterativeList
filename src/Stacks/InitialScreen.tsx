import React, { useEffect } from 'react';
import { Center } from '../components/ui/center';
import { Spinner } from '../components/ui/spinner';
import { colors } from '../theme';
import type { RootStackScreenProps } from '../types';

// Esta tela só é exibida quando não há usuário logado (ver Routes.tsx).
// Quando o usuário faz login, o Routes troca automaticamente para as telas autenticadas.
const InitialScreen = ({ navigation }: RootStackScreenProps<'InitialScreen'>) => {
  useEffect(() => {
    navigation.replace('Login');
  }, [navigation]);

  return (
    <Center className="flex-1 bg-night-ink">
      <Spinner color={colors.aisleCyan} accessibilityLabel="Carregando" />
    </Center>
  );
};

export default InitialScreen;
