export function mapearLinhasCodigo(codigo, definicoes) {
    const linhas = {};
    for (const [chave, definicao] of Object.entries(definicoes)) {
        const [texto, ocorrencia = 1] = Array.isArray(definicao) ? definicao : [definicao, 1];
        linhas[chave] = codigo.encontrarLinha(texto, ocorrencia);
    }
    return linhas;
}
