import { Grafo } from '../../model/grafos/Grafo.js';
import { Digrafo } from '../../model/grafos/Digrafo.js';
import { GrafoPonderado } from '../../model/grafos/GrafoPonderado.js';
import { DigrafoPonderado } from '../../model/grafos/DigrafoPonderado.js';

/**
 * Faz o parsing de um arquivo .txt de grafo.
 * O arquivo começa com um cabeçalho (GRAFO, DIGRAFO, GRAFOPONDERADO, DIGRAFOPONDERADO),
 * seguido de V (número de vértices) e A (número de arestas).
 * O restante dos tokens pode ser:
 *   - COM coordenadas: 2*V inteiros (x,y) + tokens das arestas
 *   - SEM coordenadas: apenas tokens das arestas (layout automático)
 *
 * Retorna { tipo, grafo } ou lança Erro com mensagem amigável.
 */
export class LeitorGrafo {
    /**
     * Lê o conteúdo de texto de um arquivo .txt de grafo.
     * @param {string} texto conteúdo do arquivo
     * @returns {Promise<{tipo: string, grafo: any}>}
     */
    static async ler(texto) {
        // Normaliza tokens: tudo separado por espaço/quebra de linha
        const tokensBrutos = texto.trim().split(/\s+/);

        if (tokensBrutos.length < 2) {
            throw new Error('Arquivo muito pequeno para ser um grafo válido.');
        }

        const tipo = tokensBrutos[0].toUpperCase();
        const V = parseInt(tokensBrutos[1], 10);
        const A = parseInt(tokensBrutos[2], 10);

        if (Number.isNaN(V) || V < 0) {
            throw new Error('Parece que o número de vértices não é válido!');
        }
        if (Number.isNaN(A) || A < 0) {
            throw new Error('Parece que o número de arestas não é válido!');
        }

        // O resto dos tokens - mantemos como string para suportar tanto inteiros quanto pesos decimais
        const resto = tokensBrutos.slice(3);

        let tokensEsperados, temCoordenadas;
        if (tipo === 'GRAFO' || tipo === 'DIGRAFO') {
            tokensEsperados = 2 * A;
            if (resto.length === 2 * V + 2 * A) temCoordenadas = true;
            else if (resto.length === 2 * A) temCoordenadas = false;
        } else if (tipo === 'GRAFOPONDERADO' || tipo === 'DIGRAFOPONDERADO') {
            tokensEsperados = 3 * A;
            if (resto.length === 2 * V + 3 * A) temCoordenadas = true;
            else if (resto.length === 3 * A) temCoordenadas = false;
        } else {
            throw new Error('Tipo de grafo desconhecido: ' + tipo +
                '. Esperado: GRAFO, DIGRAFO, GRAFOPONDERADO ou DIGRAFOPONDERADO.');
        }

        if (resto.length !== (temCoordenadas ? 2 * V + tokensEsperados : tokensEsperados)) {
            if (temCoordenadas === undefined) {
                throw new Error('O número de coordenadas/arestas no arquivo não confere com V e A.');
            }
        }

        const dados = {
            V, A,
            tokens: resto,
            layoutAutomatico: !temCoordenadas,
        };

        let grafo;
        switch (tipo) {
            case 'GRAFO': grafo = new Grafo(dados); break;
            case 'DIGRAFO': grafo = new Digrafo(dados); break;
            case 'GRAFOPONDERADO': grafo = new GrafoPonderado(dados); break;
            case 'DIGRAFOPONDERADO': grafo = new DigrafoPonderado(dados); break;
            default:
                throw new Error('Tipo de grafo inválido: ' + tipo);
        }

        return { tipo, grafo };
    }
}
