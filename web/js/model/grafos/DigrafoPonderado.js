import { Aresta } from '../entidades/Aresta.js';
import { Vertice } from '../entidades/Vertice.js';

/**
 * Dígrafo (grafo direcionado) PONDERADO.
 */
export class DigrafoPonderado {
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
        this._adj[a.v1.id].push(a);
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

    verificaVertice(v) {
        return v >= 0 && v < this._V;
    }
}
