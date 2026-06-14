import { LeitorGrafo } from '../../core/parsers/LeitorGrafo.js';
import { DesenhoGrafo } from '../../renderizacao/grafos/DesenhoGrafo.js';
import { CODIGO_BFS, CODIGO_DFS, CODIGO_KRUSKAL, CODIGO_PRIM_LAZY,
    CODIGO_PRIM_EAGER, CODIGO_DIJKSTRA, CODIGO_BELLMAN_FORD, DESCRICOES } from '../codigo/CodigosFonte.js';
import { TelaExploracao } from './TelaExploracao.js';
import { executarBFS } from '../../algoritmos/bfs.js';
import { executarDFS } from '../../algoritmos/dfs.js';
import { executarKruskal } from '../../algoritmos/kruskal.js';
import { executarPrimLazy } from '../../algoritmos/primLazy.js';
import { executarPrimEager } from '../../algoritmos/primEager.js';
import { executarDijkstra } from '../../algoritmos/dijkstra.js';
import { executarBellmanFord } from '../../algoritmos/bellmanFord.js';

/**
 * Tela de configuração: é a primeira tela exibida. Permite carregar um
 * grafo, escolher o algoritmo e iniciar a exploração.
 */
export class TelaConfiguracao {
    /**
     * @param {HTMLElement} raiz
     */
    constructor(raiz) {
        this.raiz = raiz;
        this.grafoCarregado = null;
        this.tipoGrafo = null;
        this.algoritmoSelecionado = null;
        this._renderizar();
    }

    _renderizar() {
        this.raiz.innerHTML = '';
        this.raiz.className = 'tela-configuracao';

        // Cabeçalho
        const header = document.createElement('header');
        header.className = 'eg-header';
        header.innerHTML = `
            <span class="eg-titulo-app">EasyGrafos - 3.0</span>
            <span class="eg-titulo-tela">Configuração</span>
        `;
        this.raiz.appendChild(header);

        // Layout principal: 3 colunas
        const main = document.createElement('main');
        main.className = 'cfg-main';

        // === Coluna da esquerda: controles ===
        const colEsq = document.createElement('aside');
        colEsq.className = 'cfg-coluna-controle';

        // Botão "Buscar Grafo"
        const btnBuscar = document.createElement('button');
        btnBuscar.className = 'btn-principal';
        btnBuscar.textContent = '1. Buscar Grafo';
        btnBuscar.addEventListener('click', () => this._abrirFilePicker());
        colEsq.appendChild(btnBuscar);

        // Input file (invisível)
        this.fileInput = document.createElement('input');
        this.fileInput.type = 'file';
        this.fileInput.accept = '.txt';
        this.fileInput.style.display = 'none';
        this.fileInput.addEventListener('change', (e) => this._onArquivoSelecionado(e));
        colEsq.appendChild(this.fileInput);

        // Botão de ajuda
        const btnAjuda = document.createElement('button');
        btnAjuda.className = 'btn-icon';
        btnAjuda.textContent = '?';
        btnAjuda.title = 'Ajuda';
        btnAjuda.addEventListener('click', () => this._abrirModalAjuda());
        colEsq.appendChild(btnAjuda);

        // === Selecionar Algoritmo (card numerado) ===
        const cardAlg = document.createElement('div');
        cardAlg.className = 'card-numerado';
        cardAlg.innerHTML = `<h3>2. Selecionar Algoritmo</h3>`;
        this.comboAlg = document.createElement('select');
        this.comboAlg.className = 'combo-algoritmos';
        this.comboAlg.disabled = true;
        this.comboAlg.addEventListener('change', () => this._onAlgoritmoSelecionado());
        cardAlg.appendChild(this.comboAlg);
        colEsq.appendChild(cardAlg);

        // Vértice de origem (card numerado)
        const cardOrigem = document.createElement('div');
        cardOrigem.className = 'card-numerado';
        cardOrigem.innerHTML = `<h3>3. Vértice de Origem</h3>`;
        this.txtOrigem = document.createElement('input');
        this.txtOrigem.type = 'number';
        this.txtOrigem.min = '0';
        this.txtOrigem.placeholder = 'Vértice de Origem';
        this.txtOrigem.disabled = true;
        // Atualiza o botão Confirmar em tempo real conforme o usuário digita
        this.txtOrigem.addEventListener('input', () => this._atualizarBotaoConfirmar());
        this.txtOrigem.addEventListener('focus', () => { this.txtOrigem.placeholder = ''; });
        this.txtOrigem.addEventListener('blur', () => { this.txtOrigem.placeholder = 'Vértice de Origem'; });
        cardOrigem.appendChild(this.txtOrigem);
        colEsq.appendChild(cardOrigem);

        // Vértice de destino (card numerado, opcional - só para Dijkstra/Bellman-Ford)
        const cardDestino = document.createElement('div');
        cardDestino.className = 'card-numerado card-destino hidden';
        cardDestino.innerHTML = `<h3>4. Vértice de Destino (opcional)</h3>`;
        this.txtDestino = document.createElement('input');
        this.txtDestino.type = 'number';
        this.txtDestino.min = '0';
        this.txtDestino.placeholder = 'Vértice de Destino (opcional)';
        this.txtDestino.disabled = true;
        this.txtDestino.addEventListener('input', () => this._atualizarBotaoConfirmar());
        this.txtDestino.addEventListener('focus', () => { this.txtDestino.placeholder = ''; });
        this.txtDestino.addEventListener('blur', () => { this.txtDestino.placeholder = 'Vértice de Destino (opcional)'; });
        cardDestino.appendChild(this.txtDestino);
        colEsq.appendChild(cardDestino);

        // Botão Confirmar
        const btnConfirmar = document.createElement('button');
        btnConfirmar.className = 'btn-confirmar';
        btnConfirmar.textContent = '5. Confirmar';
        btnConfirmar.disabled = true;
        btnConfirmar.addEventListener('click', () => this._iniciarExploracao());
        colEsq.appendChild(btnConfirmar);

        this.descrTexto = document.createElement('div');
        this.descrTexto.className = 'algoritmo-descricao cfg-explicacao-lateral';
        colEsq.appendChild(this.descrTexto);

        main.appendChild(colEsq);

        // === Coluna do meio: desenho do grafo + onboarding ===
        const colCentro = document.createElement('section');
        colCentro.className = 'cfg-coluna-grafo';

        this.svgGrafo = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        this.svgGrafo.classList.add('svg-grafo');
        colCentro.appendChild(this.svgGrafo);

        this.onboarding = this._criarOnboarding();
        colCentro.appendChild(this.onboarding);

        main.appendChild(colCentro);

        // === Coluna da direita: descrição do algoritmo ===
        const colDir = document.createElement('aside');
        colDir.className = 'cfg-coluna-descricao';

        const headerDescr = document.createElement('div');
        headerDescr.className = 'cfg-descricao-header';
        colDir.appendChild(headerDescr);

        const tituloDescr = document.createElement('h2');
        tituloDescr.textContent = 'Descrição do Algoritmo';
        headerDescr.appendChild(tituloDescr);

        const btnSobre = document.createElement('button');
        btnSobre.className = 'btn-icon btn-sobre btn-sobre-topo';
        btnSobre.textContent = 'i';
        btnSobre.title = 'Sobre';
        btnSobre.addEventListener('click', () => this._abrirModalSobre());
        headerDescr.appendChild(btnSobre);

        // Área de código (mostra o código Java do algoritmo)
        this.descrCodigoDiv = document.createElement('div');
        this.descrCodigoDiv.className = 'codigo-scroll cfg-codigo';
        colDir.appendChild(this.descrCodigoDiv);

        main.appendChild(colDir);

        this.raiz.appendChild(main);
    }

    _criarOnboarding() {
        const div = document.createElement('div');
        div.className = 'onboarding-panel';
        div.innerHTML = `
            <h1>EasyGrafos 3.0</h1>
            <p class="sub">Visualize algoritmos de grafos passo a passo,<br>vendo o código e a execução ao mesmo tempo.</p>
            <hr>
            <h3>Como começar</h3>
            <ol>
                <li>Clique em <b>Buscar Grafo</b> e escolha um arquivo <code>.txt</code></li>
                <li>Selecione um <b>algoritmo</b> na lista</li>
                <li>Informe o <b>vértice de origem</b> (quando solicitado)</li>
                <li>Clique em <b>Confirmar</b> para iniciar a visualização</li>
            </ol>
        `;
        return div;
    }

    _abrirFilePicker() {
        this.fileInput.click();
    }

    async _onArquivoSelecionado(event) {
        const file = event.target.files[0];
        if (!file) return;
        try {
            const texto = await file.text();
            const { tipo, grafo } = await LeitorGrafo.ler(texto);
            this.tipoGrafo = tipo;
            this.grafoCarregado = grafo;
            // Limpa seleções anteriores
            this.txtOrigem.value = '';
            this.txtDestino.value = '';
            this._desenharGrafo();
            this._atualizarAlgoritmosDisponiveis();
            this._esconderOnboarding();
            this._mostrarInfoArquivo(file.name, tipo, grafo.V(), grafo.A());
        } catch (err) {
            this._mostrarErro('Arquivo Inválido!', err.message);
            this.grafoCarregado = null;
            this.tipoGrafo = null;
            this._limparAlgoritmos();
        }
        // Limpa o input para permitir recarregar o mesmo arquivo
        event.target.value = '';
    }

    _limparAlgoritmos() {
        this.comboAlg.innerHTML = '<option value="">Selecionar Algoritmo</option>';
        this.comboAlg.disabled = true;
        this.txtOrigem.disabled = true;
        this.txtOrigem.value = '';
        this.txtDestino.disabled = true;
        this.txtDestino.value = '';
        this.raiz.querySelector('.card-destino').classList.add('hidden');
        this.algoritmoSelecionado = null;
        this._atualizarBotaoConfirmar();
    }

    _desenharGrafo() {
        this.desenho = new DesenhoGrafo(this.svgGrafo);
        this.desenho.desenhar(this.grafoCarregado);
    }

    _atualizarAlgoritmosDisponiveis() {
        let disponiveis;
        if (this.tipoGrafo === 'GRAFOPONDERADO') {
            disponiveis = [
                { v: 'DFS', l: 'DFS' },
                { v: 'BFS', l: 'BFS' },
                { v: 'KRUSKAL', l: 'Algoritmo de Kruskal' },
                { v: 'PRIM_LAZY', l: 'Algoritmo de Prim - Lazy' },
                { v: 'PRIM_EAGER', l: 'Algoritmo de Prim - Eager' },
            ];
        } else if (this.tipoGrafo === 'DIGRAFOPONDERADO') {
            disponiveis = [
                { v: 'DFS', l: 'DFS' },
                { v: 'BFS', l: 'BFS' },
                { v: 'DIJKSTRA', l: 'Algoritmo de Dijkstra' },
                { v: 'BELLMAN_FORD', l: 'Algoritmo de Bellman-Ford' },
            ];
        } else {
            disponiveis = [
                { v: 'DFS', l: 'DFS' },
                { v: 'BFS', l: 'BFS' },
            ];
        }
        this.comboAlg.innerHTML = '<option value="">Selecionar Algoritmo</option>';
        disponiveis.forEach(opt => {
            const o = document.createElement('option');
            o.value = opt.v;
            o.textContent = opt.l;
            this.comboAlg.appendChild(o);
        });
        this.comboAlg.disabled = false;

        // Reseta seleção de algoritmo e estado dos campos
        this.algoritmoSelecionado = null;
        this._atualizarEstadoOrigem();
    }

    _atualizarEstadoOrigem() {
        const alg = this.comboAlg.value;
        const cardDestino = this.raiz.querySelector('.card-destino');

        // Origem: desabilita se não tem algoritmo ou se é Kruskal
        this.txtOrigem.disabled = !alg || alg === 'KRUSKAL';
        if (alg === 'KRUSKAL') {
            this.txtOrigem.value = '0';
        }

        // Destino: aparece apenas para Dijkstra/Bellman-Ford
        if (alg === 'DIJKSTRA' || alg === 'BELLMAN_FORD') {
            cardDestino.classList.remove('hidden');
            this.txtDestino.disabled = false;
        } else {
            cardDestino.classList.add('hidden');
            this.txtDestino.disabled = true;
            this.txtDestino.value = '';
        }

        this._atualizarBotaoConfirmar();
    }

    _onAlgoritmoSelecionado() {
        this._atualizarEstadoOrigem();
        const alg = this.comboAlg.value;
        this.algoritmoSelecionado = alg;
        this._mostrarCodigoAlgoritmo(alg);
    }

    _mostrarCodigoAlgoritmo(alg) {
        let codigo = null;
        switch (alg) {
            case 'DFS': codigo = CODIGO_DFS; break;
            case 'BFS': codigo = CODIGO_BFS; break;
            case 'KRUSKAL': codigo = CODIGO_KRUSKAL; break;
            case 'PRIM_LAZY': codigo = CODIGO_PRIM_LAZY; break;
            case 'PRIM_EAGER': codigo = CODIGO_PRIM_EAGER; break;
            case 'DIJKSTRA': codigo = CODIGO_DIJKSTRA; break;
            case 'BELLMAN_FORD': codigo = CODIGO_BELLMAN_FORD; break;
        }
        this.descrCodigoDiv.innerHTML = '';
        if (codigo) {
            codigo.forEach((linha, i) => {
                const div = document.createElement('div');
                div.className = 'linha-codigo';
                const num = document.createElement('span');
                num.className = 'linha-numero';
                num.textContent = String(i + 1).padStart(2, ' ') + '  ';
                const txt = document.createElement('span');
                txt.className = 'linha-texto';
                txt.textContent = linha || ' ';
                div.append(num, txt);
                this.descrCodigoDiv.appendChild(div);
            });
            this.descrTexto.textContent = DESCRICOES[this._rotuloAlgoritmo(alg)] || '';
        } else {
            this.descrTexto.textContent = '';
        }
    }

    _rotuloAlgoritmo(chave) {
        const m = {
            'DFS': 'DFS',
            'BFS': 'BFS',
            'KRUSKAL': 'Algoritmo de Kruskal',
            'PRIM_LAZY': 'Algoritmo de Prim - Lazy',
            'PRIM_EAGER': 'Algoritmo de Prim - Eager',
            'DIJKSTRA': 'Algoritmo de Dijkstra',
            'BELLMAN_FORD': 'Algoritmo de Bellman-Ford',
        };
        return m[chave] || '';
    }

    _atualizarBotaoConfirmar() {
        const btn = this.raiz.querySelector('.btn-confirmar');
        if (!btn) return;
        const ok = this.grafoCarregado
            && this.comboAlg.value
            && (this.comboAlg.value === 'KRUSKAL' || this._origemValida())
            && this._destinoValido();
        btn.disabled = !ok;
    }

    _origemValida() {
        if (this.txtOrigem.disabled) return true;
        const v = parseInt(this.txtOrigem.value, 10);
        if (Number.isNaN(v)) return false;
        return this.grafoCarregado && this.grafoCarregado.verificaVertice(v);
    }

    _destinoValido() {
        // Se o campo de destino está desabilitado ou vazio, é válido (opcional)
        if (this.txtDestino.disabled) return true;
        const txt = this.txtDestino.value.trim();
        if (txt === '') return true; // opcional
        const v = parseInt(txt, 10);
        if (Number.isNaN(v)) return false;
        return this.grafoCarregado && this.grafoCarregado.verificaVertice(v);
    }

    _iniciarExploracao() {
        if (!this.grafoCarregado || !this.algoritmoSelecionado) {
            this._mostrarErro('Campos obrigatórios não preenchidos!',
                'Carregue um grafo e selecione um algoritmo antes de confirmar.');
            return;
        }
        if (this.algoritmoSelecionado !== 'KRUSKAL') {
            const v = parseInt(this.txtOrigem.value, 10);
            if (Number.isNaN(v) || !this.grafoCarregado.verificaVertice(v)) {
                this._mostrarErro('Vértice Inválido!',
                    'O vértice ' + this.txtOrigem.value + ' não existe no grafo selecionado!');
                return;
            }
        }

        const vo = this.algoritmoSelecionado === 'KRUSKAL' ? 0 : parseInt(this.txtOrigem.value, 10);
        let vd = null;
        if (this.algoritmoSelecionado === 'DIJKSTRA' || this.algoritmoSelecionado === 'BELLMAN_FORD') {
            const txt = this.txtDestino.value.trim();
            if (txt !== '') {
                const v = parseInt(txt, 10);
                if (!Number.isNaN(v) && this.grafoCarregado.verificaVertice(v)) {
                    vd = v;
                }
            }
        }

        const cfg = this._cfgParaAlgoritmo(this.algoritmoSelecionado, vo, vd);
        this._abrirTelaExploracao(cfg);
    }

    _cfgParaAlgoritmo(alg, vo, vd) {
        const base = {
            grafo: this.grafoCarregado,
            vo,
            vd,
            onVoltar: () => this._voltarParaConfig(),
            velocidadeInicial: alg === 'DFS' || alg === 'BFS' ? 1000 : 750,
        };
        switch (alg) {
            case 'DFS':
                return {
                    ...base, algoritmo: 'DFS', titulo: 'Execução do Algoritmo Busca em Profundidade (DFS)',
                    codigo: CODIGO_DFS, layout: 'dfs',
                    executor: executarDFS,
                };
            case 'BFS':
                return {
                    ...base, algoritmo: 'BFS', titulo: 'Execução do Algoritmo Busca em Largura (BFS)',
                    codigo: CODIGO_BFS, layout: 'bfs',
                    executor: executarBFS,
                };
            case 'KRUSKAL':
                return {
                    ...base, algoritmo: 'Algoritmo de Kruskal', titulo: 'Execução do Algoritmo de Kruskal',
                    codigo: CODIGO_KRUSKAL, layout: 'kruskal',
                    executor: executarKruskal,
                };
            case 'PRIM_LAZY':
                return {
                    ...base, algoritmo: 'Algoritmo de Prim - Lazy',
                    titulo: 'Execução do Algoritmo de Prim (Lazy)',
                    codigo: CODIGO_PRIM_LAZY, layout: 'primLazy',
                    executor: executarPrimLazy,
                };
            case 'PRIM_EAGER':
                return {
                    ...base, algoritmo: 'Algoritmo de Prim - Eager',
                    titulo: 'Execução do Algoritmo de Prim (Eager)',
                    codigo: CODIGO_PRIM_EAGER, layout: 'primEager',
                    executor: executarPrimEager,
                };
            case 'DIJKSTRA':
                return {
                    ...base, algoritmo: 'Algoritmo de Dijkstra',
                    titulo: 'Execução do Algoritmo de Dijkstra',
                    codigo: CODIGO_DIJKSTRA, layout: 'dijkstra',
                    executor: executarDijkstra,
                };
            case 'BELLMAN_FORD':
                return {
                    ...base, algoritmo: 'Algoritmo de Bellman-Ford',
                    titulo: 'Execução do Algoritmo de Bellman-Ford',
                    codigo: CODIGO_BELLMAN_FORD, layout: 'bellmanFord',
                    executor: executarBellmanFord,
                };
        }
        return null;
    }

    _abrirTelaExploracao(cfg) {
        // Substitui o conteúdo do body pelo da tela de exploração
        const raiz = document.getElementById('app');
        new TelaExploracao(raiz, cfg);
    }

    _voltarParaConfig() {
        const raiz = document.getElementById('app');
        new TelaConfiguracao(raiz);
    }

    _esconderOnboarding() {
        if (this.onboarding) this.onboarding.style.display = 'none';
    }

    _mostrarInfoArquivo(nome, tipo, V, A) {
        // Mostra um pequeno toast/badge no canto
        let badge = this.raiz.querySelector('.info-arquivo');
        if (!badge) {
            badge = document.createElement('div');
            badge.className = 'info-arquivo';
            this.raiz.appendChild(badge);
        }
        badge.innerHTML = `
            <b>${nome}</b><br>
            Tipo: ${tipo}<br>
            Vértices: ${V} | Arestas: ${A}
        `;
    }

    _mostrarErro(titulo, mensagem) {
        const div = document.createElement('div');
        div.className = 'modal-erro';
        div.innerHTML = `
            <div class="modal-conteudo">
                <h3>${titulo}</h3>
                <p>${mensagem}</p>
                <button class="btn-principal">OK</button>
            </div>
        `;
        div.querySelector('button').addEventListener('click', () => div.remove());
        this.raiz.appendChild(div);
    }

    _abrirModalAjuda() {
        const div = document.createElement('div');
        div.className = 'modal-info';
        div.innerHTML = `
            <div class="modal-conteudo">
                <h3>Ajuda</h3>
                <p>O arquivo do grafo precisa estar em formato <code>.txt</code> e configurado corretamente.</p>
                <p>Para os algoritmos de <b>DFS e BFS</b> os grafos são os simples! E para os algoritmos de <b>Kruskal, Prim Lazy, Prim Eager, Dijkstra e Bellman-Ford</b>, os grafos devem ser ponderados.</p>
                <p>Caso você não tenha nenhum arquivo configurado, pode baixar arquivos de exemplo:</p>
                <a class="btn-secundario" href="arquivos/Grafo1.txt" download>Grafo1</a>
                <a class="btn-secundario" href="arquivos/GrafoPonderado1.txt" download>GrafoPonderado1</a>
                <a class="btn-secundario" href="arquivos/Digrafo1.txt" download>Digrafo1</a>
                <a class="btn-secundario" href="arquivos/DigrafoPonderado1.txt" download>DigrafoPonderado1</a>
                <br>
                <button class="btn-principal">Fechar</button>
            </div>
        `;
        div.querySelector('button').addEventListener('click', () => div.remove());
        this.raiz.appendChild(div);
    }

    _abrirModalSobre() {
        const div = document.createElement('div');
        div.className = 'modal-info';
        div.innerHTML = `
            <div class="modal-conteudo">
                <h3>Sobre</h3>
                <p><b>EasyGrafos 3.0</b> - Software Educacional desenvolvido como projeto de Trabalho de Conclusão de Curso (TCC) para o curso de Sistemas de Informação do IFES campus de Cachoeiro de Itapemirim, com orientação do professor: DSc Rafael Vargas Mesquita dos Santos.</p>
                <p><b>Versões:</b></p>
                <ul>
                    <li><b>EasyGrafos 1.0</b> - Com as telas dos algoritmos de BFS e DFS. Desenvolvido por Jonathas Gonçalves Picoli em 2018.</li>
                    <li><b>EasyGrafos 2.0</b> - Com telas para resolução do problema da Árvore Geradora Mínima com o algoritmo de Prim em suas duas versões: Eager e Lazy. Desenvolvido por Danielle Rangel Garcia em 2022.</li>
                    <li><b>EasyGrafos 3.0</b> - Com as telas dos algoritmos de Kruskal, Dijkstra e Bellman-Ford. Desenvolvido por Rafael Vargas Mesquita em 2026.</li>
                </ul>
                <p>Esta versão foi portada para JavaScript/HTML para uso em navegador web.</p>
                <p>© EasyGrafos 2017-2026</p>
                <button class="btn-principal">Fechar</button>
            </div>
        `;
        div.querySelector('button').addEventListener('click', () => div.remove());
        this.raiz.appendChild(div);
    }
}
