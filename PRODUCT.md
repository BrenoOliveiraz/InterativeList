# Product

<!-- impeccable:product-schema 1 -->

## Platform

adaptive

## Users

Pessoas da mesma casa (família, casal, quem divide moradia) que montam juntas a lista de compras e a usam durante a ida ao supermercado: uma pessoa no corredor marca o que já pegou e anota o preço, enquanto outras acompanham ou adicionam itens de casa.

## Product Purpose

O InterativeList é uma lista de compras compartilhada e atualizada em tempo real, com controle de orçamento embutido. Ela existe para que a casa compre o que precisa sem esquecer itens, sem comprar em dobro e sem estourar o dinheiro disponível. Sucesso é chegar ao caixa com a lista completa e sabendo, antes de pagar, se o saldo cobre o total.

## Positioning

Orçamento ao vivo e colaboração em tempo real valem o mesmo e formam o produto juntos: cada item marcado na lista compartilhada já atualiza o total gasto e quanto ainda sobra do saldo, para todos que têm acesso à lista.

## Operating Context

- Uso principal no celular, dentro do supermercado: uma mão ocupada, atenção dividida, toques rápidos para marcar itens e digitar preços.
- Quem não está no mercado acompanha e edita a mesma lista de casa, inclusive pelo navegador no PC (o README cita uma versão web separada em Next.js, que não está neste repositório).
- A lista é compartilhada pelo e-mail da conta da outra pessoa; quem é convidado pode ver, adicionar e marcar itens.

## Capabilities and Constraints

- Acesso: uso sem cadastro (visitante, conta anônima do Firebase) desde a primeira tela; a conta com e-mail/senha é pedida só ao compartilhar ou receber listas, e converte o visitante mantendo as listas. Exclusão de conta dentro do app (exigência da App Store e do Google Play). Listas e itens no Firestore com sincronização em tempo real.
- Abas: Minhas Listas, Listas Compartilhadas e Perfil.
- Listas: criar, renomear, remover, reordenar arrastando, compartilhar por e-mail; cada cartão mostra o progresso (itens marcados / total).
- Itens: adicionar (sugestões ou texto livre), renomear, marcar como comprado, marcar como em falta na loja, informar preço (R$), reordenar arrastando.
- Saldo: a pessoa informa quanto tem; o app mostra o total dos itens marcados e a diferença, avisando quando fica negativa.
- Stack: Expo (React Native) com gluestack-ui v5 + NativeWind (Tailwind), React Navigation e react-native-draggable-flatlist. Valores em BRL, interface em português (pt-BR).
- Em aberto: o app hoje usa um único visual escuro em todas as plataformas; a meta registrada é adaptar às convenções nativas de cada sistema (Material no Android, HIG no iOS), e essa migração ainda não foi feita.

## Brand Commitments

- Nome do produto: InterativeList (aparece como "Interactive List" no README). A grafia oficial ainda não foi confirmada.
- Idioma: português do Brasil, em tom direto e informal.

## Evidence on Hand

- Ícone, splash e favicon do app em `assets/`.
- Não existem depoimentos, métricas de uso, nem números de usuários ou capturas oficiais. Trabalhos futuros não devem inventar nada disso.

## Product Principles

1. **O mercado é o cenário de referência.** Toda tela de lista precisa funcionar com uma mão, de relance e com pressa.
2. **Dinheiro sempre visível.** Total gasto e saldo restante nunca ficam escondidos enquanto a pessoa compra.
3. **A casa vê a mesma verdade.** Uma mudança feita por qualquer pessoa aparece para todos imediatamente, e nada deve sugerir que a lista está desatualizada.
4. **Nativo em cada sistema.** No Android e no iOS, o app deve parecer de casa, seguindo os padrões de interação de cada plataforma.
