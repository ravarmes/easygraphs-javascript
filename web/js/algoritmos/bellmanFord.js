import { CORES } from '../renderizacao/grafos/DesenhoGrafo.js';
import { formatarPainelVariaveis } from '../ui/codigo/FormatacaoVariaveis.js';
import { mapearLinhasCodigo } from '../ui/codigo/MapaLinhasCodigo.js';

/**
 * Executa o algoritmo de Bellman-Ford para caminhos mais curtos,
 * com detecção de ciclos negativos.
 */
export async function executarBellmanFord(ctx) {
    const {
        grafo, vo, vd, exec, desenho, codigo, tabelaSP, listaAdj, lblVariaveis,
        atualizarVerticeExplorado, limparVerticesExplorados,
    } = ctx;
    const L = mapearLinhasCodigo(codigo, {
        distParaCtor: '        distPara = new double[G.V()];',
        arestaParaCtor: '        arestaPara = new Aresta[G.V()];',
        forInit: '        for (int v = 0; v < G.V(); v++)',
        initInfinito: '            distPara[v] = Double.POSITIVE_INFINITY;',
        distOrigem: '        distPara[vo] = 0.0;',
        forI: '        for (int i = 0; i < G.V(); i++)',
        forV1: '            for (int v1 = 0; v1 < G.V(); v1++)',
        forAdj: '                for (Aresta a : G.adj(v1))',
        relaxa: '                    relaxa(a);',
        detectarCicloLoop: '        for (Aresta a : G.arestas())',
        detectarCicloIf: '            if (distPara[a.v2()] > distPara[a.v1()] + a.peso())',
        marcarCiclo: '                cicloNegativo = true;',
        ifMelhora: '        if (distPara[v2] > distPara[v1] + a.peso()) {',
        setDistPara: '            distPara[v2] = distPara[v1] + a.peso();',
        setArestaPara: '            arestaPara[v2] = a;',
    });
    const V = grafo.V();
    limparUsoArestas(grafo);
    desenho.limparCoresArestas();

    const distanciaPara = new Array(V).fill(Infinity);
    const arestaPara = new Array(V).fill(null);
    let cicloNegativo = false;

    // Inicializa tabela SP
    for (let i = 0; i < V; i++) {
        tabelaSP.atualizarLinha(i, { v: i, arestaPara: '--', distPara: '∞' });
    }

    codigo.destacar(L.distParaCtor);
    atualizarVerticeExplorado(vo);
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
    for (let v = 0; v < V; v++) {
        codigo.destacar(L.initInfinito);
        tabelaSP.atualizarLinha(v, { v, arestaPara: '--', distPara: '∞' });
        await exec.dormir();
        codigo.destacar(L.forInit);
    }

    codigo.destacar(L.distOrigem);
    distanciaPara[vo] = 0.0;
    tabelaSP.atualizarLinha(vo, { v: vo, arestaPara: '--', distPara: '0.00' });
    await exec.dormir();

    codigo.destacar(L.forI);
    for (let i = 0; i < V; i++) {
        codigo.destacar(L.forV1);
        for (let v = 0; v < V; v++) {
            atualizarVerticeExplorado(v);
            codigo.destacar(L.forAdj);
            for (const a of grafo.adj(v)) {
                codigo.destacar(L.relaxa);
                const v1 = a.v1.id;
                const v2 = a.v2.id;
                listaAdj?.destacarAdjacencias([{ vertice: v1, destino: v2 }]);
                lblVariaveis.textContent = formatarPainelVariaveis([
                    { rotulo: 'Vértice 1', variavel: 'v1', valor: v1 },
                    { rotulo: 'Vértice 2', variavel: 'v2', valor: v2 },
                    { rotulo: 'Aresta Atual', variavel: 'a', valor: `${v1} - ${v2}` },
                    { rotulo: 'Distância', variavel: 'distPara[v2]', valor: distanciaPara[v2] === Infinity ? '∞' : distanciaPara[v2].toFixed(2) },
                ]);

                codigo.destacar(L.ifMelhora);
                await desenho.animarArestaDirecao(v1, v2, CORES.ARESTA_DESCOBERTA, exec, 6);
                await exec.dormir();
                if (distanciaPara[v2] > distanciaPara[v1] + a.peso) {
                    codigo.destacar(L.setDistPara);
                    distanciaPara[v2] = distanciaPara[v1] + a.peso;
                    tabelaSP.atualizarLinha(v2, { v: v2, arestaPara: `${a.v1.id} - ${a.v2.id}`, distPara: distanciaPara[v2].toFixed(2) });
                    await exec.dormir();

                    codigo.destacar(L.setArestaPara);
                    arestaPara[v2] = a;
                    await exec.dormir();
                }
                codigo.destacar(L.relaxa);
            }
            listaAdj?.limparDestaquesAdjacencia();
            codigo.destacar(L.forV1);
        }
        codigo.destacar(L.forI);
    }

    codigo.destacar(L.detectarCicloLoop);
    for (const a of grafo.arestas()) {
        codigo.destacar(L.detectarCicloIf);
        await exec.dormir();
        if (distanciaPara[a.v2.id] > distanciaPara[a.v1.id] + a.peso) {
            codigo.destacar(L.marcarCiclo);
            cicloNegativo = true;
            await exec.dormir();
            break;
        }
    }

    if (cicloNegativo) {
        limparVerticesExplorados('Bellman-Ford finalizado!');
        desenho.corVertice(0, '#ff5252');
        lblVariaveis.textContent = '⚠ Ciclo de custo negativo detectado!';
    } else {
        // Finaliza todos os vértices e pinta as arestas da SPT
        for (let i = 0; i < V; i++) {
            if (i !== vo && arestaPara[i]) {
                arestaPara[i].utilizada = true;
            }
            desenho.finalizarVertice(i);
        }
        desenho.colorirArestasUtilizadas(grafo.arestas(), CORES.EM_FOCO);
        lblVariaveis.textContent = vd == null
            ? 'Bellman-Ford finalizado!'
            : `Bellman-Ford finalizado! Destino ${vd}: ${distanciaPara[vd] === Infinity ? 'sem caminho' : distanciaPara[vd].toFixed(2)}`;
    }

    codigo.destacar(-1);
    listaAdj?.limparDestaquesAdjacencia();
    limparVerticesExplorados('Bellman-Ford finalizado!');
}

function limparUsoArestas(grafo) {
    for (const aresta of grafo.arestas()) {
        aresta.utilizada = false;
    }
}
