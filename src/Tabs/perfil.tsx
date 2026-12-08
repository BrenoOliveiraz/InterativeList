import React, { useContext, useState } from 'react';
import { Alert, ScrollView } from 'react-native';

import { VStack } from '../components/ui/vstack';
import { Text } from '../components/ui/text';
import Screen from '../components/Screen';
import ScreenHeader from '../components/ScreenHeader';
import UserAvatar from '../components/Avatar';
import AppButton from '../components/AppButton';
import CreateAccountPrompt from '../components/CreateAccountPrompt';
import AuthContext from '../contexts/AuthContext';
import { deleteAccount, HandleUser, requestPasswordReset } from '../services/Api';
import { authErrorMessage } from '../utils/errors';

const ProfileScreen = () => {
  const { user, isGuest, logout } = useContext(AuthContext);
  const userData = HandleUser();
  const [sendingReset, setSendingReset] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const name = user?.displayName || userData?.nome || '';
  const email = user?.email ?? userData?.email ?? '';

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

  // Ao sair, o Routes volta para as boas-vindas automaticamente.
  const handleLogout = async () => {
    try {
      await logout();
    } catch (e) {
      Alert.alert('Não foi possível sair', authErrorMessage(e));
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Excluir conta?',
      'Suas listas serão apagadas para todos que têm acesso, e você sai das listas compartilhadas com você. Não dá para desfazer.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir conta',
          style: 'destructive',
          onPress: async () => {
            setDeleting(true);
            try {
              await deleteAccount();
              // A sessão termina e o Routes volta para as boas-vindas.
            } catch (e) {
              setDeleting(false);
              Alert.alert('Não foi possível excluir a conta', authErrorMessage(e));
            }
          },
        },
      ],
    );
  };

  if (isGuest) {
    return (
      <Screen inTabs>
        <ScreenHeader title="Perfil" />
        <VStack className="flex-1 justify-center pb-12">
          <CreateAccountPrompt
            icon="account-circle-outline"
            title="Você está usando sem conta"
            body="Crie uma conta para compartilhar listas e não perder o que já criou se trocar de aparelho. Suas listas continuam com você."
          />
        </VStack>
      </Screen>
    );
  }

  return (
    <Screen inTabs>
      <ScreenHeader title="Perfil" />
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ alignItems: 'center', paddingBottom: 24 }}>
        <UserAvatar name={name} />
        <Text accessibilityRole="header" className="mt-4 text-xl font-bold text-paper-white">
          {name || ' '}
        </Text>
        <Text className="mb-8 text-base text-muted-label">{email}</Text>

        <VStack className="w-full max-w-[320px] gap-3">
          <AppButton variant="outline" onPress={handleChangePassword} loading={sendingReset} loadingText="Enviando…">
            Alterar senha
          </AppButton>
          <AppButton variant="danger" onPress={handleLogout}>
            Sair da conta
          </AppButton>
          <AppButton
            variant="danger-ghost"
            onPress={handleDelete}
            loading={deleting}
            loadingText="Excluindo…"
            className="mt-6"
          >
            Excluir conta
          </AppButton>
        </VStack>
      </ScrollView>
    </Screen>
  );
};

export default ProfileScreen;
