import React, { useContext, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, View } from 'react-native';
import { doc, onSnapshot, runTransaction } from 'firebase/firestore';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { HStack } from '../components/ui/hstack';
import { VStack } from '../components/ui/vstack';
import { Text } from '../components/ui/text';
import { Toast, ToastDescription, useToast } from '../components/ui/toast';
import { auth, db } from '../services/FirebaseConfig';
import Screen from '../components/Screen';
import ScreenHeader from '../components/ScreenHeader';
import TextField from '../components/TextField';
import AppButton from '../components/AppButton';
import Checkbox from '../components/Checkbox';
import PersonAvatar from '../components/PersonAvatar';
import Tappable from '../components/Tappable';
import ContactModal from '../components/ContactModal';
import CreateAccountPrompt from '../components/CreateAccountPrompt';
import AuthContext from '../contexts/AuthContext';
import useContacts from '../hooks/useContacts';
import { colors } from '../theme';
import { dataErrorMessage, isValidEmail } from '../utils/errors';
import type { RootStackScreenProps, ShoppingList } from '../types';

interface Row {
  email: string;
  name: string | null;
  hasAccess: boolean;
}

export default function ShareListScreen({ route, navigation }: RootStackScreenProps<'ShareListScreen'>) {
  const toast = useToast();
  const { listId } = route.params;
  const { isGuest } = useContext(AuthContext);
  const { contacts, findByEmail } = useContacts();
  const me = auth.currentUser?.email?.toLowerCase() ?? '';

  const [list, setList] = useState<ShoppingList | null>(null);
  const [loadingList, setLoadingList] = useState(true);
  // E-mails marcados. Começa com quem já tem acesso, assim que a lista carrega.
  const [selected, setSelected] = useState<Set<string> | null>(null);
  // E-mails digitados que não são contatos nem participantes: aparecem na lista, marcados.
  const [extraEmails, setExtraEmails] = useState<string[]>([]);
  const [typed, setTyped] = useState('');
  const [typedError, setTypedError] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [contactEmail, setContactEmail] = useState<string | null>(null);

  useEffect(() => {
    if (isGuest) return undefined;
    return onSnapshot(
      doc(db, 'lists', listId),
      (snap) => {
        const data = snap.exists() ? ({ ...snap.data(), id: snap.id } as ShoppingList) : null;
        setList(data);
        setLoadingList(false);
        setSelected((prev) => prev ?? new Set((data?.sharedWith ?? []).map((e) => e.toLowerCase())));
      },
      (e) => {
        console.error('Erro ao carregar a lista:', e);
        setSaveError(dataErrorMessage(e, 'Não foi possível carregar a lista.'));
        setLoadingList(false);
      },
    );
  }, [listId, isGuest]);

  const members = useMemo(() => new Set((list?.sharedWith ?? []).map((e) => e.toLowerCase())), [list]);
  const owner = list?.ownerEmail?.toLowerCase() ?? list?.sharedWith?.[0]?.toLowerCase() ?? me;

  // Contatos + quem já tem acesso + e-mails digitados agora, sem você nem o dono.
  const rows: Row[] = useMemo(() => {
    const byEmail = new Map<string, Row>();
    contacts.forEach((c) =>
      byEmail.set(c.email, { email: c.email, name: c.name || null, hasAccess: members.has(c.email) }),
    );
    members.forEach((email) => {
      if (!byEmail.has(email)) byEmail.set(email, { email, name: null, hasAccess: true });
    });
    extraEmails.forEach((email) => {
      if (!byEmail.has(email)) byEmail.set(email, { email, name: null, hasAccess: false });
    });
    byEmail.delete(me);
    byEmail.delete(owner);
    return Array.from(byEmail.values()).sort(
      (a, b) =>
        Number(b.hasAccess) - Number(a.hasAccess) || (a.name ?? a.email).localeCompare(b.name ?? b.email, 'pt-BR'),
    );
  }, [contacts, members, extraEmails, me, owner]);

  const isChecked = (email: string) => selected?.has(email) ?? false;
  const toggle = (email: string, checked: boolean) =>
    setSelected((prev) => {
      const next = new Set(prev ?? []);
      if (checked) next.add(email);
      else next.delete(email);
      return next;
    });

  const toAdd = rows.filter((r) => isChecked(r.email) && !r.hasAccess).map((r) => r.email);
  const toRemove = rows.filter((r) => !isChecked(r.email) && r.hasAccess).map((r) => r.email);
  const hasChanges = toAdd.length + toRemove.length > 0;

  const addTyped = () => {
    const email = typed.trim().toLowerCase();
    if (!email) return;
    if (!isValidEmail(email)) {
      setTypedError('Esse e-mail não parece válido. Confira e tente de novo.');
      return;
    }
    if (email === me) {
      setTypedError('Esse é o seu e-mail. Digite o de quem vai usar a lista com você.');
      return;
    }
    setTyped('');
    setTypedError('');
    toggle(email, true);

    const contact = findByEmail(email);
    if (contact || members.has(email)) return; // já aparece na lista: só marca
    setExtraEmails((prev) => (prev.includes(email) ? prev : [...prev, email]));
    Alert.alert(
      'Salvar nos contatos?',
      `${email} não está nos seus contatos. Quer salvar para compartilhar mais rápido da próxima vez?`,
      [
        { text: 'Agora não', style: 'cancel' },
        { text: 'Salvar contato', onPress: () => setContactEmail(email) },
      ],
    );
  };

  const save = async () => {
    setSaving(true);
    setSaveError('');
    try {
      // Transação: parte da versão atual, para não desfazer quem saiu da lista enquanto você editava.
      await runTransaction(db, async (tx) => {
        const ref = doc(db, 'lists', listId);
        const snap = await tx.get(ref);
        if (!snap.exists()) throw Object.assign(new Error('Lista removida'), { code: 'not-found' });
        const current: string[] = (snap.data().sharedWith ?? []).map((e: string) => e.toLowerCase());
        const next = Array.from(new Set([...current, ...toAdd])).filter((e) => !toRemove.includes(e));
        tx.update(ref, { sharedWith: next });
      });
      const parts = [
        toAdd.length ? `${toAdd.length} ${toAdd.length === 1 ? 'pessoa adicionada' : 'pessoas adicionadas'}` : '',
        toRemove.length ? `${toRemove.length} ${toRemove.length === 1 ? 'acesso removido' : 'acessos removidos'}` : '',
      ].filter(Boolean);
      toast.show({
        placement: 'top',
        render: ({ id }) => (
          <Toast nativeID={`toast-${id}`} className="rounded-xl border-0 bg-aisle-gray px-4 py-3">
            <HStack className="items-center gap-2">
              <MaterialCommunityIcons name="check-circle" size={20} color={colors.surplusGreen} />
              <ToastDescription className="text-paper-white">{parts.join(' · ')}</ToastDescription>
            </HStack>
          </Toast>
        ),
      });
      navigation.goBack();
    } catch (e) {
      console.error('Erro ao compartilhar:', e);
      setSaveError(dataErrorMessage(e, 'Não foi possível salvar. Tente de novo.'));
      setSaving(false);
    }
  };

  const handleSave = () => {
    if (!toRemove.length) {
      save();
      return;
    }
    const names = toRemove.map((email) => findByEmail(email)?.name || email).join(', ');
    Alert.alert('Remover acesso?', `${names} deixa de ver esta lista.`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Remover e salvar', style: 'destructive', onPress: save },
    ]);
  };

  // Compartilhar exige e-mail dos dois lados: é aqui que o visitante é convidado a criar conta.
  if (isGuest) {
    return (
      <Screen>
        <ScreenHeader title="Compartilhar" onBack={() => navigation.goBack()} />
        <VStack className="flex-1 justify-center pb-12">
          <CreateAccountPrompt
            icon="account-multiple-plus-outline"
            title="Crie uma conta para compartilhar"
            body="Quem recebe a lista precisa saber que ela é sua. Leva menos de um minuto, e esta e as outras listas continuam com você."
          />
        </VStack>
      </Screen>
    );
  }

  return (
    <Screen>
      <ScreenHeader title="Compartilhar" onBack={() => navigation.goBack()} />
      {list && (
        // Alinhado ao título, que começa depois da seta de voltar.
        <Text
          className="text-sm text-muted-label"
          style={{ marginTop: -14, marginBottom: 20, marginLeft: 36 }}
          numberOfLines={1}
        >
          {list.name}
        </Text>
      )}

      <ScrollView style={{ flex: 1 }} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 16 }}>
        <HStack className="items-end gap-2">
          <View style={{ flex: 1 }}>
            <TextField
              labelText="Outro e-mail"
              placeHolderText="exemplo@email.com"
              value={typed}
              onChangeText={(text) => {
                setTyped(text);
                setTypedError('');
              }}
              errorText={typedError || null}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              textContentType="emailAddress"
              returnKeyType="done"
              onSubmitEditing={addTyped}
              className="mb-0"
            />
          </View>
          <AppButton variant="outline" onPress={addTyped} disabled={!typed.trim()} className={typedError ? 'mb-7' : ''}>
            Incluir
          </AppButton>
        </HStack>

        <Text accessibilityRole="header" className="mb-2 mt-6 text-xs font-bold text-muted-label">
          QUEM TEM ACESSO
        </Text>

        {loadingList ? (
          <VStack className="items-center p-6">
            <ActivityIndicator color={colors.softText} accessibilityLabel="Carregando" />
          </VStack>
        ) : rows.length === 0 ? (
          <VStack className="items-center gap-1 rounded-2xl bg-cart-shell p-6">
            <MaterialCommunityIcons name="account-group-outline" size={28} color={colors.mutedLabel} />
            <Text className="text-center text-sm text-muted-label">
              Digite o e-mail de quem vai usar a lista com você. Salve nos contatos para marcar com um toque da próxima
              vez.
            </Text>
          </VStack>
        ) : (
          <VStack className="overflow-hidden rounded-2xl bg-cart-shell">
            {rows.map((row, index) => (
              <Tappable
                key={row.email}
                onPress={() => toggle(row.email, !isChecked(row.email))}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: isChecked(row.email) }}
                accessibilityLabel={`${row.name ?? row.email}${row.hasAccess ? ', já tem acesso' : ''}`}
                pressedStyle={styles.rowPressed}
              >
                <HStack
                  className={`min-h-16 items-center gap-3 py-2 pl-4 pr-2 ${index > 0 ? 'border-t border-aisle-gray' : ''}`}
                >
                  <PersonAvatar name={row.name} email={row.email} size={40} />
                  <VStack className="flex-1">
                    <Text className="text-base text-paper-white" numberOfLines={1}>
                      {row.name ?? row.email}
                    </Text>
                    <Text className="text-xs text-muted-label" numberOfLines={1}>
                      {row.name ? row.email : ''}
                      {row.name && row.hasAccess ? ' · ' : ''}
                      {row.hasAccess ? 'já tem acesso' : ''}
                    </Text>
                  </VStack>
                  <View importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
                    <Checkbox
                      checked={isChecked(row.email)}
                      onChange={(checked) => toggle(row.email, checked)}
                      label={row.name ?? row.email}
                    />
                  </View>
                </HStack>
              </Tappable>
            ))}
          </VStack>
        )}

        <Text className="mt-4 px-2 text-center text-sm text-muted-label">
          Quem tem acesso pode ver, adicionar e marcar itens como comprados.
        </Text>
      </ScrollView>

      {!!saveError && (
        <Text className="mb-2 text-center text-sm text-deficit-coral" accessibilityLiveRegion="polite">
          {saveError}
        </Text>
      )}
      <AppButton
        footer
        onPress={handleSave}
        disabled={!hasChanges}
        loading={saving}
        loadingText="Salvando…"
        className="mb-4"
      >
        {hasChanges ? 'Salvar acesso' : 'Nenhuma mudança'}
      </AppButton>

      <ContactModal
        isOpen={contactEmail !== null}
        initialEmail={contactEmail ?? undefined}
        onClose={() => setContactEmail(null)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  rowPressed: { backgroundColor: colors.aisleGray },
});
