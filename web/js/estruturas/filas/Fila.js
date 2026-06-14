/**
 * Fila FIFO genérica (usada pelo BFS).
 */
export class Fila {
    constructor() {
        this._itens = [];
    }

    isEmpty() { return this._itens.length === 0; }
    tamanho() { return this._itens.length; }
    enfileira(item) { this._itens.push(item); }
    desenfileira() { return this._itens.shift(); }
    firstItem() { return this.isEmpty() ? null : this._itens[0]; }
    toArray() { return [...this._itens]; }
}
