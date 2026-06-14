import { DesenhoGrafo } from '../../renderizacao/grafos/DesenhoGrafo.js';
import { ControlesPlayPause } from '../controles/ControlesPlayPause.js';
import { PainelCodigo } from '../componentes/PainelCodigo.js';
import { Execucao } from '../../core/execucao/Execucao.js';
import { Tabela } from '../componentes/Tabela.js';
import { Lista } from '../componentes/Lista.js';
import { CORES } from '../../renderizacao/grafos/DesenhoGrafo.js';
import { DESCRICOES } from '../codigo/CodigosFonte.js';

/**
 * Tela de exploração genérica: monta a UI compartilhada por todos os
 * algoritmos (cabeçalho, código, desenho do grafo, tabelas, controles).
 *
 * O comportamento específico (quais tabelas, qual função de execução)
 * é passado pelo chamador.
 */
export class TelaExploracao {
    /**
     * @param {HTMLElement} raiz elemento onde a tela será montada
     * @param {object} cfg
     *   cfg.titulo         - título da tela ("Execução do Algoritmo BFS")
     *   cfg.algoritmo      - chave do algoritmo (ex: 'BFS')
     *   cfg.codigo         - array de linhas do código Java
     *   cfg.grafo          - grafo carregado
     *   cfg.vo             - vértice de origem (quando aplicável)
     *   cfg.executor       - função async(ctx) que executa o algoritmo
     *   cfg.onVoltar       - callback para voltar à tela de configuração
     *   cfg.layout         - 'bfs' | 'dfs' | 'kruskal' | 'dijkstra' | 'padrao'
     */
    constructor(raiz, cfg) {
        this.raiz = raiz;
        this.cfg = cfg;
        this._renderizar();
    }

    _reiniciarExecucao() {
        new TelaExploracao(this.raiz, { ...this.cfg });
    }

    _renderizar() {
        this.raiz.innerHTML = '';
        this.raiz.className = 'tela-exploracao';

        // Cabeçalho
        const header = document.createElement('header');
        header.className = 'eg-header';
        header.innerHTML = `
            <span class="eg-titulo-app">EasyGrafos - 3.0</span>
            <span class="eg-titulo-tela">Execução</span>
        `;
        this.raiz.appendChild(header);

        // Layout principal: esquerda (código), centro (grafo + adj), direita (tabela)
        const main = document.createElement('main');
        main.className = 'eg-main';

        // === Coluna da esquerda: código fonte ===
        const colEsq = document.createElement('section');
        colEsq.className = 'eg-coluna-codigo';
        const tituloEsq = document.createElement('h2');
        tituloEsq.textContent = 'Código Fonte';
        colEsq.appendChild(tituloEsq);

        const codigoDiv = document.createElement('div');
        codigoDiv.className = 'codigo-scroll';
        colEsq.appendChild(codigoDiv);

        // Painel do código
        this.codigo = new PainelCodigo(codigoDiv, this.cfg.codigo);

        // Descrição do algoritmo (abaixo do código)
        const descrDiv = document.createElement('div');
        descrDiv.className = 'algoritmo-descricao';
        descrDiv.textContent = DESCRICOES[this.cfg.algoritmo] || '';
        colEsq.appendChild(descrDiv);

        main.appendChild(colEsq);

        // === Coluna central: grafo ===
        const colCentro = document.createElement('section');
        colCentro.className = 'eg-coluna-grafo';

        const tituloCentro = document.createElement('h2');
        tituloCentro.textContent = this.cfg.titulo || 'Execução';
        colCentro.appendChild(tituloCentro);

        // Botão "Vértice explorando" (informativo)
        this.lblVertice = document.createElement('div');
        this.lblVertice.className = 'lbl-vertice-expl';
        this.lblVertice.textContent = 'Vértice explorando: --';
        colCentro.appendChild(this.lblVertice);

        this.grafoStage = document.createElement('div');
        this.grafoStage.className = 'grafo-stage';
        colCentro.appendChild(this.grafoStage);

        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.classList.add('svg-grafo');
        this.grafoStage.appendChild(svg);

        this.painelInferiorGrafo = document.createElement('div');
        this.painelInferiorGrafo.className = 'painel-inferior-grafo';
        this.grafoStage.appendChild(this.painelInferiorGrafo);

        this.areaAdjacencia = document.createElement('div');
        this.areaAdjacencia.className = 'area-adjacencia';
        this.painelInferiorGrafo.appendChild(this.areaAdjacencia);

        // Legenda
        this.legenda = this._criarLegenda();
        this.legenda.classList.add('legenda');
        this.painelInferiorGrafo.appendChild(this.legenda);

        main.appendChild(colCentro);

        // === Coluna da direita: tabelas + variáveis + controles ===
        const colDir = document.createElement('aside');
        colDir.className = 'eg-coluna-dir';

        const tituloDir = document.createElement('h2');
        tituloDir.textContent = 'Atributos do algoritmo';
        colDir.appendChild(tituloDir);

        this.tabsContainer = document.createElement('div');
        this.tabsContainer.className = 'tabs-container';
        colDir.appendChild(this.tabsContainer);

        this.listasAux = document.createElement('div');
        this.listasAux.className = 'listas-auxiliares';
        this.tabsContainer.appendChild(this.listasAux);

        // Container de variáveis locais
        this.lblVariaveis = document.createElement('div');
        this.lblVariaveis.className = 'lbl-variaveis';
        this.lblVariaveis.textContent = 'Variáveis';
        colDir.appendChild(this.lblVariaveis);

        // Controles
        this.controlesDiv = document.createElement('div');
        this.controlesDiv.className = 'controles-wrap';
        colDir.appendChild(this.controlesDiv);

        main.appendChild(colDir);

        this.raiz.appendChild(main);

        // Desenho
        this.desenho = new DesenhoGrafo(svg);
        this.desenho.desenhar(this.cfg.grafo);

        // Listas auxiliares específicas do algoritmo
        this._criarListasAuxiliares();

        // Controles
        this.exec = new Execucao();
        this.exec.setVelocidade(this.cfg.velocidadeInicial || 1000);

        this.controles = new ControlesPlayPause(this.controlesDiv, this.exec, {
            onVoltar: () => this.cfg.onVoltar(),
            onRepetir: () => this._reiniciarExecucao(),
        });

        // Inicia execução
        this._iniciar();
    }

    _criarLegenda() {
        const div = document.createElement('div');
        div.className = 'legenda';
        div.innerHTML = `
            <div class="legenda-titulo">Legenda</div>
            <div class="legenda-item"><span class="leg-amostra" style="background:${CORES.NAO_VISITADO_FUNDO}"></span>Não visitado</div>
            <div class="legenda-item"><span class="leg-amostra" style="background:${CORES.DESCOBERTO}"></span>Verde claro = exploração / descoberta</div>
            <div class="legenda-item"><span class="leg-amostra" style="background:${CORES.EM_FOCO}"></span>Verde escuro = resultado / foco principal</div>
            <div class="legenda-item"><span class="leg-amostra" style="background:${CORES.FINALIZADO}"></span>Finalizado</div>
            <div class="legenda-item"><span class="leg-amostra-linha" style="background:${CORES.ARESTA_DESCOBERTA}"></span>Aresta em avaliação / relaxamento</div>
            <div class="legenda-item"><span class="leg-amostra-linha leg-amostra-linha-solucao" style="background:${CORES.ARESTA_FOCO}"></span>Aresta de solução / resultado</div>
        `;
        return div;
    }

    _criarListasAuxiliares() {
        const layout = this.cfg.layout || 'padrao';
        // Cria containers de listas conforme o algoritmo
        this.listas = {};

        const mkLista = (rotulo, tipo) => {
            const wrap = document.createElement('div');
            wrap.className = 'lista-aux';
            const lbl = document.createElement('div');
            lbl.className = 'lista-aux-titulo';
            lbl.textContent = rotulo;
            wrap.appendChild(lbl);
            const div = document.createElement('div');
            wrap.appendChild(div);
            this.listasAux.appendChild(wrap);
            return new Lista(div, { tipo });
        };

        const mkListaCentral = (rotulo, tipo, className = '') => {
            const wrap = document.createElement('div');
            wrap.className = 'lista-aux lista-aux-central';
            const lbl = document.createElement('div');
            lbl.className = 'lista-aux-titulo';
            lbl.textContent = rotulo;
            wrap.appendChild(lbl);
            const div = document.createElement('div');
            wrap.appendChild(div);
            this.areaAdjacencia.appendChild(wrap);
            return new Lista(div, { tipo, className });
        };

        const mkTabela = (rotulo, colunas) => {
            const wrap = document.createElement('div');
            wrap.className = 'lista-aux';
            const lbl = document.createElement('div');
            lbl.className = 'lista-aux-titulo';
            lbl.textContent = rotulo;
            wrap.appendChild(lbl);
            const div = document.createElement('div');
            wrap.appendChild(div);
            this.listasAux.appendChild(wrap);
            return new Tabela(div, colunas);
        };

        // Lista de adjacências é sempre exibida
        const adj = mkListaCentral('Lista de Adjacências', 'lista', 'lista-adjacencia');
        const adjItens = [];
        for (let v = 0; v < this.cfg.grafo.V(); v++) {
            adjItens.push({
                vertice: v,
                adjacentes: this.cfg.grafo.adj(v).map(a => a.outroVerticeInt(v)),
            });
        }
        adj.setAdjacencias(adjItens);
        this.listas.adj = adj;

        switch (layout) {
            case 'bfs':
                this.listas.fila = mkLista('Fila', 'fila');
                this.listas.tabela = mkTabela('Atributos do Algoritmo', [
                    { chave: 'v', rotulo: 'v' },
                    { chave: 'marcado', rotulo: 'marcado[v]' },
                    { chave: 'arestaPara', rotulo: 'arestaPara[v]' },
                    { chave: 'distPara', rotulo: 'distPara[v]' },
                ]);
                break;
            case 'dfs':
                this.listas.pilha = mkLista('Pilha Recursiva', 'pilha');
                this.listas.pilha.setItems([]);
                this.listas.tabela = mkTabela('Atributos do Algoritmo', [
                    { chave: 'v', rotulo: 'v' },
                    { chave: 'marcado', rotulo: 'marcado[v]' },
                    { chave: 'arestaPara', rotulo: 'arestaPara[v]' },
                ]);
                break;
            case 'kruskal':
                this.listas.tabelaPQ = mkTabela('Fila de Prioridade (PQ)', [
                    { chave: 'aresta', rotulo: 'Aresta' },
                    { chave: 'peso', rotulo: 'Peso' },
                ]);
                break;
            case 'primLazy':
                this.listas.tabelaMarcado = mkTabela('Vértices Marcados', [
                    { chave: 'v', rotulo: 'v' },
                    { chave: 'marcado', rotulo: 'marcado[v]' },
                ]);
                this.listas.tabelaPQ = mkTabela('Fila de Prioridade (PQ)', [
                    { chave: 'aresta', rotulo: 'Aresta' },
                    { chave: 'peso', rotulo: 'Peso' },
                ]);
                break;
            case 'primEager':
                this.listas.tabelaProp = mkTabela('Atributos do Algoritmo', [
                    { chave: 'v', rotulo: 'v' },
                    { chave: 'arestaPara', rotulo: 'arestaPara[v]' },
                    { chave: 'distPara', rotulo: 'distPara[v]' },
                ]);
                this.listas.tabelaPQ = mkTabela('Fila de Prioridade (PQ)', [
                    { chave: 'v', rotulo: 'v' },
                    { chave: 'distancia', rotulo: 'dist' },
                ]);
                break;
            case 'dijkstra':
            case 'bellmanFord':
                this.listas.tabelaSP = mkTabela('Caminhos Mais Curtos', [
                    { chave: 'v', rotulo: 'v' },
                    { chave: 'arestaPara', rotulo: 'arestaPara[v]' },
                    { chave: 'distPara', rotulo: 'distPara[v]' },
                ]);
                this.listas.tabelaPQ = mkTabela('Fila de Prioridade (PQ)', [
                    { chave: 'v', rotulo: 'v' },
                    { chave: 'distancia', rotulo: 'dist' },
                ]);
                break;
        }
    }

    _formatarRotuloVertices(ids) {
        if (ids.length === 0) return 'Vértice explorando: --';
        if (ids.length === 1) return `Vértice explorando: ${ids[0]}`;
        return `Vértice explorando: ${ids.join(' e ')}`;
    }

    _atualizarVerticesExplorados(ids, texto = null) {
        const vertices = (Array.isArray(ids) ? ids : [ids]).filter(Number.isInteger);
        this.desenho.definirVerticesEmFoco(vertices);
        this.lblVertice.textContent = texto ?? this._formatarRotuloVertices(vertices);
    }

    _limparVerticesExplorados(texto = 'Vértice explorando: --') {
        this.desenho.limparVerticesEmFoco();
        this.lblVertice.textContent = texto;
    }

    _iniciar() {
        // Monta o contexto e chama o executor
        const ctx = {
            grafo: this.cfg.grafo,
            vo: this.cfg.vo,
            vd: this.cfg.vd,
            exec: this.exec,
            desenho: this.desenho,
            codigo: this.codigo,
            tabela: this.listas.tabela,         // para DFS e BFS
            listaAdj: this.listas.adj,
            listaFila: this.listas.fila,
            listaPilha: this.listas.pilha,
            tabelaMarcado: this.listas.tabelaMarcado,
            tabelaPQ: this.listas.tabelaPQ,
            tabelaProp: this.listas.tabelaProp,
            tabelaSP: this.listas.tabelaSP,
            lblVertice: this.lblVertice,
            lblVariaveis: this.lblVariaveis,
            atualizarVerticeExplorado: (id, texto = null) => this._atualizarVerticesExplorados([id], texto),
            atualizarVerticesExplorados: (ids, texto = null) => this._atualizarVerticesExplorados(ids, texto),
            limparVerticesExplorados: (texto = 'Vértice explorando: --') => this._limparVerticesExplorados(texto),
        };

        // Inicia a animação
        this.exec.pausar(); // começa pausado
        this._tarefa = this.cfg.executor(ctx).catch(err => {
            if (err && err.message && err.message.includes('cancelada')) {
                // execução cancelada pelo usuário (voltar) - silencioso
            } else if (err) {
                console.error('Erro durante execução do algoritmo:', err);
                this._limparVerticesExplorados('Erro: ' + err.message);
            }
        });
    }
}
