import React, { useContext, useState } from 'react';
import { Alert } from 'react-native';
import { Box, Button, HStack, Pressable, ScrollView, Text } from 'native-base';
import Screen from '../components/Screen';
import Title from '../components/Title';
import TextField from '../components/TextField';
import AuthContext from '../contexts/AuthContext';
import { requestPasswordReset } from '../services/Api';
import { authErrorMessage, isValidEmail } from '../utils/errors';
import type { RootStackScreenProps } from '../types';

export default function Login({ navigation }: RootStackScreenProps<'Login'>) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { login } = useContext(AuthContext);

  // Após o login, o Routes troca para as telas logadas automaticamente.
  const handleLogin = async () => {
    if (!isValidEmail(email)) {
      setError('Informe um e-mail válido.');
      return;
    }
    if (!password) {
      setError('Informe sua senha.');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      await login(email, password);
    } catch (e) {
      setError(authErrorMessage(e));
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!isValidEmail(email)) {
      setError('Digite seu e-mail acima para receber o link de redefinição de senha.');
      return;
    }
    try {
      await requestPasswordReset(email);
      setError(null);
      Alert.alert('Confira seu e-mail', `Enviamos um link para redefinir a senha para ${email.trim()}.`);
    } catch (e) {
      setError(authErrorMessage(e));
    }
  };

  return (
    <Screen>
      <ScrollView flex={1} contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }} keyboardShouldPersistTaps="handled">
        <Title color="white" accessibilityRole="header">Faça login em sua conta.</Title>

        <Box mt={6}>
          <TextField
            labelText="E-mail"
            placeHolderText="seu@email.com"
            value={email}
            onChangeText={(val) => {
              setEmail(val);
              setError(null);
            }}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            textContentType="emailAddress"
            returnKeyType="next"
          />
          <TextField
            labelText="Senha"
            placeHolderText="Sua senha"
            secureTextEntry
            value={password}
            onChangeText={(val) => {
              setPassword(val);
              setError(null);
            }}
            autoComplete="password"
            textContentType="password"
            returnKeyType="go"
            onSubmitEditing={handleLogin}
          />
        </Box>

        {error && (
          <Text color="red.400" fontSize="sm" mb={2} accessibilityLiveRegion="polite" accessibilityRole="alert">
            {error}
          </Text>
        )}

        <Button
          onPress={handleLogin}
          isLoading={loading}
          isLoadingText="Entrando…"
          w="100%"
          h={12}
          mt={4}
          bg="cyan.400"
          _pressed={{ bg: 'cyan.500' }}
          _text={{ color: 'gray.900', fontWeight: 'bold', fontSize: 'md' }}
          _loading={{ bg: 'cyan.400', _text: { color: 'gray.900' } }}
          _spinner={{ color: 'gray.900' }}
          borderRadius="xl"
        >
          Entrar
        </Button>

        <Pressable
          onPress={handleForgotPassword}
          alignSelf="center"
          minH={12}
          px={3}
          justifyContent="center"
          accessibilityRole="button"
        >
          <Text color="cyan.400">Esqueceu sua senha?</Text>
        </Pressable>

        <HStack justifyContent="center" alignItems="center" mt={4} flexWrap="wrap">
          <Text color="gray.300">Ainda não tem cadastro?</Text>
          <Pressable
            onPress={() => navigation.navigate('FormRegister')}
            minH={12}
            px={2}
            justifyContent="center"
            accessibilityRole="button"
          >
            <Text color="cyan.400" fontWeight="medium">Crie sua conta</Text>
          </Pressable>
        </HStack>
      </ScrollView>
    </Screen>
  );
}
