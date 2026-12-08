import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from './ui/text';
import { colors } from '../theme';
import { avatarTint, initials } from '../utils/people';

interface PersonAvatarProps {
  name?: string | null;
  email?: string | null;
  size?: number;
  /** Borda da cor do fundo, para separar avatares sobrepostos. */
  ring?: string;
  /** Só a primeira letra: para avatares pequenos, como os da pasta de participantes. */
  single?: boolean;
}

/** Círculo colorido com as iniciais. Decorativo: quem usa mostra o nome/e-mail em texto ou no rótulo. */
export default function PersonAvatar({ name, email, size = 32, ring, single = false }: PersonAvatarProps) {
  const text = initials(name, email);
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[
        styles.circle,
        { width: size, height: size, borderRadius: size / 2, backgroundColor: colors[avatarTint(email)] },
        ring ? { borderWidth: 2, borderColor: ring } : null,
      ]}
    >
      <Text
        className="font-bold text-night-ink"
        style={{ fontSize: size * (single ? 0.55 : 0.38), lineHeight: size * (single ? 0.7 : 0.5) }}
      >
        {single ? text[0] : text}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  circle: { alignItems: 'center', justifyContent: 'center' },
});
