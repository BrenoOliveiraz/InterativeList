import React, { forwardRef } from 'react';
import { View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable } from './ui/pressable';
import { colors, primaryGradient } from '../theme';

type IconName = React.ComponentProps<typeof MaterialCommunityIcons>['name'];

interface IconActionProps extends Omit<React.ComponentProps<typeof Pressable>, 'children'> {
  icon: IconName;
  /** Obrigatório: é o que o leitor de tela anuncia. */
  label: string;
  color?: string;
  size?: number;
  /** "primary": círculo com o gradiente do botão principal e ícone branco (a ação principal da tela). */
  variant?: 'plain' | 'primary';
  className?: string;
}

/** Botão só de ícone com área de toque de 48 × 48. Aceita ref (ex.: gatilho de Menu). */
const IconAction = forwardRef<React.ComponentRef<typeof Pressable>, IconActionProps>(function IconAction(
  { icon, label, color = colors.paperWhite, size = 24, variant = 'plain', className = '', ...rest },
  ref,
) {
  const isPrimary = variant === 'primary';

  return (
    <Pressable
      ref={ref}
      accessibilityRole="button"
      accessibilityLabel={label}
      className={`h-12 w-12 items-center justify-center rounded-full ${
        isPrimary ? 'data-[active=true]:opacity-80' : 'data-[active=true]:bg-cart-shell'
      } ${className}`}
      {...rest}
    >
      {isPrimary ? (
        <View style={{ width: size, height: size, borderRadius: size / 2, overflow: 'hidden' }}>
          <LinearGradient
            colors={primaryGradient}
            style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}
          >
            <MaterialCommunityIcons name={icon} size={Math.round(size * 0.7)} color={colors.paperWhite} />
          </LinearGradient>
        </View>
      ) : (
        <MaterialCommunityIcons name={icon} size={size} color={color} />
      )}
    </Pressable>
  );
});

export default IconAction;
