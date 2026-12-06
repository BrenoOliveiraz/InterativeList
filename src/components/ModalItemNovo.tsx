import React, { useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { Button, FormControl, HStack, Input, Modal, Text } from 'native-base';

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
    <Modal isOpen={isOpen} onClose={onClose} size="lg" animationPreset="slide" avoidKeyboard>
      <Modal.Content bg="gray.800" borderRadius="2xl">
        <Modal.CloseButton accessibilityLabel="Fechar" _icon={{ color: 'gray.300' }} />
        <Modal.Header bg="gray.800" borderBottomWidth={0} _text={{ color: 'cyan.400', fontWeight: 'bold' }}>
          {isEditing ? 'Editar item' : 'Novo item'}
        </Modal.Header>

        <Modal.Body>
          <FormControl>
            <FormControl.Label _text={{ color: 'gray.300' }}>
              {isEditing ? 'Nome do item' : 'O que você quer adicionar?'}
            </FormControl.Label>
            <Input
              color="white"
              fontSize="md"
              h={12}
              bg="gray.700"
              borderColor="gray.600"
              borderRadius="xl"
              placeholder="Ex.: arroz, feijão…"
              placeholderTextColor="gray.400"
              _focus={{ borderColor: 'cyan.400', bg: 'gray.700' }}
              value={itemName}
              onChangeText={setItemName}
              autoFocus
              returnKeyType="done"
              onSubmitEditing={handleSave}
              maxLength={80}
            />
          </FormControl>
        </Modal.Body>

        <Modal.Footer bg="gray.800" borderTopWidth={0}>
          <HStack w="full" justifyContent="space-between" alignItems="center">
            {isEditing && onRemove ? (
              <Button variant="ghost" h={12} onPress={handleRemove} _pressed={{ bg: 'gray.700' }}>
                <Text color="red.400" fontWeight="medium">Remover</Text>
              </Button>
            ) : (
              <HStack />
            )}
            <Button.Group space={2}>
              <Button variant="ghost" h={12} onPress={onClose} _pressed={{ bg: 'gray.700' }}>
                <Text color="gray.300">Cancelar</Text>
              </Button>
              <Button
                h={12}
                bg="cyan.400"
                _pressed={{ bg: 'cyan.500' }}
                isDisabled={!canSave}
                onPress={handleSave}
              >
                <Text color="gray.900" fontWeight="bold">
                  {isEditing ? 'Salvar' : 'Adicionar'}
                </Text>
              </Button>
            </Button.Group>
          </HStack>
        </Modal.Footer>
      </Modal.Content>
    </Modal>
  );
}
