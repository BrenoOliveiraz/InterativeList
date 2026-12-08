import React, { useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Modal, ModalBackdrop, ModalBody, ModalCloseButton, ModalContent, ModalFooter, ModalHeader } from './ui/modal';
import { HStack } from './ui/hstack';
import { Text } from './ui/text';
import TextField from './TextField';
import AppButton from './AppButton';
import QuantityStepper from './QuantityStepper';
import { colors } from '../theme';

interface EditItemModalProps {
  /** Item em edição; null fecha o modal. */
  item: { id: string; name: string; missing: boolean; quantity: number } | null;
  onClose: () => void;
  onSave: (id: string, changes: { name: string; quantity: number }) => void;
  onRemove: (id: string) => void;
  /** Mesmo comando do gesto de deslizar, para quem não descobre ou não usa gestos. */
  onToggleMissing: (id: string, missing: boolean) => void;
}

export default function EditItemModal({ item, onClose, onSave, onRemove, onToggleMissing }: EditItemModalProps) {
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState(1);
  const canSave = name.trim().length > 0;

  useEffect(() => {
    if (item) {
      setName(item.name);
      setQuantity(item.quantity);
    }
  }, [item]);

  const handleSave = () => {
    if (!item || !canSave) return;
    onSave(item.id, { name: name.trim(), quantity });
  };

  const handleRemove = () => {
    if (!item) return;
    Alert.alert('Remover item?', `"${item.name}" sai da lista para todos que têm acesso.`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Remover', style: 'destructive', onPress: () => onRemove(item.id) },
    ]);
  };

  return (
    <Modal isOpen={!!item} onClose={onClose} size="lg" avoidKeyboard>
      <ModalBackdrop />
      <ModalContent className="rounded-2xl border-0 bg-cart-shell p-5">
        <ModalHeader>
          <Text className="text-lg font-bold text-aisle-cyan" accessibilityRole="header">
            Editar item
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
            labelText="Nome do item"
            placeHolderText="Nome do item"
            value={name}
            onChangeText={setName}
            autoCapitalize="sentences"
            returnKeyType="done"
            onSubmitEditing={handleSave}
            maxLength={80}
          />
          <Text className="mb-2 text-sm text-soft-text">Quantidade</Text>
          <QuantityStepper value={quantity} onChange={setQuantity} label={name || 'item'} />
          <Text className="mb-4 mt-2 text-center text-xs text-muted-label">O preço do item é por unidade.</Text>
          {item && (
            <AppButton
              variant="outline"
              onPress={() => onToggleMissing(item.id, !item.missing)}
              leading={
                <MaterialCommunityIcons
                  name={item.missing ? 'undo-variant' : 'store-remove-outline'}
                  size={18}
                  color={item.missing ? colors.paperWhite : colors.shelfAmber}
                />
              }
              className="w-full"
            >
              {item.missing ? 'Voltar para a lista' : 'Marcar como em falta'}
            </AppButton>
          )}
        </ModalBody>

        <ModalFooter className="justify-between">
          <AppButton variant="danger-ghost" onPress={handleRemove} className="px-3">
            Remover
          </AppButton>
          <HStack className="gap-2">
            <AppButton variant="ghost" onPress={onClose} className="px-3">
              Cancelar
            </AppButton>
            <AppButton onPress={handleSave} disabled={!canSave}>
              Salvar
            </AppButton>
          </HStack>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
