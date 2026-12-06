import React, { type ReactNode } from 'react';
import { HStack, Icon, IconButton, Text, type ITextProps } from 'native-base';
import { MaterialCommunityIcons } from '@expo/vector-icons';

interface ScreenHeaderProps {
  title: string;
  /** Mostra o botão voltar. Telas raiz das abas não têm voltar. */
  onBack?: () => void;
  /** Ação à direita (ex.: adicionar). */
  right?: ReactNode;
  titleColor?: ITextProps['color'];
}

export default function ScreenHeader({ title, onBack, right, titleColor = 'white' }: ScreenHeaderProps) {
  return (
    <HStack alignItems="center" minH={12} mb={4} space={1}>
      {onBack && (
        <IconButton
          onPress={onBack}
          accessibilityLabel="Voltar"
          variant="ghost"
          borderRadius="full"
          p={3}
          ml={-3}
          _pressed={{ bg: 'gray.800' }}
          icon={<Icon as={MaterialCommunityIcons} name="arrow-left" size="lg" color="white" />}
        />
      )}
      <Text
        flex={1}
        numberOfLines={1}
        accessibilityRole="header"
        color={titleColor}
        fontSize={onBack ? '2xl' : '3xl'}
        fontWeight={onBack ? 'bold' : 'medium'}
      >
        {title}
      </Text>
      {right}
    </HStack>
  );
}
