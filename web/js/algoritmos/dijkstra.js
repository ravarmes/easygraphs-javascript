import { FilaPrioridadeMinIndex } from '../estruturas/filas/FilaPrioridadeMinIndex.js';
import { CORES } from '../renderizacao/grafos/DesenhoGrafo.js';
import { formatarPainelVariaveis } from '../ui/codigo/FormatacaoVariaveis.js';
import { mapearLinhasCodigo } from '../ui/codigo/MapaLinhasCodigo.js';

/**
 * Executa o algoritmo de Dijkstra para caminhos mais curtos.
 */
export async function executarDijkstra(ctx) {
    const {
        grafo, vo, vd, exec, desenho, codigo, tabelaSP, tabelaPQ, listaAdj, lblVariaveis,
        atualizarVerticeExplorado, limparVerticesExplorados,
    } = ctx;
    const L = mapearLinhasCodigo(codigo, {
        distParaCtor: '        distPara = new double[G.V()];',
        arestaParaCtor: '        arestaPara = new Aresta[G.V()];',
        forInit: '        for (int v1 = 0; v1 < G.V(); v1++)',
        initInfinito: '            distPara[v1] = Double.POSITIVE_INFINITY;',
        distOrigem: '        distPara[vo] = 0.0;',
        pqCtor: '        pq = new FilaPrioridadeMinIndex<Double>(G.V());',
        inserirOrigem: '        pq.insere(vo, distPara[vo]);',
        whilePQ: '        while (!pq.isEmpty()) {',
        removeMin: '            int v1 = pq.removeMin();',
        forAdj: '            for (Aresta a : G.adj(v1))',
        chamarRelaxa: '                relaxa(a, v1);',
        obterV2: '        int v2 = a.outroVertice(v1);',
        ifMelhora: '        if (distPara[v1] + a.peso() < distPara[v2]) {',
        setDistPara: '            distPara[v2] = distPara[v1] + a.peso();',
        setArestaPara: '            arestaPara[v2] = a;',
        ifContem: '            if (pq.contem(v2))',
        diminuiChave: '                pq.diminuiChave(v2, distPara[v2]);',
        insereChave: '                pq.insere(v2, distPara[v2]);',
    });
    const V = grafo.V();
    limparUsoArestas(grafo);
    desenho.limparCoresArestas();

    const distanciaPara = new Array(V).fill(Infinity);
    const arestaPara = new Array(V).fill(null);
    const pq = new FilaPrioridadeMinIndex(V);

    // Inicializa tabela SP
    for (let i = 0; i < V; i++) {
        tabelaSP.atualizarLinha(i, { v: i, arestaPara: '--', distPara: '∞' });
    }

    codigo.destacar(L.distParaCtor);
    lblVariaveis.textContent = formatarPainelVariaveis([
        { rotulo: 'Vértice 1', variavel: 'v1', valor: '--' },
        { rotulo: 'Vértice 2', variavel: 'v2', valor: '--' },
        { rotulo: 'Aresta Atual', variavel: 'a', valor: '--' },
        { rotulo: 'Distância', variavel: 'distPara[v2]', valor: '--' },
    ]);
    await exec.dormir();

    codigo.destacar(L.arestaParaCtor);
    await exec.dormir();

    codigo.destacar(L.forInit);
    for (let v1 = 0; v1 < V; v1++) {
        codigo.destacar(L.initInfinito);
        tabelaSP.atualizarLinha(v1, { v: v1, arestaPara: '--', distPara: '∞' });
        await exec.dormir();
        codigo.destacar(L.forInit);
    }

    codigo.destacar(L.distOrigem);
    distanciaPara[vo] = 0.0;
    tabelaSP.atualizarLinha(vo, { v: vo, arestaPara: '--', distPara: '0.00' });
    await exec.dormir();

    codigo.destacar(L.pqCtor);
    await exec.dormir();

    codigo.destacar(L.inserirOrigem);
    pq.insere(vo, 0.0);
    atualizarTabelaPQ(pq, tabelaPQ);
    await exec.dormir();

    codigo.destacar(L.whilePQ);
    await exec.dormir();

    while (!pq.isEmpty()) {
        codigo.destacar(L.removeMin);
        const v1 = pq.removeMin();
        await exec.dormir();
        atualizarTabelaPQ(pq, tabelaPQ);

        // Finaliza v1: pinta a aresta que o trouxe aqui (se houver)
        if (v1 !== vo && arestaPara[v1]) {
            arestaPara[v1].utilizada = true;
            await desenho.animarArestaDirecao(arestaPara[v1].v1.id, arestaPara[v1].v2.id, CORES.EM_FOCO, exec, 8);
        }
        atualizarVerticeExplorado(v1);
        lblVariaveis.textContent = formatarPainelVariaveis([
            { rotulo: 'Vértice 1', variavel: 'v1', valor: v1 },
            { rotulo: 'Vértice 2', variavel: 'v2', valor: '--' },
            { rotulo: 'Aresta Atual', variavel: 'a', valor: arestaPara[v1] ? `${arestaPara[v1].v1.id} - ${arestaPara[v1].v2.id}` : '--' },
            { rotulo: 'Distância', variavel: 'distPara[v2]', valor: '--' },
        ]);
        await exec.dormir();

        codigo.destacar(L.forAdj);
        for (const a of grafo.adj(v1)) {
            codigo.destacar(L.chamarRelaxa);

            codigo.destacar(L.obterV2);
            const v2 = a.outroVerticeInt(v1);
            listaAdj?.destacarAdjacencias([{ vertice: v1, destino: v2 }]);
            lblVariaveis.textContent = formatarPainelVariaveis([
                { rotulo: 'Vértice 1', variavel: 'v1', valor: v1 },
                { rotulo: 'Vértice 2', variavel: 'v2', valor: v2 },
                { rotulo: 'Aresta Atual', variavel: 'a', valor: `${v1} - ${v2}` },
                { rotulo: 'Distância', variavel: 'distPara[v2]', valor: distanciaPara[v2] === Infinity ? '∞' : distanciaPara[v2].toFixed(2) },
            ]);
            await exec.dormir();

            codigo.destacar(L.ifMelhora);
            await desenho.animarArestaDirecao(v1, v2, CORES.ARESTA_DESCOBERTA, exec, 6);
            await exec.dormir();
            if (distanciaPara[v1] + a.peso < distanciaPara[v2]) {
                codigo.destacar(L.setDistPara);
                distanciaPara[v2] = distanciaPara[v1] + a.peso;
                tabelaSP.atualizarLinha(v2, { v: v2, arestaPara: `${a.v1.id} - ${a.v2.id}`, distPara: distanciaPara[v2].toFixed(2) });
                await exec.dormir();

                codigo.destacar(L.setArestaPara);
                arestaPara[v2] = a;
                tabelaSP.atualizarLinha(v2, { v: v2, arestaPara: `${a.v1.id} - ${a.v2.id}`, distPara: distanciaPara[v2].toFixed(2) });
                await exec.dormir();

                codigo.destacar(L.ifContem);
                await exec.dormir();
                if (pq.contem(v2)) {
                    codigo.destacar(L.diminuiChave);
                    pq.diminuiChave(v2, distanciaPara[v2]);
                    await exec.dormir();
                } else {
                    codigo.destacar(L.insereChave);
                    pq.insere(v2, distanciaPara[v2]);
                    await exec.dormir();
                }
                atualizarTabelaPQ(pq, tabelaPQ);
            }

            codigo.destacar(L.forAdj);
        }

        desenho.finalizarVertice(v1);
        listaAdj?.limparDestaquesAdjacencia();

        codigo.destacar(L.whilePQ);
    }

    codigo.destacar(-1);
    desenho.colorirArestasUtilizadas(grafo.arestas(), CORES.EM_FOCO);
    listaAdj?.limparDestaquesAdjacencia();
    limparVerticesExplorados(vd == null
        ? 'Dijkstra finalizado!'
        : `Dijkstra finalizado! Destino ${vd}: ${distanciaPara[vd] === Infinity ? 'sem caminho' : distanciaPara[vd].toFixed(2)}`);
}

function atualizarTabelaPQ(pq, tabela) {
    const itens = pq.toEntries().map(e => ({
        v: e.indice,
        distancia: e.chave === Infinity ? '∞' : (typeof e.chave === 'number' ? e.chave.toFixed(2) : e.chave),
    }));
    tabela.setItems(itens);
}

function limparUsoArestas(grafo) {
    for (const aresta of grafo.arestas()) {
        aresta.utilizada = false;
    }
}
