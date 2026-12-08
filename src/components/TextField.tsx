import React from 'react';
import type { TextInput, TextInputProps } from 'react-native';
import {
  FormControl,
  FormControlError,
  FormControlErrorText,
  FormControlHelper,
  FormControlHelperText,
  FormControlLabel,
  FormControlLabelText,
} from './ui/form-control';
import { Input, InputField, InputSlot } from './ui/input';
import { colors } from '../theme';

interface TextFieldProps extends Omit<TextInputProps, 'placeholder'> {
  labelText: string;
  placeHolderText: string;
  errorText?: string | null;
  /** Orientação abaixo do campo; some quando há erro. */
  helperText?: string;
  /** "canvas": direto sobre o fundo da tela; "card": dentro de um cartão. */
  surface?: 'canvas' | 'card';
  /** Elemento à direita dentro do campo (ex.: mostrar senha). */
  trailing?: React.ReactNode;
  className?: string;
}

const TextField = React.forwardRef<React.ComponentRef<typeof TextInput>, TextFieldProps>(function TextField(
  { labelText, placeHolderText, errorText, helperText, surface = 'canvas', trailing, className = '', ...inputProps },
  ref,
) {
  return (
    <FormControl isInvalid={!!errorText} className={`${/mb-/.test(className) ? '' : 'mb-4'} ${className}`}>
      <FormControlLabel className="mb-1">
        <FormControlLabelText className="text-sm text-soft-text">{labelText}</FormControlLabelText>
      </FormControlLabel>
      <Input
        className={`h-12 rounded-xl ${trailing ? 'pl-4 pr-0' : 'px-4'} ${
          surface === 'canvas' ? 'border-aisle-gray bg-cart-shell' : 'border-transparent bg-aisle-gray'
        } data-[focus=true]:border-aisle-cyan data-[invalid=true]:border-danger-red`}
      >
        <InputField
          // O template do gluestack tipa a ref do InputField como props; em runtime é o TextInput.
          ref={ref as React.Ref<never>}
          placeholder={placeHolderText}
          placeholderTextColor={colors.mutedLabel}
          accessibilityLabel={labelText}
          className="text-base text-paper-white"
          {...inputProps}
        />
        {trailing ? <InputSlot>{trailing}</InputSlot> : null}
      </Input>
      {errorText ? (
        <FormControlError className="mt-1">
          <FormControlErrorText className="text-xs text-deficit-coral" accessibilityLiveRegion="polite">
            {errorText}
          </FormControlErrorText>
        </FormControlError>
      ) : helperText ? (
        <FormControlHelper className="mt-1">
          <FormControlHelperText className="text-xs text-muted-label">{helperText}</FormControlHelperText>
        </FormControlHelper>
      ) : null}
    </FormControl>
  );
});

export default TextField;
