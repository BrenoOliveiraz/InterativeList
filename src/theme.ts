// Tokens do DESIGN.md ("O Carrinho Noturno").
// Use estes valores em estilos fora do native-base (StyleSheet, navegação, ícones).
// Nas props do native-base, os nomes equivalentes são gray.900/800/700, green.500, cyan.400 etc.
export const colors = {
  nightInk: '#171717',
  cartShell: '#262626',
  aisleGray: '#404040',
  liftedGray: '#525252',
  mutedLabel: '#a3a3a3',
  softText: '#d4d4d4',
  paperWhite: '#ffffff',
  receiptGreen: '#22c55e',
  surplusGreen: '#4ade80',
  balanceMint: '#86efac',
  aisleCyan: '#22d3ee',
  deficitCoral: '#f87171',
  dangerRed: '#ef4444',
} as const;

/** Alvo de toque mínimo: 48 dp (Android) cobre os 44 pt do iOS. */
export const MIN_TOUCH = 48;

/** Largura máxima do conteúdo em tablets, para não esticar o layout de celular. */
export const CONTENT_MAX_WIDTH = 640;
