import React from 'react';
import type { TextInputProps } from 'react-native';
import {
  FormControl,
  FormControlError,
  FormControlErrorText,
  FormControlLabel,
  FormControlLabelText,
} from './ui/form-control';
import { Input, InputField } from './ui/input';
import { colors } from '../theme';

interface TextFieldProps extends Omit<TextInputProps, 'placeholder'> {
  labelText: string;
  placeHolderText: string;
  errorText?: string | null;
  /** "canvas": direto sobre o fundo da tela; "card": dentro de um cartão. */
  surface?: 'canvas' | 'card';
  className?: string;
}

export default function TextField({
  labelText,
  placeHolderText,
  errorText,
  surface = 'canvas',
  className = '',
  ...inputProps
}: TextFieldProps) {
  return (
    <FormControl isInvalid={!!errorText} className={`mb-4 ${className}`}>
      <FormControlLabel className="mb-1">
        <FormControlLabelText className="text-sm text-soft-text">{labelText}</FormControlLabelText>
      </FormControlLabel>
      <Input
        className={`h-12 rounded-xl px-4 ${
          surface === 'canvas' ? 'border-aisle-gray bg-cart-shell' : 'border-transparent bg-aisle-gray'
        } data-[focus=true]:border-aisle-cyan data-[invalid=true]:border-danger-red`}
      >
        <InputField
          placeholder={placeHolderText}
          placeholderTextColor={colors.mutedLabel}
          accessibilityLabel={labelText}
          className="text-base text-paper-white"
          {...inputProps}
        />
      </Input>
      {errorText ? (
        <FormControlError className="mt-1">
          <FormControlErrorText className="text-xs text-deficit-coral" accessibilityLiveRegion="polite">
            {errorText}
          </FormControlErrorText>
        </FormControlError>
      ) : null}
    </FormControl>
  );
}
