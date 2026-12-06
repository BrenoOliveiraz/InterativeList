import React, { type ReactNode } from 'react';
import { HStack } from './ui/hstack';
import { Text } from './ui/text';
import IconAction from './IconAction';

interface ScreenHeaderProps {
  title: string;
  /** Mostra o botão voltar. Telas raiz das abas não têm voltar. */
  onBack?: () => void;
  /** Ação à direita (ex.: adicionar). */
  right?: ReactNode;
  /** Classe de cor do título. */
  titleClassName?: string;
}

export default function ScreenHeader({ title, onBack, right, titleClassName = 'text-paper-white' }: ScreenHeaderProps) {
  return (
    <HStack className="mb-4 min-h-12 items-center gap-1">
      {onBack && <IconAction icon="arrow-left" label="Voltar" onPress={onBack} className="-ml-3" />}
      <Text
        numberOfLines={1}
        accessibilityRole="header"
        className={`flex-1 ${onBack ? 'text-2xl font-bold' : 'text-3xl font-medium'} ${titleClassName}`}
      >
        {title}
      </Text>
      {right}
    </HStack>
  );
}
