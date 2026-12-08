import { useCallback, useMemo, useRef, useState } from 'react';
import { Gesture } from 'react-native-gesture-handler';
import { useReducedMotion } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import {
  reorderItems,
  type ReorderableListDragEndEvent,
  type ReorderableListProps,
  type ReorderableListReorderEvent,
} from 'react-native-reorderable-list';

/**
 * Liga uma ReorderableList a dados que chegam em tempo real (Firestore).
 *
 * - Durante o arrasto a lista mostra uma cópia congelada: uma atualização no meio do
 *   gesto (sincronização, outra pessoa editando) bagunçaria as posições. O que chegou
 *   aparece quando o item assenta.
 * - O gesto de arrastar só ativa na vertical, para não roubar o deslizar lateral
 *   de "em falta" das linhas.
 */
export default function useReorderableData<T>(live: T[], onReorder: (next: T[]) => void) {
  const [frozen, setFrozen] = useState<T[] | null>(null);
  const liveRef = useRef(live);
  liveRef.current = live;
  const data = frozen ?? live;
  const reduceMotion = useReducedMotion();

  const freeze = useCallback(() => setFrozen(liveRef.current), []);
  const release = useCallback(() => setFrozen(null), []);

  const onDragStart = useCallback(() => {
    'worklet';
    scheduleOnRN(freeze);
  }, [freeze]);

  // Soltou sem mudar de lugar: não haverá onReorder, então libera aqui.
  const onDragEnd = useCallback(
    ({ from, to }: ReorderableListDragEndEvent) => {
      'worklet';
      if (from === to) scheduleOnRN(release);
    },
    [release],
  );

  const handleReorder = ({ from, to }: ReorderableListReorderEvent) => {
    const next = reorderItems(data, from, to);
    setFrozen(null);
    onReorder(next);
  };

  // Os tipos da biblioteca chamam de PanGesture o builder clássico, que no gesture-handler 3
  // virou LegacyPanGesture (o nome PanGesture agora é da API de hooks). Em tempo de execução
  // ela usa o builder clássico, que é o que passamos; o cast só alinha os nomes.
  const panGesture = useMemo(
    () => Gesture.Pan().activeOffsetY([-12, 12]) as unknown as NonNullable<ReorderableListProps<T>['panGesture']>,
    [],
  );

  // Sem esmaecer o item arrastado (o padrão da biblioteca baixa a opacidade); mantém a
  // leve ampliação, que some para quem pediu menos movimento no sistema.
  const cellAnimations = useMemo(() => (reduceMotion ? { opacity: 1, transform: [] } : { opacity: 1 }), [reduceMotion]);

  return {
    data,
    listProps: {
      onDragStart,
      onDragEnd,
      onReorder: handleReorder,
      panGesture,
      cellAnimations,
      animationDuration: 250,
      shouldUpdateActiveItem: true,
    },
  };
}
