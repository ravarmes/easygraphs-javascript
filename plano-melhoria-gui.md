---
name: plano-melhoria-gui
description: Plano de melhoria da GUI do EasyGrafos; Fase A + B1/B2 IMPLEMENTADAS em 2026-06-04. Faltam B3, B4 (wiring) e C.
metadata:
  type: project
---

Pedido pelo [[user-professor-rafael]] para melhorar a GUI do [[easygraphs-projeto]]. O plano original (2026-06-03) tinha 3 fases; em 2026-06-04 implementei a Fase A inteira + B1 e B2. Build verificado compilando com JDK 1.8.0_111 (que traz JavaFX em jfxrt.jar) — `javac` limpo, 93 classes. Não há Ant no PATH; o IDE (VSCode) não tem JavaFX no classpath, então os diagnostics dele são ruído (não conseguem resolver NENHUM tipo javafx).

**IMPLEMENTADO (2026-06-04):**
- **A1 (corte do código):** cada `codigoGrid` foi envolvido num `ScrollPane` (fx:id `codigoScroll`) com `fitToHeight=true`, `vbarPolicy=NEVER`, `hbarPolicy=AS_NEEDED`, layoutX positivo. Labels movidos da coluna 1 → coluna 0 (removido o prefWidth=100 fantasma). O ScrollPane recorta, então o código nunca corta nem invade o grafo; linhas longas rolam na horizontal. (7 FXML + 7 controllers).
- **A2 (paleta):** `grafo.css` reescrito — tudo no azul da marca `#2896bf` (rgb 40,150,191); removido o verde rgb(60,195,100); regras duplicadas de tabela consolidadas; removidas regras mortas `.button.geral` e `.header-section`.
- **A3 (fontes):** UI em sans-serif (antes era "Times New Roman"/serif em list-view, table-view); código em monoespaçada (Consolas/Courier New, 12px) via setStyle nos controllers.
- **A4 (tooltips):** play/parar/acelerar/desacelerar/voltar recebem Tooltip no `initialize()` de cada controller (após `adicionarCodigo()`), via `new javafx.scene.control.Tooltip(...)`.
- **A5 (fx:id invertido DFS):** em FXMLExplorarComDFS.fxml os fx:id `play`/`parar` estavam trocados em relação a styleClass/onAction — corrigido (os campos só eram injetados, nunca usados em lógica, então é seguro). Removido `text="Button"` lixo.
- **B1 (realce suave):** realce da linha atual #00FF7F (verde neon) → #A8E6CF (verde menta) com borda #4CAF50; bordas pretas por-linha (#000000) removidas (transparent) nos 7 runnables + init dos 7 controllers.
- **B2 (números de linha):** prefixo `String.format("%2d  ", i+1)` adicionado a cada label no loop final de `adicionarCodigo()`.

**FALTA (precisa de QA visual / espaço de layout):**
- **B3 (pré-popular tabelas):** risco lógico — cada algoritmo tem modelo de item e tratamento de tabela próprios no runnable (append vs. set); pré-popular errado mostra estado inicial enganoso. Precisa entender cada runnable.
- **B4 (legenda):** a classe utilitária `Legenda.criar()` (model/Legenda.java) JÁ EXISTE e as cores batem com o desenho (verde 60,195,100 = em foco). Está importada em BFS/DFS controllers mas NUNCA chamada. Falta só dar `anchorPane.getChildren().add(Legenda.criar())` com layoutX/Y — mas não há retângulo livre ~160x120 consistente nas 7 telas absolutas sem encolher o código; melhor posicionar vendo a tela (ou fazer junto da Fase C).
- **C (estrutural):** migrar AnchorPane absoluto → BorderPane/SplitPane (resolve espaço p/ legenda e reflow); centralizar o texto do código (hoje duplicado em strings em cada `adicionarCodigo()`).

Detalhe: o build/ e dist/ ficaram desatualizados (não toquei neles); professor deve recompilar/rodar pelo NetBeans para ver as mudanças.
