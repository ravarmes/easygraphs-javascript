import { Aresta } from '../entidades/Aresta.js';
import { Vertice } from '../entidades/Vertice.js';
import { Layout } from '../../renderizacao/layouts/Layout.js';

/**
 * Grafo não direcionado (lista de adjacência).
 * Para cada aresta (v1, v2) há dois registros: adj[v1].unshift(a) e adj[v2].unshift(a').
 * Suporta coordenadas (x, y) informadas pelo arquivo ou calculadas automaticamente.
 */
export class Grafo {
    /**
     * @param {object} dados objeto com { V, A, tokens, layoutAutomatico }
     *   V: número de vértices
     *   A: número de arestas
     *   tokens: array de inteiros (2*V coords + 2*A arestas, ou só 2*A)
     */
    constructor(dados) {
        this._V = dados.V;
        this._A = dados.A;
        this.listVertice = [];
        this._adj = Array.from({ length: this._V }, () => []);
        this.layoutAutomatico = dados.layoutAutomatico;
        this.direcionado = false;

        const tokens = dados.tokens;
        let idx = 0;
        // Vértices
        for (let i = 0; i < this._V; i++) {
            let x = 0, y = 0;
            if (!this.layoutAutomatico) {
                x = tokens[idx++];
                y = tokens[idx++];
            }
            this.listVertice.push(new Vertice(i, x, y));
        }
        // Arestas
        for (let i = 0; i < this._A; i++) {
            const v1 = tokens[idx++];
            const v2 = tokens[idx++];
            this._addAresta(new Aresta(this.listVertice[v1], this.listVertice[v2], i));
        }
    }

    _addAresta(a) {
        const v1 = a.umVertice();
        const v2 = a.outroVertice(v1);
        this._adj[v1.id].unshift(a);
        // cria o reverso
        const a2 = new Aresta(a.v2, a.v1, this._A + a.id);
        this._adj[v2.id].unshift(a2);
    }

    V() { return this._V; }
    A() { return this._A; }
    adj(v) { return this._adj[v]; }
    isLayoutAutomatico() { return this.layoutAutomatico; }
    isDirecionado() { return this.direcionado; }
    getListVertice() { return this.listVertice; }
    getAdj() { return this._adj; }

    /** Itera por todas as arestas (devolve duplicadas para grafo não direcionado). */
    *arestas() {
        for (let v = 0; v < this._V; v++) {
            for (const a of this._adj[v]) yield a;
        }
    }

    verificaVertice(v) {
        return v >= 0 && v < this._V;
    }
}
