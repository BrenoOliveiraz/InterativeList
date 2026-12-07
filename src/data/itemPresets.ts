/**
 * Sugestões de itens mostradas em "Adicionar itens", agrupadas por categoria.
 *
 * Lista inicial provisória: troque pelo preset definitivo quando ele estiver pronto.
 * Basta manter o formato { category, items }. A ordem aqui é a ordem na tela.
 */
export interface ItemPresetGroup {
  category: string;
  items: string[];
}

export const ITEM_PRESETS: ItemPresetGroup[] = [
  {
    category: 'Mercearia',
    items: ['Arroz', 'Feijão', 'Macarrão', 'Açúcar', 'Café', 'Óleo', 'Sal', 'Farinha de trigo'],
  },
  {
    category: 'Hortifrúti',
    items: ['Banana', 'Maçã', 'Tomate', 'Cebola', 'Alho', 'Batata', 'Alface', 'Limão'],
  },
  {
    category: 'Carnes e ovos',
    items: ['Carne moída', 'Frango', 'Linguiça', 'Ovos'],
  },
  {
    category: 'Frios e laticínios',
    items: ['Leite', 'Manteiga', 'Queijo', 'Presunto', 'Iogurte'],
  },
  {
    category: 'Padaria',
    items: ['Pão francês', 'Pão de forma', 'Biscoito'],
  },
  {
    category: 'Limpeza',
    items: ['Detergente', 'Sabão em pó', 'Água sanitária', 'Esponja', 'Papel toalha'],
  },
  {
    category: 'Higiene',
    items: ['Papel higiênico', 'Sabonete', 'Pasta de dente', 'Shampoo'],
  },
];

/** Compara nomes ignorando maiúsculas, acentos e espaços extras: "Feijão " === "feijao". */
export function normalizeItemName(name: string) {
  return name
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .trim()
    .toLowerCase();
}
