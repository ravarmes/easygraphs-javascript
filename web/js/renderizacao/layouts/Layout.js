/**
 * Algoritmos de layout (posicionamento automático) dos vértices.
 * - circular: distribui os vértices em uma circunferência
 */
export class Layout {
    static circular(vertices, largura, altura) {
        const n = vertices.length;
        if (n === 0) return;

        const margem = 40;
        const centroX = largura / 2.0;
        const centroY = altura / 2.0;
        let raio = Math.min(largura, altura) / 2.0 - margem;
        if (raio < 20) raio = 20;

        if (n === 1) {
            vertices[0].x = Math.round(centroX);
            vertices[0].y = Math.round(centroY);
            return;
        }

        for (let i = 0; i < n; i++) {
            const angulo = (2 * Math.PI * i / n) - (Math.PI / 2);
            vertices[i].x = Math.round(centroX + raio * Math.cos(angulo));
            vertices[i].y = Math.round(centroY + raio * Math.sin(angulo));
        }
    }
}
