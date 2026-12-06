import React, { useState } from 'react';
import { Box, Button, HStack, Icon, Input, Text, VStack, useToast } from 'native-base';
import { doc, updateDoc, arrayUnion } from 'firebase/firestore';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { auth, db } from '../services/FirebaseConfig';
import Screen from '../components/Screen';
import ScreenHeader from '../components/ScreenHeader';
import { dataErrorMessage, isValidEmail } from '../utils/errors';
import type { RootStackScreenProps } from '../types';

export default function ShareListScreen({ route, navigation }: RootStackScreenProps<'ShareListScreen'>) {
  const toast = useToast();
  const { listId } = route.params;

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
        render: () => (
          <HStack bg="gray.700" px={4} py={3} borderRadius="xl" space={2} alignItems="center" accessibilityLiveRegion="polite">
            <Icon as={MaterialCommunityIcons} name="check-circle" color="green.400" size="sm" />
            <Text color="white">Lista compartilhada com {email}</Text>
          </HStack>
        ),
      });
      navigation.goBack();
    } catch (e) {
      console.error('Erro ao compartilhar:', e);
      setError(dataErrorMessage(e, 'Não foi possível compartilhar a lista. Tente de novo.'));
      setLoading(false);
    }
  };

  return (
    <Screen>
      <ScreenHeader title="Compartilhar" onBack={() => navigation.goBack()} />

      <Box bg="gray.800" p={6} borderRadius="2xl">
        <VStack space={4}>
          <Icon as={MaterialCommunityIcons} name="account-plus" size="xl" color="cyan.400" alignSelf="center" accessibilityElementsHidden />

          <Text color="gray.300" textAlign="center" fontSize="md" nativeID="share-instructions">
            Digite o e-mail da pessoa que terá acesso a esta lista.
          </Text>

          <Input
            placeholder="exemplo@email.com"
            placeholderTextColor="gray.400"
            value={emailToShare}
            onChangeText={(text) => {
              setEmailToShare(text);
              setError('');
            }}
            bg="gray.700"
            color="white"
            h={12}
            px={4}
            fontSize="md"
            borderRadius="xl"
            borderWidth={1}
            borderColor={error ? 'red.500' : 'transparent'}
            _focus={{ borderColor: 'cyan.400', bg: 'gray.700' }}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            textContentType="emailAddress"
            returnKeyType="send"
            onSubmitEditing={handleShare}
            accessibilityLabel="E-mail de quem vai ter acesso"
          />

          {error ? (
            <Text color="red.400" fontSize="sm" textAlign="center" accessibilityLiveRegion="polite" accessibilityRole="alert">
              {error}
            </Text>
          ) : null}

          <Button
            mt={2}
            onPress={handleShare}
            isLoading={loading}
            isLoadingText="Compartilhando…"
            bg="cyan.400"
            _pressed={{ bg: 'cyan.500' }}
            _loading={{ bg: 'cyan.400', _text: { color: 'gray.900' } }}
            _spinner={{ color: 'gray.900' }}
            borderRadius="xl"
            h={12}
            _text={{ color: 'gray.900', fontWeight: 'bold', fontSize: 'md' }}
          >
            Compartilhar
          </Button>
        </VStack>
      </Box>

      <Text color="gray.400" fontSize="sm" textAlign="center" mt={6} px={6}>
        A pessoa convidada poderá ver, adicionar e marcar itens como comprados.
      </Text>
    </Screen>
  );
}
