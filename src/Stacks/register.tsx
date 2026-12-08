import React, { useContext, useRef, useState } from 'react';
import { ScrollView, type TextInput } from 'react-native';

import { HStack } from '../components/ui/hstack';
import { Text } from '../components/ui/text';
import { Pressable } from '../components/ui/pressable';
import Screen from '../components/Screen';
import ScreenHeader from '../components/ScreenHeader';
import TextField from '../components/TextField';
import PasswordField from '../components/PasswordField';
import AppButton from '../components/AppButton';
import AuthContext from '../contexts/AuthContext';
import { handleRegistration } from '../services/Api';
import { authErrorMessage, isValidEmail } from '../utils/errors';
import type { RootStackScreenProps } from '../types';

type Field = 'nome' | 'email' | 'senha';

export default function FormRegister({ navigation }: RootStackScreenProps<'FormRegister'>) {
  const { isGuest, refresh } = useContext(AuthContext);
  const [form, setForm] = useState({ nome: '', email: '', senha: '' });
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<Field, string>>>({});
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const emailRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const passwordRef = useRef<React.ComponentRef<typeof TextInput>>(null);

  const setField = (field: Field, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    setError(null);
  };

  const validate = () => {
    const next: Partial<Record<Field, string>> = {};
    if (!form.nome.trim()) next.nome = 'Informe seu nome.';
    if (!isValidEmail(form.email)) next.email = 'Informe um e-mail válido.';
    if (form.senha.length < 6) next.senha = 'A senha precisa ter pelo menos 6 caracteres.';
    setFieldErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setLoading(true);
    setError(null);
    try {
      await handleRegistration(form);
      if (isGuest) {
        // Visitante convertido em conta: mesma sessão, então só atualiza e volta.
        refresh();
        navigation.goBack();
      }
      // Sem sessão: o Routes troca para as telas do app automaticamente.
    } catch (e) {
      setError(authErrorMessage(e));
      setLoading(false);
    }
  };

  return (
    <Screen>
      <ScreenHeader title="Criar conta" onBack={navigation.canGoBack() ? () => navigation.goBack() : undefined} />
      <ScrollView style={{ flex: 1 }} keyboardShouldPersistTaps="handled">
        <Text className="mb-6 text-base text-soft-text">
          {isGuest
            ? 'Suas listas continuam com você. Com a conta, você pode compartilhá-las e acessar em outro aparelho.'
            : 'Com a conta, você compartilha listas com quem mora com você e acessa de qualquer aparelho.'}
        </Text>

        <TextField
          labelText="Nome"
          placeHolderText="Como você quer ser chamado"
          value={form.nome}
          onChangeText={(text) => setField('nome', text)}
          errorText={fieldErrors.nome}
          autoComplete="name"
          textContentType="name"
          autoCapitalize="words"
          returnKeyType="next"
          submitBehavior="submit"
          onSubmitEditing={() => emailRef.current?.focus()}
        />
        <TextField
          ref={emailRef}
          labelText="E-mail"
          placeHolderText="seu@email.com"
          value={form.email}
          onChangeText={(text) => setField('email', text)}
          errorText={fieldErrors.email}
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
          placeHolderText="Crie uma senha"
          helperText="Pelo menos 6 caracteres."
          value={form.senha}
          onChangeText={(text) => setField('senha', text)}
          errorText={fieldErrors.senha}
          autoComplete="new-password"
          textContentType="newPassword"
          returnKeyType="go"
          onSubmitEditing={handleSubmit}
        />

        {error && (
          <Text className="mb-2 text-sm text-deficit-coral" accessibilityLiveRegion="polite" accessibilityRole="alert">
            {error}
          </Text>
        )}

        <AppButton onPress={handleSubmit} loading={loading} loadingText="Criando conta…" className="mt-2 w-full">
          Criar conta
        </AppButton>

        <HStack className="mt-4 flex-wrap items-center justify-center">
          <Text className="text-soft-text">Já tem conta?</Text>
          <Pressable
            onPress={() => navigation.replace('Login')}
            accessibilityRole="button"
            className="min-h-12 justify-center px-2"
          >
            <Text className="font-medium text-aisle-cyan">Entrar</Text>
          </Pressable>
        </HStack>
      </ScrollView>
    </Screen>
  );
}
