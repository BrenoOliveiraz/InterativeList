import React from 'react';
import { FormControl, type IInputProps, Input } from 'native-base';

interface TextFieldProps extends IInputProps {
  placeHolderText: string;
  labelText: string;
  secureTextEntry?: boolean;
  value?: string;
  onChangeText?: (text: string) => void;
  errorText?: string | null;
}

export default function TextField({
  placeHolderText,
  labelText,
  secureTextEntry = false,
  value,
  onChangeText,
  errorText,
  ...rest
}: TextFieldProps) {
  return (
    <FormControl isInvalid={!!errorText} mb={4}>
      <FormControl.Label _text={{ color: 'gray.300', fontSize: 'sm' }}>{labelText}</FormControl.Label>
      <Input
        placeholder={placeHolderText}
        placeholderTextColor="gray.400"
        w="100%"
        h={12}
        fontSize="md"
        color="white"
        bg="gray.800"
        borderColor={errorText ? 'red.500' : 'gray.700'}
        borderRadius="xl"
        _focus={{ borderColor: 'cyan.400', bg: 'gray.800' }}
        _invalid={{ borderColor: 'red.500' }}
        secureTextEntry={secureTextEntry}
        value={value}
        onChangeText={onChangeText}
        accessibilityLabel={labelText}
        {...rest}
      />
      {errorText ? (
        <FormControl.ErrorMessage _text={{ color: 'red.400', fontSize: 'xs' }}>{errorText}</FormControl.ErrorMessage>
      ) : null}
    </FormControl>
  );
}
