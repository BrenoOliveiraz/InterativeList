import React, { useEffect } from 'react';
import { Center, Spinner } from 'native-base';
import type { RootStackScreenProps } from '../types';

// Esta tela só é exibida quando não há usuário logado (ver Routes.tsx).
// Quando o usuário faz login, o Routes troca automaticamente para as telas autenticadas.
const InitialScreen = ({ navigation }: RootStackScreenProps<'InitialScreen'>) => {
  useEffect(() => {
    navigation.replace('Login');
  }, [navigation]);

  return (
    <Center flex={1} bg="gray.900">
      <Spinner color="cyan.400" accessibilityLabel="Carregando" />
    </Center>
  );
};

export default InitialScreen;
