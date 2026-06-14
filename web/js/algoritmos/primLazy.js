import { FilaPrioridadeMin } from '../estruturas/filas/FilaPrioridadeMin.js';
import { CORES } from '../renderizacao/grafos/DesenhoGrafo.js';
import { formatarPainelVariaveis } from '../ui/codigo/FormatacaoVariaveis.js';
import { mapearLinhasCodigo } from '../ui/codigo/MapaLinhasCodigo.js';

/**
 * Executa o algoritmo de Prim Lazy para Árvore Geradora Mínima.
 */
export async function executarPrimLazy(ctx) {
    const {
        grafo, vo, exec, desenho, codigo, tabelaMarcado, tabelaPQ, listaAdj, lblVariaveis,
        atualizarVerticeExplorado, limparVerticesExplorados,
    } = ctx;
    const L = mapearLinhasCodigo(codigo, {
        mstCtor: '        mst = new Fila<Aresta>();',
        pqCtor: '        pq = new FilaPrioridadeMin<Aresta>();',
        marcadoCtor: '        marcado = new boolean[G.V()];',
        visitaInicial: '        visita(G, 0);',
        whilePQ: '        while (!pq.isEmpty()) {',
        delMin: '            Aresta a = pq.delMin();',
        obterVertices: '            int v1 = a.V1(), v2 = a.V2();',
        ifMarcados: '            if (marcado[v1] && marcado[v2]) continue;',
        enfileirarMst: '            mst.enfileira(a);',
        visitarV1: '            if (!marcado[v1]) visita(G, v1);',
        visitarV2: '            if (!marcado[v2]) visita(G, v2);',
    });
    const V = grafo.V();
    let peso = 0;
    limparUsoArestas(grafo);
    desenho.limparCoresArestas();

    // Inicializa tabela de marcado (todas FALSE)
    for (let i = 0; i < V; i++) {
        tabelaMarcado.atualizarLinha(i, { v: i, marcado: 'FALSE' });
    }

    const marcado = new Array(V).fill(false);
    const mst = [];
    const pq = new FilaPrioridadeMin((a, b) => a.peso - b.peso);

    codigo.destacar(L.mstCtor);
    atualizarVerticeExplorado(vo);
    lblVariaveis.textContent = formatarPainelVariaveis([
        { rotulo: 'Vértice 1', variavel: 'v1', valor: '--' },
        { rotulo: 'Vértice 2', variavel: 'v2', valor: '--' },
        { rotulo: 'Aresta Atual', variavel: 'a', valor: '--' },
        { rotulo: 'Peso Total', variavel: 'peso', valor: peso.toFixed(2) },
    ]);
    await exec.dormir();

    codigo.destacar(L.pqCtor);
    await exec.dormir();

    codigo.destacar(L.marcadoCtor);
    await exec.dormir();

    codigo.destacar(L.visitaInicial);
    await exec.dormir();

    // visita(G, v0) - linha 23
    await visita(grafo, vo, marcado, pq, tabelaMarcado, ctx);
    // Atualiza visualização do PQ
    atualizarTabelaPQ(pq, tabelaPQ);

    codigo.destacar(L.whilePQ);
    await exec.dormir();

    while (!pq.isEmpty()) {
        codigo.destacar(L.delMin);
        const a = pq.delMin();
        await exec.dormir();
        atualizarTabelaPQ(pq, tabelaPQ);

        const v1 = a.v1.id;
        const v2 = a.v2.id;

        codigo.destacar(L.obterVertices);
        lblVariaveis.textContent = formatarPainelVariaveis([
            { rotulo: 'Vértice 1', variavel: 'v1', valor: v1 },
            { rotulo: 'Vértice 2', variavel: 'v2', valor: v2 },
            { rotulo: 'Aresta Atual', variavel: 'a', valor: `${v1} - ${v2}` },
            { rotulo: 'Peso Total', variavel: 'peso', valor: peso.toFixed(2) },
        ]);
        await exec.dormir();

        codigo.destacar(L.ifMarcados);
        await exec.dormir();
        if (marcado[v1] && marcado[v2]) {
            codigo.destacar(L.whilePQ);
            continue;
        }

        codigo.destacar(L.enfileirarMst);
        mst.push(a);
        await exec.dormir();
        a.utilizada = true;
        await desenho.animarArestaDirecao(a.v1.id, a.v2.id, CORES.EM_FOCO, exec, 8);

        codigo.destacar(L.visitarV1);
        if (!marcado[v1]) {
            await exec.dormir();
            await visita(grafo, v1, marcado, pq, tabelaMarcado, ctx);
            atualizarTabelaPQ(pq, tabelaPQ);
        }

        codigo.destacar(L.visitarV2);
        if (!marcado[v2]) {
            await exec.dormir();
            await visita(grafo, v2, marcado, pq, tabelaMarcado, ctx);
            atualizarTabelaPQ(pq, tabelaPQ);
        }

        codigo.destacar(L.whilePQ);
    }

    // Calcula peso total
    for (const a of mst) peso += a.peso;
    codigo.destacar(-1);
    desenho.colorirArestasUtilizadas(grafo.arestas(), CORES.EM_FOCO);
    listaAdj?.limparDestaquesAdjacencia();
    limparVerticesExplorados('Prim Lazy finalizado!');
    lblVariaveis.textContent = `Peso total da MST: ${peso.toFixed(2)}`;
}

async function visita(grafo, v, marcado, pq, tabelaMarcado, ctx) {
    const { exec, desenho, codigo, listaAdj, lblVariaveis, atualizarVerticeExplorado } = ctx;
    const L = mapearLinhasCodigo(codigo, {
        assinaturaVisita: '    private void visita(GrafoPonderado G, int v) {',
        marcarV: '        marcado[v] = true;',
        forAdj: '        for (Aresta a : G.adj(v)) {',
        ifNaoMarcado: '            if (!marcado[a.outroVertice(v)]) {',
        inserirPQ: '                pq.insere(a);',
    });
    codigo.destacar(L.assinaturaVisita);
    await exec.dormir();

    codigo.destacar(L.marcarV);
    marcado[v] = true;
    tabelaMarcado.atualizarLinha(v, { v, marcado: 'TRUE' });
    atualizarVerticeExplorado(v);
    lblVariaveis.textContent = formatarPainelVariaveis([
        { rotulo: 'Vértice 1', variavel: 'v', valor: v },
        { rotulo: 'Vértice 2', variavel: 'v2', valor: '--' },
        { rotulo: 'Aresta Atual', variavel: 'a', valor: '--' },
        { rotulo: 'Marcado', variavel: 'marcado[v]', valor: 'TRUE' },
    ]);
    await exec.dormir();

    codigo.destacar(L.forAdj);
    for (const a of grafo.adj(v)) {
        codigo.destacar(L.ifNaoMarcado);
        const outro = a.outroVerticeInt(v);
        listaAdj?.destacarAdjacencias([{ vertice: v, destino: outro }]);
        await desenho.animarArestaDirecao(v, outro, CORES.ARESTA_DESCOBERTA, exec, 6);
        await exec.dormir();
        if (!marcado[outro]) {
            codigo.destacar(L.inserirPQ);
            pq.insere(a);
            await exec.dormir();
        }
        codigo.destacar(L.forAdj);
    }

    listaAdj?.limparDestaquesAdjacencia();
    codigo.destacar(L.assinaturaVisita);
}

function atualizarTabelaPQ(pq, tabela) {
    tabela.setItems(pq.toArray().map(a => ({ aresta: `${a.v1.id} - ${a.v2.id}`, peso: a.peso })));
}

function limparUsoArestas(grafo) {
    for (const aresta of grafo.arestas()) {
        aresta.utilizada = false;
    }
}
