/**
 * Fila de prioridade mínima (MinPQ) com heap binário.
 * Suporta decrease-key (chave menor -> sobe na heap) usado pelo PrimLazy e Kruskal.
 * Aceita comparador opcional; por padrão compara como número quando possível,
 * senão usa compareTo() do item.
 */
export class FilaPrioridadeMin {
    constructor(comparador = null) {
        this._pq = [null]; // 1-based
        this._n = 0;
        this._cmp = comparador || ((a, b) => {
            if (typeof a === 'number' && typeof b === 'number') return a - b;
            if (a && typeof a.compareTo === 'function') return a.compareTo(b);
            return 0;
        });
    }

    isEmpty() { return this._n === 0; }
    tamanho() { return this._n; }
    min() { return this._pq[1]; }

    insere(x) {
        this._pq[++this._n] = x;
        this._swim(this._n);
    }

    delMin() {
        const min = this._pq[1];
        this._troca(1, this._n--);
        this._pq[this._n + 1] = null;
        this._sink(1);
        return min;
    }

    /** Retorna o item de menor prioridade. */
    /** Atualiza/diminui a chave de um item (busca linear). */
    diminuiChave(itemAntigo, novoItem) {
        for (let i = 1; i <= this._n; i++) {
            if (this._equals(this._pq[i], itemAntigo)) {
                this._pq[i] = novoItem;
                this._swim(i);
                this._sink(i);
                return;
            }
        }
    }

    /** Devolve todos os itens na ordem do heap (não-ordenada, mas representativa). */
    toArray() { return this._pq.slice(1, this._n + 1); }

    _equals(a, b) {
        if (a === b) return true;
        if (a && b && typeof a.equals === 'function') return a.equals(b);
        return false;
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

    _maior(i, j) { return this._cmp(this._pq[i], this._pq[j]) > 0; }
    _troca(i, j) { [this._pq[i], this._pq[j]] = [this._pq[j], this._pq[i]]; }
}
