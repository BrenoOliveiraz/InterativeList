import React, { type ReactNode } from 'react';
import { Button, ButtonSpinner, ButtonText } from './ui/button';
import { colors } from '../theme';

type Variant = 'primary' | 'outline' | 'danger' | 'ghost' | 'danger-ghost';

interface AppButtonProps {
  children: string;
  onPress?: () => void;
  variant?: Variant;
  loading?: boolean;
  /** Texto enquanto carrega, ex.: "Entrando…". */
  loadingText?: string;
  disabled?: boolean;
  /** Raio grande (16) para o botão de rodapé; o padrão é 12. */
  footer?: boolean;
  leading?: ReactNode;
  className?: string;
}

const buttonClass: Record<Variant, string> = {
  primary: 'bg-aisle-cyan data-[active=true]:bg-aisle-cyan-strong',
  outline: 'border border-lifted-gray bg-transparent data-[active=true]:bg-cart-shell',
  danger: 'border border-deficit-coral bg-transparent data-[active=true]:bg-cart-shell',
  ghost: 'bg-transparent data-[active=true]:bg-aisle-gray',
  'danger-ghost': 'bg-transparent data-[active=true]:bg-aisle-gray',
};

const textClass: Record<Variant, string> = {
  primary: 'text-night-ink font-bold',
  outline: 'text-paper-white',
  danger: 'text-deficit-coral',
  ghost: 'text-soft-text',
  'danger-ghost': 'text-deficit-coral',
};

/** Botões do DESIGN.md: ciano com texto escuro, outline, destrutivo e fantasma. Sempre 48 de altura. */
export default function AppButton({
  children,
  onPress,
  variant = 'primary',
  loading = false,
  loadingText,
  disabled = false,
  footer = false,
  leading,
  className = '',
}: AppButtonProps) {
  return (
    <Button
      onPress={onPress}
      isDisabled={disabled || loading}
      accessibilityState={{ busy: loading, disabled: disabled || loading }}
      className={`h-12 px-5 ${footer ? 'rounded-2xl' : 'rounded-xl'} ${buttonClass[variant]} ${
        loading ? 'data-[disabled=true]:opacity-100' : ''
      } ${className}`}
    >
      {loading ? (
        <ButtonSpinner color={variant === 'primary' ? colors.nightInk : colors.paperWhite} />
      ) : (
        leading
      )}
      <ButtonText className={`text-base ${textClass[variant]}`}>
        {loading && loadingText ? loadingText : children}
      </ButtonText>
    </Button>
  );
}
