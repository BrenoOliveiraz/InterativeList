---
name: InterativeList
description: Lista de compras compartilhada em tempo real, com orçamento ao vivo, em interface escura.
colors:
  night-ink: "#171717"
  cart-shell: "#262626"
  aisle-gray: "#404040"
  lifted-gray: "#525252"
  muted-label: "#a3a3a3"
  soft-text: "#d4d4d4"
  paper-white: "#ffffff"
  receipt-green: "#22c55e"
  surplus-green: "#4ade80"
  balance-mint: "#86efac"
  aisle-cyan: "#22d3ee"
  aisle-cyan-strong: "#06b6d4"
  offer-orange: "#f26b3a"
  tag-red: "#e8364f"
  deficit-coral: "#f87171"
  shelf-amber: "#fbbf24"
  danger-red: "#ef4444"
typography:
  display:
    fontFamily: "System (San Francisco / Roboto)"
    fontSize: "30px"
    fontWeight: 500
  headline:
    fontFamily: "System (San Francisco / Roboto)"
    fontSize: "24px"
    fontWeight: 700
  title:
    fontFamily: "System (San Francisco / Roboto)"
    fontSize: "18px"
    fontWeight: 500
  body:
    fontFamily: "System (San Francisco / Roboto)"
    fontSize: "16px"
    fontWeight: 400
  figure:
    fontFamily: "System (San Francisco / Roboto)"
    fontSize: "18px"
    fontWeight: 700
    fontFeature: "tnum"
  label:
    fontFamily: "System (San Francisco / Roboto)"
    fontSize: "12px"
    fontWeight: 700
rounded:
  md: "6px"
  lg: "8px"
  xl: "12px"
  2xl: "16px"
  full: "9999px"
spacing:
  "1": "4px"
  "2": "8px"
  "3": "12px"
  "4": "16px"
  "5": "20px"
  "6": "24px"
  "8": "32px"
  "12": "48px"
components:
  button-primary:
    backgroundColor: "linear-gradient(180deg, {colors.offer-orange}, {colors.tag-red})"
    textColor: "{colors.paper-white}"
    typography: "{typography.body}"
    rounded: "{rounded.2xl}"
    height: "48px"
  button-primary-pressed:
    opacity: 0.8
  button-form:
    backgroundColor: "linear-gradient(180deg, {colors.offer-orange}, {colors.tag-red})"
    textColor: "{colors.paper-white}"
    rounded: "{rounded.xl}"
    height: "48px"
  button-outline:
    textColor: "{colors.paper-white}"
    rounded: "{rounded.xl}"
    height: "48px"
  list-card:
    backgroundColor: "{colors.cart-shell}"
    textColor: "{colors.paper-white}"
    typography: "{typography.title}"
    rounded: "{rounded.2xl}"
    padding: "16px"
  item-row:
    backgroundColor: "{colors.aisle-gray}"
    textColor: "{colors.paper-white}"
    typography: "{typography.body}"
    rounded: "{rounded.lg}"
    padding: "4px 8px 4px 4px"
  item-row-checked:
    backgroundColor: "{colors.cart-shell}"
    textColor: "{colors.muted-label}"
    rounded: "{rounded.lg}"
  item-row-missing:
    textColor: "{colors.soft-text}"
    rounded: "{rounded.lg}"
  item-row-dragging:
    backgroundColor: "{colors.lifted-gray}"
    rounded: "{rounded.lg}"
  price-field:
    backgroundColor: "{colors.cart-shell}"
    textColor: "{colors.paper-white}"
    rounded: "{rounded.lg}"
    height: "44px"
    width: "92px"
  input-field:
    backgroundColor: "{colors.aisle-gray}"
    textColor: "{colors.paper-white}"
    typography: "{typography.body}"
    rounded: "{rounded.xl}"
    height: "48px"
  input-field-on-canvas:
    backgroundColor: "{colors.cart-shell}"
    textColor: "{colors.paper-white}"
    rounded: "{rounded.xl}"
    height: "48px"
  balance-bar:
    backgroundColor: "{colors.aisle-gray}"
    textColor: "{colors.paper-white}"
    rounded: "{rounded.lg}"
    padding: "12px 16px"
  bottom-sheet:
    backgroundColor: "{colors.cart-shell}"
    rounded: "{rounded.2xl}"
    padding: "20px"
---

# Design System: InterativeList

## Overview

**Creative North Star: "O Carrinho Noturno"**

O InterativeList é um painel de bolso escuro e calmo que acompanha a compra no corredor do mercado. O fundo quase preto apaga a moldura da interface e deixa à frente só o que importa: o nome dos itens, o que já foi pego e quanto dinheiro sobra. A interface fica quieta, e a cor só aparece quando carrega informação.

A densidade é média, com alvos de toque confortáveis e listas que se leem de relance. A profundidade vem de camadas tonais de cinza neutro (fundo → cartão → linha), não de sombras. Os componentes são práticos e discretos: funcionam sem chamar atenção, e o conteúdo (itens, preços, saldo) é o protagonista.

A interface é feita com gluestack-ui v5 e NativeWind (Tailwind). As cores vivem em `src/tokens.js`, que alimenta tanto as classes Tailwind (`bg-cart-shell`, `text-aisle-cyan`…) quanto `src/theme.ts` (estilos fora do Tailwind, navegação e ícones); os papéis semânticos do gluestack (`primary`, `card`, `muted`, `destructive`…) estão mapeados para esta paleta em `src/components/ui/gluestack-ui-provider/config.ts`. O app usa o mesmo visual escuro em Android, iOS e web. O PRODUCT.md registra como meta adaptar a interface às convenções nativas de cada sistema.

**Key Characteristics:**
- Tema escuro único, declarado como `userInterfaceStyle: dark` no app.json e aplicado também ao tema da navegação.
- Camadas tonais neutras em vez de sombras para separar superfícies.
- Dois destaques com papéis distintos: verde para dinheiro e conclusão, ciano para ações, foco e navegação.
- Fonte do sistema, hierarquia feita por tamanho e peso.
- Cantos generosos em cartões e botões principais, mais contidos em linhas de item.

## Colors

Uma base neutra quase preta com acentos luminosos, cada um com um papel semântico próprio: verde para dinheiro, ciano para foco e navegação, e um gradiente quente laranja → vermelho só no botão principal.

### Primary
- **Verde Comprovante** (receipt-green): dinheiro e conclusão. É a cor do checkbox marcado, do traço do campo de saldo e da barra de progresso em 100%. Nunca é cor de botão.
- **Menta do Saldo** (balance-mint): o valor TOTAL e o ícone da carteira na barra de saldo.
- **Verde Sobra** (surplus-green): o texto "Sobra R$ …" quando o saldo cobre o total, e o ícone de confirmação nos avisos.

### Secondary
- **Laranja de Oferta → Vermelho de Etiqueta** (offer-orange → tag-red): o gradiente vertical, laranja em cima e vermelho embaixo, que preenche todo botão principal ("Nova Lista", "Entrar", "Criar conta", "Salvar lista", "Compartilhar", "Adicionar") e o círculo "+" de adicionar item no cabeçalho da lista (`IconAction variant="primary"`), sempre com texto ou ícone Branco Papel. Os tons são mais fechados que um salmão claro para o texto branco manter pelo menos 3:1 em todo o botão. Só existe como fundo de botão principal.
- **Ciano de Corredor** (aisle-cyan): foco e navegação. Marca o título da lista aberta, a aba ativa, links, a borda de foco dos campos, o progresso incompleto e o contorno do item sendo arrastado.
- **Ciano Forte** (aisle-cyan-strong): reservado para estados pressionados em ciano.

### Tertiary
- **Coral de Falta** (deficit-coral): o texto "Falta R$ …", mensagens de erro e ações destrutivas em texto ("Remover", "Sair da conta").
- **Vermelho de Perigo** (danger-red): borda de campo com erro.
- **Âmbar de Prateleira** (shelf-amber): item em falta na loja. Fundo da linha em 10% de âmbar com borda em 30%, etiqueta "Em falta" e o painel revelado ao deslizar. Só para esse estado.

### Neutral
- **Tinta Noturna** (night-ink): fundo de todas as telas e texto sobre os acentos.
- **Casco do Carrinho** (cart-shell): cartões de lista, painel inferior do saldo, modal, tab bar, campos sobre o fundo e linha de item marcada.
- **Cinza de Corredor** (aisle-gray): linhas de item, campos sobre cartões, barra de saldo e trilho da barra de progresso.
- **Cinza Erguido** (lifted-gray): linha de item enquanto é arrastada e bordas de botões outline.
- **Rótulo Apagado** (muted-label): legendas como "MEU SALDO", "TOTAL", progresso, placeholders, aba inativa e o nome do item já comprado.
- **Texto Suave** (soft-text): textos secundários, labels de campo, ícones de menu e a borda do checkbox vazio.
- **Branco Papel** (paper-white): texto principal e ícones de cabeçalho.

### Named Rules
**The Money Is Green Rule.** Verde significa dinheiro ou "já peguei". Ele não deve ser usado em ações nem em botões.

**The Warm Button Rule.** O gradiente laranja → vermelho significa "a ação principal desta tela": adicionar, confirmar, compartilhar, entrar. Existe só no botão principal e no "+" de adicionar item, nunca em texto, ícone solto ou valor monetário, para não ser confundido com o Coral de Falta.
**The Cyan Moves Rule.** Ciano marca foco e navegação: aba ativa, links, borda de campo focado (não títulos: o nome da lista é Branco Papel, 28 px extra-negrito). Ele nunca representa valores monetários.

**The Dark Ink Rule.** Texto sobre os acentos luminosos (ciano, verde) é sempre Tinta Noturna, nunca branco. Branco sobre esses acentos fica abaixo de 2,5:1.

**The Empty Shelf Rule.** Item em falta é âmbar e continua visível: nunca coral (coral é dinheiro faltando) nem apagado da lista.

**The Quiet Base Rule.** Telas são cinza neutro até que algo tenha significado. Cor sem papel semântico não entra.

## Typography

**Display Font:** fonte do sistema (San Francisco no iOS, Roboto no Android)
**Body Font:** fonte do sistema

**Character:** fonte nativa sem personalização. A hierarquia nasce só de tamanho e peso, e assim o app parece pertencer ao aparelho.

### Hierarchy
- **Display** (medium, 30px): títulos das telas raiz das abas ("Minhas Listas", "Compartilhadas") e do login.
- **Headline** (bold, 24px): títulos de telas empilhadas ("Compartilhar", "Nova lista", nome da lista aberta).
- **Title** (medium, 18px): nome da lista no cartão.
- **Body** (regular, 16px): nomes de item, campos de texto, rótulos de botão.
- **Figure** (bold, 18px, algarismos tabulares): valores monetários de destaque (saldo e total).
- **Label** (bold, 12px, CAIXA ALTA): legendas de valores ("MEU SALDO", "TOTAL"). Na versão sem caixa alta e com peso regular, serve para metadados como progresso e contagem de itens.

### Named Rules
**The Figures Stand Out Rule.** Valores em R$ que a pessoa precisa ver no mercado usam peso bold e algarismos tabulares. As legendas desses valores ficam pequenas, apagadas e em caixa alta.

## Layout

Coluna única de largura total, com margem lateral de 20px (`px-5`). A unidade de espaçamento é 4px, a escala do Tailwind. O respiro entre cartões de lista é de 12px e entre linhas de item é de 8px; o padding interno dos cartões é de 16px.

Toda tela usa o componente `Screen`, que aplica as margens de safe area (notch, Dynamic Island, barra de status, indicador de início), sobe o conteúdo quando o teclado abre no iOS e limita o conteúdo a 640px de largura em tablets. Os cabeçalhos usam `ScreenHeader`: voltar só em telas empilhadas, nunca na raiz de uma aba.

As telas de lista são divididas em três faixas fixas: cabeçalho (voltar, título e ação), lista rolável e arrastável, e um painel inferior fixo (botão "Nova Lista" ou barra de saldo). A orientação é só retrato. No tablet, a coluna fica centralizada com largura máxima de 640px.

**The Thumb Zone Rule.** A ação principal de cada tela de lista fica presa no rodapé, ao alcance do polegar.

**The 48 Rule.** Todo alvo de toque tem pelo menos 48 × 48, mesmo quando o desenho é menor (checkbox de 24 dentro de área de 48).

## Elevation & Depth

A profundidade vem de camadas tonais: Tinta Noturna (fundo) → Casco do Carrinho (cartão ou painel) → Cinza de Corredor (linha ou campo) → Cinza Erguido (item arrastado). As telas não usam sombra: quem separa as superfícies é o degrau de cinza.

**The Tone Before Shadow Rule.** Para destacar uma superfície, clareie um degrau na escala neutra. Não confie em sombra no tema escuro.

## Shapes

As formas são suaves e arredondadas, com raio maior quanto maior a superfície. Cartões de lista, painel de saldo, modal e botões de rodapé usam raio grande (16px). Campos e botões de formulário usam raio médio (12px). Linhas de item, barra de saldo e campo de preço usam 8px. Avatar e botões só de ícone são circulares. Não há bordas visíveis em repouso: a borda só aparece para sinalizar estado (foco em ciano, erro em vermelho, arrasto em ciano) ou num botão outline.

## Components

### Buttons
Práticos e discretos, com altura confortável para o dedo.
- **Shape:** raio grande (16px) no botão de rodapé, médio (12px) em formulários.
- **Primary:** gradiente vertical Laranja de Oferta → Vermelho de Etiqueta com texto e ícone Branco Papel em negrito, altura de 48px e largura total ("Nova Lista", "Entrar", "Salvar lista", "Compartilhar"). Em carregamento, mantém o gradiente e mostra o verbo no gerúndio ("Entrando…") com spinner branco.
- **Confirm (modal):** o mesmo gradiente, alinhado à direita junto de um botão fantasma "Cancelar" em cinza. Na edição, "Remover" em Coral de Falta fica à esquerda.
- **Outline:** borda Cinza Erguido e texto branco ("Alterar senha"); a versão destrutiva usa borda e texto Coral de Falta ("Sair da conta").
- **Pressed:** o fundo escurece um degrau da mesma cor (no primário, o gradiente cai para 80% de opacidade sobre o fundo escuro). Não há outras transições.
- **Ghost / Icon:** ícones de 24px sem fundo, com área de toque de 48 e `accessibilityLabel` obrigatório. Ao pressionar, ganham o fundo Casco do Carrinho.

### Cards / Containers
- **Corner Style:** 16px.
- **Background:** Casco do Carrinho sobre Tinta Noturna; ao pressionar ou arrastar, Cinza de Corredor.
- **Shadow Strategy:** tonal (veja Elevation & Depth).
- **Border:** nenhuma em repouso; 2px ciano ao arrastar.
- **Internal Padding:** 16px no cartão de lista e 24px no cartão de compartilhamento.

### Inputs / Fields
- **Style:** altura de 48px, texto branco, raio de 12px. Sobre um cartão, fundo Cinza de Corredor; direto sobre o fundo da tela, fundo Casco do Carrinho com borda Cinza de Corredor. Placeholder em Rótulo Apagado.
- **Focus:** a borda vira Ciano de Corredor.
- **Error:** a borda vira Vermelho de Perigo e a mensagem aparece em Coral de Falta logo abaixo, anunciada ao leitor de tela.

### Navigation
- **Tab bar:** três abas (Minhas listas, Compartilhadas, Perfil) com ícones MaterialCommunityIcons. Fundo Casco do Carrinho, aba ativa em Ciano de Corredor e inativa em Rótulo Apagado.
- **Cabeçalhos:** `ScreenHeader`. Raiz de aba: título em Display, sem voltar. Tela empilhada: voltar ghost e título em Headline.
- **Ícones:** uma só família, MaterialCommunityIcons.

### Item Row (signature)
A linha de item é o coração do app. Ela tem checkbox à esquerda (caixa de 24px com raio de 6px e borda Texto Suave, dentro de uma área de 48), nome do item no centro e campo de preço "R$" à direita (Casco do Carrinho, 44px de altura, algarismos tabulares, grava ao terminar a edição). Quando marcada, a caixa fica Verde Comprovante com check em Tinta Noturna, a linha desce para Casco do Carrinho e o nome fica riscado em Rótulo Apagado, sem opacidade. Ao pressionar e segurar, ela pode ser arrastada: fica Cinza Erguido, com contorno ciano de 2px. Tocar no nome abre o modal de edição, onde também se remove o item. Deslizar para a esquerda revela "Em falta" (âmbar) e, ao passar do limite, marca o item; num item em falta, o mesmo gesto mostra "Voltar". O comando também existe no modal de edição e como ação de acessibilidade. A lista agrupa na ordem: pendentes, "EM FALTA · n" e "NO CARRINHO · n".

### Balance Bar (signature)
É o painel fixo no rodapé da lista: um cartão Casco do Carrinho de cantos superiores arredondados (16px), que contém a barra Cinza de Corredor. À esquerda ficam a carteira, a legenda "MEU SALDO", o campo de saldo editável com traço verde e, abaixo (só quando há saldo), "Falta" em coral ou "Sobra" em verde. À direita, a legenda "TOTAL" e o valor em Menta do Saldo.

### List Card Progress
A barra de progresso fina (xs) fica dentro do cartão de lista, sobre trilho Cinza de Corredor. Ela é ciano enquanto a lista está incompleta e fica verde em 100% ("Tudo comprado"). Abaixo vêm "N% concluído" e "x/y itens" em Rótulo Apagado.

## Do's and Don'ts

### Do:
- **Do** usar Tinta Noturna como fundo de toda tela nova e empilhar superfícies subindo um degrau de cinza por nível.
- **Do** reservar o verde para dinheiro e conclusão (item comprado, saldo, total, lista 100%) e o ciano para ações, foco e navegação.
- **Do** manter os valores em R$ em bold e com algarismos tabulares, com legenda de 12px em caixa alta e Rótulo Apagado.
- **Do** prender a ação principal das telas de lista no rodapé, com altura de 48px e texto Tinta Noturna sobre ciano.
- **Do** usar raio de 16px em cartões e painéis, 12px em campos e 8px em linhas de item.
- **Do** começar toda tela nova com `Screen` e `ScreenHeader`, usar `AppButton`, `IconAction` e `TextField` para botões e campos, e pegar cores de `src/theme.ts` só onde não houver `className`.

### Don't:
- **Don't** introduzir azul, `emerald` ou qualquer cor fora da paleta.
- **Don't** usar superfícies claras dentro do tema escuro.
- **Don't** usar texto branco sobre ciano ou verde, nem verde em botões de ação.
- **Don't** escrever hex soltos nas telas nem usar a paleta padrão do Tailwind (`bg-neutral-800`, `text-cyan-400`): use os tokens (`bg-cart-shell`, `text-aisle-cyan`) ou `src/theme.ts`.
- **Don't** depender de sombra para separar superfícies no tema escuro.
- **Don't** usar opacidade para indicar estado (marcado, desabilitado) em texto que precisa ser lido.
