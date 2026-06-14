/**
 * Tabela simples: cria uma <table> com cabeçalhos e linhas atualizáveis.
 * Substitui o TableView do JavaFX.
 */
export class Tabela {
    /**
     * @param {HTMLElement} conteiner
     * @param {Array<{chave: string, rotulo: string, largura?: string}>} colunas
     */
    constructor(conteiner, colunas) {
        this.conteiner = conteiner;
        this.colunas = colunas;
        this._renderizar();
    }

    _renderizar() {
        this.conteiner.innerHTML = '';
        this.conteiner.className = 'tabela';
        const table = document.createElement('table');
        const thead = document.createElement('thead');
        const trh = document.createElement('tr');
        this.colunas.forEach(col => {
            const th = document.createElement('th');
            th.textContent = col.rotulo;
            if (col.largura) th.style.width = col.largura;
            trh.appendChild(th);
        });
        thead.appendChild(trh);
        table.appendChild(thead);
        const tbody = document.createElement('tbody');
        table.appendChild(tbody);
        this.tbody = tbody;
        this.conteiner.appendChild(table);
    }

    /**
     * Substitui todos os itens pelos informados.
     * @param {Array<object>} itens
     */
    setItems(itens) {
        this.tbody.innerHTML = '';
        itens.forEach(item => {
            const tr = document.createElement('tr');
            this.colunas.forEach(col => {
                const td = document.createElement('td');
                td.textContent = item[col.chave] ?? '';
                tr.appendChild(td);
            });
            this.tbody.appendChild(tr);
        });
    }

    /**
     * Atualiza uma única linha (índice). Se a linha não existir, cria.
     */
    atualizarLinha(indice, dados) {
        let tr = this.tbody.children[indice];
        if (!tr) {
            tr = document.createElement('tr');
            this.tbody.appendChild(tr);
            this.colunas.forEach(() => {
                const td = document.createElement('td');
                tr.appendChild(td);
            });
        }
        this.colunas.forEach((col, i) => {
            tr.children[i].textContent = dados[col.chave] ?? '';
        });
    }

    limpar() { this.tbody.innerHTML = ''; }
}
