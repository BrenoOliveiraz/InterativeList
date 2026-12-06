import React, { useState } from 'react';
import { Box, Button, HStack, Pressable, ScrollView, Text } from 'native-base';
import Screen from '../components/Screen';
import ScreenHeader from '../components/ScreenHeader';
import TextField from '../components/TextField';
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
      <ScrollView flex={1} keyboardShouldPersistTaps="handled">
        <Box>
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
        </Box>

        {error && (
          <Text color="red.400" fontSize="sm" mb={2} accessibilityLiveRegion="polite" accessibilityRole="alert">
            {error}
          </Text>
        )}

        <Button
          onPress={handleSubmit}
          isLoading={loading}
          isLoadingText="Criando conta…"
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
          Criar conta
        </Button>

        <HStack justifyContent="center" alignItems="center" mt={4} flexWrap="wrap">
          <Text color="gray.300">Já tem conta?</Text>
          <Pressable onPress={() => navigation.goBack()} minH={12} px={2} justifyContent="center" accessibilityRole="button">
            <Text color="cyan.400" fontWeight="medium">Entrar</Text>
          </Pressable>
        </HStack>
      </ScrollView>
    </Screen>
  );
}
