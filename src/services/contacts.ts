import { doc, onSnapshot, runTransaction } from 'firebase/firestore';
import { auth, db } from './FirebaseConfig';
import type { Contact } from '../types';

/**
 * Contatos ficam no documento do próprio usuário (users/{uid}.contacts). As regras do
 * Firestore já restringem esse documento ao dono, então ninguém mais lê a agenda.
 */

function userRef() {
  const user = auth.currentUser;
  if (!user) throw new Error('Sua sessão expirou. Entre de novo.');
  return doc(db, 'users', user.uid);
}

function normalize(contacts: unknown): Contact[] {
  if (!Array.isArray(contacts)) return [];
  return contacts
    .filter((c): c is Contact => !!c && typeof c.email === 'string')
    .map((c) => ({ id: c.id || c.email, name: c.name ?? '', email: c.email.toLowerCase() }));
}

export function subscribeContacts(onContacts: (contacts: Contact[]) => void, onError: (error: unknown) => void) {
  const user = auth.currentUser;
  if (!user) return undefined;
  return onSnapshot(
    doc(db, 'users', user.uid),
    (snap) => {
      const contacts = normalize(snap.data()?.contacts);
      onContacts(contacts.sort((a, b) => (a.name || a.email).localeCompare(b.name || b.email, 'pt-BR')));
    },
    onError,
  );
}

/** Lê a versão mais recente, aplica a mudança e grava, para duas abas/aparelhos não se sobrescreverem. */
async function mutate(recipe: (current: Contact[]) => Contact[]) {
  const ref = userRef();
  await runTransaction(db, async (tx) => {
    const snap = await tx.get(ref);
    const next = recipe(normalize(snap.data()?.contacts));
    tx.set(ref, { contacts: next }, { merge: true });
  });
}

export class ContactError extends Error {}

export async function addContact(input: { name: string; email: string }) {
  const email = input.email.trim().toLowerCase();
  const name = input.name.trim();
  await mutate((current) => {
    if (current.some((c) => c.email === email)) throw new ContactError('Esse e-mail já está nos seus contatos.');
    const id = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
    return [...current, { id, name, email }];
  });
}

export async function updateContact(id: string, input: { name: string; email: string }) {
  const email = input.email.trim().toLowerCase();
  const name = input.name.trim();
  await mutate((current) => {
    if (current.some((c) => c.email === email && c.id !== id)) {
      throw new ContactError('Outro contato já usa esse e-mail.');
    }
    return current.map((c) => (c.id === id ? { ...c, name, email } : c));
  });
}

export async function removeContact(id: string) {
  await mutate((current) => current.filter((c) => c.id !== id));
}
