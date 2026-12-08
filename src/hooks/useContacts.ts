import { useCallback, useContext, useEffect, useState } from 'react';
import AuthContext from '../contexts/AuthContext';
import { subscribeContacts } from '../services/contacts';
import type { Contact } from '../types';

/** Contatos da conta em tempo real. Visitantes não têm contatos (não compartilham listas). */
export default function useContacts() {
  const { user, isGuest } = useContext(AuthContext);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<unknown>(null);

  useEffect(() => {
    if (!user || isGuest) {
      setContacts([]);
      setLoading(false);
      return undefined;
    }
    setLoading(true);
    const unsubscribe = subscribeContacts(
      (next) => {
        setContacts(next);
        setError(null);
        setLoading(false);
      },
      (e) => {
        console.error('Erro ao carregar contatos:', e);
        setError(e);
        setLoading(false);
      },
    );
    return unsubscribe;
  }, [user, isGuest]);

  const findByEmail = useCallback(
    (email: string) => contacts.find((c) => c.email === email.trim().toLowerCase()),
    [contacts],
  );

  return { contacts, loading, error, findByEmail };
}
