import { FilaPrioridadeMinIndex } from '../estruturas/filas/FilaPrioridadeMinIndex.js';
import { CORES } from '../renderizacao/grafos/DesenhoGrafo.js';
import { formatarPainelVariaveis } from '../ui/codigo/FormatacaoVariaveis.js';
import { mapearLinhasCodigo } from '../ui/codigo/MapaLinhasCodigo.js';

/**
 * Executa o algoritmo de Prim Eager para Árvore Geradora Mínima.
 * Usa FilaPrioridadeMinIndex (Indexed MinPQ) para atualizações O(log n).
 */
export async function executarPrimEager(ctx) {
    const {
        grafo, vo, exec, desenho, codigo, tabelaProp, tabelaPQ, listaAdj, lblVariaveis,
        atualizarVerticeExplorado, limparVerticesExplorados,
    } = ctx;
    const L = mapearLinhasCodigo(codigo, {
        arestaParaCtor: '        arestaPara = new Aresta[G.V()];',
        distParaCtor: '        distPara = new double[G.V()];',
        marcadoCtor: '        marcado = new boolean[G.V()];',
        pqCtor: '        pq = new FilaPrioridadeMinIndex<Double>(G.V());',
        forInit: '        for (int v = 0; v < G.V(); v++) {',
        initInfinito: '            distPara[v] = Double.POSITIVE_INFINITY;',
        distZero: '        distPara[0] = 0.0;',
        inserirOrigem: '        pq.insere(0, distPara[0]);',
        whilePQ: '        while (!pq.isEmpty()) {',
        removeMin: '            int v = pq.removeMin();',
        chamarVisita: '            visita(G, v);',
    });
    const V = grafo.V();
    let peso = 0;
    limparUsoArestas(grafo);
    desenho.limparCoresArestas();

    // Inicializa estruturas
    const arestaPara = new Array(V).fill(null);
    const distanciaPara = new Array(V).fill(Infinity);
    const marcado = new Array(V).fill(false);
    const pq = new FilaPrioridadeMinIndex(V);

    // Inicializa tabela de propriedades
    for (let i = 0; i < V; i++) {
        tabelaProp.atualizarLinha(i, { v: i, arestaPara: '--', distPara: '∞' });
    }

    codigo.destacar(L.arestaParaCtor);
    atualizarVerticeExplorado(vo);
    lblVariaveis.textContent = formatarPainelVariaveis([
        { rotulo: 'Vértice 1', variavel: 'v', valor: '--' },
        { rotulo: 'Vértice 2', variavel: 'v2', valor: '--' },
        { rotulo: 'Aresta Atual', variavel: 'a', valor: '--' },
        { rotulo: 'Peso Total', variavel: 'peso', valor: peso.toFixed(2) },
        { rotulo: 'Distância', variavel: 'distPara[v]', valor: '--' },
    ]);
    await exec.dormir();

    codigo.destacar(L.distParaCtor);
    await exec.dormir();

    codigo.destacar(L.marcadoCtor);
    await exec.dormir();

    codigo.destacar(L.pqCtor);
    await exec.dormir();

    codigo.destacar(L.forInit);
    for (let v = 0; v < V; v++) {
        codigo.destacar(L.initInfinito);
        tabelaProp.atualizarLinha(v, { v, arestaPara: '--', distPara: '∞' });
        await exec.dormir();
        codigo.destacar(L.forInit);
    }

    codigo.destacar(L.distZero);
    distanciaPara[vo] = 0.0;
    tabelaProp.atualizarLinha(vo, { v: vo, arestaPara: '--', distPara: '0.00' });
    await exec.dormir();

    codigo.destacar(L.inserirOrigem);
    pq.insere(vo, 0.0);
    atualizarTabelaPQ(pq, tabelaPQ);
    await exec.dormir();

    codigo.destacar(L.whilePQ);
    await exec.dormir();

    while (!pq.isEmpty()) {
        codigo.destacar(L.removeMin);
        const v = pq.removeMin();
        await exec.dormir();
        atualizarTabelaPQ(pq, tabelaPQ);

        // Finaliza v
        marcado[v] = true;
        if (arestaPara[v]) {
            arestaPara[v].utilizada = true;
            await desenho.animarArestaDirecao(arestaPara[v].outroVerticeInt(v), v, CORES.EM_FOCO, exec, 8);
            peso += arestaPara[v].peso;
        }
        atualizarVerticeExplorado(v);
        lblVariaveis.textContent = formatarPainelVariaveis([
            { rotulo: 'Vértice 1', variavel: 'v', valor: v },
            { rotulo: 'Vértice 2', variavel: 'v2', valor: '--' },
            { rotulo: 'Aresta Atual', variavel: 'a', valor: arestaPara[v] ? `${arestaPara[v].v1.id} - ${arestaPara[v].v2.id}` : '--' },
            { rotulo: 'Peso Total', variavel: 'peso', valor: peso.toFixed(2) },
            { rotulo: 'Distância', variavel: 'distPara[v]', valor: distanciaPara[v].toFixed(2) },
        ]);
        await exec.dormir();

        codigo.destacar(L.chamarVisita);
        await visita(grafo, v, marcado, arestaPara, distanciaPara, pq, tabelaProp, tabelaPQ, desenho, codigo, exec, lblVariaveis, listaAdj);

        codigo.destacar(L.whilePQ);
    }

    codigo.destacar(-1);
    desenho.colorirArestasUtilizadas(grafo.arestas(), CORES.EM_FOCO);
    listaAdj?.limparDestaquesAdjacencia();
    limparVerticesExplorados('Prim Eager finalizado!');
    lblVariaveis.textContent = `Peso total da MST: ${peso.toFixed(2)}`;
}

async function visita(grafo, v, marcado, arestaPara, distanciaPara, pq, tabelaProp, tabelaPQ, desenho, codigo, exec, lblVariaveis, listaAdj) {
    const L = mapearLinhasCodigo(codigo, {
        assinaturaVisita: '    private void visita(GrafoPonderado G, int v) {',
        marcarV: '        marcado[v] = true;',
        forAdj: '        for (Aresta a : G.adj(v)) {',
        obterV2: '            int v2 = a.outroVertice(v);',
        ifMarcado: '            if (marcado[v2]) continue;',
        ifMelhorAresta: '            if (a.peso() < distPara[v2]) {',
        setDistPara: '                distPara[v2] = a.peso();',
        setArestaPara: '                arestaPara[v2] = a;',
        ifContem: '                if (pq.contains(v2)) {',
        diminuiChave: '                    pq.diminuiChave(v2, distPara[v2]);',
        insereChave: '                    pq.insere(v2, distPara[v2]);',
    });
    codigo.destacar(L.assinaturaVisita);
    await exec.dormir();

    codigo.destacar(L.marcarV);
    await exec.dormir();

    codigo.destacar(L.forAdj);
    for (const a of grafo.adj(v)) {
        codigo.destacar(L.obterV2);
        const v2 = a.outroVerticeInt(v);
        listaAdj?.destacarAdjacencias([{ vertice: v, destino: v2 }]);
        await exec.dormir();

        codigo.destacar(L.ifMarcado);
        await exec.dormir();
        if (marcado[v2]) {
            codigo.destacar(L.forAdj);
            continue;
        }

        codigo.destacar(L.ifMelhorAresta);
        await desenho.animarArestaDirecao(v, v2, CORES.ARESTA_DESCOBERTA, exec, 6);
        await exec.dormir();
        if (a.peso < distanciaPara[v2]) {
            codigo.destacar(L.setDistPara);
            distanciaPara[v2] = a.peso;
            tabelaProp.atualizarLinha(v2, { v: v2, arestaPara: `${a.v1.id} - ${a.v2.id}`, distPara: a.peso.toFixed(2) });
            lblVariaveis.textContent = formatarPainelVariaveis([
                { rotulo: 'Vértice 1', variavel: 'v', valor: v },
                { rotulo: 'Vértice 2', variavel: 'v2', valor: v2 },
                { rotulo: 'Aresta Atual', variavel: 'a', valor: `${a.v1.id} - ${a.v2.id}` },
                { rotulo: 'Distância', variavel: 'distPara[v2]', valor: a.peso.toFixed(2) },
            ]);
            await exec.dormir();

            codigo.destacar(L.setArestaPara);
            arestaPara[v2] = a;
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

    listaAdj?.limparDestaquesAdjacencia();
    codigo.destacar(L.assinaturaVisita);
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
