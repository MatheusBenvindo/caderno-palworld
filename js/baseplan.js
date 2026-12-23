// Planejador de base: soma as aptidões do grupo e aponta o que ninguém faz.
import { basico, estado, esc, num, N, $, PAL, imgPal, escolherPal } from './base.js';
const T = ['EmitFlame', 'Watering', 'Seeding', 'GenerateElectricity', 'Handcraft', 'Collection', 'Deforest', 'Mining', 'ProductMedicine', 'Cool', 'Transport', 'MonsterFarm'];
export async function base(tela) {
  await basico(); const B = estado.ler('bases', [{ n: 'Base 1', max: 15, t: [] }]); let k = 0;
  tela.innerHTML = '<div class="pag"><h1>Montar base</h1><p class="ajuda">Junte os Pals que vão trabalhar e veja o que está coberto. O mesmo Pal pode entrar mais de uma vez. O limite padrão é 15 e muda com o mundo e o nível da base.</p><div id="b"></div></div>';
  const p = $('#b', tela), des = () => {
    const b = B[k], l = b.t.map(i => PAL[i]), falta = T.filter(w => !l.some(x => x.w[w])), noite = l.filter(x => x.not).length, apoio = l.filter(x => /Na base/.test(x.pd));
    p.innerHTML = `<nav class="abas linha" aria-label="Bases">${B.map((x, i) => `<button type="button" data-b="${i}" aria-pressed="${i === k}">${esc(x.n)}</button>`).join('')}<button type="button" data-nova>Nova base</button></nav>
      <div class="campos"><label>Nome<input type="text" id="bn" maxlength="30" value="${esc(b.n)}"></label><label>Limite de Pals<input type="number" id="bm" min="1" max="50" value="${b.max}"></label>${B.length > 1 ? '<button type="button" class="tira" data-apaga>Apagar esta base</button>' : ''}</div>
      <div class="mural">${b.t.map((i, n) => `<button type="button" data-x="${n}" title="Tirar ${esc(PAL[i].n)}">${imgPal(i, 64)}<span>${esc(PAL[i].n)}</span></button>`).join('')}${b.t.length < b.max ? '<button type="button" class="soma" data-mais><b>+</b><span>Adicionar</span></button>' : ''}</div><p class="ajuda">${b.t.length} de ${b.max}. Toque num Pal para tirar.</p>
      ${l.length ? `<div class="colunas"><div><h2>Trabalho coberto</h2><ul class="apt">${T.map(w => { const q = l.filter(x => x.w[w]).sort((x, y) => y.w[w] - x.w[w]); return `<li><a href="#/pals?w=${w}">${N.trab[w]}</a><span class="barra" style="--v:${(q[0]?.w[w] || 0) / 8 * 100}%"></span><b title="Maior nível, quantidade">${q.length ? `${q[0].w[w]} (${q.length})` : '0'}</b></li>`; }).join('')}</ul><p class="ajuda">Maior nível no grupo e, entre parênteses, quantos Pals fazem.</p></div>
      <div><h2>Resumo</h2><p>${falta.length ? `Ninguém faz: <b>${falta.map(w => N.trab[w]).join(', ')}</b>.` : 'Todas as aptidões estão cobertas.'}</p><p>Fome somada: <b>${num(l.reduce((s, x) => s + x.fome, 0))}</b>. Noturnos, que seguem à noite: <b>${noite} de ${l.length}</b>.</p>${apoio.length ? `<h2>Ajudam a base toda</h2><ul class="simples">${[...new Set(apoio)].map(x => `<li><b>${esc(x.n)}</b>: ${esc(x.pd.split(/(?<=\.) /).filter(s => /Na base/.test(s)).join(' '))}</li>`).join('')}</ul>` : ''}</div></div>` : ''}`;
    estado.gravar('bases', B);
  };
  p.onclick = async e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if (d.b) k = +d.b; else if ('nova' in d) { B.push({ n: `Base ${B.length + 1}`, max: 15, t: [] }); k = B.length - 1; } else if ('apaga' in d) { B.splice(k, 1); k = 0; } else if (d.x) B[k].t.splice(+d.x, 1); else if ('mais' in d) { const i = await escolherPal('Pal para a base'); if (!i) return; B[k].t.push(i); } des(); };
  p.onchange = e => { if (e.target.id === 'bn') B[k].n = e.target.value.trim() || 'Base'; if (e.target.id === 'bm') B[k].max = Math.min(50, Math.max(1, +e.target.value || 15)); des(); }; des();
}
