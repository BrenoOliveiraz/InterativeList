import { useCallback, useEffect, useRef, useState } from 'react';
import { doc, onSnapshot, runTransaction, updateDoc } from 'firebase/firestore';
import { db } from '../services/FirebaseConfig';
import { dataErrorMessage, isOfflineError } from '../utils/errors';
import type { ListItem } from '../types';

type Recipe = (current: ListItem[]) => ListItem[];

/**
 * Itens de uma lista em tempo real.
 *
 * Toda alteração é uma "receita" aplicada sobre a versão mais recente do servidor,
 * dentro de uma transação. Assim, se outra pessoa da casa marcou ou adicionou um item
 * ao mesmo tempo, a mudança dela não é apagada. Sem conexão, a receita é aplicada sobre
 * o último estado recebido e o Firestore envia quando a rede voltar.
 */
export default function useList(listId: string) {
  const [items, setItems] = useState<ListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [missing, setMissing] = useState(false);
  const latest = useRef<ListItem[]>([]);

  useEffect(() => {
    if (!listId) {
      setMissing(true);
      setLoading(false);
      return;
    }

    setLoading(true);
    const unsubscribe = onSnapshot(
      doc(db, 'lists', listId),
      (snap) => {
        const next = snap.exists() ? ((snap.data().items as ListItem[] | undefined) ?? []) : [];
        latest.current = next;
        setItems(next);
        setMissing(!snap.exists());
        setLoadError(null);
        setLoading(false);
      },
      (error) => {
        console.error('Erro ao ouvir a lista:', error);
        setLoadError(dataErrorMessage(error, 'Não foi possível carregar a lista. Verifique sua conexão.'));
        setLoading(false);
      },
    );

    return unsubscribe;
  }, [listId]);

  const mutate = useCallback(
    async (recipe: Recipe): Promise<boolean> => {
      const ref = doc(db, 'lists', listId);
      const optimistic = recipe(latest.current);
      latest.current = optimistic;
      setItems(optimistic);
      setSaveError(null);

      try {
        await runTransaction(db, async (tx) => {
          const snap = await tx.get(ref);
          if (!snap.exists()) throw Object.assign(new Error('Lista removida'), { code: 'not-found' });
          const current = (snap.data().items as ListItem[] | undefined) ?? [];
          tx.update(ref, { items: recipe(current) });
        });
        return true;
      } catch (error) {
        if (isOfflineError(error)) {
          // Fica na fila local do Firestore e sincroniza quando a conexão voltar.
          updateDoc(ref, { items: optimistic }).catch((e) => {
            console.error('Erro ao sincronizar a lista:', e);
            setSaveError(dataErrorMessage(e));
          });
          return true;
        }
        console.error('Erro ao salvar a lista:', error);
        setSaveError(dataErrorMessage(error));
        return false;
      }
    },
    [listId],
  );

  const updateItem = useCallback(
    (id: string, patch: Partial<ListItem>) =>
      mutate((current) => current.map((item) => (item.id === id ? { ...item, ...patch } : item))),
    [mutate],
  );

  /** Adiciona um ou vários itens numa única gravação. Os ids são gerados fora da receita
   *  para que uma nova tentativa da transação não duplique nem troque os itens. */
  const addItems = useCallback(
    (names: string[]) => {
      const created: ListItem[] = names.map((name) => ({
        id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`,
        name,
        price: null,
        selected: false,
      }));
      return mutate((current) => [...current, ...created]);
    },
    [mutate],
  );

  const removeItem = useCallback(
    (id: string) => mutate((current) => current.filter((item) => item.id !== id)),
    [mutate],
  );

  /** Reordena pelos ids; itens que outra pessoa adicionou durante o arrasto vão para o fim. */
  const reorder = useCallback(
    (orderedIds: string[]) =>
      mutate((current) => {
        const byId = new Map(current.map((item) => [item.id, item]));
        const ordered = orderedIds.map((id) => byId.get(id)).filter((item): item is ListItem => !!item);
        const rest = current.filter((item) => !orderedIds.includes(item.id));
        return [...ordered, ...rest];
      }),
    [mutate],
  );

  return {
    items,
    loading,
    missing,
    loadError,
    saveError,
    dismissSaveError: () => setSaveError(null),
    updateItem,
    addItems,
    removeItem,
    reorder,
  };
}
