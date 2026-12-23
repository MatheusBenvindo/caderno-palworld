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

const CHAVE = 'caderno-palworld';
let guardado = {};
try { guardado = JSON.parse(localStorage.getItem(CHAVE)) || {}; } catch { /* sem armazenamento */ }
export const estado = {
  ler: (k, padrao) => guardado[k] ?? padrao,
  gravar(k, v) { guardado[k] = v; try { localStorage.setItem(CHAVE, JSON.stringify(guardado)); } catch { /* segue só na memória */ } },
  tudo: () => guardado,
  trocar(o) { guardado = o; try { localStorage.setItem(CHAVE, JSON.stringify(o)); } catch { /* idem */ } },
};
export const conjunto = k => new Set(estado.ler(k, []));
export const alternar = (k, id) => { const c = conjunto(k); c.has(id) ? c.delete(id) : c.add(id); estado.gravar(k, [...c]); return c.has(id); };

export let N = {}, PALS = [], PAL = {}, ITENS = [], ITEM = {}, HAB = {};
export async function basico() {
  if (PALS.length) return;
  const [n, p, i, h] = await Promise.all(['nomes', 'pals', 'itens', 'habilidades'].map(carregar));
  N = n; PALS = p; ITENS = i; HAB = h;
  p.forEach((x, k) => { x.i = k; x.b = semAcento(x.n); PAL[x.id] = x; });
  i.forEach(x => { x.busca = semAcento(x.n); ITEM[x.id] = x; });
}

export const numPal = p => p.num ? String(p.num).padStart(3, '0') + p.suf : 'extra';
export const fotoPal = (id, grande) => `img/${grande ? 'pal' : 'mini'}/t_${id.toLowerCase()}_icon_normal.webp`;
export const imgPal = (id, t = 48) => `<img src="${fotoPal(id, t > 112)}" width="${t}" height="${t}" alt="" loading="lazy">`;
export const imgItem = (it, t = 36) => it?.ic ? `<img src="img/item/${it.ic}.webp" width="${t}" height="${t}" alt="" loading="lazy">` : '';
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
