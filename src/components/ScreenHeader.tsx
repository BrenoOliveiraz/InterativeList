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
  /** Tamanho e peso do título, no lugar do padrão. A cor é sempre branca. */
  titleClassName?: string;
}

export default function ScreenHeader({ title, onBack, right, titleClassName }: ScreenHeaderProps) {
  const typography = titleClassName ?? (onBack ? 'text-2xl font-bold' : 'text-3xl font-medium');
  return (
    <HStack className="mb-4 min-h-12 items-center gap-1">
      {onBack && <IconAction icon="arrow-left" label="Voltar" onPress={onBack} className="-ml-3" />}
      <Text numberOfLines={1} accessibilityRole="header" className={`flex-1 text-paper-white ${typography}`}>
        {title}
      </Text>
      {right}
    </HStack>
  );
}
