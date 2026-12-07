import React, { useMemo, useState } from 'react';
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
import { VStack } from './ui/vstack';
import { Text } from './ui/text';
import { Pressable } from './ui/pressable';
import { Input, InputField, InputSlot } from './ui/input';
import AppButton from './AppButton';
import { ITEM_PRESETS, normalizeItemName } from '../data/itemPresets';
import { parsePrice } from '../utils/money';
import { colors } from '../theme';
import type { ListItem } from '../types';

interface AddItemsModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** Itens atuais da lista, para marcar as sugestões e permitir desfazer. */
  items: ListItem[];
  onAdd: (names: string[]) => void;
  onRemove: (id: string) => void;
}

type ChipState = 'available' | 'added' | 'locked';

/**
 * Adicionar itens tocando nas sugestões ou buscando/digitando um item próprio.
 * Cada toque adiciona na hora; tocar de novo desfaz o que foi adicionado nesta abertura,
 * desde que ninguém tenha marcado o item nem colocado preço. O modal fica aberto até "Concluir".
 */
export default function AddItemsModal({ isOpen, onClose, items, onAdd, onRemove }: AddItemsModalProps) {
  const [query, setQuery] = useState('');
  // Nomes (normalizados) adicionados nesta abertura do modal: só estes podem ser desfeitos.
  const [sessionAdded, setSessionAdded] = useState<Set<string>>(new Set());
  const addedCount = sessionAdded.size;

  // nome normalizado → item da lista
  const byName = useMemo(() => {
    const map = new Map<string, ListItem>();
    items.forEach((item) => map.set(normalizeItemName(item.name), item));
    return map;
  }, [items]);

  const stateOf = (name: string): ChipState => {
    const key = normalizeItemName(name);
    const item = byName.get(key);
    if (!item) return 'available';
    const untouched = !item.selected && parsePrice(item.price) === null;
    return sessionAdded.has(key) && untouched ? 'added' : 'locked';
  };

  const add = (name: string) => {
    onAdd([name]);
    setSessionAdded((prev) => new Set(prev).add(normalizeItemName(name)));
  };

  const toggle = (name: string) => {
    const key = normalizeItemName(name);
    const item = byName.get(key);
    if (!item) {
      add(name);
    } else if (stateOf(name) === 'added') {
      onRemove(item.id);
      setSessionAdded((prev) => {
        const next = new Set(prev);
        next.delete(key);
        return next;
      });
    }
  };

  const normalizedQuery = normalizeItemName(query);
  const typedName = query.trim().slice(0, 80);

  // Com busca: sugestões que contêm o texto, sem categorias. Sem busca: tudo por categoria.
  const matches = useMemo(() => {
    if (!normalizedQuery) return [];
    const all = ITEM_PRESETS.flatMap((group) => group.items);
    return all.filter((name) => normalizeItemName(name).includes(normalizedQuery));
  }, [normalizedQuery]);

  const exactExists =
    !!normalizedQuery &&
    (byName.has(normalizedQuery) || matches.some((name) => normalizeItemName(name) === normalizedQuery));

  const addTyped = () => {
    if (!typedName) return;
    if (!byName.has(normalizeItemName(typedName))) add(typedName);
    setQuery('');
  };

  const handleClose = () => {
    setQuery('');
    setSessionAdded(new Set());
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} size="lg" avoidKeyboard>
      <ModalBackdrop />
      <ModalContent className="max-h-[85%] rounded-2xl border-0 bg-cart-shell p-5">
        <ModalHeader>
          <Text className="text-lg font-bold text-aisle-cyan" accessibilityRole="header">
            Adicionar itens
          </Text>
          <ModalCloseButton
            accessibilityLabel="Fechar"
            className="-mr-3 h-12 w-12 items-center justify-center rounded-full data-[active=true]:bg-aisle-gray"
          >
            <MaterialCommunityIcons name="close" size={22} color={colors.softText} />
          </ModalCloseButton>
        </ModalHeader>

        <Input className="mb-4 mt-3 h-12 rounded-xl border-transparent bg-aisle-gray px-3 data-[focus=true]:border-aisle-cyan">
          <InputSlot accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
            <MaterialCommunityIcons name="magnify" size={20} color={colors.mutedLabel} />
          </InputSlot>
          <InputField
            value={query}
            onChangeText={setQuery}
            placeholder="Buscar ou digitar um item"
            placeholderTextColor={colors.mutedLabel}
            accessibilityLabel="Buscar ou digitar um item"
            autoCapitalize="sentences"
            returnKeyType="done"
            submitBehavior="submit"
            onSubmitEditing={addTyped}
            maxLength={80}
            className="text-base text-paper-white"
          />
          {query.length > 0 && (
            <InputSlot>
              <Pressable
                onPress={() => setQuery('')}
                accessibilityRole="button"
                accessibilityLabel="Limpar busca"
                className="h-12 w-10 items-center justify-center"
              >
                <MaterialCommunityIcons name="close-circle" size={18} color={colors.mutedLabel} />
              </Pressable>
            </InputSlot>
          )}
        </Input>

        {/* O ModalBody do gluestack vem com rolagem desligada; aqui a lista de sugestões precisa rolar
            e encolher dentro do limite de altura do modal (max-h-[85%]). */}
        <ModalBody
          scrollEnabled
          className="mb-2 shrink grow-0"
          contentContainerStyle={{ paddingBottom: 8 }}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator
        >
          {normalizedQuery ? (
            <VStack className="gap-3">
              {!exactExists && (
                <Pressable
                  onPress={addTyped}
                  accessibilityRole="button"
                  accessibilityLabel={`Adicionar ${typedName}`}
                  className="min-h-12 flex-row items-center gap-2 rounded-xl bg-aisle-gray px-4 data-[active=true]:bg-lifted-gray"
                >
                  <MaterialCommunityIcons name="plus" size={18} color={colors.aisleCyan} />
                  <Text className="flex-1 text-base text-paper-white" numberOfLines={1}>
                    Adicionar <Text className="font-bold text-paper-white">“{typedName}”</Text>
                  </Text>
                </Pressable>
              )}
              {matches.length > 0 ? (
                <HStack className="flex-wrap gap-2">
                  {matches.map((name) => (
                    <SuggestionChip key={name} name={name} state={stateOf(name)} onPress={() => toggle(name)} />
                  ))}
                </HStack>
              ) : (
                exactExists && (
                  <Text className="text-sm text-muted-label">Esse item já está na lista.</Text>
                )
              )}
            </VStack>
          ) : (
            <VStack className="gap-5">
              {ITEM_PRESETS.map((group) => (
                <VStack key={group.category} className="gap-2">
                  <Text className="text-xs font-bold uppercase text-muted-label" accessibilityRole="header">
                    {group.category}
                  </Text>
                  <HStack className="flex-wrap gap-2">
                    {group.items.map((name) => (
                      <SuggestionChip key={name} name={name} state={stateOf(name)} onPress={() => toggle(name)} />
                    ))}
                  </HStack>
                </VStack>
              ))}
            </VStack>
          )}
        </ModalBody>

        <ModalFooter>
          <AppButton onPress={handleClose} className="w-full">
            {addedCount > 0 ? `Concluir · ${addedCount} ${addedCount === 1 ? 'item novo' : 'itens novos'}` : 'Concluir'}
          </AppButton>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}

interface SuggestionChipProps {
  name: string;
  state: ChipState;
  onPress: () => void;
}

/** available: toque adiciona · added: entrou agora, toque desfaz · locked: já estava na lista (ou foi marcado/precificado). */
function SuggestionChip({ name, state, onPress }: SuggestionChipProps) {
  const inList = state !== 'available';
  const label =
    state === 'available'
      ? `Adicionar ${name}`
      : state === 'added'
        ? `${name}, na lista. Toque para tirar`
        : `${name}, já está na lista`;

  return (
    <Pressable
      onPress={onPress}
      disabled={state === 'locked'}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: inList, disabled: state === 'locked' }}
      accessibilityLabel={label}
      className={`min-h-12 flex-row items-center gap-1 rounded-full border px-4 ${
        state === 'available'
          ? 'border-transparent bg-aisle-gray data-[active=true]:bg-lifted-gray'
          : state === 'added'
            ? 'border-aisle-cyan bg-transparent data-[active=true]:bg-aisle-gray'
            : 'border-aisle-gray bg-transparent'
      }`}
    >
      <MaterialCommunityIcons
        name={inList ? 'check' : 'plus'}
        size={16}
        color={state === 'locked' ? colors.mutedLabel : colors.aisleCyan}
      />
      <Text className={`text-base ${state === 'locked' ? 'text-muted-label' : 'text-paper-white'}`}>{name}</Text>
    </Pressable>
  );
}
