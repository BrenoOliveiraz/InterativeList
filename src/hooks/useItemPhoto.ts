import { useCallback, useState } from 'react';
import { Alert, Linking } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { removeItemPhoto, uploadItemPhoto } from '../services/supabase';
import type { ListItem } from '../types';

type UpdateItem = (id: string, patch: Partial<ListItem>) => Promise<boolean>;

/** Tira a foto de um item, envia para o Supabase e grava a URL no item (Firestore). */
export default function useItemPhoto(listId: string, updateItem: UpdateItem) {
  const [uploadingId, setUploadingId] = useState<string | null>(null);

  const takePhoto = useCallback(
    async (item: ListItem) => {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        Alert.alert(
          'Câmera bloqueada',
          'Para fotografar os itens, libere o acesso à câmera nas configurações do celular.',
          permission.canAskAgain
            ? [{ text: 'OK' }]
            : [
                { text: 'Agora não', style: 'cancel' },
                { text: 'Abrir configurações', onPress: () => Linking.openSettings() },
              ],
        );
        return;
      }

      const result = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 1 });
      if (result.canceled || !result.assets[0]) return;

      const asset = result.assets[0];
      setUploadingId(item.id);
      try {
        const uploaded = await uploadItemPhoto(asset, listId, item.id);
        const saved = await updateItem(item.id, { photoUrl: uploaded.url, photoPath: uploaded.path });
        if (saved) {
          removeItemPhoto(item.photoPath);
        } else {
          removeItemPhoto(uploaded.path);
        }
      } catch (error) {
        console.error('Erro ao enviar foto:', error);
        Alert.alert('Foto não enviada', error instanceof Error ? error.message : 'Tente de novo.');
      } finally {
        setUploadingId(null);
      }
    },
    [listId, updateItem],
  );

  const removePhoto = useCallback(
    async (item: ListItem) => {
      const saved = await updateItem(item.id, { photoUrl: null, photoPath: null });
      if (saved) removeItemPhoto(item.photoPath);
    },
    [updateItem],
  );

  return { uploadingId, takePhoto, removePhoto };
}
