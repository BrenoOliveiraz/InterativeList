import React, { useContext, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { HStack } from '../components/ui/hstack';
import { VStack } from '../components/ui/vstack';
import { Text } from '../components/ui/text';
import Screen from '../components/Screen';
import ScreenHeader from '../components/ScreenHeader';
import PersonAvatar from '../components/PersonAvatar';
import AppButton from '../components/AppButton';
import IconAction from '../components/IconAction';
import ContactModal from '../components/ContactModal';
import CreateAccountPrompt from '../components/CreateAccountPrompt';
import AuthContext from '../contexts/AuthContext';
import useContacts from '../hooks/useContacts';
import { deleteAccount, HandleUser, requestPasswordReset } from '../services/Api';
import { removeContact } from '../services/contacts';
import { colors } from '../theme';
import { authErrorMessage, dataErrorMessage } from '../utils/errors';
import type { Contact } from '../types';

function SectionTitle({ children }: { children: string }) {
  return (
    <Text accessibilityRole="header" className="mb-2 mt-8 text-xs font-bold text-muted-label">
      {children}
    </Text>
  );
}

const ProfileScreen = () => {
  const { user, isGuest, logout } = useContext(AuthContext);
  const userData = HandleUser();
  const { contacts, loading: loadingContacts } = useContacts();
  const [sendingReset, setSendingReset] = useState(false);
  const [deleting, setDeleting] = useState(false);
  // undefined: fechado; null: novo contato; Contact: editando.
  const [editingContact, setEditingContact] = useState<Contact | null | undefined>(undefined);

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

  const confirmRemoveContact = (contact: Contact) => {
    Alert.alert(
      'Remover contato?',
      `${contact.name || contact.email} sai dos seus contatos. As listas já compartilhadas continuam com essa pessoa.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Remover',
          style: 'destructive',
          onPress: () =>
            removeContact(contact.id).catch((e) => Alert.alert('Não foi possível remover', dataErrorMessage(e))),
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
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 32 }}>
        {/* Você */}
        <HStack className="items-center gap-4 rounded-2xl bg-cart-shell p-4">
          <PersonAvatar name={name} email={email} size={64} />
          <VStack className="flex-1">
            <Text accessibilityRole="header" className="text-xl font-bold text-paper-white" numberOfLines={1}>
              {name || 'Sem nome'}
            </Text>
            <Text className="text-sm text-muted-label" numberOfLines={1}>
              {email}
            </Text>
          </VStack>
        </HStack>

        {/* Contatos */}
        <HStack className="mt-8 items-center justify-between">
          <Text accessibilityRole="header" className="text-xs font-bold text-muted-label">
            CONTATOS{contacts.length ? ` · ${contacts.length}` : ''}
          </Text>
          <AppButton
            variant="ghost"
            onPress={() => setEditingContact(null)}
            leading={<MaterialCommunityIcons name="account-plus-outline" size={18} color={colors.aisleCyan} />}
            className="-mr-3 h-10 px-3"
          >
            Adicionar
          </AppButton>
        </HStack>

        <VStack className="mt-2 overflow-hidden rounded-2xl bg-cart-shell">
          {loadingContacts ? (
            <VStack className="items-center p-6">
              <ActivityIndicator color={colors.softText} accessibilityLabel="Carregando contatos" />
            </VStack>
          ) : contacts.length === 0 ? (
            <VStack className="items-center gap-1 p-6">
              <MaterialCommunityIcons name="account-group-outline" size={28} color={colors.mutedLabel} />
              <Text className="text-center text-sm text-muted-label">
                Salve quem mora com você para compartilhar listas com um toque, sem digitar o e-mail.
              </Text>
            </VStack>
          ) : (
            contacts.map((contact, index) => (
              <HStack
                key={contact.id}
                className={`min-h-16 items-center gap-3 py-2 pl-4 pr-1 ${index > 0 ? 'border-t border-aisle-gray' : ''}`}
              >
                <PersonAvatar name={contact.name} email={contact.email} size={40} />
                <VStack className="flex-1">
                  <Text className="text-base text-paper-white" numberOfLines={1}>
                    {contact.name || contact.email}
                  </Text>
                  {!!contact.name && (
                    <Text className="text-xs text-muted-label" numberOfLines={1}>
                      {contact.email}
                    </Text>
                  )}
                </VStack>
                <IconAction
                  icon="pencil-outline"
                  label={`Editar ${contact.name || contact.email}`}
                  color={colors.softText}
                  size={20}
                  onPress={() => setEditingContact(contact)}
                />
                <IconAction
                  icon="trash-can-outline"
                  label={`Remover ${contact.name || contact.email}`}
                  color={colors.deficitCoral}
                  size={20}
                  onPress={() => confirmRemoveContact(contact)}
                />
              </HStack>
            ))
          )}
        </VStack>

        {/* Conta */}
        <SectionTitle>CONTA</SectionTitle>
        <VStack className="gap-3">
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
            className="mt-4"
          >
            Excluir conta
          </AppButton>
        </VStack>
      </ScrollView>

      <ContactModal
        isOpen={editingContact !== undefined}
        contact={editingContact}
        onClose={() => setEditingContact(undefined)}
      />
    </Screen>
  );
};

export default ProfileScreen;
