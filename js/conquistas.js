// Conquistas da Steam: o que falta, como fazer e o que o caderno já sabe pelo seu progresso.
import { basico, carregar, estado, conjunto, alternar, esc, semAcento, num, $, linkPal, linkItem } from './base.js';
const G = { cap: 'Capturar e criar Pals', len: 'Pals lendários', tor: 'Torres e Árvore do Mundo', chf: 'Chefes, bases e Coliseu', exp: 'Explorar', est: 'Estátuas', bas: 'Base e pesca', ami: 'Lado a Lado: amizades da 1.1' };
const VER = { falta: 'Faltam', feita: 'Feitas', todas: 'Todas' };
// Quanto já foi feito, contando o que foi marcado nas outras páginas.
export function andamento(c) {
  if (!c.auto) return null; const [t, x, y] = c.auto, tenho = conjunto('tenho');
  if (t === 'tenho') return [tenho.size, x]; if (t === 'pesquisa') return [conjunto('pesquisa').size, x]; if (t === 'pal') return [+tenho.has(x), 1];
  return [[...conjunto('achados')].filter(k => k.startsWith(x + ':')).length, y];
}
export const pronta = c => { const a = andamento(c); return conjunto('conquistas').has(c.id) || !!a && a[0] >= a[1]; };
export async function conquistas(tela) {
  await basico(); const C = await carregar('conquistas'); let q = '', ver = estado.ler('conqVer', 'falta'), ordem = estado.ler('conqOrdem', 'grupo');
  tela.innerHTML = `<div class="pag"><h1>Conquistas da Steam</h1><div id="cqt"></div><p class="ajuda">As 84 conquistas, com o jeito de fazer cada uma. As que dependem de Pals, estátuas, notas e pesquisas se marcam sozinhas pelo que você já anotou no caderno. Esta página conta partes da história.</p>
    <div class="filtro cq"><input type="search" placeholder="Nome ou texto" aria-label="Buscar conquista"><div class="abas" role="group" aria-label="Mostrar">${Object.entries(VER).map(([k, n]) => `<button type="button" data-ver="${k}">${n}</button>`).join('')}</div><label>Ordem <select><option value="grupo">Por assunto</option><option value="facil">Mais comuns primeiro</option><option value="rara">Mais raras primeiro</option></select></label></div><div id="cq"></div></div>`;
  const p = tela.firstElementChild; $('select', p).value = ordem;
  const linha = c => { const a = andamento(c), auto = !!a && a[0] >= a[1], ok = pronta(c); return `<li class="${ok ? 'ok' : ''}"><label><input type="checkbox" data-id="${c.id}" ${ok ? 'checked' : ''} ${auto ? 'disabled' : ''}><b>${esc(c.n)}</b></label><div class="dsc"><p><strong>${esc(c.d)}</strong></p><p>${esc(c.c)}</p>${c.ps ? `<ol>${c.ps.map(x => `<li>${esc(x)}</li>`).join('')}</ol>` : ''}${c.pal || c.it || c.ver ? `<p class="lin">${c.pal ? linkPal(c.pal) : ''}${(c.it || []).map(i => linkItem(i)).join('')}${c.ver ? `<a href="#/${c.ver[0]}">${c.ver[1]}</a>` : ''}</p>` : ''}</div><div class="cqn">${a && a[1] > 1 ? `<b>${num(Math.min(a[0], a[1]))} de ${a[1]}</b><span class="barra" style="--v:${Math.min(100, a[0] / a[1] * 100)}%"></span>` : ''}<small>${auto ? 'Marcada pelo seu progresso' : `${num(c.p)}% dos jogadores`}</small></div></li>`; };
  const topo = () => { const n = C.filter(pronta).length; $('#cqt', p).innerHTML = `<p class="grande" role="status">${n} <small>de ${C.length} conquistas${n === C.length ? '. Você fez 100%!' : `, faltam ${C.length - n}`}</small></p><span class="barra" style="--v:${n / C.length * 100}%"></span>`; };
  const des = () => {
    topo(); p.querySelectorAll('[data-ver]').forEach(b => b.setAttribute('aria-pressed', b.dataset.ver === ver)); const t = semAcento(q);
    const l = C.filter(c => (ver === 'todas' || pronta(c) === (ver === 'feita')) && (!t || semAcento([c.n, c.d, c.c, ...(c.ps || [])].join(' ')).includes(t)));
    const lista = x => `<ul class="linhas lab conq">${x.map(linha).join('')}</ul>`;
    $('#cq', p).innerHTML = !l.length ? `<p>${t ? 'Nenhuma conquista com esse texto aqui.' : ver === 'feita' ? 'Nenhuma marcada ainda. Marque as que você já tem na Steam.' : 'Não falta nenhuma.'}</p>` : ordem === 'grupo' ? Object.entries(G).map(([k, n]) => { const x = l.filter(c => c.g === k), td = C.filter(c => c.g === k); return x.length ? `<h2>${n} <small>${td.filter(pronta).length} de ${td.length}</small></h2>${lista(x)}` : ''; }).join('') : lista([...l].sort((a, b) => ordem === 'rara' ? a.p - b.p : b.p - a.p));
  };
  $('input[type=search]', p).oninput = e => { q = e.target.value; des(); };
  $('select', p).onchange = e => { ordem = e.target.value; estado.gravar('conqOrdem', ordem); des(); };
  p.addEventListener('click', e => { const b = e.target.closest('[data-ver]'); if (b) { ver = b.dataset.ver; estado.gravar('conqVer', ver); des(); } });
  // Ao marcar, a linha fica no lugar até a próxima filtragem, para dar tempo de desfazer.
  p.addEventListener('change', e => { const i = e.target.dataset.id; if (!i) return; const li = e.target.closest('li'); li.classList.toggle('ok', alternar('conquistas', i)); topo(); });
  des();
}
