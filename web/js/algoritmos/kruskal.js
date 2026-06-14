import { FilaPrioridadeMin } from '../estruturas/filas/FilaPrioridadeMin.js';
import { UF } from '../estruturas/conjuntos/UF.js';
import { CORES } from '../renderizacao/grafos/DesenhoGrafo.js';
import { formatarPainelVariaveis } from '../ui/codigo/FormatacaoVariaveis.js';
import { mapearLinhasCodigo } from '../ui/codigo/MapaLinhasCodigo.js';

/**
 * Executa o algoritmo de Kruskal para Árvore Geradora Mínima.
 * O algoritmo é o mesmo do Java: itera sobre a fila de prioridade e,
 * para cada aresta, testa se conecta duas componentes distintas (UF).
 */
export async function executarKruskal(ctx) {
    const {
        grafo, exec, desenho, codigo, tabelaPQ, listaAdj, lblVariaveis,
        atualizarVerticesExplorados, limparVerticesExplorados,
    } = ctx;
    const L = mapearLinhasCodigo(codigo, {
        filaMin: '        FilaMin<Aresta> pq = new FilaMin<Aresta>();',
        forArestas: '        for (Aresta e : G.arestas()) {',
        inserirPQ: '            pq.insere(e);',
        criarUf: '        UF uf = new UF(G.V());',
        whilePQ: '        while (!pq.isEmpty()) {',
        delMin: '            Aresta a = pq.delMin();',
        obterV1: '            int v1 = a.umVertice().getId();',
        obterV2: '            int v2 = a.outroVertice(a.umVertice()).getId();',
        ifConectado: '            if (!uf.conectado(v1, v2)) {',
        juntar: '                uf.junta(v1, v2);',
        enfileirarMst: '                mst.enfileira(a);',
        somarPeso: '                peso += a.getPeso();',
    });
    const V = grafo.V();
    const A = grafo.A();
    limparUsoArestas(grafo);
    desenho.limparCoresArestas();

    let peso = 0;

    codigo.destacar(L.filaMin);
    limparVerticesExplorados('Vértice explorando: --');
    lblVariaveis.textContent = formatarPainelVariaveis([
        { rotulo: 'Vértice 1', variavel: 'v1', valor: '--' },
        { rotulo: 'Vértice 2', variavel: 'v2', valor: '--' },
        { rotulo: 'Aresta Atual', variavel: 'a', valor: '--' },
        { rotulo: 'Peso Total', variavel: 'peso', valor: peso.toFixed(2) },
    ]);
    await exec.dormir();

    const pq = new FilaPrioridadeMin((a, b) => a.peso - b.peso);
    await exec.dormir();

    const todasArestas = grafo.arestasNaoRepetidas();
    for (const e of todasArestas) {
        codigo.destacar(L.forArestas);
        await exec.dormir();

        codigo.destacar(L.inserirPQ);
        pq.insere(e);
        atualizarTabelaPQ(pq, tabelaPQ);
        await exec.dormir();

        codigo.destacar(L.forArestas);
    }

    codigo.destacar(L.criarUf);
    const uf = new UF(V);
    await exec.dormir();

    codigo.destacar(L.whilePQ);
    await exec.dormir();

    while (!pq.isEmpty()) {
        codigo.destacar(L.delMin);
        const a = pq.delMin();
        await exec.dormir();

        // Remove da tabela PQ
        atualizarTabelaPQ(pq, tabelaPQ);

        const v1 = a.v1.id;
        const v2 = a.v2.id;
        atualizarVerticesExplorados([v1, v2], `Vértice explorando: ${v1} e ${v2}`);

        codigo.destacar(L.obterV1);
        lblVariaveis.textContent = formatarPainelVariaveis([
            { rotulo: 'Vértice 1', variavel: 'v1', valor: v1 },
            { rotulo: 'Vértice 2', variavel: 'v2', valor: '--' },
            { rotulo: 'Aresta Atual', variavel: 'a', valor: '--' },
            { rotulo: 'Peso Total', variavel: 'peso', valor: peso.toFixed(2) },
        ]);
        await exec.dormir();

        codigo.destacar(L.obterV2);
        lblVariaveis.textContent = formatarPainelVariaveis([
            { rotulo: 'Vértice 1', variavel: 'v1', valor: v1 },
            { rotulo: 'Vértice 2', variavel: 'v2', valor: v2 },
            { rotulo: 'Aresta Atual', variavel: 'a', valor: `${v1} - ${v2}` },
            { rotulo: 'Peso Total', variavel: 'peso', valor: peso.toFixed(2) },
        ]);
        await exec.dormir();

        codigo.destacar(L.ifConectado);
        listaAdj?.destacarAdjacencias([{ vertice: v1, destino: v2 }]);
        await desenho.animarArestaDirecao(v1, v2, CORES.ARESTA_DESCOBERTA, exec, 6);
        await exec.dormir();

        if (!uf.conectado(v1, v2)) {
            codigo.destacar(L.juntar);
            uf.junta(v1, v2);
            await exec.dormir();

            codigo.destacar(L.enfileirarMst);
            await exec.dormir();

            a.utilizada = true;
            await desenho.animarArestaDirecao(v1, v2, CORES.EM_FOCO, exec, 8);

            codigo.destacar(L.somarPeso);
            peso += a.peso;
            lblVariaveis.textContent = formatarPainelVariaveis([
                { rotulo: 'Vértice 1', variavel: 'v1', valor: v1 },
                { rotulo: 'Vértice 2', variavel: 'v2', valor: v2 },
                { rotulo: 'Aresta Atual', variavel: 'a', valor: `${v1} - ${v2}` },
                { rotulo: 'Peso Total', variavel: 'peso', valor: peso.toFixed(2) },
            ]);
            await exec.dormir();

            codigo.destacar(L.whilePQ);
        } else {
            codigo.destacar(L.whilePQ);
        }
        listaAdj?.limparDestaquesAdjacencia();
    }

    codigo.destacar(-1);
    desenho.colorirArestasUtilizadas(grafo.arestasNaoRepetidas(), CORES.EM_FOCO);
    listaAdj?.limparDestaquesAdjacencia();
    limparVerticesExplorados('Kruskal finalizado!');
    lblVariaveis.textContent = `Peso total da MST: ${peso.toFixed(2)}`;
}

function limparUsoArestas(grafo) {
    for (const aresta of grafo.arestas()) {
        aresta.utilizada = false;
    }
}

function atualizarTabelaPQ(pq, tabela) {
    const itens = pq.toArray()
        .slice()
        .sort((a, b) => a.peso - b.peso || a.v1.id - b.v1.id || a.v2.id - b.v2.id)
        .map(a => ({ aresta: `${a.v1.id} - ${a.v2.id}`, peso: a.peso }));
    tabela.setItems(itens);
}
