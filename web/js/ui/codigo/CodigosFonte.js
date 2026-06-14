/**
 * Códigos-fonte (em Java) exibidos nas telas de execução.
 * Estes textos são mostrados ao usuário - o código real executado é a
 * implementação JavaScript correspondente em /algoritmos/.
 *
 * Os números de linha são os mesmos das tabelas que alimentam o destaque.
 */

export const CODIGO_BFS = [
    'public class AlgoritmoBFSGrafo {',
    '    private boolean[] marcado;',
    '    private int[] arestaPara;',
    '    private int[] distPara;',
    '    private int v;',
    '',
    '    public AlgoritmoBFSGrafo(Grafo G, int vo) {',
    '        this.vo = vo;',
    '        arestaPara = new int[G.V()];',
    '        marcado = new boolean[G.V()];',
    '        distPara = new int[G.V()];',
    '        bfs(G, vo);',
    '    }',
    '',
    '    private void bfs(Grafo G, int vo) {',
    '        Fila<Integer> f = new Fila<Integer>();',
    '        f.enfileira(vo);',
    '        marcado[vo] = true;',
    '        distPara[vo] = 0;',
    '        while (!f.isEmpty()) {',
    '            int v = f.desenfileira();',
    '            for (Aresta a : G.adj(v)) {',
    '                int x = a.getV2();',
    '                if (!marcado[x]) {',
    '                    arestaPara[x] = v;',
    '                    distPara[x] = distPara[v] + 1;',
    '                    marcado[x] = true;',
    '                    f.enfileira(x);',
    '                }',
    '            }',
    '        }',
    '    }',
    '}',
];

export const CODIGO_DFS = [
    'public class AlgoritmoDFSGrafo {',
    '    private boolean[] marcado;',
    '    private int[] arestaPara;',
    '',
    '    public AlgoritmoDFSGrafo(Grafo G, int vo) {',
    '        this.vo = vo;',
    '        arestaPara = new int[G.V()];',
    '        marcado = new boolean[G.V()];',
    '        dfs(G, vo);',
    '    }',
    '',
    '    private void dfs(Grafo G, int v) {',
    '        marcado[v] = true;',
    '        for (Aresta a : G.adj(v)) {',
    '            int x = a.getV2();',
    '            if (!marcado[x]) {',
    '                arestaPara[x] = v;',
    '                dfs(G, x);',
    '            }',
    '        }',
    '    }',
    '}',
];

export const CODIGO_KRUSKAL = [
    'public AlgoritmoMSTKruskal {',
    '    private double peso;',
    '    private Fila<Aresta> mst = new Fila<Aresta>();',
    '',
    '    public AlgoritmoMSTKruskal(Grafo G) {',
    '        FilaMin<Aresta> pq = new FilaMin<Aresta>();',
    '        for (Aresta e : G.arestas()) {',
    '            pq.insere(e);',
    '        }',
    '        UF uf = new UF(G.V());',
    '        while (!pq.isEmpty()) {',
    '            Aresta a = pq.delMin();',
    '            int v1 = a.umVertice().getId();',
    '            int v2 = a.outroVertice(a.umVertice()).getId();',
    '            if (!uf.conectado(v1, v2)) {',
    '                uf.junta(v1, v2);',
    '                mst.enfileira(a);',
    '                peso += a.getPeso();',
    '            }',
    '        }',
    '    }',
    '}',
];

export const CODIGO_PRIM_LAZY = [
    'public class AlgoritmoMSTPrimLazy {',
    '    private Fila<Aresta> mst;',
    '    private boolean[] marcado;',
    '    private FilaPrioridadeMin<Aresta> pq;',
    '',
    '    public AlgoritmoMSTPrimLazy(GrafoPonderado G) {',
    '        mst = new Fila<Aresta>();',
    '        pq = new FilaPrioridadeMin<Aresta>();',
    '        marcado = new boolean[G.V()];',
    '        visita(G, 0);',
    '        while (!pq.isEmpty()) {',
    '            Aresta a = pq.delMin();',
    '            int v1 = a.V1(), v2 = a.V2();',
    '            if (marcado[v1] && marcado[v2]) continue;',
    '            mst.enfileira(a);',
    '            if (!marcado[v1]) visita(G, v1);',
    '            if (!marcado[v2]) visita(G, v2);',
    '        }',
    '    }',
    '    private void visita(GrafoPonderado G, int v) {',
    '        marcado[v] = true;',
    '        for (Aresta a : G.adj(v)) {',
    '            if (!marcado[a.outroVertice(v)]) {',
    '                pq.insere(a);',
    '            }',
    '        }',
    '    }',
    '}',
];

export const CODIGO_PRIM_EAGER = [
    'public class AlgoritmoMSTPrimEager {',
    '    private Aresta[] arestaPara;',
    '    private double[] distPara;',
    '    private boolean[] marcado;',
    '    private FilaPrioridadeMinIndex<Double> pq;',
    '    public AlgoritmoMSTPrimEager(GrafoPonderado G) {',
    '        arestaPara = new Aresta[G.V()];',
    '        distPara = new double[G.V()];',
    '        marcado = new boolean[G.V()];',
    '        pq = new FilaPrioridadeMinIndex<Double>(G.V());',
    '        for (int v = 0; v < G.V(); v++) {',
    '            distPara[v] = Double.POSITIVE_INFINITY;',
    '        }',
    '        distPara[0] = 0.0;',
    '        pq.insere(0, distPara[0]);',
    '        while (!pq.isEmpty()) {',
    '            int v = pq.removeMin();',
    '            visita(G, v);',
    '        }',
    '    }',
    '    private void visita(GrafoPonderado G, int v) {',
    '        marcado[v] = true;',
    '        for (Aresta a : G.adj(v)) {',
    '            int v2 = a.outroVertice(v);',
    '            if (marcado[v2]) continue;',
    '            if (a.peso() < distPara[v2]) {',
    '                distPara[v2] = a.peso();',
    '                arestaPara[v2] = a;',
    '                if (pq.contains(v2)) {',
    '                    pq.diminuiChave(v2, distPara[v2]);',
    '                } else {',
    '                    pq.insere(v2, distPara[v2]);',
    '                }',
    '            }',
    '        }',
    '    }',
    '}',
];

export const CODIGO_DIJKSTRA = [
    'public class AlgoritmoSPDijkstra {',
    '    private double[] distPara;',
    '    private Aresta[] arestaPara;',
    '    private FilaPrioridadeMinIndex<Double> pq;',
    '',
    '    public AlgoritmoSPDijkstra(DigrafoPonderado G, int vo) {',
    '        distPara = new double[G.V()];',
    '        arestaPara = new Aresta[G.V()];',
    '        for (int v1 = 0; v1 < G.V(); v1++)',
    '            distPara[v1] = Double.POSITIVE_INFINITY;',
    '        distPara[vo] = 0.0;',
    '        pq = new FilaPrioridadeMinIndex<Double>(G.V());',
    '        pq.insere(vo, distPara[vo]);',
    '        while (!pq.isEmpty()) {',
    '            int v1 = pq.removeMin();',
    '            for (Aresta a : G.adj(v1))',
    '                relaxa(a, v1);',
    '        }',
    '    }',
    '    private void relaxa(Aresta a, int v1) {',
    '        int v2 = a.outroVertice(v1);',
    '        if (distPara[v1] + a.peso() < distPara[v2]) {',
    '            distPara[v2] = distPara[v1] + a.peso();',
    '            arestaPara[v2] = a;',
    '            if (pq.contem(v2))',
    '                pq.diminuiChave(v2, distPara[v2]);',
    '            else',
    '                pq.insere(v2, distPara[v2]);',
    '        }',
    '    }',
    '}',
];

export const CODIGO_BELLMAN_FORD = [
    'public class AlgoritmoSPBellmanFord {',
    '    private double[] distPara;',
    '    private Aresta[] arestaPara;',
    '    private boolean cicloNegativo;',
    '',
    '    public AlgoritmoSPBellmanFord(DigrafoPonderado G, int vo) {',
    '        distPara = new double[G.V()];',
    '        arestaPara = new Aresta[G.V()];',
    '        for (int v = 0; v < G.V(); v++)',
    '            distPara[v] = Double.POSITIVE_INFINITY;',
    '        distPara[vo] = 0.0;',
    '        for (int i = 0; i < G.V(); i++)',
    '            for (int v1 = 0; v1 < G.V(); v1++)',
    '                for (Aresta a : G.adj(v1))',
    '                    relaxa(a);',
    '        for (Aresta a : G.arestas())',
    '            if (distPara[a.v2()] > distPara[a.v1()] + a.peso())',
    '                cicloNegativo = true;',
    '    }',
    '    private void relaxa(Aresta a) {',
    '        int v1 = a.getV1(), v2 = a.getV2();',
    '        if (distPara[v2] > distPara[v1] + a.peso()) {',
    '            distPara[v2] = distPara[v1] + a.peso();',
    '            arestaPara[v2] = a;',
    '        }',
    '    }',
    '}',
];

export const DESCRICOES = {
    'DFS':
        'Busca em profundidade a partir de um vértice origem.\n\n' +
        '*Segue sempre para um vizinho ainda não visitado.\n' +
        '*Aprofunda o caminho antes de voltar.\n' +
        '*Ao final, marca os vértices alcançáveis.',
    'BFS':
        'Busca em largura a partir de um vértice origem.\n\n' +
        '*Explora o grafo por níveis.\n' +
        '*Visita primeiro os vértices mais próximos da origem.\n' +
        '*Depois avança para os níveis seguintes.',
    'Algoritmo de Kruskal':
        'Monta a árvore geradora mínima escolhendo arestas em ordem crescente de peso.\n\n' +
        '*Seleciona sempre a aresta mais leve disponível.\n' +
        '*Só adiciona a aresta se ela não formar ciclo.\n' +
        '*Termina quando a árvore conecta todos os vértices.',
    'Algoritmo de Prim - Lazy':
        'Versão Lazy do algoritmo de Prim para árvore geradora mínima.\n\n' +
        '*Começa em um vértice inicial.\n' +
        '*Guarda todas as arestas de fronteira, até as obsoletas.\n' +
        '*É simples, mas costuma usar mais memória.',
    'Algoritmo de Prim - Eager':
        'Versão Eager do algoritmo de Prim para árvore geradora mínima.\n\n' +
        '*Começa em um vértice inicial.\n' +
        '*Mantém apenas a melhor aresta para cada destino.\n' +
        '*Costuma ser mais eficiente e econômico.',
    'Algoritmo de Dijkstra':
        'Calcula os menores caminhos a partir da origem em grafos com pesos não negativos.\n\n' +
        '*Mantém a menor distância conhecida para cada vértice.\n' +
        '*Escolhe sempre o vértice de menor distância atual.\n' +
        '*Relaxa as arestas para melhorar os caminhos.',
    'Algoritmo de Bellman-Ford':
        'Calcula menores caminhos a partir da origem e também detecta ciclos negativos.\n\n' +
        '*Relaxa todas as arestas repetidamente.\n' +
        '*A cada rodada, as melhores distâncias se propagam pelo grafo.\n' +
        '*Se ainda houver melhoria no final, existe ciclo negativo.',
};
