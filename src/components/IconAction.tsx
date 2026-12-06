import React, { forwardRef } from 'react';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Pressable } from './ui/pressable';
import { colors } from '../theme';

type IconName = React.ComponentProps<typeof MaterialCommunityIcons>['name'];

interface IconActionProps extends Omit<React.ComponentProps<typeof Pressable>, 'children'> {
  icon: IconName;
  /** Obrigatório: é o que o leitor de tela anuncia. */
  label: string;
  color?: string;
  size?: number;
  className?: string;
}

/** Botão só de ícone com área de toque de 48 × 48. Aceita ref (ex.: gatilho de Menu). */
const IconAction = forwardRef<React.ComponentRef<typeof Pressable>, IconActionProps>(function IconAction(
  { icon, label, color = colors.paperWhite, size = 24, className = '', ...rest },
  ref,
) {
  return (
    <Pressable
      ref={ref}
      accessibilityRole="button"
      accessibilityLabel={label}
      className={`h-12 w-12 items-center justify-center rounded-full data-[active=true]:bg-cart-shell ${className}`}
      {...rest}
    >
      <MaterialCommunityIcons name={icon} size={size} color={color} />
    </Pressable>
  );
});

export default IconAction;
