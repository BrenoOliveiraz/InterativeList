import React, { useContext, useState } from 'react';
import { View } from 'react-native';
import { doc, updateDoc, arrayUnion } from 'firebase/firestore';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { Box } from '../components/ui/box';
import { HStack } from '../components/ui/hstack';
import { VStack } from '../components/ui/vstack';
import { Text } from '../components/ui/text';
import { Toast, ToastDescription, useToast } from '../components/ui/toast';
import { auth, db } from '../services/FirebaseConfig';
import Screen from '../components/Screen';
import ScreenHeader from '../components/ScreenHeader';
import TextField from '../components/TextField';
import AppButton from '../components/AppButton';
import CreateAccountPrompt from '../components/CreateAccountPrompt';
import AuthContext from '../contexts/AuthContext';
import { colors } from '../theme';
import { dataErrorMessage, isValidEmail } from '../utils/errors';
import type { RootStackScreenProps } from '../types';

export default function ShareListScreen({ route, navigation }: RootStackScreenProps<'ShareListScreen'>) {
  const toast = useToast();
  const { listId } = route.params;
  const { isGuest } = useContext(AuthContext);

  const [emailToShare, setEmailToShare] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleShare = async () => {
    const email = emailToShare.trim().toLowerCase();

    if (!email) {
      setError('Digite o e-mail da pessoa.');
      return;
    }
    if (!isValidEmail(email)) {
      setError('Esse e-mail não parece válido. Confira e tente de novo.');
      return;
    }
    if (email === auth.currentUser?.email?.toLowerCase()) {
      setError('Esse é o seu e-mail. Digite o de quem vai usar a lista com você.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      // arrayUnion não duplica o e-mail se ele já tiver acesso.
      await updateDoc(doc(db, 'lists', listId), { sharedWith: arrayUnion(email) });
      toast.show({
        placement: 'top',
        render: ({ id }) => (
          <Toast nativeID={`toast-${id}`} className="rounded-xl border-0 bg-aisle-gray px-4 py-3">
            <HStack className="items-center gap-2">
              <MaterialCommunityIcons name="check-circle" size={20} color={colors.surplusGreen} />
              <ToastDescription className="text-paper-white">Lista compartilhada com {email}</ToastDescription>
            </HStack>
          </Toast>
        ),
      });
      navigation.goBack();
    } catch (e) {
      console.error('Erro ao compartilhar:', e);
      setError(dataErrorMessage(e, 'Não foi possível compartilhar a lista. Tente de novo.'));
      setLoading(false);
    }
  };

  // Compartilhar exige e-mail dos dois lados: é aqui que o visitante é convidado a criar conta.
  if (isGuest) {
    return (
      <Screen>
        <ScreenHeader title="Compartilhar" onBack={() => navigation.goBack()} />
        <VStack className="flex-1 justify-center pb-12">
          <CreateAccountPrompt
            icon="account-multiple-plus-outline"
            title="Crie uma conta para compartilhar"
            body="Quem recebe a lista precisa saber que ela é sua. Leva menos de um minuto, e esta e as outras listas continuam com você."
          />
        </VStack>
      </Screen>
    );
  }

  return (
    <Screen>
      <ScreenHeader title="Compartilhar" onBack={() => navigation.goBack()} />

      <Box className="rounded-2xl bg-cart-shell p-6">
        <VStack className="gap-4">
          <View style={{ alignSelf: 'center' }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
            <MaterialCommunityIcons name="account-plus" size={36} color={colors.aisleCyan} />
          </View>

          <Text className="text-center text-base text-soft-text">
            Digite o e-mail da pessoa que terá acesso a esta lista.
          </Text>

          <TextField
            surface="card"
            labelText="E-mail de quem vai ter acesso"
            placeHolderText="exemplo@email.com"
            value={emailToShare}
            onChangeText={(text) => {
              setEmailToShare(text);
              setError('');
            }}
            errorText={error || null}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            textContentType="emailAddress"
            returnKeyType="send"
            onSubmitEditing={handleShare}
            className="mb-0"
          />

          <AppButton onPress={handleShare} loading={loading} loadingText="Compartilhando…">
            Compartilhar
          </AppButton>
        </VStack>
      </Box>

      <Text className="mt-6 px-6 text-center text-sm text-muted-label">
        A pessoa convidada poderá ver, adicionar e marcar itens como comprados.
      </Text>
    </Screen>
  );
}
