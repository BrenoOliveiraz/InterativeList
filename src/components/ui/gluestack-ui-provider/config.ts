import { vars } from 'nativewind';

// Raw color values - update these and they sync everywhere
export const colors = {
  light: {
    '--primary': '23 23 23',
    '--primary-foreground': '250 250 250',
    '--card': '255 255 255',
    '--secondary': '245 245 245',
    '--secondary-foreground': '23 23 23',
    '--background': '255 255 255',
    '--popover': '255 255 255',
    '--popover-foreground': '10 10 10',
    '--muted': '245 245 245',
    '--muted-foreground': '115 115 115',
    '--destructive': '231 0 11',
    '--foreground': '10 10 10',
    '--border': '229 229 229',
    '--input': '229 229 229',
    '--ring': '212 212 212',
    '--accent': '247 247 247',
    '--accent-foreground': '52 52 52',
  },
  // Papéis semânticos do gluestack mapeados para o DESIGN.md ("O Carrinho Noturno").
  dark: {
    '--primary': '34 211 238', // Ciano de Corredor: ações
    '--primary-foreground': '23 23 23', // Tinta Noturna sobre o ciano
    '--card': '38 38 38', // Casco do Carrinho
    '--secondary': '64 64 64', // Cinza de Corredor
    '--secondary-foreground': '255 255 255',
    '--background': '23 23 23', // Tinta Noturna
    '--popover': '64 64 64', // menus e popovers um degrau acima do cartão
    '--popover-foreground': '255 255 255',
    '--muted': '38 38 38',
    '--muted-foreground': '163 163 163', // Rótulo Apagado
    '--destructive': '248 113 113', // Coral de Falta
    '--foreground': '255 255 255', // Branco Papel
    '--border': '82 82 82', // Cinza Erguido
    '--input': '64 64 64',
    '--accent': '64 64 64', // fundo de pressionado em botões ghost/outline
    '--accent-foreground': '255 255 255',
    '--ring': '34 211 238', // foco em ciano
  },
};

// Config for nativewind vars() - used by provider
export const config = {
  light: vars(colors.light),
  dark: vars(colors.dark),
};
