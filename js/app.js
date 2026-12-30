import { pesquisa } from './pesquisa.js';
import { iniciar, situacao } from './sinc.js';
import { farm, sairDoFarm } from './farm.js';
import { atividades } from './atividades.js';
import { basico, carregar, esc, semAcento, $, PALS, ITENS, HAB, imgPal, imgItem } from './base.js';
import { conquistas } from './conquistas.js';
import * as P from './paginas.js';
import { paginaMapa, sairDoMapa } from './mapa.js';
import { captura } from './captura.js';
import { base } from './baseplan.js';
import { guias } from './guias.js';
import { fortalecer } from './fortalecer.js';
import { coliseu } from './coliseu.js';
import { paginaReproducao } from './reproducao.js';

const MENU = [['mapa', 'Mapa'], ['pals', 'Pals'], ['itens', 'Itens'], ['comerciantes', 'Comerciantes'], ['reproducao', 'Reprodução'], ['time', 'Time'], ['base', 'Base']];
const GRUPOS = [['Planejar', [['time', 'Time', 'item/t_itemicon_palsphere'], ['base', 'Base', 'obra/t_icon_buildobject_palboxv2'], ['farm', 'Plano de farm', 'obra/t_icon_buildobject_monsterfarm'], ['atividades', 'Atividades', 'ui/tr_Mining'], ['fortalecer', 'Pals ao máximo', 'item/t_itemicon_palupgradestone'], ['coliseu', 'Coliseu', 'item/t_itemicon_jewelry_battleticket'], ['captura', 'Captura', 'item/t_itemicon_palsphere_mega'], ['guias', 'Guias', 'item/t_itemicon_consume_technologybook_g1'], ['ranking', 'Classificação', 'item/t_itemicon_jewelry_battleticket']]], ['Consultar', [['comerciantes', 'Comerciantes', 'item/t_itemicon_material_money'], ['habilidades', 'Habilidades', 'item/t_itemicon_consume_skillcard_flame'], ['elementos', 'Elementos', 'ui/el_fire'], ['tecnologias', 'Tecnologias', 'item/t_itemicon_consume_technologybook_g3'], ['construcoes', 'Construções', 'obra/t_icon_buildobject_workbench']]], ['Meu jogo', [['conquistas', 'Conquistas', 'item/t_itemicon_jewelry_battleticket'], ['missoes', 'Missões', 'mapa/nota'], ['pesquisa', 'Pesquisa', 'obra/t_icon_buildobject_lab'], ['expedicoes', 'Expedições', 'mapa/tesouro'], ['progresso', 'Progresso', 'mapa/torre'], ['fontes', 'Sobre e fontes', 'mapa/npc']]]];
const MAIS = [['farm', 'Plano de farm'], ['atividades', 'Pals por atividade'], ['fortalecer', 'Pals ao máximo'], ['coliseu', 'Coliseu'], ['guias', 'Guias'], ['captura', 'Captura'], ['habilidades', 'Habilidades'], ['ranking', 'Classificação'], ['elementos', 'Elementos'], ['tecnologias', 'Tecnologias'], ['construcoes', 'Construções'], ['pesquisa', 'Pesquisa'], ['missoes', 'Missões'], ['conquistas', 'Conquistas da Steam'], ['expedicoes', 'Expedições'], ['progresso', 'Meu progresso'], ['fontes', 'Sobre e fontes']];
const ROTAS = { '': P.inicio, conectar: P.conectarPagina, mapa: paginaMapa, pals: (t, a, id) => id ? P.pal(t, a, id) : P.pals(t, a), itens: (t, a, id) => id ? P.item(t, a, id) : P.itens(t, a), comerciantes: P.comerciantes, reproducao: paginaReproducao, time: P.time, habilidades: P.habilidades, ranking: P.ranking, elementos: P.elementos, tecnologias: P.tecnologias, construcoes: P.construcoes, pesquisa: pesquisa, missoes: P.missoes, conquistas, expedicoes: P.expedicoes, captura, guias, base, farm: (t, a, q) => farm(t, a, q), atividades, fortalecer, coliseu, progresso: P.progresso, fontes: P.fontes };

const menu = $('#menu'), bt = $('.abre-menu'), tela = $('#conteudo');
const lk = ([k, n]) => `<a href="#/${k}" data-k="${k}">${n}</a>`;
const painel = GRUPOS.map(([g, l]) => `<section><h2>${g}</h2>${l.map(([k, n, i]) => `<a href="#/${k}" data-k="${k}"><img src="img/${i}.webp" width="30" height="30" alt="">${n}</a>`).join('')}</section>`).join('');
menu.innerHTML = MENU.map(lk).join('') + `<details><summary>Mais</summary><div class="painel">${painel}</div></details>`;
bt.onclick = () => { const v = menu.classList.toggle('aberto'); bt.setAttribute('aria-expanded', v); };

// Celular: atalhos fixos no rodapé, ao alcance do polegar.
const rod = $('.rodape');
const TR = { mapa: '<path d="M3 6.5 9 4l6 2.5L21 4v13.5L15 20l-6-2.5L3 20zM9 4v13.5M15 6.5V20"/>', pals: '<path d="M12 12c-3 0-5.5 3-5.5 5.400 0 1.700 1.300 2.600 2.800 2.600 1 0 1.700-.5 2.700-.5s1.700.5 2.700.5c1.500 0 2.800-.9 2.800-2.600C17.500 15 15 12 12 12z"/><circle cx="5" cy="11" r="1.900"/><circle cx="9.300" cy="6.300" r="2"/><circle cx="14.700" cy="6.300" r="2"/><circle cx="19" cy="11" r="1.900"/>', itens: '<path d="M4 10h16v10H4zM4 10V8a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v2M10 10v4h4v-4"/>', reproducao: '<path d="M12 3c4 0 7 6 7 10.500a7 7 0 0 1-14 0C5 9 8 3 12 3zM5.300 12.500l3.200 2.200 3.500-2.700 3.500 2.700 3.200-2.200"/>', menu: '<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/>' };
const svg = k => `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${TR[k]}</svg>`;
rod.innerHTML = [['mapa', 'Mapa'], ['pals', 'Pals'], ['itens', 'Itens'], ['reproducao', 'Reprodução']].map(([k, n]) => `<a href="#/${k}" data-k="${k}">${svg(k)}${n}</a>`).join('') + `<button type="button" aria-expanded="false" aria-controls="folha">${svg('menu')}<span>Mais</span></button>`;
const veu = document.createElement('div'); veu.className = 'veu'; veu.hidden = true; veu.innerHTML = `<div class="folha painel" id="folha" role="dialog" aria-modal="true" aria-label="Mais páginas" tabindex="-1">${painel}</div>`; rod.before(veu);
const btR = $('button', rod);
const folha = v => { veu.hidden = !v; btR.setAttribute('aria-expanded', v); $('span', btR).textContent = v ? 'Fechar' : 'Mais'; document.body.classList.toggle('menu-aberto', v); if (v) $('#folha').focus({ preventScroll: true }); };
btR.onclick = () => folha(veu.hidden); veu.onclick = e => { if (e.target === veu || e.target.closest('a')) folha(false); };
addEventListener('keydown', e => { if (e.key === 'Escape' && !veu.hidden) { folha(false); btR.focus(); } });

let vez = 0;
async function abrir() {
  const [cam, q] = location.hash.replace(/^#\/?/, '').split('?'), [r, ...id] = cam.split('/'), n = ++vez;
  sairDoMapa(); sairDoFarm(); menu.classList.remove('aberto'); bt.setAttribute('aria-expanded', false); $('details', menu).open = false; folha(false);
  document.querySelectorAll('#menu a, .rodape a, .folha a').forEach(a => a.dataset.k === r ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  $('summary', menu).classList.toggle('aqui', MAIS.some(m => m[0] === r)); btR.classList.toggle('aqui', !!r && !['mapa', 'pals', 'itens', 'reproducao'].includes(r) && r in ROTAS);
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
// Quando chega algo de outro aparelho, redesenha a página; o mapa só repinta os pontos.
addEventListener('caderno:sinc', e => {
  const r = location.hash.slice(2).split(/[/?]/)[0]; aviso.hidden = !situacao.vencida || r === 'progresso';
  if (r === 'mapa') window.__mapa?.camada.pedir(); else if (r === 'progresso' || (e.detail.mudou && r !== 'conectar' && !document.activeElement?.matches('input, select'))) { const y = scrollY; abrir().then(() => scrollTo(0, y)); }
});
const aviso = document.createElement('a'); aviso.className = 'aviso-sinc'; aviso.href = '#/progresso'; aviso.hidden = true; aviso.textContent = 'O progresso parou de sincronizar: a chave do GitHub venceu. Ver como resolver'; aviso.onclick = () => { aviso.hidden = true; }; $('#conteudo').before(aviso);
iniciar();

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
