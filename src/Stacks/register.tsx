import React, { useState } from 'react';
import { ScrollView } from 'react-native';

import { HStack } from '../components/ui/hstack';
import { Text } from '../components/ui/text';
import { Pressable } from '../components/ui/pressable';
import Screen from '../components/Screen';
import ScreenHeader from '../components/ScreenHeader';
import TextField from '../components/TextField';
import AppButton from '../components/AppButton';
import { handleRegistration } from '../services/Api';
import { authErrorMessage, isValidEmail } from '../utils/errors';
import type { RootStackScreenProps } from '../types';

type Field = 'nome' | 'email' | 'senha';

export default function FormRegister({ navigation }: RootStackScreenProps<'FormRegister'>) {
  const [form, setForm] = useState({ nome: '', email: '', senha: '' });
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<Field, string>>>({});
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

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

  // Após o cadastro o Firebase autentica o usuário e o Routes troca para as telas logadas.
  const handleSubmit = async () => {
    if (!validate()) return;
    setLoading(true);
    setError(null);
    try {
      await handleRegistration(form);
    } catch (e) {
      setError(authErrorMessage(e));
      setLoading(false);
    }
  };

  return (
    <Screen>
      <ScreenHeader title="Insira seus dados" onBack={() => navigation.goBack()} />
      <ScrollView style={{ flex: 1 }} keyboardShouldPersistTaps="handled">
        <TextField
          labelText="Nome"
          placeHolderText="Como você quer ser chamado"
          value={form.nome}
          onChangeText={(text) => setField('nome', text)}
          errorText={fieldErrors.nome}
          autoComplete="name"
          textContentType="name"
          returnKeyType="next"
        />
        <TextField
          labelText="E-mail"
          placeHolderText="seu@email.com"
          value={form.email}
          onChangeText={(text) => setField('email', text)}
          errorText={fieldErrors.email}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          textContentType="emailAddress"
          returnKeyType="next"
        />
        <TextField
          labelText="Senha"
          placeHolderText="Pelo menos 6 caracteres"
          secureTextEntry
          value={form.senha}
          onChangeText={(text) => setField('senha', text)}
          errorText={fieldErrors.senha}
          autoComplete="password-new"
          textContentType="newPassword"
          returnKeyType="go"
          onSubmitEditing={handleSubmit}
        />

        {error && (
          <Text className="mb-2 text-sm text-deficit-coral" accessibilityLiveRegion="polite" accessibilityRole="alert">
            {error}
          </Text>
        )}

        <AppButton onPress={handleSubmit} loading={loading} loadingText="Criando conta…" className="mt-4 w-full">
          Criar conta
        </AppButton>

        <HStack className="mt-4 flex-wrap items-center justify-center">
          <Text className="text-soft-text">Já tem conta?</Text>
          <Pressable onPress={() => navigation.goBack()} accessibilityRole="button" className="min-h-12 justify-center px-2">
            <Text className="font-medium text-aisle-cyan">Entrar</Text>
          </Pressable>
        </HStack>
      </ScrollView>
    </Screen>
  );
}
