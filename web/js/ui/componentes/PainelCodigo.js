/**
 * Utilidades para renderizar o código Java do algoritmo no painel
 * da tela de execução, com destaque da linha atual.
 */
export class PainelCodigo {
    /**
     * @param {HTMLElement} conteiner onde o código será renderizado
     * @param {string[]} linhas array de strings com cada linha de código
     */
    constructor(conteiner, linhas) {
        this.conteiner = conteiner;
        this.linhas = linhas;
        this.linhaAtual = 0;
        this._mapaLinhasPorTexto = new Map();
        this._renderizar();
    }

    _renderizar() {
        this.conteiner.innerHTML = '';
        this.conteiner.className = 'painel-codigo';
        this._mapaLinhasPorTexto.clear();
        this.linhas.forEach((texto, i) => {
            const div = document.createElement('div');
            div.className = 'linha-codigo';
            div.dataset.linha = i;
            // Numeração (prefixo "1  ", "2  ", ...)
            const num = document.createElement('span');
            num.className = 'linha-numero';
            num.textContent = String(i + 1).padStart(2, ' ') + '  ';
            const txt = document.createElement('span');
            txt.className = 'linha-texto';
            txt.textContent = this._ajustarIndentacao(texto) || ' ';
            div.append(num, txt);
            this.conteiner.appendChild(div);
            if (!this._mapaLinhasPorTexto.has(texto)) this._mapaLinhasPorTexto.set(texto, []);
            this._mapaLinhasPorTexto.get(texto).push(i);
        });
    }

    _ajustarIndentacao(texto) {
        if (!texto) return texto;
        return texto.replace(/^ {2}/, '');
    }

    encontrarLinha(texto, ocorrencia = 1) {
        const linhas = this._mapaLinhasPorTexto.get(texto) || [];
        return linhas[ocorrencia - 1] ?? -1;
    }

    /**
     * Realça uma linha de código (0-based), removendo o destaque das outras.
     * Se a linha for negativa, limpa o destaque.
     */
    destacar(linha) {
        if (linha < 0) {
            this.linhaAtual = -1;
            this.conteiner.querySelectorAll('.linha-codigo').forEach(d => d.classList.remove('ativa'));
            return;
        }
        this.linhaAtual = linha;
        this.conteiner.querySelectorAll('.linha-codigo').forEach((d) => {
            const i = parseInt(d.dataset.linha, 10);
            d.classList.toggle('ativa', i === linha);
        });
        // Auto-scroll: rola para manter a linha atual visível
        const el = this.conteiner.querySelector(`.linha-codigo[data-linha="${linha}"]`);
        if (el) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
}
