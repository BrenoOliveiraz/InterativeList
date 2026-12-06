import React, { useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import {
  Modal,
  ModalBackdrop,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalFooter,
  ModalHeader,
} from './ui/modal';
import { HStack } from './ui/hstack';
import { Text } from './ui/text';
import TextField from './TextField';
import AppButton from './AppButton';
import { colors } from '../theme';

interface Item {
  id: string;
  name: string;
}

interface AddItemModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (name: string) => void;
  /** Disponível só na edição. */
  onRemove?: (id: string) => void;
  initialData?: Item | null;
}

export default function AddItemModal({ isOpen, onClose, onSave, onRemove, initialData }: AddItemModalProps) {
  const [itemName, setItemName] = useState('');
  const isEditing = !!initialData;
  const canSave = itemName.trim().length > 0;

  useEffect(() => {
    if (isOpen) setItemName(initialData ? initialData.name : '');
  }, [isOpen, initialData]);

  const handleSave = () => {
    if (!canSave) return;
    onSave(itemName.trim());
    setItemName('');
  };

  const handleRemove = () => {
    if (!initialData || !onRemove) return;
    Alert.alert('Remover item?', `"${initialData.name}" sai da lista para todos que têm acesso.`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Remover', style: 'destructive', onPress: () => onRemove(initialData.id) },
    ]);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="lg" avoidKeyboard>
      <ModalBackdrop />
      <ModalContent className="rounded-2xl border-0 bg-cart-shell p-5">
        <ModalHeader>
          <Text className="text-lg font-bold text-aisle-cyan" accessibilityRole="header">
            {isEditing ? 'Editar item' : 'Novo item'}
          </Text>
          <ModalCloseButton
            accessibilityLabel="Fechar"
            className="-mr-3 h-12 w-12 items-center justify-center rounded-full data-[active=true]:bg-aisle-gray"
          >
            <MaterialCommunityIcons name="close" size={22} color={colors.softText} />
          </ModalCloseButton>
        </ModalHeader>

        <ModalBody className="mb-2">
          <TextField
            surface="card"
            labelText={isEditing ? 'Nome do item' : 'O que você quer adicionar?'}
            placeHolderText="Ex.: arroz, feijão…"
            value={itemName}
            onChangeText={setItemName}
            autoFocus
            returnKeyType="done"
            onSubmitEditing={handleSave}
            maxLength={80}
          />
        </ModalBody>

        <ModalFooter className="justify-between">
          {isEditing && onRemove ? (
            <AppButton variant="danger-ghost" onPress={handleRemove} className="px-3">
              Remover
            </AppButton>
          ) : (
            <Text />
          )}
          <HStack className="gap-2">
            <AppButton variant="ghost" onPress={onClose} className="px-3">
              Cancelar
            </AppButton>
            <AppButton onPress={handleSave} disabled={!canSave}>
              {isEditing ? 'Salvar' : 'Adicionar'}
            </AppButton>
          </HStack>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
