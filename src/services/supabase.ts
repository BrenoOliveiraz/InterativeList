import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';
import { File } from 'expo-file-system';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { auth } from './FirebaseConfig';

// Preencha no arquivo .env (veja .env.example). A chave "anon"/"publishable" é pública por natureza:
// quem protege o bucket são as policies do Supabase, não o segredo da chave.
const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

/** Bucket público onde ficam as fotos dos itens, uma pasta por usuário (uid do Firebase). */
export const PHOTO_BUCKET = 'Produtos';

export const supabase =
  SUPABASE_URL && SUPABASE_ANON_KEY
    ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
        // O login é do Firebase; o Supabase aqui só guarda arquivos.
        auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      })
    : null;

export interface UploadedPhoto {
  url: string;
  path: string;
}

/**
 * Reduz a foto (lado maior de 1280 px, JPEG 70%), envia para o bucket e devolve a URL pública.
 * Caminho: <uid>/<listId>/<itemId>-<timestamp>.jpg
 */
export async function uploadItemPhoto(
  photo: { uri: string; width: number; height: number },
  listId: string,
  itemId: string,
): Promise<UploadedPhoto> {
  if (!supabase) {
    throw new Error('Fotos indisponíveis: configure EXPO_PUBLIC_SUPABASE_URL e EXPO_PUBLIC_SUPABASE_ANON_KEY no .env.');
  }
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Sua sessão expirou. Entre de novo.');

  const MAX_SIDE = 1280;
  const context = ImageManipulator.manipulate(photo.uri);
  if (Math.max(photo.width, photo.height) > MAX_SIDE) {
    context.resize(photo.width >= photo.height ? { width: MAX_SIDE } : { height: MAX_SIDE });
  }
  const rendered = await context.renderAsync();
  const saved = await rendered.saveAsync({ compress: 0.7, format: SaveFormat.JPEG });
  const bytes = await new File(saved.uri).arrayBuffer();

  const path = `${uid}/${listId}/${itemId}-${Date.now()}.jpg`;
  const { error } = await supabase.storage.from(PHOTO_BUCKET).upload(path, bytes, {
    contentType: 'image/jpeg',
    upsert: false,
  });
  if (error) throw new Error(`Não foi possível enviar a foto: ${error.message}`);

  const { data } = supabase.storage.from(PHOTO_BUCKET).getPublicUrl(path);
  return { url: data.publicUrl, path };
}

/** Apaga uma foto antiga. Falha em silêncio: se a policy não permitir, o arquivo só fica órfão. */
export async function removeItemPhoto(path?: string | null) {
  if (!supabase || !path) return;
  const { error } = await supabase.storage.from(PHOTO_BUCKET).remove([path]);
  if (error) console.warn('Não foi possível apagar a foto antiga:', error.message);
}
