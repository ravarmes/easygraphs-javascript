export function formatarPainelVariaveis(campos = []) {
    return campos
        .map(({ rotulo, variavel, valor = '--' }) => {
            const sufixoVariavel = variavel ? ` (${variavel})` : '';
            const valorTexto = valor == null || valor === '' ? '--' : String(valor);
            return `${rotulo}${sufixoVariavel}:   ${valorTexto}`;
        })
        .join('\n');
}
