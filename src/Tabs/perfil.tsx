import React, { useContext, useState } from 'react';
import { Alert } from 'react-native';

import { VStack } from '../components/ui/vstack';
import { Text } from '../components/ui/text';
import Screen from '../components/Screen';
import UserAvatar from '../components/Avatar';
import AppButton from '../components/AppButton';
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
      <VStack className="flex-1 items-center justify-center gap-1">
        <UserAvatar name={userData?.nome} />
        <Text accessibilityRole="header" className="mt-4 text-xl font-bold text-paper-white">
          {userData?.nome ?? ' '}
        </Text>
        <Text className="mb-8 text-base text-muted-label">{email}</Text>

        <VStack className="w-full max-w-[320px] gap-3">
          <AppButton variant="outline" onPress={handleChangePassword} loading={sendingReset} loadingText="Enviando…">
            Alterar senha
          </AppButton>
          <AppButton variant="danger" onPress={handleLogout}>
            Sair da conta
          </AppButton>
        </VStack>
      </VStack>
    </Screen>
  );
};

export default ProfileScreen;
