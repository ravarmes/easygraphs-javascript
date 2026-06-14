/**
 * Ponto de entrada da aplicação EasyGrafos 3.0 (JavaScript).
 * Carrega a tela de configuração.
 */
import { TelaConfiguracao } from '../ui/telas/TelaConfiguracao.js';

document.addEventListener('DOMContentLoaded', () => {
    const raiz = document.getElementById('app');
    new TelaConfiguracao(raiz);
});
