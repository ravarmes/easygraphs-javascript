/**
 * Motor de execução "thread-like" para as animações dos algoritmos.
 *
 * Inspirado nas classes Runnable* do Java original:
 *  - Cada algoritmo é uma função async que faz `await sleep()` entre passos;
 *  - `play/pause/acelerar/desacelerar` controlam uma instância de Execucao;
 *  - `voltar` mata a execução chamando `setExecutar(false)`.
 *
 * O comportamento de pause é cooperativo: a função async deve checar
 * `if (pausado) await this.aguardarPlay()` periodicamente.
 */
export class Execucao {
    constructor() {
        this.executar = true;       // true enquanto o usuário não voltar
        this.pausado = false;       // estado atual
        this.velocidade = 1000;     // ms entre passos (maior = mais lento)
        this._resolvers = [];       // promises aguardando play
        this._velocidadeListeners = new Set();
    }

    async dormir(ms = null) {
        if (ms === null) {
            await this.esperarFracao(1);
            return;
        }
        await this._esperarMilissegundos(ms);
    }

    async esperarFracao(fracao = 1) {
        let progresso = 0;
        while (progresso < fracao) {
            await this._checkpoint();
            const fatia = this._proximaFatia();
            await this._timeout(fatia);
            progresso += fatia / Math.max(1, this.velocidade);
        }
    }

    /** Pausa a execução na próxima chamada de dormir(). */
    pausar() {
        this.pausado = true;
    }

    /** Continua a execução. */
    continuar() {
        this.pausado = false;
        const resolvers = this._resolvers;
        this._resolvers = [];
        for (const r of resolvers) r();
    }

    /** Chamado por dormir() quando está pausado: devolve uma promise que
     *  só resolve quando continuar() for chamado. */
    aguardarPlay() {
        return new Promise(resolve => this._resolvers.push(resolve));
    }

    /** Ajusta a velocidade. Fator < 1 = mais rápido, > 1 = mais lento. */
    ajustarVelocidade(fator) {
        this.setVelocidade(this.velocidade * fator);
    }

    /** Reseta a velocidade para o padrão do algoritmo. */
    setVelocidade(v) {
        this.velocidade = Math.min(6000, Math.max(80, Math.round(v)));
        this._emitirVelocidade();
    }

    /** Cancela a execução (chamado por Voltar). */
    cancelar() {
        this.executar = false;
        this.continuar(); // acorda qualquer esperar
    }

    isExecutar() { return this.executar; }
    isPausado() { return this.pausado; }

    onVelocidadeChange(listener) {
        this._velocidadeListeners.add(listener);
        listener(this.velocidade);
        return () => this._velocidadeListeners.delete(listener);
    }

    _emitirVelocidade() {
        for (const listener of this._velocidadeListeners) {
            listener(this.velocidade);
        }
    }

    _proximaFatia() {
        return Math.min(40, Math.max(16, Math.round(this.velocidade / 18)));
    }

    async _esperarMilissegundos(total) {
        let restante = total;
        while (restante > 0) {
            await this._checkpoint();
            const fatia = Math.min(restante, 40);
            await this._timeout(fatia);
            restante -= fatia;
        }
    }

    async _checkpoint() {
        if (!this.executar) throw new Error('execução cancelada');
        if (this.pausado) {
            await this.aguardarPlay();
        }
        if (!this.executar) throw new Error('execução cancelada');
    }

    _timeout(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}
