import React, { createContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { signInWithEmailAndPassword, onAuthStateChanged } from 'firebase/auth';
import { auth } from '../services/FirebaseConfig';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });

    return () => unsubscribe();
  }, []);

  // Lança o erro do Firebase para a tela de login mostrar a mensagem.
  const login = async (email, password) => {
    const { user: signedIn } = await signInWithEmailAndPassword(auth, email.trim(), password);
    const token = await signedIn.getIdToken();
    await AsyncStorage.setItem('userToken', token);
    setUser(signedIn);
  };

  const logout = async () => {
    await auth.signOut();
    await AsyncStorage.removeItem('userToken');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
