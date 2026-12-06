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
  receipt-green-deep: "#16a34a"
  surplus-green: "#4ade80"
  balance-mint: "#86efac"
  aisle-cyan: "#22d3ee"
  aisle-cyan-strong: "#06b6d4"
  aisle-cyan-deep: "#0891b2"
  deficit-coral: "#f87171"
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
  "10": "40px"
components:
  button-primary:
    backgroundColor: "{colors.receipt-green}"
    textColor: "{colors.paper-white}"
    typography: "{typography.body}"
    rounded: "{rounded.2xl}"
    height: "48px"
  button-primary-pressed:
    backgroundColor: "{colors.receipt-green-deep}"
  button-action:
    backgroundColor: "{colors.aisle-cyan-strong}"
    textColor: "{colors.paper-white}"
    rounded: "{rounded.xl}"
    height: "48px"
  button-action-pressed:
    backgroundColor: "{colors.aisle-cyan-deep}"
  button-confirm:
    backgroundColor: "{colors.aisle-cyan}"
    textColor: "{colors.night-ink}"
    rounded: "{rounded.md}"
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
    padding: "16px"
  item-row-checked:
    backgroundColor: "{colors.receipt-green}"
    textColor: "{colors.paper-white}"
    rounded: "{rounded.lg}"
    padding: "16px"
  item-row-dragging:
    backgroundColor: "{colors.lifted-gray}"
    rounded: "{rounded.lg}"
  input-field:
    backgroundColor: "{colors.aisle-gray}"
    textColor: "{colors.paper-white}"
    typography: "{typography.body}"
    rounded: "{rounded.xl}"
    padding: "12px 16px"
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

O sistema atual vem inteiro do tema padrão do native-base, sem um arquivo de tema próprio, e usa o mesmo visual escuro em Android, iOS e web. O PRODUCT.md registra como meta adaptar a interface às convenções nativas de cada sistema. Este documento descreve o que está implementado hoje.

**Key Characteristics:**
- Tema escuro único (`userInterfaceStyle: light` no app.json, mas todas as telas pintam o fundo de cinza quase preto).
- Camadas tonais neutras em vez de sombras para separar superfícies.
- Dois destaques com papéis distintos: verde para dinheiro e conclusão, ciano para ações e navegação dentro da lista.
- Fonte do sistema, hierarquia feita por tamanho e peso.
- Cantos generosos em cartões e botões principais, mais contidos em linhas de item.

## Colors

Uma base neutra quase preta com dois acentos frios e luminosos, cada um com um papel semântico próprio.

### Primary
- **Verde Comprovante** (receipt-green): dinheiro e conclusão. É a cor do item marcado como comprado, do botão "Nova Lista", do traço do campo de saldo e da barra de progresso em 100%. Ao pressionar, vira **Verde Comprovante Profundo** (receipt-green-deep).
- **Menta do Saldo** (balance-mint): o valor TOTAL e o ícone da carteira na barra de saldo.
- **Verde Sobra** (surplus-green): o texto "Sobra: R$ …" quando o saldo cobre o total.

### Secondary
- **Ciano de Corredor** (aisle-cyan): ações e orientação dentro da lista. É usado no título da lista aberta, no botão "+" de adicionar item, no cabeçalho e no botão de confirmar do modal, no ícone da tela de compartilhar, na borda de foco dos campos e no contorno do item sendo arrastado.
- **Ciano Forte** (aisle-cyan-strong) e **Ciano Profundo** (aisle-cyan-deep): botão de ação cheio ("Compartilhar agora") e seu estado pressionado.

### Tertiary
- **Coral de Falta** (deficit-coral): o texto "Falta: R$ …" quando o saldo não cobre o total, e mensagens de erro de formulário.
- **Vermelho de Perigo** (danger-red): borda de campo com erro e botões destrutivos (remover item ou lista).

### Neutral
- **Tinta Noturna** (night-ink): fundo de todas as telas.
- **Casco do Carrinho** (cart-shell): cartões de lista, painel inferior do saldo, modal e cartão de compartilhamento.
- **Cinza de Corredor** (aisle-gray): linhas de item, campos de texto, barra de saldo e trilho da barra de progresso.
- **Cinza Erguido** (lifted-gray): linha de item enquanto é arrastada.
- **Rótulo Apagado** (muted-label): legendas pequenas como "MEU SALDO", "TOTAL", "% concluído" e textos de apoio.
- **Texto Suave** (soft-text): textos secundários sobre cartões, como as instruções e os ícones de menu.
- **Branco Papel** (paper-white): texto principal e ícones de cabeçalho.

### Named Rules
**The Money Is Green Rule.** Verde significa dinheiro ou "já peguei". Ele não deve ser usado em ações genéricas de navegação.

**The Cyan Moves Rule.** Ciano significa "faça algo aqui dentro": adicionar, confirmar, compartilhar, focar. Ele nunca representa valores monetários.

**The Quiet Base Rule.** Telas são cinza neutro até que algo tenha significado. Cor sem papel semântico não entra.

## Typography

**Display Font:** fonte do sistema (San Francisco no iOS, Roboto no Android)
**Body Font:** fonte do sistema

**Character:** fonte nativa sem personalização. A hierarquia nasce só de tamanho e peso, e assim o app parece pertencer ao aparelho.

### Hierarchy
- **Display** (medium, 30px): títulos de tela ("Minhas Listas", nome da lista, "Faça Login em sua conta.").
- **Headline** (bold, 24px): cabeçalhos de telas secundárias ("Compartilhar").
- **Title** (medium, 18px): nome da lista no cartão.
- **Body** (regular, 16px): nomes de item, campos de texto, rótulos de botão.
- **Figure** (bold, 18px): valores monetários de destaque (saldo e total).
- **Label** (bold, 12px, CAIXA ALTA): legendas de valores ("MEU SALDO", "TOTAL"). Na versão sem caixa alta e com peso regular, serve para metadados como progresso e contagem de itens.

### Named Rules
**The Figures Stand Out Rule.** Valores em R$ que a pessoa precisa ver no mercado usam peso bold. As legendas desses valores ficam pequenas, apagadas e em caixa alta.

## Layout

Coluna única de largura total, com margem lateral de 20px, que é a escala 5 do native-base. A unidade de espaçamento é 4px. O respiro entre cartões de lista é de 12px e entre linhas de item é de 8px; o padding interno dos cartões é de 16px. Telas sem cabeçalho nativo compensam a barra de status com 40–48px no topo.

As telas de lista são divididas em três faixas fixas: cabeçalho (voltar, título e ação), lista rolável e arrastável, e um painel inferior fixo (botão "Nova Lista" ou barra de saldo). A orientação é só retrato. Não há breakpoints, e o tablet recebe a mesma coluna esticada.

**The Thumb Zone Rule.** A ação principal de cada tela de lista fica presa no rodapé, ao alcance do polegar.

## Elevation & Depth

A profundidade vem de camadas tonais: Tinta Noturna (fundo) → Casco do Carrinho (cartão ou painel) → Cinza de Corredor (linha ou campo) → Cinza Erguido (item arrastado). O código aplica `shadow` do native-base (níveis 2, 3, 5 e 9), mas sobre o fundo quase preto essas sombras quase não aparecem. Quem separa as superfícies de fato é o degrau de cinza.

**The Tone Before Shadow Rule.** Para destacar uma superfície, clareie um degrau na escala neutra. Não confie em sombra no tema escuro.

## Shapes

As formas são suaves e arredondadas, com raio maior quanto maior a superfície. Cartões de lista, painel de saldo, modal e botões principais usam raio grande (16px). Campos e o botão de compartilhar usam raio médio (12px). Linhas de item e a barra de saldo usam 8px. Avatar, campo de preço e botões de remover são circulares. Não há bordas visíveis em repouso: a borda só aparece para sinalizar estado (foco em ciano, erro em vermelho, arrasto em ciano).

## Components

### Buttons
Práticos e discretos, com altura confortável para o dedo.
- **Shape:** raio grande (16px) no botão de rodapé, médio (12px) em formulários.
- **Primary:** Verde Comprovante com texto branco, altura de 48px e largura total, com ícone "+" à esquerda ("Nova Lista").
- **Action:** Ciano Forte com texto branco em negrito, altura de 48px ("Compartilhar agora").
- **Confirm (modal):** Ciano de Corredor com texto quase preto em negrito, alinhado à direita junto de um botão fantasma "Cancelar" em cinza.
- **Pressed:** o fundo escurece um degrau da mesma cor. Não há outras transições.
- **Ghost / Icon:** ícones brancos de 24px sem fundo (voltar, sair, menu). Ao pressionar, ganham o fundo Casco do Carrinho.

### Cards / Containers
- **Corner Style:** 16px.
- **Background:** Casco do Carrinho sobre Tinta Noturna.
- **Shadow Strategy:** tonal (veja Elevation & Depth).
- **Border:** nenhuma.
- **Internal Padding:** 16px no cartão de lista e 24px no cartão de compartilhamento.

### Inputs / Fields
- **Style:** fundo Cinza de Corredor, texto branco, raio de 12px e borda transparente em repouso.
- **Focus:** a borda vira Ciano de Corredor.
- **Error:** a borda vira Vermelho de Perigo e a mensagem aparece em Coral de Falta (12px) logo abaixo.

### Navigation
- **Tab bar:** três abas (Minhas Listas, Listas Compartilhadas, Perfil) com ícones Ionicons. O fundo é cinza-grafite `#333`, o ícone ativo usa verde-limão `#42f44b` e o inativo, cinza.
- **Cabeçalhos:** não usam o cabeçalho nativo. Cada tela desenha o seu: botão voltar ghost, título em Display e ação à direita.

### Item Row (signature)
A linha de item é o coração do app. Ela tem checkbox quadrado (20px, raio de 4px) à esquerda, nome do item no centro e campo de preço circular "R$" à direita. Quando marcada, a linha inteira fica Verde Comprovante com 60% de opacidade e o nome riscado. Ao pressionar e segurar, ela pode ser arrastada: fica Cinza Erguido, com contorno ciano de 2px. Tocar no nome abre o modal de edição.

### Balance Bar (signature)
É o painel fixo no rodapé da lista: um cartão Casco do Carrinho de cantos superiores arredondados (16px), que contém a barra Cinza de Corredor. À esquerda ficam a carteira, a legenda "MEU SALDO", o campo de saldo editável com traço verde e, abaixo, "Falta" em coral ou "Sobra" em verde. À direita, a legenda "TOTAL" e o valor em Menta do Saldo.

### List Card Progress
A barra de progresso fina (xs) fica dentro do cartão de lista, sobre trilho Cinza de Corredor. Ela é ciano enquanto a lista está incompleta e fica verde em 100%. Abaixo vêm "N% concluído" e "x/y itens" em Rótulo Apagado.

## Do's and Don'ts

### Do:
- **Do** usar Tinta Noturna como fundo de toda tela nova e empilhar superfícies subindo um degrau de cinza por nível.
- **Do** reservar o verde para dinheiro e conclusão (item comprado, saldo, total, lista 100%) e o ciano para ações e foco dentro da lista.
- **Do** manter os valores em R$ em bold, com legenda de 12px em caixa alta e Rótulo Apagado.
- **Do** prender a ação principal das telas de lista no rodapé, com altura de 48px.
- **Do** usar raio de 16px em cartões e painéis, 12px em campos e 8px em linhas de item.

### Don't:
- **Don't** introduzir azul (`blue.500`, `blue.800`) ou `emerald`: são resíduos encontrados nas telas de nova lista, carregamento e perfil, fora da paleta.
- **Don't** usar superfícies claras dentro do tema escuro, como o campo `gray.100` da tela de login ou o campo de preço `#F5F5F5`. São exceções herdadas, não padrão.
- **Don't** criar novos verdes avulsos como `#42f44b` (tab bar) ou `#3ebd93` (checkbox). Use Verde Comprovante.
- **Don't** depender de sombra para separar superfícies no tema escuro.
