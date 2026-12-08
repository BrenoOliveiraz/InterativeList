/** Iniciais para avatar: "Ana Souza" → "AS"; sem nome, a primeira letra do e-mail. */
export function initials(name: string | null | undefined, email?: string | null): string {
  const words = (name ?? '').trim().split(/\s+/).filter(Boolean);
  if (words.length >= 2) return (words[0][0] + words[words.length - 1][0]).toUpperCase();
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (email?.trim()[0] ?? '?').toUpperCase();
}

/**
 * Cor fixa por pessoa, tirada do e-mail: a mesma pessoa tem sempre a mesma cor, na pasta
 * de participantes, no compartilhar e nos contatos. Só tons do DESIGN.md, com texto escuro.
 */
const AVATAR_TINTS = ['aisleCyan', 'offerOrange', 'receiptGreen', 'shelfAmber', 'balanceMint', 'deficitCoral'] as const;
export type AvatarTint = (typeof AVATAR_TINTS)[number];

export function avatarTint(email: string | null | undefined): AvatarTint {
  const key = (email ?? '').trim().toLowerCase();
  let hash = 0;
  for (let i = 0; i < key.length; i++) hash = (hash * 31 + key.charCodeAt(i)) | 0;
  return AVATAR_TINTS[Math.abs(hash) % AVATAR_TINTS.length];
}
