import { auth, db } from './FirebaseConfig';
import { createUserWithEmailAndPassword, sendPasswordResetEmail } from 'firebase/auth';
import {
  arrayRemove,
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { useEffect, useState } from 'react';
import type { ListItem, ShoppingList } from '../types';

// ─── Conta ──────────────────────────────────────────────────────────────────

/** Cria a conta. Lança o erro do Firebase para a tela mostrar a mensagem certa. */
export async function handleRegistration(formData: { nome: string; email: string; senha: string }) {
  const email = formData.email.trim().toLowerCase();
  const { user } = await createUserWithEmailAndPassword(auth, email, formData.senha);
  await setDoc(doc(db, 'users', user.uid), {
    uid: user.uid,
    nome: formData.nome.trim(),
    email,
  });
}

export function requestPasswordReset(email: string) {
  return sendPasswordResetEmail(auth, email.trim().toLowerCase());
}

export const HandleUser = () => {
  const [userData, setUserData] = useState<{ nome: string; email: string; uid: string } | null>(null);

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;

    getDoc(doc(db, 'users', user.uid))
      .then((snap) => {
        if (snap.exists()) setUserData(snap.data() as { nome: string; email: string; uid: string });
      })
      .catch((error) => console.error('Erro ao buscar dados do usuário:', error));
  }, []);

  return userData;
};

// ─── Listas ─────────────────────────────────────────────────────────────────

function sortLists(lists: ShoppingList[]) {
  const key = (list: ShoppingList) => list.order ?? Number.MAX_SAFE_INTEGER;
  return [...lists].sort((a, b) => key(a) - key(b));
}

/** Cria a lista e devolve o id. Lança erro se faltar nome, sessão ou conexão. */
export async function handleSaveList(
  listName: string,
  { items = [], saldo = 0 }: { items?: ListItem[]; saldo?: number } = {},
): Promise<string> {
  const name = listName.trim();
  if (!name) throw new Error('Dê um nome para a lista.');

  const user = auth.currentUser;
  if (!user || !user.email) throw new Error('Sua sessão expirou. Entre de novo.');

  const newListRef = doc(collection(db, 'lists'));
  await setDoc(newListRef, {
    id: newListRef.id,
    name,
    items,
    saldo,
    // O dono também fica em sharedWith para a lista aparecer na busca por e-mail.
    sharedWith: [user.email.toLowerCase()],
    ownerId: user.uid,
    // Novas listas vão para o fim até a pessoa reordenar.
    order: Date.now(),
    createdAt: new Date(),
  });
  return newListRef.id;
}

/** Listas das quais o usuário é dono, em tempo real e na ordem que ele definiu. */
export function fetchUserLists(onLists: (lists: ShoppingList[]) => void, onError: (error: unknown) => void) {
  const user = auth.currentUser;
  if (!user) return undefined;

  const q = query(collection(db, 'lists'), where('ownerId', '==', user.uid));
  return onSnapshot(
    q,
    (snapshot) => onLists(sortLists(snapshot.docs.map((d) => ({ ...d.data(), id: d.id }) as ShoppingList))),
    onError,
  );
}

/** Listas compartilhadas com o e-mail do usuário (exceto as dele). */
export function fetchSharedLists(onLists: (lists: ShoppingList[]) => void, onError: (error: unknown) => void) {
  const user = auth.currentUser;
  if (!user || !user.email) return undefined;

  const q = query(collection(db, 'lists'), where('sharedWith', 'array-contains', user.email.toLowerCase()));
  return onSnapshot(
    q,
    (snapshot) => {
      const lists = snapshot.docs.map((d) => ({ ...d.data(), id: d.id }) as ShoppingList);
      onLists(lists.filter((list) => list.ownerId !== user.uid));
    },
    onError,
  );
}

export async function handleRemoveList(listId: string) {
  await deleteDoc(doc(db, 'lists', listId));
}

/** Grava a nova ordem das listas numa única operação. */
export async function handleUpdateListOrder(lists: ShoppingList[]) {
  const batch = writeBatch(db);
  lists.forEach((list, index) => batch.update(doc(db, 'lists', list.id), { order: index }));
  await batch.commit();
}

/** Tira o e-mail do usuário de uma lista compartilhada. A lista continua existindo para o dono. */
export async function leaveSharedList(listId: string) {
  const email = auth.currentUser?.email;
  if (!email) throw new Error('Sua sessão expirou. Entre de novo.');
  await updateDoc(doc(db, 'lists', listId), { sharedWith: arrayRemove(email.toLowerCase()) });
}
