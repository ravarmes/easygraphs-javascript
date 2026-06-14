import { CORES } from '../renderizacao/grafos/DesenhoGrafo.js';
import { formatarPainelVariaveis } from '../ui/codigo/FormatacaoVariaveis.js';
import { mapearLinhasCodigo } from '../ui/codigo/MapaLinhasCodigo.js';

/**
 * Executa o algoritmo DFS (Busca em Profundidade) com animação visual.
 * Implementação recursiva, espelhando o código Java original.
 */
export async function executarDFS(ctx) {
    const {
        grafo, vo, exec, desenho, codigo, tabela, listaAdj, listaPilha, lblVariaveis,
        limparVerticesExplorados,
    } = ctx;
    const L = mapearLinhasCodigo(codigo, {
        thisVo: '        this.vo = vo;',
        arestaParaCtor: '        arestaPara = new int[G.V()];',
        marcadoCtor: '        marcado = new boolean[G.V()];',
        chamarDfs: '        dfs(G, vo);',
    });
    const V = grafo.V();
    limparUsoArestas(grafo);
    desenho.limparCoresArestas();

    // Inicialização
    codigo.destacar(L.thisVo);
    await exec.dormir();

    codigo.destacar(L.arestaParaCtor);
    const arestaPara = new Array(V).fill('--');
    await exec.dormir();

    codigo.destacar(L.marcadoCtor);
    const marcado = new Array(V).fill(false);
    await exec.dormir();

    // Inicializa tabela
    for (let i = 0; i < V; i++) {
        tabela.atualizarLinha(i, { v: i, marcado: '--', arestaPara: '--' });
    }

    codigo.destacar(L.chamarDfs);
    await exec.dormir();

    await dfsRec(grafo, vo, marcado, arestaPara, ctx);

    codigo.destacar(-1);
    desenho.colorirArestasUtilizadas(grafo.arestas(), CORES.EM_FOCO);
    listaAdj?.limparDestaquesAdjacencia();
    limparVerticesExplorados('DFS finalizado!');
    lblVariaveis.textContent = '';
}

async function dfsRec(grafo, v, marcado, arestaPara, ctx) {
    const { exec, desenho, codigo, tabela, listaPilha, lblVariaveis, atualizarVerticeExplorado } = ctx;
    const L = mapearLinhasCodigo(codigo, {
        marcarV: '        marcado[v] = true;',
        forAdj: '        for (Aresta a : G.adj(v)) {',
        obterX: '            int x = a.getV2();',
        ifNaoMarcado: '            if (!marcado[x]) {',
        setArestaPara: '                arestaPara[x] = v;',
        chamadaRecursiva: '                dfs(G, x);',
    });

    listaPilha.push(`dfs(G, ${v})`);

    codigo.destacar(L.marcarV);
    marcado[v] = true;
    tabela.atualizarLinha(v, { v, marcado: 'T', arestaPara: arestaPara[v] });
    atualizarVerticeExplorado(v);
    await exec.dormir();

    codigo.destacar(L.forAdj);
    for (const a of grafo.adj(v)) {
        codigo.destacar(L.obterX);
        const x = a.outroVerticeInt(v);
        lblVariaveis.textContent = formatarPainelVariaveis([
            { rotulo: 'Vértice 1', variavel: 'v', valor: v },
            { rotulo: 'Vértice 2', variavel: 'x', valor: x },
            { rotulo: 'Aresta Atual', variavel: 'a', valor: `${v} - ${x}` },
            { rotulo: 'Marcado', variavel: 'marcado[x]', valor: marcado[x] ? 'TRUE' : 'FALSE' },
        ]);
        ctx.listaAdj?.destacarAdjacencias([{ vertice: v, destino: x }]);
        await desenho.animarArestaDirecao(v, x, CORES.ARESTA_DESCOBERTA, exec, 10);
        await exec.dormir();

        codigo.destacar(L.ifNaoMarcado);
        if (!marcado[x]) {
            codigo.destacar(L.setArestaPara);
            arestaPara[x] = v;
            tabela.atualizarLinha(x, { v: x, marcado: '--', arestaPara: String(v) });
            await exec.dormir();

            // Recursão: linha 17
            codigo.destacar(L.chamadaRecursiva);
            await exec.dormir();
            a.utilizada = true;
            await desenho.animarArestaDirecao(v, x, CORES.EM_FOCO, exec, 8);
            await dfsRec(grafo, x, marcado, arestaPara, ctx);
            atualizarVerticeExplorado(v);
            // Ao voltar da recursão, linha 13 (for)
            codigo.destacar(L.forAdj);
        }
    }

    // Finaliza v
    ctx.listaAdj?.limparDestaquesAdjacencia();
    desenho.finalizarVertice(v);
    listaPilha.pop();
    // Volta para o contexto chamador (se houver)
    codigo.destacar(L.forAdj);
}

function limparUsoArestas(grafo) {
    for (const aresta of grafo.arestas()) {
        aresta.utilizada = false;
    }
}
