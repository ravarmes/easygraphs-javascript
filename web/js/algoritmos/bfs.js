import { Fila } from '../estruturas/filas/Fila.js';
import { CORES } from '../renderizacao/grafos/DesenhoGrafo.js';
import { formatarPainelVariaveis } from '../ui/codigo/FormatacaoVariaveis.js';
import { mapearLinhasCodigo } from '../ui/codigo/MapaLinhasCodigo.js';

/**
 * Executa o algoritmo BFS (Busca em Largura) com animação visual.
 * O algoritmo é fiel ao código Java original, com destaque de linha e
 * atualização de tabelas/listas a cada passo.
 *
 * @param {object} ctx contexto com: grafo, vo, exec, desenho, codigo, tabela, listaAdj, listaFila, lblVertice, lblVariaveis
 */
export async function executarBFS(ctx) {
    const {
        grafo, vo, exec, desenho, codigo, tabela, listaAdj, listaFila, lblVariaveis,
        atualizarVerticeExplorado, limparVerticesExplorados,
    } = ctx;
    const L = mapearLinhasCodigo(codigo, {
        thisVo: '        this.vo = vo;',
        arestaParaCtor: '        arestaPara = new int[G.V()];',
        marcadoCtor: '        marcado = new boolean[G.V()];',
        distParaCtor: '        distPara = new int[G.V()];',
        chamarBfs: '        bfs(G, vo);',
        filaCtor: '        Fila<Integer> f = new Fila<Integer>();',
        filaEnfileiraVo: '        f.enfileira(vo);',
        marcarVo: '        marcado[vo] = true;',
        distVo: '        distPara[vo] = 0;',
        whileFila: '        while (!f.isEmpty()) {',
        desenfileira: '            int v = f.desenfileira();',
        forAdj: '            for (Aresta a : G.adj(v)) {',
        obterX: '                int x = a.getV2();',
        ifNaoMarcado: '                if (!marcado[x]) {',
        setArestaPara: '                    arestaPara[x] = v;',
        setDistPara: '                    distPara[x] = distPara[v] + 1;',
        setMarcado: '                    marcado[x] = true;',
        enfileiraX: '                    f.enfileira(x);',
    });

    const V = grafo.V();
    limparUsoArestas(grafo);
    desenho.limparCoresArestas();

    // Inicialização: linhas 7-11 do código
    codigo.destacar(L.thisVo);
    await exec.dormir();

    codigo.destacar(L.arestaParaCtor);
    const arestaPara = new Array(V).fill('--');
    await exec.dormir();

    codigo.destacar(L.marcadoCtor);
    const marcado = new Array(V).fill(false);
    await exec.dormir();

    codigo.destacar(L.distParaCtor);
    const distPara = new Array(V).fill(0);
    await exec.dormir();

    codigo.destacar(L.chamarBfs);
    await exec.dormir();

    // Inicializa tabela de propriedades
    for (let i = 0; i < V; i++) {
        tabela.atualizarLinha(i, { v: i, marcado: '--', arestaPara: '--', distPara: '--' });
    }
    await exec.dormir();

    // ===== bfs(G, vo) =====
    codigo.destacar(L.filaCtor);
    const fila = new Fila();
    await exec.dormir();

    codigo.destacar(L.filaEnfileiraVo);
    fila.enfileira(vo);
    await exec.dormir();
    atualizarFila(fila, listaFila);
    atualizarVerticeExplorado(vo);

    codigo.destacar(L.marcarVo);
    marcado[vo] = true;
    tabela.atualizarLinha(vo, { v: vo, marcado: 'T', arestaPara: '--', distPara: '0' });
    await exec.dormir();

    codigo.destacar(L.distVo);
    distPara[vo] = 0;
    await exec.dormir();

    codigo.destacar(L.whileFila);
    await exec.dormir();

    while (!fila.isEmpty()) {
        codigo.destacar(L.desenfileira);
        const v = fila.desenfileira();
        await exec.dormir();
        atualizarFila(fila, listaFila);
        atualizarVerticeExplorado(v);
        await exec.dormir();

        codigo.destacar(L.forAdj);
        for (const a of grafo.adj(v)) {
            codigo.destacar(L.obterX);
            const x = a.outroVerticeInt(v);
            listaAdj?.destacarAdjacencias([{ vertice: v, destino: x }]);
            await exec.dormir();

            // Atualiza adjacências: anima a aresta que está sendo avaliada
            await desenho.animarArestaDirecao(v, x, CORES.ARESTA_DESCOBERTA, exec, 10);
            lblVariaveis.textContent = formatarPainelVariaveis([
                { rotulo: 'Vértice 1', variavel: 'v', valor: v },
                { rotulo: 'Vértice 2', variavel: 'x', valor: x },
                { rotulo: 'Aresta Atual', variavel: 'a', valor: `${v} - ${x}` },
                { rotulo: 'Distância', variavel: 'distPara[x]', valor: marcado[x] ? distPara[x] : '--' },
            ]);

            codigo.destacar(L.ifNaoMarcado);
            if (!marcado[x]) {
                codigo.destacar(L.setArestaPara);
                arestaPara[x] = v;
                tabela.atualizarLinha(x, { v: x, marcado: 'T', arestaPara: String(v), distPara: String(distPara[x]) });
                await exec.dormir();

                codigo.destacar(L.setDistPara);
                distPara[x] = distPara[v] + 1;
                tabela.atualizarLinha(x, { v: x, marcado: 'T', arestaPara: String(v), distPara: String(distPara[x]) });
                await exec.dormir();

                codigo.destacar(L.setMarcado);
                marcado[x] = true;
                tabela.atualizarLinha(x, { v: x, marcado: 'T', arestaPara: String(v), distPara: String(distPara[x]) });
                await exec.dormir();

                codigo.destacar(L.enfileiraX);
                fila.enfileira(x);
                atualizarFila(fila, listaFila);
                a.utilizada = true;
                await desenho.animarArestaDirecao(v, x, CORES.EM_FOCO, exec, 8);
                desenho.corVertice(x, CORES.DESCOBERTO);
                await exec.dormir();
            }
            // Volta para o for das adjacências
            codigo.destacar(L.forAdj);
        }

        // Finaliza v
        listaAdj?.limparDestaquesAdjacencia();
        desenho.finalizarVertice(v);
        codigo.destacar(L.whileFila);
    }

    codigo.destacar(-1);
    desenho.colorirArestasUtilizadas(grafo.arestas(), CORES.EM_FOCO);
    listaAdj?.limparDestaquesAdjacencia();
    limparVerticesExplorados('BFS finalizado!');
    lblVariaveis.textContent = '';
}

function atualizarFila(fila, lista) {
    lista.setItems(fila.toArray().map(String));
}

function limparUsoArestas(grafo) {
    for (const aresta of grafo.arestas()) {
        aresta.utilizada = false;
    }
}
