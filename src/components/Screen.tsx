import React, { type ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, CONTENT_MAX_WIDTH } from '../theme';

interface ScreenProps {
  children: ReactNode;
  /** Telas dentro das abas: a tab bar já cuida da margem inferior. */
  inTabs?: boolean;
  /** Margem lateral padrão de 20. Desligue quando a tela controla as próprias margens. */
  padded?: boolean;
  /** Aplica a margem do indicador de início. Desligue quando um rodapé fixo cuida disso. */
  bottomInset?: boolean;
}

/**
 * Contêiner de tela: respeita notch, Dynamic Island, barra de status e indicador de início,
 * sobe o conteúdo quando o teclado abre (iOS) e limita a largura em tablets.
 */
export default function Screen({ children, inTabs = false, padded = true, bottomInset = true }: ScreenProps) {
  const insets = useSafeAreaInsets();

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View
        style={[
          styles.content,
          {
            paddingTop: insets.top + 8,
            paddingBottom: inTabs || !bottomInset ? 0 : insets.bottom,
            paddingHorizontal: padded ? 20 : 0,
          },
        ]}
      >
        {children}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.nightInk,
  },
  content: {
    flex: 1,
    width: '100%',
    maxWidth: CONTENT_MAX_WIDTH,
    alignSelf: 'center',
  },
});
