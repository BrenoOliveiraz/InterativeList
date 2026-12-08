import React, { type ReactNode } from 'react';
import { StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Button, ButtonSpinner, ButtonText } from './ui/button';
import { colors, primaryGradient } from '../theme';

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
  // O fundo do primário é o gradiente desenhado abaixo; ao pressionar, ele escurece.
  primary: 'overflow-hidden bg-transparent data-[active=true]:opacity-80',
  outline: 'border border-lifted-gray bg-transparent data-[active=true]:bg-cart-shell',
  danger: 'border border-deficit-coral bg-transparent data-[active=true]:bg-cart-shell',
  ghost: 'bg-transparent data-[active=true]:bg-aisle-gray',
  'danger-ghost': 'bg-transparent data-[active=true]:bg-aisle-gray',
};

const textClass: Record<Variant, string> = {
  primary: 'text-paper-white font-bold',
  outline: 'text-paper-white',
  danger: 'text-deficit-coral',
  ghost: 'text-soft-text',
  'danger-ghost': 'text-deficit-coral',
};

/** Botões do DESIGN.md: gradiente laranja → vermelho com texto branco, outline, destrutivo e fantasma. Sempre 48 de altura. */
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
      {variant === 'primary' && (
        <LinearGradient colors={primaryGradient} style={StyleSheet.absoluteFill} pointerEvents="none" />
      )}
      {loading ? <ButtonSpinner color={colors.paperWhite} /> : leading}
      <ButtonText className={`text-base ${textClass[variant]}`}>
        {loading && loadingText ? loadingText : children}
      </ButtonText>
    </Button>
  );
}
