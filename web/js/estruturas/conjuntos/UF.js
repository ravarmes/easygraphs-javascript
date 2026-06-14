/**
 * Union-Find (Weighted Quick-Union, sem path compression).
 * Usado pelo Kruskal para detectar ciclos.
 */
export class UF {
    constructor(n) {
        this._pai = [];
        this._tamanho = [];
        this._quantidade = n;
        for (let i = 0; i < n; i++) {
            this._pai[i] = i;
            this._tamanho[i] = 1;
        }
    }

    quantidade() { return this._quantidade; }

    encontra(p) {
        while (p !== this._pai[p]) p = this._pai[p];
        return p;
    }

    conectado(p, q) { return this.encontra(p) === this.encontra(q); }

    junta(p, q) {
        const raizP = this.encontra(p);
        const raizQ = this.encontra(q);
        if (raizP === raizQ) return;
        if (this._tamanho[raizP] < this._tamanho[raizQ]) {
            this._pai[raizP] = raizQ;
            this._tamanho[raizQ] += this._tamanho[raizP];
        } else {
            this._pai[raizQ] = raizP;
            this._tamanho[raizP] += this._tamanho[raizQ];
        }
        this._quantidade--;
    }
}
