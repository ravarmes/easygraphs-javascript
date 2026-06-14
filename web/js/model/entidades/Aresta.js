/**
 * Aresta (com ou sem peso) entre dois vértices.
 * Implementa Comparable<Aresta> por peso (para fila de prioridade) e
 * equals() ignorando direção (útil para grafos não direcionados).
 */
export class Aresta {
    constructor(v1, v2, id, peso = 0) {
        this.v1 = v1;
        this.v2 = v2;
        this.id = id;
        this.peso = peso;
        this.utilizada = false;
    }

    getV1() { return this.v1; }
    getV2() { return this.v2; }
    getId() { return this.id; }
    setId(id) { this.id = id; }
    getPeso() { return this.peso; }
    setPeso(peso) { this.peso = peso; }
    isUtilizada() { return this.utilizada; }
    setUtilizada(u) { this.utilizada = u; }

    umVertice() { return this.v1; }
    outroVertice(v) {
        if (v === this.v1) return this.v2;
        if (v === this.v2) return this.v1;
        throw new Error('Vértice inválido');
    }
    outroVerticeInt(id) {
        if (id === this.v1.id) return this.v2.id;
        if (id === this.v2.id) return this.v1.id;
        throw new Error('Vértice inválido');
    }

    /** Comparação por peso (para MinPQ). */
    compareTo(outra) { return this.peso - outra.peso; }

    /** Igual se conecta os mesmos dois vértices (em qualquer direção). */
    equals(obj) {
        if (!obj) return false;
        if (obj.v1 === this.v1 && obj.v2 === this.v2) return true;
        if (obj.v1 === this.v2 && obj.v2 === this.v1) return true;
        return false;
    }
}
