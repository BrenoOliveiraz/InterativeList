import React from 'react';
import { View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { VStack } from './ui/vstack';
import { Text } from './ui/text';
import { Pressable } from './ui/pressable';
import AppButton from './AppButton';
import { colors } from '../theme';

type IconName = React.ComponentProps<typeof MaterialCommunityIcons>['name'];

interface CreateAccountPromptProps {
  icon: IconName;
  title: string;
  body: string;
}

/**
 * Convite para criar conta, mostrado no momento em que ela faz falta (compartilhar,
 * receber listas). A conta converte o visitante, então nada do que ele criou se perde.
 */
export default function CreateAccountPrompt({ icon, title, body }: CreateAccountPromptProps) {
  const navigation = useNavigation();

  return (
    <VStack className="items-center gap-3 px-2">
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <MaterialCommunityIcons name={icon} size={36} color={colors.aisleCyan} />
      </View>
      <Text accessibilityRole="header" className="text-center text-lg font-bold text-paper-white">
        {title}
      </Text>
      <Text className="mb-2 text-center text-base text-soft-text">{body}</Text>
      <AppButton onPress={() => navigation.navigate('FormRegister')} className="w-full">
        Criar conta
      </AppButton>
      <Pressable
        onPress={() => navigation.navigate('Login')}
        accessibilityRole="button"
        className="min-h-12 justify-center px-3"
      >
        <Text className="text-aisle-cyan">Já tenho conta</Text>
      </Pressable>
    </VStack>
  );
}
