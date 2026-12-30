// Dados, armazenamento local e pequenos ajudantes de tela.
const cache = {};
export const carregar = nome => cache[nome] ??= fetch(`dados/${nome}.json`).then(r => {
  if (!r.ok) throw new Error(`Não foi possível abrir dados/${nome}.json`);
  return r.json();
}).catch(e => { delete cache[nome]; throw e; });

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const semAcento = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export const num = n => Number(n).toLocaleString('pt-BR', { maximumFractionDigits: 2 });
export const $ = (s, e = document) => e.querySelector(s);
export const $$ = (s, e = document) => [...e.querySelectorAll(s)];

const CHAVE = 'caderno-palworld', CARIMBOS = 'caderno-palworld-horas';
const LISTAS = ['tenho', 'achados', 'pesquisa', 'missoes', 'farm', 'conquistas'], SO_AQUI = ['mapaArea', 'mapaFiltros', 'mapaFechados', 'mapaEsconder', 'conqVer', 'conqOrdem'], SOMA = ['bases', 'times'];
const abrirChave = k => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch { return {}; } };
let guardado = abrirChave(CHAVE), horas = abrirChave(CARIMBOS);
const vivos = {};
const salvar = () => { try { localStorage.setItem(CHAVE, JSON.stringify(guardado)); localStorage.setItem(CARIMBOS, JSON.stringify(horas)); } catch { /* segue só na memória */ } };
const refazer = k => { const s = vivos[k]; if (s) { s.clear(); (guardado[k] || []).forEach(i => s.add(i)); } };
// Guarda a hora de cada mudança: positiva para marcado, negativa para desmarcado.
function carimbar(k, novo) {
  if (SO_AQUI.includes(k)) return; const t = Date.now();
  if (!LISTAS.includes(k)) { horas[k] = t; return; }
  const h = horas[k] ??= {}, era = new Set(guardado[k] || []), vai = new Set(novo);
  vai.forEach(i => { if (!era.has(i)) h[i] = t; }); era.forEach(i => { if (!vai.has(i)) h[i] = -t; });
}
export const estado = {
  ler: (k, padrao) => guardado[k] ?? padrao,
  gravar(k, v) { carimbar(k, v); guardado[k] = v; salvar(); if (vivos[k]) refazer(k); if (!SO_AQUI.includes(k)) dispatchEvent(new Event('caderno:gravou')); },
  tudo: () => guardado,
  trocar(o) { for (const k of LISTAS) carimbar(k, Array.isArray(o[k]) ? o[k] : []); for (const k in o) if (!LISTAS.includes(k)) carimbar(k, o[k]); guardado = o; salvar(); LISTAS.forEach(refazer); dispatchEvent(new Event('caderno:gravou')); },
};
addEventListener('storage', e => { if (e.key === CHAVE || e.key === CARIMBOS) { guardado = abrirChave(CHAVE); horas = abrirChave(CARIMBOS); LISTAS.forEach(refazer); } });
// O mesmo Set para todas as telas, para que uma mudança vinda de outro aparelho apareça em todas.
export const conjunto = k => vivos[k] ??= new Set(guardado[k] || []);
export const alternar = (k, id) => { const c = new Set(conjunto(k)); c.has(id) ? c.delete(id) : c.add(id); estado.gravar(k, [...c]); return c.has(id); };

// Formato que viaja entre aparelhos: { listas: { tenho: { id: hora } }, valores: { bases: [hora, valor] } }.
export const sinc = {
  sair() {
    const o = { v: 1, listas: {}, valores: {} };
    for (const k of LISTAS) { const h = { ...horas[k] }; (guardado[k] || []).forEach(i => { if (!(h[i] > 0)) h[i] = 1; }); o.listas[k] = h; }
    for (const k in guardado) if (!LISTAS.includes(k) && !SO_AQUI.includes(k)) o.valores[k] = [horas[k] || 1, guardado[k]];
    return o;
  },
  juntar(la) {
    const aqui = sinc.sair(), novo = { ...guardado }; let mudou = false;
    for (const k of LISTAS) {
      const h = aqui.listas[k];
      for (const [i, t] of Object.entries(la.listas?.[k] || {})) if (typeof t === 'number' && (!(i in h) || Math.abs(t) > Math.abs(h[i]))) { if ((h[i] > 0) !== (t > 0)) mudou = true; h[i] = t; }
      horas[k] = h; if (k in guardado || Object.keys(h).length) novo[k] = Object.keys(h).filter(i => h[i] > 0);
    }
    for (const [k, par] of Object.entries(la.valores || {})) {
      if (!Array.isArray(par) || LISTAS.includes(k) || SO_AQUI.includes(k)) continue; const [t, v] = par, meu = aqui.valores[k];
      if (meu && JSON.stringify(meu[1]) === JSON.stringify(v)) { horas[k] = Math.max(t, meu[0]); continue; }
      // Primeira vez juntando: bases e times dos dois lados são mantidos.
      if (meu && SOMA.includes(k) && !horas._junto && Array.isArray(v) && Array.isArray(meu[1])) { const tem = new Set(v.map(x => JSON.stringify(x))); novo[k] = [...v, ...meu[1].filter(x => !tem.has(JSON.stringify(x)))]; horas[k] = Date.now(); mudou = true; continue; }
      if (!meu || t > meu[0] || (meu[0] === 1 && t === 1)) { novo[k] = v; horas[k] = t; mudou = true; }
    }
    horas._junto = 1; guardado = novo; salvar(); LISTAS.forEach(refazer); return mudou;
  },
  igual(a, b) { const f = o => JSON.stringify(o && typeof o === 'object' && !Array.isArray(o) ? Object.keys(o).sort().map(k => [k, f(o[k])]) : o); return f({ l: a.listas || {}, v: a.valores || {} }) === f({ l: b.listas, v: b.valores }); },
};

export let N = {}, PALS = [], PAL = {}, ITENS = [], ITEM = {}, HAB = {};
// Valor de cada faixa “40 a 80%” em 0, 1, 2, 3 e 4 estrelas.
export const estrelas = (E, id, texto) => (E[id] || []).filter(v => new RegExp(`(^|[^\\d,])${String(v[0]).replace('.', ',')} a ${String(v[4]).replace('.', ',')}(?![\\d,])`).test(texto)).map(v => { const u = texto.includes(`a ${String(v[4]).replace('.', ',')}%`) ? '%' : ''; return `<ol class="est" aria-label="Valor por estrelas">${v.map((x, i) => `<li><span>${i} ★</span><b>${num(x)}${u}</b></li>`).join('')}</ol>`; }).join('');
// Existem nos arquivos do jogo, mas nunca foram lançados: ficam fora das listas e só têm a própria página.
export const NAO_LANCADOS = new Set(['BlackFurDragon', 'ElecLion']);
export async function basico() {
  if (PALS.length) return;
  const [n, p, i, h] = await Promise.all(['nomes', 'pals', 'itens', 'habilidades'].map(carregar));
  N = n; PALS = p.filter(x => !NAO_LANCADOS.has(x.id)); ITENS = i; HAB = h;
  p.forEach(x => { x.b = semAcento(x.n); x.i = NaN; PAL[x.id] = x; }); PALS.forEach((x, k) => { x.i = k; });
  i.forEach(x => { x.busca = semAcento(x.n); ITEM[x.id] = x; });
}

// Cor de cada elemento, com o texto que contrasta sobre ela.
export const COR = {'Fire': ['#c2451f', '#ffffff'], 'Water': ['#24699f', '#ffffff'], 'Leaf': ['#47782a', '#ffffff'], 'Electricity': ['#edbf2b', '#12303a'], 'Ice': ['#86cbdb', '#12303a'], 'Earth': ['#8c5a26', '#ffffff'], 'Dark': ['#5a2e52', '#ffffff'], 'Dragon': ['#6d43a3', '#ffffff'], 'Normal': ['#cbbfb1', '#12303a']};
export const corPal = id => { const e = PAL[id].el, a = COR[e[0]] || COR.Normal, b = COR[e[1]] || a; return `--ec:${a[0]};--et:${a[1]};--ec2:${b[0]}`; };
export const selo = (e, extra = '') => `<span class="selo" style="--ec:${COR[e][0]};--et:${COR[e][1]}"><img class="${COR[e][1] === '#ffffff' ? '' : 'esc'}" src="img/ui/eb_${e.toLowerCase()}.webp" width="20" height="20" alt="">${N.el[e]}${extra}</span>`;
export const trab = (k, v, sim) => `<span class="tr ${sim ? 'sim' : ''}" title="${N.trab[k]}"><img src="img/ui/tr_${k}.webp" width="26" height="26" alt=""><span class="tn">${N.trab[k]}</span> <b>${v}</b></span>`;
export const numPal = p => p.num ? String(p.num).padStart(3, '0') + p.suf : 'extra';
export const fotoPal = (id, grande) => `img/${grande ? 'pal' : 'mini'}/t_${id.toLowerCase()}_icon_normal.webp`;
export const imgPal = (id, t = 48) => `<img class="fp" style="--ec:${(COR[PAL[id].el[0]] || COR.Normal)[0]}" src="${fotoPal(id, t > 112)}" width="${t}" height="${t}" alt="" loading="lazy">`;
export const imgItem = (it, t = 36) => it?.ic ? `<img class="fi q${Math.min(it.r, 4)}" src="img/item/${it.ic}.webp" width="${t}" height="${t}" alt="" loading="lazy">` : '';
export const elem = e => `<span class="el" style="--c:${N.cor[e]}"><img src="img/ui/el_${e.toLowerCase()}.webp" width="20" height="20" alt="">${N.el[e]}</span>`;
export const elemSo = e => `<img class="elso" src="img/ui/el_${e.toLowerCase()}.webp" width="20" height="20" alt="${N.el[e]}" title="${N.el[e]}">`;
export const linkPal = (id, extra = '') => PAL[id] ? `<a class="ref" href="#/pals/${id}">${imgPal(id, 32)}<span>${esc(PAL[id].n)}</span>${extra}</a>` : esc(id);
export const linkItem = (id, extra = '') => ITEM[id] ? `<a class="ref r${Math.min(ITEM[id].r, 4)}" href="#/itens/${encodeURIComponent(id)}">${imgItem(ITEM[id], 32)}<span>${esc(ITEM[id].n)}</span>${extra}</a>` : `<span class="ref">${esc(id)}${extra}</span>`;
export const RAR = ['Comum', 'Incomum', 'Raro', 'Épico', 'Lendário'];
export const rarPal = r => r >= 20 ? 'Lendário' : r >= 8 ? 'Épico' : r >= 5 ? 'Raro' : 'Comum';

// Lista longa: desenha em blocos conforme a rolagem.
export function emBlocos(alvo, lista, desenha, bloco = 120) {
  alvo._obs?.disconnect(); alvo.innerHTML = '';
  let n = 0;
  const fim = document.createElement('li'); fim.className = 'fim'; fim.setAttribute('aria-hidden', 'true');
  const mais = () => { fim.remove(); alvo.insertAdjacentHTML('beforeend', lista.slice(n, n += bloco).map(desenha).join('')); if (n < lista.length) alvo.append(fim); };
  mais();
  alvo._obs = new IntersectionObserver(e => { if (e[0].isIntersecting && n < lista.length) { mais(); alvo._obs.unobserve(fim); if (n < lista.length) alvo._obs.observe(fim); } }, { rootMargin: '800px' });
  if (n < lista.length) alvo._obs.observe(fim);
}

// Janela para escolher um Pal; devolve o id ou null.
export function escolherPal(titulo = 'Escolha um Pal', filtro = () => true) {
  return new Promise(ok => {
    const d = document.createElement('dialog'); d.className = 'escolha';
    d.innerHTML = `<form method="dialog"><h2>${esc(titulo)}</h2><input type="search" placeholder="Nome do Pal" aria-label="Nome do Pal"><button value="">Fechar</button></form><div class="mural"></div>`;
    document.body.append(d);
    const lista = PALS.filter(filtro), m = $('.mural', d), q = $('input', d);
    const des = () => { const t = semAcento(q.value); m.innerHTML = lista.filter(p => p.b.includes(t)).map(p => `<button type="button" data-id="${p.id}" title="${esc(p.n)}">${imgPal(p.id, 64)}<span>${esc(p.n)}</span></button>`).join('') || '<p>Nenhum Pal com esse nome.</p>'; };
    des(); q.oninput = des;
    q.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); $('button', m)?.click(); } };
    m.onclick = e => { const b = e.target.closest('[data-id]'); if (b) d.close(b.dataset.id); };
    d.onclose = () => { ok(d.returnValue || null); d.remove(); };
    d.showModal(); if (matchMedia('(hover: hover)').matches) q.focus(); else document.activeElement?.blur();
  });
}
