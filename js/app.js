import { basico, carregar, esc, semAcento, $, PALS, ITENS, HAB, imgPal, imgItem } from './base.js';
import * as P from './paginas.js';
import { paginaMapa, sairDoMapa } from './mapa.js';
import { captura } from './captura.js';
import { base } from './baseplan.js';
import { guias } from './guias.js';
import { paginaReproducao } from './reproducao.js';

const MENU = [['mapa', 'Mapa'], ['pals', 'Pals'], ['itens', 'Itens'], ['comerciantes', 'Comerciantes'], ['reproducao', 'Reprodução'], ['time', 'Time'], ['base', 'Base']];
const MAIS = [['guias', 'Guias'], ['captura', 'Captura'], ['habilidades', 'Habilidades'], ['ranking', 'Ranking'], ['elementos', 'Elementos'], ['tecnologias', 'Tecnologias'], ['construcoes', 'Construções'], ['pesquisa', 'Pesquisa'], ['missoes', 'Missões'], ['expedicoes', 'Expedições'], ['progresso', 'Meu progresso'], ['fontes', 'Sobre e fontes']];
const ROTAS = { '': P.inicio, mapa: paginaMapa, pals: (t, a, id) => id ? P.pal(t, a, id) : P.pals(t, a), itens: (t, a, id) => id ? P.item(t, a, id) : P.itens(t, a), comerciantes: P.comerciantes, reproducao: paginaReproducao, time: P.time, habilidades: P.habilidades, ranking: P.ranking, elementos: P.elementos, tecnologias: P.tecnologias, construcoes: P.construcoes, pesquisa: P.pesquisa, missoes: P.missoes, expedicoes: P.expedicoes, captura, guias, base, progresso: P.progresso, fontes: P.fontes };

const menu = $('#menu'), bt = $('.abre-menu'), tela = $('#conteudo');
const lk = ([k, n]) => `<a href="#/${k}" data-k="${k}">${n}</a>`;
menu.innerHTML = MENU.map(lk).join('') + `<details><summary>Mais</summary><div>${MAIS.map(lk).join('')}</div></details>`;
bt.onclick = () => { const v = menu.classList.toggle('aberto'); bt.setAttribute('aria-expanded', v); };

// Celular: atalhos fixos no rodapé, ao alcance do polegar.
const rod = $('.rodape');
rod.innerHTML = [['mapa', 'Mapa', 'viagem'], ['pals', 'Pals', 'ovo_grass'], ['itens', 'Itens', 'minerio'], ['reproducao', 'Reprodução', 'ovo_volcanic']].map(([k, n, i]) => `<a href="#/${k}" data-k="${k}"><img src="img/mapa/${i}.webp" width="24" height="24" alt="">${n}</a>`).join('') + '<button type="button" aria-expanded="false" aria-controls="menu"><span class="risco"></span>Menu</button>';
const btR = $('button', rod);
btR.onclick = () => { const v = menu.classList.toggle('aberto'); btR.setAttribute('aria-expanded', v); if (v) $('details', menu).open = true; document.body.classList.toggle('menu-aberto', v); };

let vez = 0;
async function abrir() {
  const [cam, q] = location.hash.replace(/^#\/?/, '').split('?'), [r, ...id] = cam.split('/'), n = ++vez;
  sairDoMapa(); menu.classList.remove('aberto'); bt.setAttribute('aria-expanded', false); $('details', menu).open = false; btR.setAttribute('aria-expanded', false); document.body.classList.remove('menu-aberto');
  document.querySelectorAll('#menu a, .rodape a').forEach(a => a.dataset.k === r ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  $('summary', menu).classList.toggle('aqui', MAIS.some(m => m[0] === r));
  document.body.classList.toggle('no-mapa', r === 'mapa');
  document.title = ([...MENU, ...MAIS].find(m => m[0] === r)?.[1] ? [...MENU, ...MAIS].find(m => m[0] === r)[1] + ' | ' : '') + 'Caderno de Campo: Palworld';
  scrollTo(0, 0);
  // cada página desenha num elemento próprio: uma resposta atrasada não sobrescreve a página atual
  const alvo = document.createElement('div'); alvo.className = 'tela'; tela.replaceChildren(alvo);
  const espera = setTimeout(() => { if (!alvo.innerHTML) alvo.innerHTML = '<div class="pag"><p class="ajuda">Abrindo…</p></div>'; }, 250);
  try { const f = ROTAS[r]; if (!f) { alvo.innerHTML = '<div class="pag"><h1>Página não encontrada</h1><p><a href="#/">Voltar ao início</a></p></div>'; return; } await f(alvo, new URLSearchParams(q || ''), id.length && id[0] ? decodeURIComponent(id.join('/')) : undefined); const at = alvo.querySelector('.abas [aria-current], .abas [aria-pressed=true], .mestre nav [aria-current]'), tr = at?.parentElement; if (tr) tr.scrollLeft = at.offsetLeft - tr.offsetLeft - (tr.clientWidth - at.offsetWidth) / 2; }
  catch (e) { console.error(e); if (n === vez) alvo.innerHTML = `<div class="pag"><h1>Esta página não abriu</h1><p>${esc(e.message)}. Verifique a conexão e recarregue.</p></div>`; }
  finally { clearTimeout(espera); }
}
addEventListener('hashchange', abrir); abrir();

// Busca geral: Pals, itens, habilidades e páginas.
const cp = $('#busca'), ac = $('#achados'); let sel = -1;
const fechar = () => { ac.hidden = true; sel = -1; };
async function buscar() {
  const t = semAcento(cp.value.trim()); if (t.length < 2) return fechar(); await basico();
  const ord = (a, b) => (semAcento(b.n).startsWith(t) - semAcento(a.n).startsWith(t)) || a.n.length - b.n.length;
  const ps = PALS.filter(p => p.b.includes(t)).sort(ord).slice(0, 6), vistos = new Set(), is = ITENS.filter(i => i.busca.includes(t) && !vistos.has(i.n) && vistos.add(i.n)).sort(ord).slice(0, 8), hs = [...new Set(Object.values(HAB.ativas).map(h => h[0]))].filter(h => semAcento(h).includes(t)).slice(0, 4), gs = [...MENU, ...MAIS].filter(m => semAcento(m[1]).includes(t));
  ac.innerHTML = [ps.length && `<p>Pals</p>${ps.map(p => `<a href="#/pals/${p.id}">${imgPal(p.id, 32)}${esc(p.n)}</a>`).join('')}`, is.length && `<p>Itens</p>${is.map(i => `<a href="#/itens/${encodeURIComponent(i.id)}">${imgItem(i, 32)}${esc(i.n)}</a>`).join('')}`, hs.length && `<p>Habilidades</p>${hs.map(h => `<a href="#/habilidades/ativas">${esc(h)}</a>`).join('')}`, gs.length && `<p>Páginas</p>${gs.map(lk).join('')}`].filter(Boolean).join('') || '<p>Nada com esse nome.</p>';
  ac.hidden = false; sel = -1;
}
cp.oninput = buscar; cp.onfocus = buscar;
cp.onkeydown = e => { const l = [...ac.querySelectorAll('a')]; if (e.key === 'Escape') { fechar(); cp.blur(); } if (['ArrowDown', 'ArrowUp'].includes(e.key) && l.length) { e.preventDefault(); sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + l.length) % l.length; l.forEach((a, i) => a.classList.toggle('sel', i === sel)); l[sel].scrollIntoView({ block: 'nearest' }); } if (e.key === 'Enter' && l.length) { location.hash = l[Math.max(0, sel)].getAttribute('href'); cp.value = ''; fechar(); cp.blur(); } };
ac.onclick = () => { cp.value = ''; fechar(); };
addEventListener('pointerdown', e => { if (!e.target.closest('.busca')) fechar(); if (!e.target.closest('#menu, .rodape')) $('details', menu).open = false; });
addEventListener('keydown', e => { if (e.key === '/' && !/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); cp.focus(); } });
