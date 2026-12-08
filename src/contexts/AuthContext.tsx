import React, { createContext, useCallback, useEffect, useState, type ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { onAuthStateChanged, signInAnonymously, signInWithEmailAndPassword, type User } from 'firebase/auth';
import { auth } from '../services/FirebaseConfig';

interface AuthContextValue {
  user: User | null;
  /** Usando sem cadastro (conta anônima do Firebase). */
  isGuest: boolean;
  /** Enquanto o Firebase restaura a sessão salva. */
  initializing: boolean;
  login: (email: string, password: string) => Promise<void>;
  continueAsGuest: () => Promise<void>;
  logout: () => Promise<void>;
  /** Relê o usuário depois de alterá-lo no lugar (ex.: visitante convertido em conta). */
  refresh: () => void;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  isGuest: false,
  initializing: true,
  login: async () => {},
  continueAsGuest: async () => {},
  logout: async () => {},
  refresh: () => {},
});

/**
 * Sessão do usuário.
 * - Visitante: conta anônima do Firebase, criada em "Começar agora". Usa o app sem cadastro.
 * - Conta: e-mail e senha. Um visitante vira conta pelo cadastro, mantendo as listas
 *   (ver handleRegistration em services/Api).
 */
export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [initializing, setInitializing] = useState(true);
  // O Firebase altera o mesmo objeto de usuário ao converter visitante em conta;
  // este contador força os componentes a relerem isAnonymous, email etc.
  const [, setVersion] = useState(0);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setInitializing(false);
    });
    return () => unsubscribe();
  }, []);

  // As funções lançam o erro do Firebase para a tela mostrar a mensagem.
  const login = async (email: string, password: string) => {
    const { user: signedIn } = await signInWithEmailAndPassword(auth, email.trim(), password);
    const token = await signedIn.getIdToken();
    await AsyncStorage.setItem('userToken', token);
    setUser(signedIn);
  };

  const continueAsGuest = async () => {
    await signInAnonymously(auth);
  };

  const logout = async () => {
    await auth.signOut();
    await AsyncStorage.removeItem('userToken');
    setUser(null);
  };

  const refresh = useCallback(() => {
    setUser(auth.currentUser);
    setVersion((v) => v + 1);
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, isGuest: !!user?.isAnonymous, initializing, login, continueAsGuest, logout, refresh }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
