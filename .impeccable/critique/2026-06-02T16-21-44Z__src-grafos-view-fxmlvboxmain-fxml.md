---
target: EasyGrafos config + execução
total_score: 21
p0_count: 0
p1_count: 4
timestamp: 2026-06-02T16-21-44Z
slug: src-grafos-view-fxmlvboxmain-fxml
---
## Design Health Score

| # | Heurística | Nota | Problema-chave |
|---|-----------|-------|----------------|
| 1 | Visibilidade do status | 2 | Grafo aparece sem confirmação de arquivo carregado; sem indicação de etapa |
| 2 | Correspondência mundo real | 3 | Vocabulário de domínio bom; "Confirmar" vago |
| 3 | Controle e liberdade | 2 | Voltar/pause na execução; config sem limpar/reiniciar |
| 4 | Consistência e padrões | 2 | Inputs com o mesmo pill azul dos botões; ícones mistos |
| 5 | Prevenção de erros | 2 | Validação ok, mas vértice é digitado; campo Destino morto |
| 6 | Reconhecer vs lembrar | 2 | Código/descrição visíveis; origem digitada de memória |
| 7 | Flexibilidade/eficiência | 1 | Sem atalhos, sem recentes, re-seleção de arquivo |
| 8 | Estético/minimalista | 2 | ~65% vazio sem orientação; hierarquia plana; branco puro |
| 9 | Recuperação de erros | 3 | Alerts com cabeçalho/mensagem específicos |
| 10 | Ajuda/documentação | 2 | Descrições boas, mas ajuda minúscula e não contextual |
| Total | | 21/40 | Aceitável |

## Anti-Padrões
Não parece IA; parece TCC honesto com defaults do NetBeans. Slop de produto = estranheza sem propósito: inputs que parecem botões, tela inicial vazia, código em fonte proporcional. Bans tocados: branco/preto puros; cor cheia em estado inativo (campos desabilitados azuis); vocabulário de componente inconsistente. Detector determinístico indisponível (bundled detector not found; não cobre FXML/JavaFX-CSS de todo modo).

## Problemas Prioritários
- [P1] Hierarquia plana + campo "Vértice de Destino" morto. Numerar fluxo, remover Destino, input com cara de input, destacar só o CTA. -> layout/distill
- [P1] Código em fonte proporcional. Trocar por monoespaçada; remover seleção da ListView. -> typeset
- [P1] Sem legenda das cores da animação. Adicionar legenda + reforço além da cor. -> clarify/layout
- [P1] Estado vazio sem orientação na Configuração. Empty state que ensina o formato. -> onboard
- [P2] Tudo no branco sem superfícies de painel. Neutros tingidos + painéis; azul só p/ ação/seleção. -> colorize/layout

## Personas
- Jordan (aluno novato): parede branca, botões iguais, digita vértice sem saber ids, ajuda minúscula.
- Alex (professor em aula): sem atalhos, reabre seletor a cada execução, texto pequeno no projetor.
- Sam (acessibilidade/projeção): significado só por cor; dois verdes próximos; rótulos de peso pequenos/baixo contraste.

## Observações Menores
- Descrição usa * como marcador (texto cru).
- Rótulos de peso aglomeram em regiões densas; deslocar perpendicular à aresta.
- "Configuração" como título é vago.
- Barra de título rosada é cromo do SO.
- Círculos/ids pequenos para projeção.

## Perguntas
- Vértice de origem como seletor de ids existentes em vez de texto livre?
- Navegação aninhada vs shell único com área central trocável?
- Versão confiante da coluna esquerda: cartão de setup com passos numerados e um CTA destacado?
