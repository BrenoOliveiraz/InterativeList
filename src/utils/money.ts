/**
 * Converte o que a pessoa digitou (ou o que veio do Firestore) em reais.
 * Aceita "12,50", "12.50", "R$ 1.234,56" e números. Retorna null quando vazio ou inválido.
 */
export function parsePrice(input: unknown): number | null {
  if (input === null || input === undefined) return null;
  if (typeof input === 'number') return Number.isFinite(input) && input >= 0 ? input : null;

  let text = String(input).replace(/[^\d,.]/g, '');
  if (!text) return null;
  // Formato brasileiro: ponto separa milhar, vírgula separa centavos.
  if (text.includes(',')) text = text.replace(/\./g, '').replace(',', '.');

  const value = parseFloat(text);
  if (!Number.isFinite(value) || value < 0) return null;
  return Math.round(value * 100) / 100;
}

/** Valor em centavos, para somar sem erro de ponto flutuante. */
export function toCents(input: unknown): number {
  return Math.round((parsePrice(input) ?? 0) * 100);
}

const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export function formatBRL(cents: number): string {
  return brl.format(cents / 100);
}

/** Texto para um campo de preço editável: "12,50", ou vazio. */
export function formatPriceInput(value: number | null): string {
  return value === null ? '' : value.toFixed(2).replace('.', ',');
}

export const MAX_QUANTITY = 99;

/** Quantidade do item, sempre entre 1 e MAX_QUANTITY (itens antigos não têm o campo). */
export function itemQuantity(item: { quantity?: number }): number {
  const qty = Math.round(item.quantity ?? 1);
  return Number.isFinite(qty) ? Math.min(MAX_QUANTITY, Math.max(1, qty)) : 1;
}

/** Total do item em centavos: preço por unidade × quantidade. */
export function itemTotalCents(item: { price?: unknown; quantity?: number }): number {
  return toCents(item.price) * itemQuantity(item);
}
