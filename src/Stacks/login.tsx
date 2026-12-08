import React, { useContext, useRef, useState } from 'react';
import { Alert, ScrollView, type TextInput } from 'react-native';

import { HStack } from '../components/ui/hstack';
import { Text } from '../components/ui/text';
import { Pressable } from '../components/ui/pressable';
import Screen from '../components/Screen';
import ScreenHeader from '../components/ScreenHeader';
import TextField from '../components/TextField';
import PasswordField from '../components/PasswordField';
import AppButton from '../components/AppButton';
import AuthContext from '../contexts/AuthContext';
import { requestPasswordReset } from '../services/Api';
import { authErrorMessage, isValidEmail } from '../utils/errors';
import type { RootStackScreenProps } from '../types';

export default function Login({ navigation }: RootStackScreenProps<'Login'>) {
  const { login, isGuest } = useContext(AuthContext);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const passwordRef = useRef<React.ComponentRef<typeof TextInput>>(null);

  // Após o login, o Routes troca para as telas do app (ou atualiza a sessão) automaticamente.
  const doLogin = async () => {
    setLoading(true);
    setError(null);
    try {
      // Entrar troca o usuário (inclusive de visitante para conta), e o Routes recomeça a
      // navegação nas telas do app. Esta tela é desmontada; não precisa navegar daqui.
      await login(email, password);
    } catch (e) {
      setError(authErrorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = () => {
    if (!isValidEmail(email)) {
      setError('Informe um e-mail válido.');
      return;
    }
    if (!password) {
      setError('Informe sua senha.');
      return;
    }
    if (isGuest) {
      // Entrar numa conta existente encerra a sessão de visitante: as listas dela não vão junto.
      Alert.alert(
        'Entrar em outra conta?',
        'As listas que você criou sem cadastro ficam neste aparelho e não vão para essa conta. Para mantê-las, crie uma conta nova em vez de entrar.',
        [
          { text: 'Cancelar', style: 'cancel' },
          { text: 'Entrar mesmo assim', style: 'destructive', onPress: doLogin },
        ],
      );
      return;
    }
    doLogin();
  };

  const handleForgotPassword = async () => {
    if (!isValidEmail(email)) {
      setError('Digite seu e-mail acima para receber o link de redefinição de senha.');
      return;
    }
    try {
      await requestPasswordReset(email);
      setError(null);
      Alert.alert(
        'Confira seu e-mail',
        `Se houver uma conta com ${email.trim()}, enviamos um link para redefinir a senha.`,
      );
    } catch (e) {
      setError(authErrorMessage(e));
    }
  };

  return (
    <Screen>
      <ScreenHeader title="Entrar" onBack={navigation.canGoBack() ? () => navigation.goBack() : undefined} />
      <ScrollView style={{ flex: 1 }} keyboardShouldPersistTaps="handled">
        <Text className="mb-6 text-base text-soft-text">Use o e-mail e a senha da sua conta.</Text>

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
          autoCorrect={false}
          autoComplete="email"
          textContentType="username"
          returnKeyType="next"
          submitBehavior="submit"
          onSubmitEditing={() => passwordRef.current?.focus()}
        />
        <PasswordField
          ref={passwordRef}
          labelText="Senha"
          placeHolderText="Sua senha"
          value={password}
          onChangeText={(val) => {
            setPassword(val);
            setError(null);
          }}
          autoComplete="current-password"
          textContentType="password"
          returnKeyType="go"
          onSubmitEditing={handleLogin}
          className="mb-1"
        />

        <Pressable
          onPress={handleForgotPassword}
          accessibilityRole="button"
          className="min-h-12 justify-center self-end px-1"
        >
          <Text className="text-sm text-aisle-cyan">Esqueceu a senha?</Text>
        </Pressable>

        {error && (
          <Text className="mb-2 text-sm text-deficit-coral" accessibilityLiveRegion="polite" accessibilityRole="alert">
            {error}
          </Text>
        )}

        <AppButton onPress={handleLogin} loading={loading} loadingText="Entrando…" className="mt-2 w-full">
          Entrar
        </AppButton>

        <HStack className="mt-4 flex-wrap items-center justify-center">
          <Text className="text-soft-text">Não tem conta?</Text>
          <Pressable
            onPress={() => navigation.replace('FormRegister')}
            accessibilityRole="button"
            className="min-h-12 justify-center px-2"
          >
            <Text className="font-medium text-aisle-cyan">Criar conta</Text>
          </Pressable>
        </HStack>
      </ScrollView>
    </Screen>
  );
}
