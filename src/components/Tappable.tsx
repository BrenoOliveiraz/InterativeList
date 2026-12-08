import React, { useState } from 'react';
import { Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';

interface TappableProps extends Omit<PressableProps, 'style'> {
  style?: StyleProp<ViewStyle>;
  /** Estilo somado enquanto o dedo está em cima. */
  pressedStyle?: StyleProp<ViewStyle>;
}

/**
 * Pressable com estado de toque próprio e estilo fixo. Com o NativeWind, o `style` em forma
 * de função (`({ pressed }) => …`) é descartado no Pressable do React Native, e o elemento
 * perde o layout (largura, direção da linha…). Aqui o estilo é sempre um objeto.
 */
export default function Tappable({ style, pressedStyle, onPressIn, onPressOut, ...props }: TappableProps) {
  const [pressed, setPressed] = useState(false);
  return (
    <Pressable
      {...props}
      onPressIn={(e) => {
        setPressed(true);
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        setPressed(false);
        onPressOut?.(e);
      }}
      style={[style, pressed && pressedStyle]}
    />
  );
}
