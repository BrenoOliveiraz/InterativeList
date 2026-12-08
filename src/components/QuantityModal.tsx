import React, { useEffect, useState } from 'react';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Modal, ModalBackdrop, ModalBody, ModalCloseButton, ModalContent, ModalFooter, ModalHeader } from './ui/modal';
import { Text } from './ui/text';
import AppButton from './AppButton';
import QuantityStepper from './QuantityStepper';
import { colors } from '../theme';
import { itemQuantity } from '../utils/money';
import type { ListItem } from '../types';

interface QuantityModalProps {
  /** Item em edição; null fecha o modal. */
  item: ListItem | null;
  onClose: () => void;
  onSave: (id: string, quantity: number) => void;
}

/** Ajuste rápido da quantidade, aberto pelo "2×" ao lado do nome do item. */
export default function QuantityModal({ item, onClose, onSave }: QuantityModalProps) {
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (item) setQuantity(itemQuantity(item));
  }, [item]);

  return (
    <Modal isOpen={!!item} onClose={onClose} size="sm">
      <ModalBackdrop />
      <ModalContent className="rounded-2xl border-0 bg-cart-shell p-5">
        <ModalHeader>
          <Text className="flex-1 text-lg font-bold text-paper-white" numberOfLines={1} accessibilityRole="header">
            {item?.name}
          </Text>
          <ModalCloseButton
            accessibilityLabel="Fechar"
            className="-mr-3 h-12 w-12 items-center justify-center rounded-full data-[active=true]:bg-aisle-gray"
          >
            <MaterialCommunityIcons name="close" size={22} color={colors.softText} />
          </ModalCloseButton>
        </ModalHeader>

        <ModalBody className="my-4">
          <Text className="mb-3 text-center text-sm text-muted-label">Quantidade</Text>
          {item && <QuantityStepper value={quantity} onChange={setQuantity} label={item.name} />}
        </ModalBody>

        <ModalFooter>
          <AppButton className="flex-1" onPress={() => item && onSave(item.id, quantity)}>
            Pronto
          </AppButton>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
