import { Aresta } from '../entidades/Aresta.js';
import { Vertice } from '../entidades/Vertice.js';

/**
 * Grafo não direcionado PONDERADO.
 * Armazena cada aresta nos dois sentidos; o método arestasNaoRepetidas()
 * devolve a lista sem duplicatas (usado por Kruskal).
 */
export class GrafoPonderado {
    constructor(dados) {
        this._V = dados.V;
        this._A = dados.A;
        this.listVertice = [];
        this._adj = Array.from({ length: this._V }, () => []);
        this.layoutAutomatico = dados.layoutAutomatico;

        const tokens = dados.tokens;
        let idx = 0;
        for (let i = 0; i < this._V; i++) {
            let x = 0, y = 0;
            if (!this.layoutAutomatico) {
                x = parseInt(tokens[idx++], 10);
                y = parseInt(tokens[idx++], 10);
            }
            this.listVertice.push(new Vertice(i, x, y));
        }
        for (let i = 0; i < this._A; i++) {
            const v1 = parseInt(tokens[idx++], 10);
            const v2 = parseInt(tokens[idx++], 10);
            const peso = parseFloat(tokens[idx++]);
            this._addAresta(new Aresta(this.listVertice[v1], this.listVertice[v2], i, peso));
        }
    }

    _addAresta(a) {
        this._adj[a.v1.id].unshift(a);
        const a2 = new Aresta(a.v2, a.v1, this._A + a.id, a.peso);
        this._adj[a.v2.id].unshift(a2);
    }

    V() { return this._V; }
    A() { return this._A; }
    adj(v) { return this._adj[v]; }
    isLayoutAutomatico() { return this.layoutAutomatico; }
    getListVertice() { return this.listVertice; }
    getAdj() { return this._adj; }

    *arestas() {
        for (let v = 0; v < this._V; v++) {
            for (const a of this._adj[v]) yield a;
        }
    }

    /** Lista de arestas sem duplicatas (uma por par de vértices). */
    arestasNaoRepetidas() {
        const out = [];
        for (let v = 0; v < this._V; v++) {
            for (const a of this._adj[v]) {
                if (!out.some(x => x.equals(a))) out.push(a);
            }
        }
        return out;
    }

    verificaVertice(v) {
        return v >= 0 && v < this._V;
    }
}
