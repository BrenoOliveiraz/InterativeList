import React, { useEffect, useState } from 'react';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Modal, ModalBackdrop, ModalBody, ModalCloseButton, ModalContent, ModalFooter, ModalHeader } from './ui/modal';
import { HStack } from './ui/hstack';
import { Text } from './ui/text';
import TextField from './TextField';
import AppButton from './AppButton';
import { auth } from '../services/FirebaseConfig';
import { addContact, ContactError, updateContact } from '../services/contacts';
import { colors } from '../theme';
import { dataErrorMessage, isValidEmail } from '../utils/errors';
import type { Contact } from '../types';

interface ContactModalProps {
  isOpen: boolean;
  /** Contato em edição; ausente cria um novo. */
  contact?: Contact | null;
  /** Para criar a partir de um e-mail já digitado (ex.: na tela de compartilhar). */
  initialEmail?: string;
  onClose: () => void;
  /** Chamado depois de salvar com sucesso. */
  onSaved?: (contact: { name: string; email: string }) => void;
}

export default function ContactModal({ isOpen, contact, initialEmail, onClose, onSaved }: ContactModalProps) {
  const editing = !!contact;
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [errors, setErrors] = useState<{ name?: string; email?: string; form?: string }>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setName(contact?.name ?? '');
    setEmail(contact?.email ?? initialEmail ?? '');
    setErrors({});
    setSaving(false);
  }, [isOpen, contact, initialEmail]);

  const handleSave = async () => {
    const next: typeof errors = {};
    const cleanEmail = email.trim().toLowerCase();
    if (!name.trim()) next.name = 'Dê um nome para reconhecer o contato.';
    if (!isValidEmail(cleanEmail)) next.email = 'Esse e-mail não parece válido.';
    else if (cleanEmail === auth.currentUser?.email?.toLowerCase()) next.email = 'Esse é o seu e-mail.';
    setErrors(next);
    if (Object.keys(next).length) return;

    setSaving(true);
    try {
      const data = { name: name.trim(), email: cleanEmail };
      if (contact) await updateContact(contact.id, data);
      else await addContact(data);
      onSaved?.(data);
      onClose();
    } catch (e) {
      setSaving(false);
      if (e instanceof ContactError) setErrors({ email: e.message });
      else setErrors({ form: dataErrorMessage(e, 'Não foi possível salvar o contato. Tente de novo.') });
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="lg" avoidKeyboard>
      <ModalBackdrop />
      <ModalContent className="rounded-2xl border-0 bg-cart-shell p-5">
        <ModalHeader>
          <Text className="text-lg font-bold text-paper-white" accessibilityRole="header">
            {editing ? 'Editar contato' : 'Novo contato'}
          </Text>
          <ModalCloseButton
            accessibilityLabel="Fechar"
            className="-mr-3 h-12 w-12 items-center justify-center rounded-full data-[active=true]:bg-aisle-gray"
          >
            <MaterialCommunityIcons name="close" size={22} color={colors.softText} />
          </ModalCloseButton>
        </ModalHeader>

        <ModalBody className="mb-2" keyboardShouldPersistTaps="handled">
          <TextField
            surface="card"
            labelText="Nome"
            placeHolderText="Ex.: Ana"
            value={name}
            onChangeText={(text) => {
              setName(text);
              setErrors((prev) => ({ ...prev, name: undefined }));
            }}
            errorText={errors.name}
            autoCapitalize="words"
            autoFocus={!initialEmail}
            maxLength={60}
            returnKeyType="next"
          />
          <TextField
            surface="card"
            labelText="E-mail"
            placeHolderText="exemplo@email.com"
            value={email}
            onChangeText={(text) => {
              setEmail(text);
              setErrors((prev) => ({ ...prev, email: undefined }));
            }}
            errorText={errors.email}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            textContentType="emailAddress"
            returnKeyType="done"
            onSubmitEditing={handleSave}
          />
          {errors.form && (
            <Text className="text-sm text-deficit-coral" accessibilityLiveRegion="polite">
              {errors.form}
            </Text>
          )}
        </ModalBody>

        <ModalFooter>
          <HStack className="gap-2">
            <AppButton variant="ghost" onPress={onClose} className="px-3">
              Cancelar
            </AppButton>
            <AppButton onPress={handleSave} loading={saving} loadingText="Salvando…">
              Salvar
            </AppButton>
          </HStack>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
