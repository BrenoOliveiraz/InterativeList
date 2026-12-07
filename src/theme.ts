import tokens from './tokens';

// Tokens do DESIGN.md para estilos fora do Tailwind (StyleSheet, navegação, ícones).
// Nas telas, prefira as classes: bg-night-ink, text-muted-label, border-aisle-cyan…
const c = tokens.colors;

export const colors = {
  nightInk: c['night-ink'],
  cartShell: c['cart-shell'],
  aisleGray: c['aisle-gray'],
  liftedGray: c['lifted-gray'],
  mutedLabel: c['muted-label'],
  softText: c['soft-text'],
  paperWhite: c['paper-white'],
  receiptGreen: c['receipt-green'],
  surplusGreen: c['surplus-green'],
  balanceMint: c['balance-mint'],
  aisleCyan: c['aisle-cyan'],
  aisleCyanStrong: c['aisle-cyan-strong'],
  deficitCoral: c['deficit-coral'],
  shelfAmber: c['shelf-amber'],
  dangerRed: c['danger-red'],
} as const;

/** Alvo de toque mínimo: 48 dp (Android) cobre os 44 pt do iOS. */
export const MIN_TOUCH = 48;

/** Largura máxima do conteúdo em tablets, para não esticar o layout de celular. */
export const CONTENT_MAX_WIDTH = 640;
