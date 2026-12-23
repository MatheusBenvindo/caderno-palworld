// Mapa interativo: mosaico em Leaflet e marcadores em canvas (aguenta dezenas de milhares de pontos).
import { carregar, basico, estado, conjunto, esc, semAcento, $, $$, PALS, PAL, fotoPal, imgPal, num } from './base.js';

const LADO = 8192, T = 512;
const CM = { p: [-1099400, -724400, 1448800], t: [347351.5, -818197, 341797] };
const NIVEL = [[10, '#5fb7e5'], [20, '#4fc48a'], [30, '#a9cf46'], [40, '#f2cf3a'], [50, '#f39a2e'], [60, '#e5552f'], [70, '#b62f6a'], [99, '#6b3fa8']];
const corNivel = n => NIVEL.find(x => n <= x[0])[1];
const ll = (x, y) => [-y / 16, x / 16];
const jogo = (m, x, y) => { const [ax, ay, s] = CM[m]; return [Math.round((x / LADO * s + ay - 157935) / 459), Math.round(((1 - y / LADO) * s + ax + 123930) / 459)]; };
const fotos = {};
let limpar = null;
export const sairDoMapa = () => { limpar?.(); limpar = null; };

const Marcas = L.Layer.extend({
  onAdd(m) {
    this._m = m; this.c = L.DomUtil.create('canvas', 'leaflet-zoom-animated'); m.getPanes().overlayPane.append(this.c);
    m.on('moveend zoomend resize', this.desenhar, this); m.on('zoomanim', this._anim, this); this.desenhar();
  },
  onRemove(m) { this.c.remove(); m.off('moveend zoomend resize', this.desenhar, this); m.off('zoomanim', this._anim, this); },
  _anim(e) { const s = this._m.getZoomScale(e.zoom), o = this._m._latLngBoundsToNewLayerBounds(this._lim, e.zoom, e.center).min; L.DomUtil.setTransform(this.c, o, s); },
  pedir() { if (!this._p) this._p = requestAnimationFrame(() => { this._p = 0; if (this._m?._loaded) this.desenhar(); }); },
  desenhar() {
    const m = this._m, r = window.devicePixelRatio || 1, tam = m.getSize(), folga = tam.multiplyBy(.25).round();
    const o = m.containerPointToLayerPoint(folga.multiplyBy(-1)), W = tam.x + folga.x * 2, H = tam.y + folga.y * 2;
    this._lim = L.latLngBounds(m.layerPointToLatLng(o), m.layerPointToLatLng(o.add([W, H])));
    this.c.width = W * r; this.c.height = H * r; this.c.style.width = W + 'px'; this.c.style.height = H + 'px';
    L.DomUtil.setTransform(this.c, o, 1);
    const g = this.c.getContext('2d'); g.scale(r, r);
    const z = m.getZoom(), k = 2 ** z / 16, a = m.latLngToLayerPoint([0, 0]).subtract(o);
    this.area = []; this.pintar(g, z, (x, y) => [a.x + x * k, a.y + y * k], W, H, k);
    this.origem = o;
  },
  achar(p) { // ponto em coordenadas do contêiner
    const q = this._m.containerPointToLayerPoint(p).subtract(this.origem); let melhor, d0 = 1e9;
    for (const a of this.area) { const d = (a.x - q.x) ** 2 + (a.y - q.y) ** 2; if (d < d0 && d <= a.r * a.r) { d0 = d; melhor = a; } }
    return melhor;
  },
});

export async function paginaMapa(tela, args) {
  tela.innerHTML = `<div class="mapa"><div id="mapa" role="application" aria-label="Mapa interativo de Palworld"></div>
    <button type="button" class="bt-filtros" aria-expanded="false" aria-controls="filtros">Filtros</button>
    <aside id="filtros" class="filtros" hidden aria-label="Filtros do mapa"></aside><output class="coord"></output><div class="escala-nivel" hidden></div></div>`;
  const [C, H] = await Promise.all([carregar('mapa'), carregar('habitats'), basico()]);
  if (!$('#mapa', tela)) return;
  const ids = Object.keys(C), painel = $('#filtros', tela), botao = $('.bt-filtros', tela);
  let area = args.get('area') || estado.ler('mapaArea', 'p');
  let ligados = new Set(estado.ler('mapaFiltros', ids.filter(i => C[i].on)));
  let palsLig = new Set(), nivel = false, esconder = estado.ler('mapaEsconder', false), busca = '';
  const achados = conjunto('achados');
  if (args.get('ver')) { ligados = new Set(args.get('ver').split(',').filter(i => C[i])); if (![...ligados].some(i => C[i][area].length)) area = area === 'p' ? 't' : 'p'; }
  if (args.get('pal') && H.pals[args.get('pal')]) { palsLig = new Set([args.get('pal')]); ligados = new Set(['viagem']); if (!H.pals[args.get('pal')][area]) area = area === 'p' ? 't' : 'p'; }
  if (args.has('nivel')) nivel = true;

  const mapa = L.map('mapa', { crs: L.CRS.Simple, minZoom: 0, maxZoom: 6, zoomSnap: .5, zoomControl: false, attributionControl: false, maxBounds: [[-700, -190], [190, 700]], maxBoundsViscosity: .7, wheelPxPerZoomLevel: 90 });
  L.control.zoom({ position: 'bottomleft', zoomInTitle: 'Aproximar', zoomOutTitle: 'Afastar' }).addTo(mapa);
  let azulejos; const fundo = () => { azulejos?.remove(); azulejos = L.tileLayer(`mapa/${area}/{z}/{x}/{y}.webp`, { tileSize: T, maxNativeZoom: 4, minZoom: 0, maxZoom: 6, noWrap: true, bounds: [[-T, 0], [0, T]] }).addTo(mapa); };
  mapa.setView(ll(LADO * .55, LADO * .47), innerWidth < 700 ? 1 : 1.5); if (area === 't') mapa.setView(ll(LADO / 2, LADO / 2), innerWidth < 700 ? 0 : 1); fundo();

  const foto = src => { let f = fotos[src]; if (!f) { f = fotos[src] = new Image(); f.src = src; f.onload = () => camada.pedir(); } return f.complete && f.naturalWidth ? f : null; };
  const camada = new Marcas(), chave = (i, q) => `${i}:${area}:${q[0]}:${q[1]}`;
  camada.pintar = (g, z, pos, W, H2, k) => {
    if (nivel) { const v = H.nivel[area], c = H.celula; g.globalAlpha = .5; for (let i = 0; i < v.length; i += 3) { const [x, y] = pos(v[i] * c, v[i + 1] * c), l = c * k; if (x < -l || y < -l || x > W || y > H2) continue; g.fillStyle = corNivel(v[i + 2]); g.fillRect(x, y, l + .6, l + .6); if (l > 34) { g.globalAlpha = .95; g.fillStyle = '#fff'; g.font = '700 13px "Sofia Sans"'; g.textAlign = 'center'; g.fillText(v[i + 2], x + l / 2, y + l / 2 + 5); g.globalAlpha = .5; } } g.globalAlpha = 1; }
    let ordem = 0;
    for (const id of palsLig) {
      const h = H.pals[id]?.[area]; if (!h) continue; const cor = ['#ffd23c', '#ff7a59', '#6fe0ff', '#b8f26b', '#f7a6ff'][ordem++ % 5], r = Math.max(2.4, H.esc * k * .62);
      h.slice(0, 2).forEach((v, n) => { g.fillStyle = n ? '#8b7bff' : cor; g.strokeStyle = 'rgba(8,28,36,.65)'; g.lineWidth = .8; for (let i = 0; i < v.length; i += 2) { const [x, y] = pos(v[i] * H.esc, v[i + 1] * H.esc); if (x < 0 || y < 0 || x > W || y > H2) continue; g.beginPath(); g.arc(x, y, r, 0, 7); g.globalAlpha = .82; g.fill(); g.stroke(); } }); g.globalAlpha = 1;
    }
    for (const id of ids) {
      if (!ligados.has(id)) continue; const c = C[id], muitos = c[area].length > 400;
      const t = c.f === 'pal' ? Math.min(46, 24 + z * 6) : Math.min(38, (muitos ? 13 : 22) + z * (muitos ? 5 : 4));
      for (const q of c[area]) {
        const [x, y] = pos(q[0], q[1]); if (x < -30 || y < -30 || x > W + 30 || y > H2 + 30) continue;
        const ok = achados.has(chave(id, q)); if (ok && esconder) continue;
        g.globalAlpha = ok ? .38 : 1;
        if (c.f === 'pal') {
          const f = foto(fotoPal(q[2].slice(4))); g.beginPath(); g.arc(x, y, t / 2, 0, 7); g.fillStyle = '#10232b'; g.fill();
          if (f) { g.save(); g.clip(); g.drawImage(f, x - t / 2, y - t / 2, t, t); g.restore(); } g.lineWidth = 2; g.strokeStyle = id === 'predador' ? '#ff5a48' : id === 'selado' ? '#8fe3ff' : '#fff'; g.beginPath(); g.arc(x, y, t / 2, 0, 7); g.stroke();
        } else { const f = foto(`img/mapa/${c.ic}.webp`); if (f) { const e = t / Math.max(f.naturalWidth, f.naturalHeight); g.drawImage(f, x - f.naturalWidth * e / 2, y - f.naturalHeight * e / 2, f.naturalWidth * e, f.naturalHeight * e); } }
        g.globalAlpha = 1; if (ok) { g.fillStyle = '#35c987'; g.beginPath(); g.arc(x + t * .32, y - t * .32, 5, 0, 7); g.fill(); }
        camada.area.push({ x, y, r: Math.max(9, t / 2), id, q });
      }
    }
  };
  camada.addTo(mapa); document.fonts?.ready.then(() => camada.pedir());

  const nome = a => { const c = C[a.id], v = a.q[2]; if (typeof v === 'string' && v.startsWith('pal:')) return `${PAL[v.slice(4)].n}${a.q[3] ? ', nível ' + a.q[3] : ''}`; if (typeof v === 'string' && v.startsWith('loja:')) return c.n; return a.id === 'viagem' || a.id === 'torre' || a.id === 'masmorra' || a.id === 'npc' ? v : a.id === 'recompensa' ? `${v}, nível ${a.q[3]}` : c.n; };
  const detalhe = a => { const v = a.q[2]; if (['viagem', 'torre', 'masmorra', 'npc'].includes(a.id)) return C[a.id].n; if (a.id === 'nota' || typeof v !== 'string') return ''; if (v.startsWith('pal:')) return C[a.id].n; if (v.startsWith('loja:') || a.id === 'recompensa') return ''; return a.id.startsWith('ef_') ? 'Melhora: ' + v : v; };
  const abrir = a => {
    const [x, y] = jogo(area, a.q[0], a.q[1]), k = chave(a.id, a.q), v = a.q[2], el = document.createElement('div');
    const link = typeof v === 'string' && v.startsWith('pal:') ? `<a href="#/pals/${v.slice(4)}">Abrir ficha</a>` : typeof v === 'string' && v.startsWith('loja:') ? `<a href="#/comerciantes/${v.slice(5)}">Ver o que vende</a>` : '';
    el.innerHTML = `<b>${esc(nome(a))}</b>${detalhe(a) ? `<span>${esc(detalhe(a))}</span>` : ''}<code>${x}, ${y}</code>${link}<button type="button"></button>`;
    const b = $('button', el), t = () => { b.textContent = achados.has(k) ? 'Desmarcar' : 'Marcar como encontrado'; b.classList.toggle('feito', achados.has(k)); }; t();
    b.onclick = () => { achados.has(k) ? achados.delete(k) : achados.add(k); estado.gravar('achados', [...achados]); t(); camada.pedir(); contar(); };
    L.popup({ offset: [0, -a.r + 4], className: 'balao', maxWidth: 260, autoPanPadding: [30, 90] }).setLatLng(ll(a.q[0], a.q[1])).setContent(el).openOn(mapa);
  };
  const dica = L.tooltip({ direction: 'right', offset: [16, 0], className: 'dica' });
  mapa.on('click', e => { const a = camada.achar(e.containerPoint); if (a) abrir(a); });
  mapa.on('mousemove', e => {
    const x = e.latlng.lng * 16, y = -e.latlng.lat * 16; $('.coord', tela).textContent = x >= 0 && y >= 0 && x <= LADO && y <= LADO ? jogo(area, x, y).join(', ') : '';
    const a = camada.achar(e.containerPoint); mapa.getContainer().style.cursor = a ? 'pointer' : '';
    if (a) dica.setLatLng(ll(a.q[0], a.q[1])).setContent(esc(nome(a))).addTo(mapa); else dica.remove();
  });

  const grupos = [...new Set(ids.map(i => C[i].g))], fechados = new Set(estado.ler('mapaFechados', []));
  const palsAqui = () => PALS.filter(p => H.pals[p.id]?.[area]);
  function desenharPainel() {
    painel.innerHTML = `<h1>Mapa interativo</h1>
      <div class="abas" role="tablist"><button type="button" role="tab" data-area="p" aria-selected="${area === 'p'}">Palpagos</button><button type="button" role="tab" data-area="t" aria-selected="${area === 't'}">Árvore do Mundo</button></div>
      <div class="opcoes"><label><input type="checkbox" data-op="nivel" ${nivel ? 'checked' : ''}> Colorir por nível</label><label><input type="checkbox" data-op="esconder" ${esconder ? 'checked' : ''}> Esconder encontrados</label><button type="button" data-op="nada">Desligar tudo</button></div>
      ${grupos.map(g => { const l = ids.filter(i => C[i].g === g && C[i][area].length); return l.length ? `<section class="${fechados.has(g) ? 'fechado' : ''}"><h2><button type="button" class="dobra" data-g="${g}" aria-expanded="${!fechados.has(g)}">${g}</button><button type="button" class="todos" data-todos="${g}">Todos</button></h2><div class="fichas">${l.map(i => `<button type="button" data-cat="${i}" aria-pressed="${ligados.has(i)}">${C[i].ic === 'pal' ? imgPal('Kitsunebi', 28) : `<img src="img/mapa/${C[i].ic}.webp" alt="" width="28" height="28">`}<span>${C[i].n}</span><i data-n="${i}"></i></button>`).join('')}</div></section>` : ''; }).join('')}
      <section class="${fechados.has('pals') ? 'fechado' : ''}"><h2><button type="button" class="dobra" data-g="pals" aria-expanded="${!fechados.has('pals')}">Onde vivem os Pals</button></h2><input type="search" placeholder="Filtrar pelo nome" aria-label="Filtrar Pals do mapa" value="${esc(busca)}"><div class="fichas pals"></div></section>`;
    desenharPals(); contar();
    $('.escala-nivel', tela).hidden = !nivel; $('.escala-nivel', tela).innerHTML = NIVEL.map(([n, c], i) => `<span style="--c:${c}">${i ? NIVEL[i - 1][0] + 1 : 1}${n === 99 ? '+' : '–' + n}</span>`).join('');
  }
  const desenharPals = () => { const t = semAcento(busca); $('.pals', painel).innerHTML = palsAqui().filter(p => p.b.includes(t)).map(p => { const l = H.pals[p.id][area][2]; return `<button type="button" data-pal="${p.id}" aria-pressed="${palsLig.has(p.id)}">${imgPal(p.id, 32)}<span>${esc(p.n)}</span><i>${l[0] === l[1] ? l[0] : l.join('–')}</i></button>`; }).join('') || '<p>Nenhum Pal com esse nome nesta área.</p>'; };
  function contar() { const c = {}; achados.forEach(k => { const [i, a] = k.split(':'); if (a === area) c[i] = (c[i] || 0) + 1; }); $$('[data-n]', painel).forEach(e => { const i = e.dataset.n, t = C[i][area].length; e.textContent = c[i] ? `${c[i]}/${num(t)}` : num(t); }); }
  const guardar = () => estado.gravar('mapaFiltros', [...ligados]);
  painel.addEventListener('input', e => { if (e.target.type === 'search') { busca = e.target.value; desenharPals(); } });
  painel.addEventListener('change', e => { const o = e.target.dataset.op; if (o === 'nivel') { nivel = e.target.checked; $('.escala-nivel', tela).hidden = !nivel; camada.pedir(); } if (o === 'esconder') { esconder = e.target.checked; estado.gravar('mapaEsconder', esconder); camada.pedir(); } });
  painel.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.area && d.area !== area) { area = d.area; estado.gravar('mapaArea', area); mapa.closePopup(); dica.remove(); fundo(); mapa.setView(ll(LADO / 2, LADO / 2), innerWidth < 700 ? 0 : 1, { animate: false }); desenharPainel(); }
    else if (d.cat) { ligados.has(d.cat) ? ligados.delete(d.cat) : ligados.add(d.cat); b.setAttribute('aria-pressed', ligados.has(d.cat)); guardar(); }
    else if (d.pal) { palsLig.has(d.pal) ? palsLig.delete(d.pal) : palsLig.add(d.pal); b.setAttribute('aria-pressed', palsLig.has(d.pal)); }
    else if (d.g) { fechados.has(d.g) ? fechados.delete(d.g) : fechados.add(d.g); estado.gravar('mapaFechados', [...fechados]); b.closest('section').classList.toggle('fechado'); b.setAttribute('aria-expanded', !fechados.has(d.g)); }
    else if (d.todos) { const l = ids.filter(i => C[i].g === d.todos && C[i][area].length), liga = !l.every(i => ligados.has(i)); l.forEach(i => liga ? ligados.add(i) : ligados.delete(i)); $$('[data-cat]', painel).forEach(x => x.setAttribute('aria-pressed', ligados.has(x.dataset.cat))); guardar(); }
    else if (d.op === 'nada') { ligados.clear(); palsLig.clear(); nivel = false; guardar(); desenharPainel(); }
    camada.pedir();
  });
  const mostrar = v => { painel.hidden = !v; botao.setAttribute('aria-expanded', v); botao.textContent = v && innerWidth <= 760 ? 'Fechar' : 'Filtros'; tela.firstElementChild.classList.toggle('com-painel', v); mapa.invalidateSize({ pan: false }); };
  botao.onclick = () => mostrar(painel.hidden);
  desenharPainel(); mostrar(innerWidth > 1000);

  const alvoPal = args.get('pal');
  if (alvoPal && H.pals[alvoPal]?.[area]) { const h = [...H.pals[alvoPal][area][0], ...H.pals[alvoPal][area][1]].map(v => v * H.esc), xs = h.filter((_, i) => !(i % 2)), ys = h.filter((_, i) => i % 2); mapa.fitBounds([ll(Math.min(...xs), Math.max(...ys)), ll(Math.max(...xs), Math.min(...ys))], { padding: [40, 40], maxZoom: 3 }); }
  else if (args.get('ver')) { const q = [...ligados].flatMap(i => C[i][area]); if (q.length) mapa.fitBounds(q.map(v => ll(v[0], v[1])), { padding: [60, 60], maxZoom: 3 }); }
  limpar = () => mapa.remove();
  window.__mapa = { mapa, camada };
}
