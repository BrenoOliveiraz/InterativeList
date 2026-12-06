import React, { useContext, useState } from 'react';
import { Alert, ScrollView } from 'react-native';

import { HStack } from '../components/ui/hstack';
import { Text } from '../components/ui/text';
import { Pressable } from '../components/ui/pressable';
import Screen from '../components/Screen';
import TextField from '../components/TextField';
import AppButton from '../components/AppButton';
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
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}
        keyboardShouldPersistTaps="handled"
      >
        <Text accessibilityRole="header" className="mb-6 text-center text-3xl font-medium text-paper-white">
          Faça login em sua conta.
        </Text>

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

        {error && (
          <Text className="mb-2 text-sm text-deficit-coral" accessibilityLiveRegion="polite" accessibilityRole="alert">
            {error}
          </Text>
        )}

        <AppButton onPress={handleLogin} loading={loading} loadingText="Entrando…" className="mt-4 w-full">
          Entrar
        </AppButton>

        <Pressable
          onPress={handleForgotPassword}
          accessibilityRole="button"
          className="min-h-12 justify-center self-center px-3"
        >
          <Text className="text-aisle-cyan">Esqueceu sua senha?</Text>
        </Pressable>

        <HStack className="mt-4 flex-wrap items-center justify-center">
          <Text className="text-soft-text">Ainda não tem cadastro?</Text>
          <Pressable
            onPress={() => navigation.navigate('FormRegister')}
            accessibilityRole="button"
            className="min-h-12 justify-center px-2"
          >
            <Text className="font-medium text-aisle-cyan">Crie sua conta</Text>
          </Pressable>
        </HStack>
      </ScrollView>
    </Screen>
  );
}
