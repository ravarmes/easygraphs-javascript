/**
 * ControlesPlayPause: cria a barra de botões de controle de uma tela
 * de execução (play, pause, acelerar, desacelerar, voltar).
 *
 * Recebe um objeto Execucao e callbacks:
 *  - onVoltar(): chamado quando o usuário clica em voltar
 *  - onRepetir(): chamado quando o usuário clica em repetir
 *  - getTelaConfig(): função que volta para a tela de configuração
 */
export class ControlesPlayPause {
    constructor(conteiner, exec, callbacks = {}) {
        this.conteiner = conteiner;
        this.exec = exec;
        this.callbacks = callbacks;
        this._renderizar();
    }

    _renderizar() {
        this.conteiner.innerHTML = '';
        this.conteiner.className = 'controles-wrap controles-animacao';

        const mkBotao = (classe, tooltip, onclick, texto = '') => {
            const b = document.createElement('button');
            b.className = 'ctl-btn ' + classe;
            b.title = tooltip;
            b.setAttribute('aria-label', tooltip);
            if (texto) b.textContent = texto;
            b.addEventListener('click', onclick);
            return b;
        };

        const play = mkBotao('play', 'Executar / continuar', () => this.exec.continuar());
        const pause = mkBotao('pause', 'Pausar', () => this.exec.pausar());
        const acel = mkBotao('acelerar', 'Acelerar', () => this.exec.ajustarVelocidade(0.7));
        const desacel = mkBotao('desacelerar', 'Desacelerar', () => this.exec.ajustarVelocidade(1.45));
        const repetir = mkBotao('repetir', 'Repetir execução', () => {
            this.exec.cancelar();
            if (this.callbacks.onRepetir) this.callbacks.onRepetir();
        });
        const voltar = mkBotao('voltar', 'Voltar ao menu', () => {
            this.exec.cancelar();
            if (this.callbacks.onVoltar) this.callbacks.onVoltar();
        });

        // Velocidade (mostrador)
        this.lblVelocidade = document.createElement('span');
        this.lblVelocidade.className = 'ctl-velocidade';
        this.exec.onVelocidadeChange(() => this._atualizarVelocidade());

        this.conteiner.append(voltar, repetir, play, pause, desacel, acel, this.lblVelocidade);
        this._atualizarVelocidade();
    }

    _atualizarVelocidade() {
        this.lblVelocidade.textContent = `Velocidade: ${(1000 / this.exec.velocidade).toFixed(2)}x (${this.exec.velocidade} ms)`;
    }
}
