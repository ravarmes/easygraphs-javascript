/**
 * Fila de prioridade mínima INDEXADA (Indexed MinPQ).
 * Cada chave (0..maxN-1) tem uma prioridade. Suporta insere(i, key),
 * removeMin(), diminuiChave(i, key), contem(i).
 * Usada por PrimEager, Dijkstra, BellmanFord.
 */
export class FilaPrioridadeMinIndex {
    constructor(maxN) {
        this._maxN = maxN;
        this._n = 0;
        this._pq = new Int32Array(maxN + 1); // heap de índices (1-based)
        this._qp = new Int32Array(maxN + 1); // inverso: posição do índice na heap
        for (let i = 0; i <= maxN; i++) this._qp[i] = -1;
        this._keys = new Array(maxN + 1);
    }

    isEmpty() { return this._n === 0; }
    contem(i) {
        if (i < 0 || i >= this._maxN) throw new RangeError();
        return this._qp[i] !== -1;
    }
    tamanho() { return this._n; }

    /** Insere o índice i com prioridade key. */
    insere(i, key) {
        if (i < 0 || i >= this._maxN) throw new RangeError();
        if (this.contem(i)) throw new Error('Índice já está na fila');
        this._n++;
        this._qp[i] = this._n;
        this._pq[this._n] = i;
        this._keys[i] = key;
        this._swim(this._n);
    }

    /** Devolve o índice de menor prioridade. */
    minIndex() { return this._pq[1]; }

    /** Remove e devolve o índice de menor prioridade. */
    removeMin() {
        const min = this._pq[1];
        this._troca(1, this._n--);
        this._sink(1);
        this._qp[min] = -1;
        this._keys[min] = undefined;
        this._pq[this._n + 1] = -1;
        return min;
    }

    /** Atualiza a chave de i. */
    diminuiChave(i, key) {
        if (i < 0 || i >= this._maxN) throw new RangeError();
        this._keys[i] = key;
        this._swim(this._qp[i]);
    }

    /** Chave atual do índice i. */
    chave(i) { return this._keys[i]; }

    /** Devolve os pares (indice, chave) atualmente na fila. */
    toEntries() {
        const out = [];
        for (let i = 1; i <= this._n; i++) {
            const idx = this._pq[i];
            out.push({ indice: idx, chave: this._keys[idx] });
        }
        return out;
    }

    _maior(i, j) {
        const ki = this._keys[this._pq[i]];
        const kj = this._keys[this._pq[j]];
        if (ki === Infinity && kj === Infinity) return false;
        if (ki === Infinity) return true;
        if (kj === Infinity) return false;
        return ki > kj;
    }
    _troca(i, j) {
        const t = this._pq[i]; this._pq[i] = this._pq[j]; this._pq[j] = t;
        this._qp[this._pq[i]] = i;
        this._qp[this._pq[j]] = j;
    }
    _swim(k) {
        while (k > 1 && this._maior(Math.floor(k / 2), k)) {
            this._troca(k, Math.floor(k / 2));
            k = Math.floor(k / 2);
        }
    }
    _sink(k) {
        while (2 * k <= this._n) {
            let j = 2 * k;
            if (j < this._n && this._maior(j, j + 1)) j++;
            if (!this._maior(k, j)) break;
            this._troca(k, j);
            k = j;
        }
    }
}
