import { useCallback, useEffect, useRef, useState } from 'react';
import { doc, onSnapshot, updateDoc } from 'firebase/firestore';
import { db } from '../services/FirebaseConfig';
import { dataErrorMessage } from '../utils/errors';

const SAVE_DELAY_MS = 600;

/**
 * Saldo da lista em centavos, sincronizado em tempo real.
 * A digitação grava uma vez só, 600 ms depois da última tecla (e ao sair da tela),
 * e atualizações vindas do servidor não atropelam o que a pessoa está digitando.
 */
export default function useSaldo(listId: string) {
  const [saldoCents, setSaldoCents] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const pendingCents = useRef<number | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const flush = useCallback(() => {
    if (timer.current) {
      clearTimeout(timer.current);
      timer.current = null;
    }
    const cents = pendingCents.current;
    if (cents === null || !listId) return;

    updateDoc(doc(db, 'lists', listId), { saldo: cents / 100 })
      .catch((e) => {
        console.error('Erro ao salvar saldo:', e);
        setError(dataErrorMessage(e, 'Saldo não salvo. Tente de novo.'));
      })
      .finally(() => {
        if (pendingCents.current === cents) pendingCents.current = null;
      });
  }, [listId]);

  useEffect(() => {
    if (!listId) {
      setLoading(false);
      return;
    }

    const unsubscribe = onSnapshot(
      doc(db, 'lists', listId),
      (snap) => {
        if (snap.exists() && pendingCents.current === null) {
          setSaldoCents(Math.round((Number(snap.data().saldo) || 0) * 100));
        }
        setLoading(false);
      },
      (e) => {
        console.error('Erro ao carregar saldo:', e);
        setError('Não foi possível carregar o saldo.');
        setLoading(false);
      },
    );

    return () => {
      unsubscribe();
      flush();
    };
  }, [listId, flush]);

  const onChangeText = (text: string) => {
    const digits = text.replace(/\D/g, '').slice(0, 11);
    const cents = digits ? parseInt(digits, 10) : 0;
    setSaldoCents(cents);
    setError(null);
    pendingCents.current = cents;
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(flush, SAVE_DELAY_MS);
  };

  return { saldoCents, loading, error, onChangeText, flush };
}
