/**
 * Lista de strings (substitui ListView<String> do JavaFX).
 * Suporta push/pop (para pilha recursiva) e setItems.
 */
export class Lista {
    /**
     * @param {HTMLElement} conteiner
     * @param {object} opts {tipo: 'lista' | 'pilha' | 'fila'}
     */
    constructor(conteiner, opts = {}) {
        this.conteiner = conteiner;
        this.tipo = opts.tipo || 'lista';
        this.className = opts.className || '';
        this._itens = [];
        this._adjacencias = null;
        this._adjDestaques = [];
        this._renderizar();
    }

    _renderizar() {
        this.conteiner.innerHTML = '';
        this.conteiner.className = `lista-visualizacao ${this.tipo} ${this.className}`.trim();
        this.ul = document.createElement('ul');
        this.conteiner.appendChild(this.ul);
    }

    setItems(arr) {
        this._adjacencias = null;
        this._itens = [...arr];
        this._rerender();
    }

    setAdjacencias(arr) {
        this._adjacencias = arr.map(item => ({
            vertice: item.vertice,
            adjacentes: [...item.adjacentes],
        }));
        this._adjDestaques = [];
        this._rerender();
    }

    destacarAdjacencias(destaques = []) {
        const mapa = new Map();
        for (const item of this._adjDestaques) {
            if (!mapa.has(item.vertice)) mapa.set(item.vertice, new Set());
            mapa.get(item.vertice).add(item.destino);
        }
        for (const item of destaques.filter(d => d && Number.isInteger(d.vertice))) {
            if (!mapa.has(item.vertice)) mapa.set(item.vertice, new Set());
            mapa.get(item.vertice).add(item.destino);
        }
        this._adjDestaques = [];
        for (const [vertice, destinos] of mapa.entries()) {
            for (const destino of destinos) {
                this._adjDestaques.push({ vertice, destino });
            }
        }
        this._rerender();
    }

    limparDestaquesAdjacencia(force = false) {
        if (!this._adjacencias || !force) return;
        this._adjDestaques = [];
        this._rerender();
    }

    push(item) {
        if (this.tipo === 'pilha') this._itens.push(item);
        else this._itens.push(item);
        this._rerender();
    }

    pop() {
        const item = this._itens.pop();
        this._rerender();
        return item;
    }

    enqueue(item) {
        this._itens.push(item);
        this._rerender();
    }

    dequeue() {
        const item = this._itens.shift();
        this._rerender();
        return item;
    }

    limpar() {
        this._itens = [];
        this._rerender();
    }

    _rerender() {
        this.ul.innerHTML = '';
        if (this._adjacencias) {
            this._renderizarAdjacencias();
            return;
        }
        // Para pilha, exibe de baixo para cima (topo no final = embaixo)
        const itensRender = this.tipo === 'pilha' ? [...this._itens].reverse() : this._itens;
        itensRender.forEach((it, i) => {
            const li = document.createElement('li');
            if (it && typeof it === 'object') {
                if (it.className) li.className = it.className;
                if (it.html != null) li.innerHTML = it.html;
                else li.textContent = it.text != null ? String(it.text) : String(it);
            } else {
                li.textContent = String(it);
            }
            this.ul.appendChild(li);
        });
    }

    _renderizarAdjacencias() {
        const destaques = new Map();
        for (const item of this._adjDestaques) {
            if (!destaques.has(item.vertice)) destaques.set(item.vertice, new Set());
            destaques.get(item.vertice).add(item.destino);
        }

        for (const linha of this._adjacencias) {
            const li = document.createElement('li');
            li.className = 'adj-linha';

            const prefixo = document.createElement('span');
            prefixo.className = 'adj-prefixo';
            prefixo.textContent = `${linha.vertice} → [`;
            li.appendChild(prefixo);

            linha.adjacentes.forEach((destino, indice) => {
                const span = document.createElement('span');
                span.className = 'adj-destino';
                span.textContent = String(destino);
                if (destaques.get(linha.vertice)?.has(destino)) {
                    span.classList.add('adj-destino-destaque');
                }
                li.appendChild(span);

                if (indice < linha.adjacentes.length - 1) {
                    const sep = document.createElement('span');
                    sep.className = 'adj-separador';
                    sep.textContent = ', ';
                    li.appendChild(sep);
                }
            });

            const sufixo = document.createElement('span');
            sufixo.className = 'adj-sufixo';
            sufixo.textContent = ']';
            li.appendChild(sufixo);

            this.ul.appendChild(li);
        }
    }
}
