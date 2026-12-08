import React, { useState } from 'react';
import { ActivityIndicator, Image, Modal, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HStack } from './ui/hstack';
import { Text } from './ui/text';
import AppButton from './AppButton';
import IconAction from './IconAction';
import { colors } from '../theme';
import type { ListItem } from '../types';

interface PhotoViewerProps {
  item: ListItem | null;
  onClose: () => void;
  onRetake: (item: ListItem) => void;
  onRemove: (item: ListItem) => void;
}

/** Foto do item em tela cheia, com as opções de tirar outra ou remover. */
export default function PhotoViewer({ item, onClose, onRetake, onRemove }: PhotoViewerProps) {
  const insets = useSafeAreaInsets();
  // Guarda qual URL já terminou de carregar, em vez de um liga/desliga: antes o onShow do
  // modal religava o carregamento depois que a imagem (já em cache) tinha carregado, e o
  // onLoadEnd não disparava de novo. O spinner ficava girando até a tela ser redesenhada.
  const [loadedUrl, setLoadedUrl] = useState<string | null>(null);
  const visible = !!item?.photoUrl;
  const loading = visible && loadedUrl !== item?.photoUrl;

  return (
    <Modal
      visible={visible}
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
      navigationBarTranslucent
    >
      <View style={[styles.root, { paddingTop: insets.top, paddingBottom: insets.bottom + 16 }]}>
        <HStack className="items-center justify-between px-3">
          <Text className="flex-1 px-2 text-lg font-semibold text-paper-white" numberOfLines={1}>
            {item?.name}
          </Text>
          <IconAction icon="close" label="Fechar foto" onPress={onClose} />
        </HStack>

        <View style={styles.photoArea}>
          {item?.photoUrl && (
            <Image
              source={{ uri: item.photoUrl }}
              style={StyleSheet.absoluteFill}
              resizeMode="contain"
              // onLoadEnd também cobre erro de carregamento, para o spinner nunca ficar preso.
              onLoadEnd={() => setLoadedUrl(item.photoUrl ?? null)}
              accessibilityLabel={`Foto de ${item.name}`}
            />
          )}
          {loading && <ActivityIndicator size="large" color={colors.softText} />}
        </View>

        {item && (
          <HStack className="gap-3 px-5">
            <AppButton variant="danger" className="flex-1" onPress={() => onRemove(item)}>
              Remover foto
            </AppButton>
            <AppButton className="flex-1" onPress={() => onRetake(item)}>
              Tirar outra
            </AppButton>
          </HStack>
        )}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.nightInk },
  photoArea: { flex: 1, marginVertical: 12, alignItems: 'center', justifyContent: 'center' },
});
