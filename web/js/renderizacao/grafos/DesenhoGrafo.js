import { Layout } from '../layouts/Layout.js';

/**
 * Constantes de cores compartilhadas com o CSS.
 * Coincidem com a paleta original do projeto Java.
 */
export const CORES = {
    NAO_VISITADO_FUNDO: '#ffffff',
    NAO_VISITADO_BORDA: '#000000',
    DESCOBERTO: '#98fb98',          // verde claro (recém-descoberto)
    EM_FOCO: '#3cc764',             // verde escuro (em foco / na árvore)
    FINALIZADO: '#d3d3d3',          // cinza (já processado)
    ARESTA_NORMAL: '#000000',
    ARESTA_DESCOBERTA: '#98fb98',   // verde claro (avaliação / relaxamento)
    ARESTA_FOCO: '#3cc764',         // verde escuro (resultado / foco)
    PESO: '#2896bf',                // azul da marca
    HEADER: '#2c5f78',              // azul marinho do cabeçalho
};

export const RAIO_VERTICE = 18;
const SVG_NS = 'http://www.w3.org/2000/svg';
const LARGURA_PADRAO = 760;
const ALTURA_PADRAO = 520;
const MARGEM_PADRAO = 56;
const ESPESSURA_ARESTA_NORMAL = 3;
const ESPESSURA_ARESTA_DESCOBERTA = 3.5;
const ESPESSURA_ARESTA_RESULTADO = 5;
const ESPESSURA_VERTICE_NORMAL = 3;
const ESPESSURA_VERTICE_DESTAQUE = 4.5;
const TAMANHO_FONTE_PESO = 14;

/**
 * Construtor de um desenho SVG de grafo.
 * Mantém referências aos elementos para permitir animação posterior.
 */
export class DesenhoGrafo {
    /**
     * @param {SVGSVGElement} svg elemento SVG raiz onde o grafo será desenhado
     */
    constructor(svg) {
        this.svg = svg;
        this.width = LARGURA_PADRAO;
        this.height = ALTURA_PADRAO;
        this.vertices = [];
        this.verticesEmFoco = new Set();
        this.arestasPorId = new Map();
        this.arestasPorDirecao = new Map();
        this.markersPorCor = new Map();
        this.pesoGroup = null;
        this.edgeGroup = null;
        this.animationGroup = null;
        this.arrowGroup = null;
        this.vertexGroup = null;
        this.grafo = null;
    }

    /**
     * Ajusta a viewBox do SVG e posiciona os vértices.
     * Para grafos com coordenadas do arquivo, respeita-as; caso contrário,
     * aplica layout circular.
     */
    desenhar(grafo) {
        this.grafo = grafo;
        this.width = LARGURA_PADRAO;
        this.height = ALTURA_PADRAO;
        this.vertices = [];
        this.verticesEmFoco.clear();
        this.arestasPorId.clear();
        this.arestasPorDirecao.clear();
        this.markersPorCor.clear();

        const precisaLayout = grafo.isLayoutAutomatico()
            || grafo.getListVertice().every(v => v.x === 0 && v.y === 0);
        if (precisaLayout) {
            Layout.circular(grafo.getListVertice(), this.width, this.height);
        }

        const xs = grafo.getListVertice().map(v => v.x);
        const ys = grafo.getListVertice().map(v => v.y);
        const minX = Math.min(...xs), maxX = Math.max(...xs);
        const minY = Math.min(...ys), maxY = Math.max(...ys);
        const rangeX = maxX - minX;
        const rangeY = maxY - minY;
        const areaUtilW = this.width - (MARGEM_PADRAO * 2);
        const areaUtilH = this.height - (MARGEM_PADRAO * 2);
        const escalaX = rangeX > 0 ? areaUtilW / rangeX : 1;
        const escalaY = rangeY > 0 ? areaUtilH / rangeY : 1;
        const escala = Math.min(escalaX, escalaY);
        const larguraFinal = rangeX * escala;
        const alturaFinal = rangeY * escala;
        const offX = MARGEM_PADRAO + ((areaUtilW - larguraFinal) / 2) - (minX * escala);
        const offY = MARGEM_PADRAO + ((areaUtilH - alturaFinal) / 2) - (minY * escala);

        this.svg.setAttribute('viewBox', `0 0 ${this.width} ${this.height}`);
        while (this.svg.firstChild) this.svg.removeChild(this.svg.firstChild);

        const defs = document.createElementNS(SVG_NS, 'defs');
        this.defs = defs;
        this.svg.appendChild(defs);
        this._obterMarkerParaCor(CORES.ARESTA_NORMAL);
        this._obterMarkerParaCor(CORES.ARESTA_FOCO);
        this._obterMarkerParaCor(CORES.ARESTA_DESCOBERTA);

        this.edgeGroup = document.createElementNS(SVG_NS, 'g');
        this.edgeGroup.setAttribute('class', 'arestas');
        this.svg.appendChild(this.edgeGroup);

        this.animationGroup = document.createElementNS(SVG_NS, 'g');
        this.animationGroup.setAttribute('class', 'arestas-animadas');
        this.svg.appendChild(this.animationGroup);

        this.vertexGroup = document.createElementNS(SVG_NS, 'g');
        this.vertexGroup.setAttribute('class', 'vertices');
        this.svg.appendChild(this.vertexGroup);

        const direcionado = grafo.constructor.name === 'Digrafo'
            || grafo.constructor.name === 'DigrafoPonderado';
        this.direcionado = direcionado;
        this.ponderado = grafo.constructor.name === 'GrafoPonderado'
            || grafo.constructor.name === 'DigrafoPonderado';

        this._desenharArestas(grafo, escala, offX, offY);
        this._desenharVertices(grafo, escala, offX, offY);
    }

    _transformar(x, y, escala, offX, offY) {
        return [x * escala + offX, y * escala + offY];
    }

    _desenharArestas(grafo, escala, offX, offY) {
        const V = grafo.V();
        const arestasJaDesenhadas = new Set();
        for (let i = 0; i < V; i++) {
            for (const a of grafo.adj(i)) {
                if (!this.direcionado) {
                    const key = this._chaveNaoDirecionada(a.v1.id, a.v2.id);
                    if (arestasJaDesenhadas.has(key)) continue;
                    arestasJaDesenhadas.add(key);
                }

                const [x1, y1] = this._transformar(a.v1.x, a.v1.y, escala, offX, offY);
                const [x2, y2] = this._transformar(a.v2.x, a.v2.y, escala, offX, offY);

                // Encurta nas pontas para que a linha não entre dentro do círculo
                const [sx, sy, ex, ey] = this._encurtar(x1, y1, x2, y2, RAIO_VERTICE);

                const line = document.createElementNS(SVG_NS, 'line');
                line.setAttribute('x1', sx); line.setAttribute('y1', sy);
                line.setAttribute('x2', ex); line.setAttribute('y2', ey);
                line.setAttribute('class', 'aresta-line');
                line.setAttribute('stroke', CORES.ARESTA_NORMAL);
                line.setAttribute('stroke-width', String(ESPESSURA_ARESTA_NORMAL));
                line.setAttribute('data-id', a.id);
                if (this.direcionado) {
                    line.setAttribute('marker-end', this._urlMarker(CORES.ARESTA_NORMAL));
                }
                this.edgeGroup.appendChild(line);

                const view = {
                    id: a.id,
                    origem: a.v1.id,
                    destino: a.v2.id,
                    line,
                    pesoBg: null,
                    pesoText: null,
                };
                this._registrarAresta(a, view);

                if (this.ponderado) {
                    const t = document.createElementNS(SVG_NS, 'text');
                    const mx = (sx + ex) / 2;
                    const my = (sy + ey) / 2;
                    t.setAttribute('x', mx);
                    t.setAttribute('y', my);
                    t.setAttribute('class', 'aresta-peso');
                    t.setAttribute('text-anchor', 'middle');
                    t.setAttribute('dominant-baseline', 'central');
                    t.setAttribute('fill', CORES.PESO);
                    t.setAttribute('font-weight', 'bold');
                    t.setAttribute('font-size', String(TAMANHO_FONTE_PESO));
                    t.setAttribute('data-id', a.id);
                    // Fundo branco para legibilidade
                    const texto = this._formatarPeso(a.peso);
                    t.textContent = texto;
                    const bg = document.createElementNS(SVG_NS, 'rect');
                    const larguraCaractere = TAMANHO_FONTE_PESO <= 12 ? 7 : 8;
                    const alturaBg = TAMANHO_FONTE_PESO <= 12 ? 16 : 18;
                    const deslocamentoY = TAMANHO_FONTE_PESO <= 12 ? 9 : 10;
                    const w = texto.length * larguraCaractere + 8;
                    bg.setAttribute('x', mx - w / 2);
                    bg.setAttribute('y', my - deslocamentoY);
                    bg.setAttribute('width', w);
                    bg.setAttribute('height', alturaBg);
                    bg.setAttribute('rx', 3);
                    bg.setAttribute('fill', 'white');
                    bg.setAttribute('class', 'aresta-peso-bg');
                    bg.setAttribute('data-id', a.id);
                    this.edgeGroup.appendChild(bg);
                    this.edgeGroup.appendChild(t);
                    view.pesoBg = bg;
                    view.pesoText = t;
                }
            }
        }
    }

    _desenharVertices(grafo, escala, offX, offY) {
        const V = grafo.V();
        for (let i = 0; i < V; i++) {
            const v = grafo.getListVertice()[i];
            const [cx, cy] = this._transformar(v.x, v.y, escala, offX, offY);

            const g = document.createElementNS(SVG_NS, 'g');
            g.setAttribute('class', 'vertice');
            g.setAttribute('data-id', v.id);

            const c = document.createElementNS(SVG_NS, 'circle');
            c.setAttribute('cx', cx);
            c.setAttribute('cy', cy);
            c.setAttribute('r', RAIO_VERTICE);
            c.setAttribute('fill', CORES.NAO_VISITADO_FUNDO);
            c.setAttribute('stroke', CORES.NAO_VISITADO_BORDA);
            c.setAttribute('stroke-width', '3');
            g.appendChild(c);

            const t = document.createElementNS(SVG_NS, 'text');
            t.setAttribute('x', cx);
            t.setAttribute('y', cy);
            t.setAttribute('text-anchor', 'middle');
            t.setAttribute('dominant-baseline', 'central');
            t.setAttribute('font-weight', 'bold');
            t.setAttribute('font-size', '14');
            t.setAttribute('fill', '#000');
            t.setAttribute('pointer-events', 'none');
            t.textContent = String(v.id);
            g.appendChild(t);

            this.vertexGroup.appendChild(g);
            this.vertices.push(g);
        }
    }

    _encurtar(x1, y1, x2, y2, raio) {
        const dx = x2 - x1, dy = y2 - y1;
        const d = Math.hypot(dx, dy) || 1;
        const ux = dx / d, uy = dy / d;
        return [
            x1 + ux * raio,
            y1 + uy * raio,
            x2 - ux * raio,
            y2 - uy * raio,
        ];
    }

    _formatarPeso(p) {
        if (Math.abs(p - Math.round(p)) < 1e-9) return String(Math.round(p));
        return p.toFixed(2);
    }

    _chaveNaoDirecionada(v1, v2) {
        return `${Math.min(v1, v2)}-${Math.max(v1, v2)}`;
    }

    _chaveDirecao(v1, v2) {
        return `${v1}->${v2}`;
    }

    _registrarAresta(aresta, view) {
        const ids = new Set([aresta.id]);
        if (!this.direcionado && typeof this.grafo?.A === 'function') {
            const total = this.grafo.A();
            const idNormalizado = aresta.id >= total ? aresta.id - total : aresta.id;
            ids.add(idNormalizado);
            ids.add(idNormalizado + total);
        }

        for (const id of ids) {
            if (!this.arestasPorId.has(id)) this.arestasPorId.set(id, []);
            this.arestasPorId.get(id).push(view);
        }

        this.arestasPorDirecao.set(this._chaveDirecao(aresta.v1.id, aresta.v2.id), view);
        if (!this.direcionado) {
            this.arestasPorDirecao.set(this._chaveDirecao(aresta.v2.id, aresta.v1.id), view);
        }
    }

    _resolverArestas(ref) {
        if (typeof ref === 'number') {
            return this.arestasPorId.get(ref) || [];
        }
        if (ref && typeof ref === 'object') {
            const porDirecao = this.arestasPorDirecao.get(this._chaveDirecao(ref.v1.id, ref.v2.id));
            if (porDirecao) return [porDirecao];
            return this.arestasPorId.get(ref.id) || [];
        }
        return [];
    }

    _obterMarkerParaCor(cor) {
        if (this.markersPorCor.has(cor)) return this.markersPorCor.get(cor);
        const id = `arrow-${this.markersPorCor.size}`;
        const marker = document.createElementNS(SVG_NS, 'marker');
        marker.setAttribute('id', id);
        marker.setAttribute('viewBox', '0 0 10 10');
        marker.setAttribute('refX', '9');
        marker.setAttribute('refY', '5');
        marker.setAttribute('markerWidth', '6');
        marker.setAttribute('markerHeight', '6');
        marker.setAttribute('orient', 'auto-start-reverse');
        const path = document.createElementNS(SVG_NS, 'path');
        path.setAttribute('d', 'M 0 0 L 10 5 L 0 10 z');
        path.setAttribute('fill', cor);
        marker.appendChild(path);
        this.defs.appendChild(marker);
        this.markersPorCor.set(cor, id);
        return id;
    }

    _urlMarker(cor) {
        return `url(#${this._obterMarkerParaCor(cor)})`;
    }

    _aplicarCorArestaView(view, cor) {
        view.line.setAttribute('stroke', cor);
        view.line.setAttribute('stroke-width', String(this._obterEspessuraAresta(cor)));
        if (this.direcionado) {
            view.line.setAttribute('marker-end', this._urlMarker(cor));
        }
    }

    _obterEspessuraAresta(cor) {
        if (cor === CORES.EM_FOCO || cor === CORES.ARESTA_FOCO) return ESPESSURA_ARESTA_RESULTADO;
        if (cor === CORES.DESCOBERTO || cor === CORES.ARESTA_DESCOBERTA) return ESPESSURA_ARESTA_DESCOBERTA;
        return ESPESSURA_ARESTA_NORMAL;
    }

    async animarAresta(ref, cor, exec, etapas = 12) {
        const views = this._resolverArestas(ref);
        for (const view of views) {
            await this._animarArestaView(view, cor, exec, etapas, false);
        }
    }

    async animarArestaDirecao(v1, v2, cor, exec, etapas = 12) {
        const view = this.arestasPorDirecao.get(this._chaveDirecao(v1, v2));
        if (!view) return;
        const inverter = view.origem !== v1 || view.destino !== v2;
        await this._animarArestaView(view, cor, exec, etapas, inverter);
    }

    async _animarArestaView(view, cor, exec, etapas, inverter = false) {
        if (!exec) {
            this._aplicarCorArestaView(view, cor);
            return;
        }

        const xOrigem = Number(view.line.getAttribute('x1'));
        const yOrigem = Number(view.line.getAttribute('y1'));
        const xDestino = Number(view.line.getAttribute('x2'));
        const yDestino = Number(view.line.getAttribute('y2'));
        const x1 = inverter ? xDestino : xOrigem;
        const y1 = inverter ? yDestino : yOrigem;
        const x2 = inverter ? xOrigem : xDestino;
        const y2 = inverter ? yOrigem : yDestino;

        const anim = document.createElementNS(SVG_NS, 'line');
        anim.setAttribute('x1', x1);
        anim.setAttribute('y1', y1);
        anim.setAttribute('x2', x1);
        anim.setAttribute('y2', y1);
        anim.setAttribute('class', 'aresta-line aresta-line-animada');
        anim.setAttribute('stroke', cor);
        anim.setAttribute('stroke-width', String(this._obterEspessuraAresta(cor)));
        anim.setAttribute('stroke-linecap', 'round');
        this.animationGroup.appendChild(anim);

        for (let passo = 1; passo <= etapas; passo++) {
            const t = passo / etapas;
            anim.setAttribute('x2', x1 + ((x2 - x1) * t));
            anim.setAttribute('y2', y1 + ((y2 - y1) * t));
            await exec.esperarFracao(1 / etapas);
        }

        anim.remove();
        this._aplicarCorArestaView(view, cor);
    }

    colorirArestasUtilizadas(arestas, cor = CORES.ARESTA_FOCO) {
        const vistas = new Set();
        for (const aresta of arestas) {
            if (!aresta?.utilizada) continue;
            for (const view of this._resolverArestas(aresta)) {
                if (vistas.has(view)) continue;
                vistas.add(view);
                this._aplicarCorArestaView(view, cor);
            }
        }
    }

    // ===== API usada pelas animações =====

    _aplicarCorVertice(id, cor) {
        const g = this.vertices[id];
        if (!g) return;
        const c = g.querySelector('circle');
        c.setAttribute('fill', cor);
        if (cor === CORES.EM_FOCO) {
            c.setAttribute('stroke', CORES.EM_FOCO);
            c.setAttribute('stroke-width', String(ESPESSURA_VERTICE_DESTAQUE));
            return;
        }
        c.setAttribute('stroke', CORES.NAO_VISITADO_BORDA);
        c.setAttribute('stroke-width', String(ESPESSURA_VERTICE_NORMAL));
    }

    corVertice(id, cor) {
        if (cor === CORES.EM_FOCO) this.verticesEmFoco.add(id);
        else this.verticesEmFoco.delete(id);
        this._aplicarCorVertice(id, cor);
    }

    corVerticeRGB(id, r, g_, b) {
        this.corVertice(id, `rgb(${r}, ${g_}, ${b})`);
    }

    resetCoresVertices() {
        for (const g of this.vertices) {
            const c = g.querySelector('circle');
            c.setAttribute('fill', CORES.NAO_VISITADO_FUNDO);
            c.setAttribute('stroke', CORES.NAO_VISITADO_BORDA);
            c.setAttribute('stroke-width', String(ESPESSURA_VERTICE_NORMAL));
        }
        this.verticesEmFoco.clear();
    }

    definirVerticesEmFoco(ids) {
        const proximos = new Set(
            (Array.isArray(ids) ? ids : [ids])
                .filter(id => Number.isInteger(id) && id >= 0 && id < this.vertices.length)
        );

        // Rebaixa qualquer vértice que ainda esteja visualmente em foco,
        // mesmo se o conjunto interno tiver ficado desincronizado.
        for (let id = 0; id < this.vertices.length; id++) {
            if (proximos.has(id)) continue;
            const g = this.vertices[id];
            const c = g?.querySelector('circle');
            if (!c) continue;
            if (c.getAttribute('fill') === CORES.EM_FOCO) {
                this._aplicarCorVertice(id, CORES.DESCOBERTO);
            }
        }

        for (const id of this.verticesEmFoco) {
            if (!proximos.has(id)) {
                this._aplicarCorVertice(id, CORES.DESCOBERTO);
            }
        }

        for (const id of proximos) {
            this._aplicarCorVertice(id, CORES.EM_FOCO);
        }

        this.verticesEmFoco = proximos;
    }

    limparVerticesEmFoco() {
        this.definirVerticesEmFoco([]);
    }

    finalizarVertice(id) {
        this.verticesEmFoco.delete(id);
        this._aplicarCorVertice(id, CORES.FINALIZADO);
    }

    destacarVertice(id) {
        this.definirVerticesEmFoco([id]);
    }

    descobrirVertice(id) {
        this.verticesEmFoco.delete(id);
        this._aplicarCorVertice(id, CORES.DESCOBERTO);
    }

    corAresta(id, cor) {
        const views = this._resolverArestas(id);
        for (const view of views) this._aplicarCorArestaView(view, cor);
    }
    corArestaRGB(id, r, g, b) { this.corAresta(id, `rgb(${r}, ${g}, ${b})`); }

    corArestaDirecao(v1, v2, cor) {
        const view = this.arestasPorDirecao.get(this._chaveDirecao(v1, v2));
        if (view) this._aplicarCorArestaView(view, cor);
    }

    limparCoresArestas() {
        const vistas = new Set();
        for (const views of this.arestasPorId.values()) {
            for (const view of views) {
                if (vistas.has(view)) continue;
                vistas.add(view);
                this._aplicarCorArestaView(view, CORES.ARESTA_NORMAL);
            }
        }
    }
}
