/**
 * Vértice de um grafo: possui um id (inteiro) e coordenadas (x, y).
 * Inclui flags auxiliares usadas pelas animações (marcado, finalizado, etc).
 */
export class Vertice {
    constructor(id, x = 0, y = 0) {
        this.id = id;
        this.x = x;
        this.y = y;
        this.pronto = false;   // reservado para uso futuro
        this.utilizado = false;
    }

    toString() { return String(this.id); }
}
