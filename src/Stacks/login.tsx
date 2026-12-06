// src/screens/login/login.js
import React, { useState, useContext } from 'react';
import { Box, Button, Link, VStack, Text } from 'native-base';
import { TouchableOpacity } from 'react-native';
import Title from '../components/Title';
import TextField from '../components/TextField';
import AuthContext from '../contexts/AuthContext';
import type { RootStackScreenProps } from '../types';

export default function Login({ navigation }: RootStackScreenProps<'Login'>) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login } = useContext(AuthContext);

  // Após o login, o Routes troca para as telas logadas automaticamente.
  const handleLogin = async () => {
    try {
      await login(email, password);
    } catch (error) {
      console.error('Erro ao fazer login:', error instanceof Error ? error.message : error);
    }
  };

  return (
    <VStack alignItems="center" flex={1} p={5} justifyContent='center' bg="gray.900">
      <Title color="white">Faça Login em sua conta.</Title>
      <Box>
        <TextField
          labelText="Email"
          placeHolderText="Insira seu endereço de E-mail"
          value={email}
          onChangeText={(val) => setEmail(val)}
        />
        <TextField
          labelText="Senha"
          placeHolderText="Insira sua Senha"
          secureTextEntry
          value={password}
          onChangeText={(val) => setPassword(val)}
        />
      </Box>
      <Button onPress={handleLogin} w="100%" bg="green.500" mt={10} borderRadius="lg">
        Entrar
      </Button>
      <Link href="#" mt={2} _text={{ color: "white" }}>Esqueceu sua senha?</Link>
      <Box w="100%" flexDirection="row" justifyContent="center" mt={8}>
        <Text color="white">Ainda não tem cadastro? </Text>
        <TouchableOpacity onPress={() => navigation.navigate("FormRegister")}>
          <Text color="green.500">Faça seu Cadastro.</Text>
        </TouchableOpacity>
      </Box>
    </VStack>
  );
}
