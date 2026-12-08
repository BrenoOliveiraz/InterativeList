import type { NativeStackScreenProps } from '@react-navigation/native-stack';

export interface ListItem {
  id: string;
  name: string;
  selected?: boolean;
  /** Não encontrado na loja. Fica visível para a casa, fora do carrinho e do total. */
  missing?: boolean;
  /** Preço por unidade. */
  price?: string | number | null;
  /** Quantas unidades levar. Ausente vale 1. */
  quantity?: number;
  /** URL pública da foto do item no bucket "Produtos" do Supabase. */
  photoUrl?: string | null;
  /** Caminho da foto dentro do bucket, para apagar quando for trocada. */
  photoPath?: string | null;
  originalIndex?: number;
}

export interface ShoppingList {
  id: string;
  name: string;
  items?: ListItem[];
  saldo?: number;
  sharedWith?: string[];
  ownerId?: string;
  /** E-mail do dono, para marcar quem é o dono entre os participantes. Listas antigas não têm. */
  ownerEmail?: string;
  /** Posição definida pelo dono ao arrastar as listas. */
  order?: number;
}

/** Pessoa salva na agenda do usuário, para compartilhar listas sem redigitar o e-mail. */
export interface Contact {
  id: string;
  name: string;
  email: string;
}

export type RootStackParamList = {
  Tabs: undefined;
  ShareListScreen: { listId: string };
  AddList: undefined;
  ListScreen: { listId: string; listName: string };
  Welcome: undefined;
  Login: undefined;
  FormRegister: undefined;
};

export type RootStackScreenProps<T extends keyof RootStackParamList> = NativeStackScreenProps<RootStackParamList, T>;

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
