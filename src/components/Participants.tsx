import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { arrayRemove, doc, updateDoc } from 'firebase/firestore';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Modal, ModalBackdrop, ModalBody, ModalCloseButton, ModalContent, ModalHeader } from './ui/modal';
import { VStack } from './ui/vstack';
import { Text } from './ui/text';
import PersonAvatar from './PersonAvatar';
import Tappable from './Tappable';
import { auth, db } from '../services/FirebaseConfig';
import { colors } from '../theme';
import { dataErrorMessage } from '../utils/errors';
import type { Contact, ShoppingList } from '../types';

/** Pasta fechada: 44 px, com até 4 avatares de 16 px numa grade 2 × 2. */
const FOLDER = 44;
const MINI = 16;
const GRID = 4;
/** Painel aberto: avatares grandes, três por linha. */
const BIG = 56;

interface Person {
  email: string;
  name: string | null;
  isOwner: boolean;
  isMe: boolean;
}

/** Quem participa da lista: o dono primeiro, depois você, depois os demais por nome. */
export function participantsOf(list: ShoppingList, contacts: Contact[]): Person[] {
  const me = auth.currentUser?.email?.toLowerCase() ?? '';
  const emails = Array.from(new Set((list.sharedWith ?? []).map((e) => e.toLowerCase())));
  // Listas antigas não guardam o e-mail do dono; nelas ele é o primeiro de sharedWith (criação).
  const owner = list.ownerEmail?.toLowerCase() ?? emails[0] ?? '';
  const people = emails.map((email) => ({
    email,
    name: email === me ? 'Você' : (contacts.find((c) => c.email === email)?.name ?? null),
    isOwner: email === owner,
    isMe: email === me,
  }));
  const rank = (p: Person) => (p.isOwner ? 0 : p.isMe ? 1 : 2);
  return people.sort((a, b) => rank(a) - rank(b) || (a.name ?? a.email).localeCompare(b.name ?? b.email, 'pt-BR'));
}

/** Nome curto embaixo do avatar: o nome do contato ou o começo do e-mail. */
const shortName = (p: Person) => p.name ?? p.email.split('@')[0];

interface ParticipantsProps {
  list: ShoppingList;
  contacts: Contact[];
}

/**
 * Pasta de participantes ao lado do nome da lista, como apps agrupados na tela inicial.
 * Tocar abre a pasta: todos os participantes, e o dono pode tirar o acesso de quem quiser.
 */
export default function Participants({ list, contacts }: ParticipantsProps) {
  const [open, setOpen] = useState(false);
  const [removing, setRemoving] = useState<string | null>(null);
  const people = participantsOf(list, contacts);
  if (people.length < 2) return null;

  const iAmOwner = list.ownerId === auth.currentUser?.uid;
  // O dono tira qualquer um (menos ele); quem recebeu a lista só pode sair dela.
  const canRemove = (p: Person) => !p.isOwner && (iAmOwner || p.isMe);

  // Com mais de 4 pessoas, o último quadrado da pasta vira "+N".
  const overflow = people.length > GRID;
  const minis = people.slice(0, overflow ? GRID - 1 : GRID);
  const extra = people.length - minis.length;

  const remove = (p: Person) => {
    const title = p.isMe ? 'Sair da lista?' : 'Remover da lista?';
    const body = p.isMe
      ? `Você deixa de ver "${list.name}". Para voltar, o dono precisa compartilhar de novo.`
      : `${shortName(p)} deixa de ver "${list.name}".`;
    Alert.alert(title, body, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: p.isMe ? 'Sair' : 'Remover',
        style: 'destructive',
        onPress: async () => {
          setRemoving(p.email);
          try {
            await updateDoc(doc(db, 'lists', list.id), { sharedWith: arrayRemove(p.email) });
            if (p.isMe || people.length <= 2) setOpen(false);
          } catch (e) {
            Alert.alert('Não foi possível remover', dataErrorMessage(e));
          } finally {
            setRemoving(null);
          }
        },
      },
    ]);
  };

  return (
    <>
      <Tappable
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={`${people.length} participantes`}
        accessibilityHint="Abre a lista de quem participa"
        hitSlop={4}
        style={styles.folder}
        pressedStyle={styles.folderPressed}
      >
        {minis.map((p) => (
          <PersonAvatar key={p.email} name={p.isMe ? null : p.name} email={p.email} size={MINI} single />
        ))}
        {overflow && (
          <View style={styles.more}>
            <Text className="font-bold text-paper-white" style={{ fontSize: 8, lineHeight: 10 }}>
              +{extra}
            </Text>
          </View>
        )}
      </Tappable>

      <Modal isOpen={open} onClose={() => setOpen(false)} size="lg">
        <ModalBackdrop />
        <ModalContent className="max-h-[80%] border-0 bg-cart-shell p-5" style={{ borderRadius: 28 }}>
          <ModalHeader>
            <VStack className="flex-1">
              <Text className="text-lg font-bold text-paper-white" accessibilityRole="header" numberOfLines={1}>
                {list.name}
              </Text>
              <Text className="text-sm text-muted-label">{people.length} participantes</Text>
            </VStack>
            <ModalCloseButton
              accessibilityLabel="Fechar"
              className="-mr-3 h-12 w-12 items-center justify-center rounded-full data-[active=true]:bg-aisle-gray"
            >
              <MaterialCommunityIcons name="close" size={22} color={colors.softText} />
            </ModalCloseButton>
          </ModalHeader>
          <ModalBody className="mt-4">
            <ScrollView>
              <View style={styles.grid}>
                {people.map((p) => (
                  <View
                    key={p.email}
                    style={[styles.cell, removing === p.email && { opacity: 0.4 }]}
                    accessible
                    accessibilityLabel={`${p.isMe ? 'Você' : (p.name ?? p.email)}${p.isOwner ? ', dono' : ''}`}
                    accessibilityActions={
                      canRemove(p) ? [{ name: 'activate', label: p.isMe ? 'Sair' : 'Remover' }] : []
                    }
                    onAccessibilityAction={() => canRemove(p) && remove(p)}
                  >
                    <View>
                      <PersonAvatar name={p.isMe ? null : p.name} email={p.email} size={BIG} />
                      {canRemove(p) && (
                        <Tappable
                          onPress={() => remove(p)}
                          disabled={removing !== null}
                          importantForAccessibility="no"
                          hitSlop={12}
                          style={styles.removeBadge}
                          pressedStyle={{ opacity: 0.7 }}
                        >
                          <MaterialCommunityIcons name="minus" size={16} color={colors.paperWhite} />
                        </Tappable>
                      )}
                    </View>
                    <Text className="mt-2 text-center text-sm text-paper-white" numberOfLines={1}>
                      {shortName(p)}
                    </Text>
                    <Text
                      className={`text-center text-xs ${p.isOwner ? 'font-bold text-aisle-cyan' : 'text-muted-label'}`}
                      numberOfLines={1}
                    >
                      {p.isOwner ? 'Dono' : p.name && !p.isMe ? p.email : ' '}
                    </Text>
                  </View>
                ))}
              </View>
            </ScrollView>
          </ModalBody>
        </ModalContent>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  folder: {
    width: FOLDER,
    height: FOLDER,
    borderRadius: 14,
    padding: 5,
    gap: 2,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignContent: 'center',
    backgroundColor: colors.aisleGray,
  },
  folderPressed: { backgroundColor: colors.liftedGray, transform: [{ scale: 0.94 }] },
  more: {
    width: MINI,
    height: MINI,
    borderRadius: MINI / 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.liftedGray,
  },
  // paddingTop: o selo de remover sai 4 px para fora do avatar e a rolagem cortaria.
  grid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 16, paddingTop: 6, paddingBottom: 4 },
  cell: { width: '33.33%', alignItems: 'center', paddingHorizontal: 4 },
  removeBadge: {
    position: 'absolute',
    top: -4,
    left: -4,
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.dangerRed,
    borderWidth: 2,
    borderColor: colors.cartShell,
  },
});
