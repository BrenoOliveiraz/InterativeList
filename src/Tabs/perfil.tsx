import React, { useContext, useState } from 'react';
import { Alert } from 'react-native';
import { Button, Text, VStack } from 'native-base';
import Screen from '../components/Screen';
import UserAvatar from '../components/Avatar';
import AuthContext from '../contexts/AuthContext';
import { auth } from '../services/FirebaseConfig';
import { HandleUser, requestPasswordReset } from '../services/Api';
import { authErrorMessage } from '../utils/errors';

const ProfileScreen = () => {
  const userData = HandleUser();
  const { logout } = useContext(AuthContext);
  const [sendingReset, setSendingReset] = useState(false);

  const email = userData?.email ?? auth.currentUser?.email ?? '';

  const handleChangePassword = async () => {
    if (!email) return;
    setSendingReset(true);
    try {
      await requestPasswordReset(email);
      Alert.alert('Confira seu e-mail', `Enviamos um link para redefinir a senha para ${email}.`);
    } catch (e) {
      Alert.alert('Não foi possível enviar o link', authErrorMessage(e));
    } finally {
      setSendingReset(false);
    }
  };

  // Ao sair, o Routes volta para a tela de login automaticamente.
  const handleLogout = async () => {
    try {
      await logout();
    } catch (e) {
      Alert.alert('Não foi possível sair', authErrorMessage(e));
    }
  };

  return (
    <Screen inTabs>
      <VStack flex={1} alignItems="center" justifyContent="center" space={1}>
        <UserAvatar name={userData?.nome} />
        <Text fontSize="xl" color="white" bold mt={4} accessibilityRole="header">
          {userData?.nome ?? ' '}
        </Text>
        <Text fontSize="md" color="gray.400" mb={8}>
          {email}
        </Text>

        <VStack space={3} width="100%" maxW="320px">
          <Button
            variant="outline"
            borderColor="gray.600"
            h={12}
            borderRadius="xl"
            onPress={handleChangePassword}
            isLoading={sendingReset}
            isLoadingText="Enviando…"
            _pressed={{ bg: 'gray.800' }}
            _text={{ color: 'white', fontSize: 'md' }}
            _spinner={{ color: 'white' }}
          >
            Alterar senha
          </Button>
          <Button
            variant="outline"
            borderColor="red.400"
            h={12}
            borderRadius="xl"
            onPress={handleLogout}
            _pressed={{ bg: 'gray.800' }}
            _text={{ color: 'red.400', fontSize: 'md' }}
          >
            Sair da conta
          </Button>
        </VStack>
      </VStack>
    </Screen>
  );
};

export default ProfileScreen;
