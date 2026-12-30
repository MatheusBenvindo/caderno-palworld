// Planejador de base: soma as aptidões do grupo e aponta o que ninguém faz.
import { nivelAtual, campoNivel, ligarNivel, carregarAcesso, alcanca } from './nivel.js';
import { basico, estado, conjunto, esc, num, N, $, PAL, PALS, imgPal, escolherPal } from './base.js';
const T = ['EmitFlame', 'Watering', 'Seeding', 'GenerateElectricity', 'Handcraft', 'Collection', 'Deforest', 'Mining', 'ProductMedicine', 'Cool', 'Transport', 'MonsterFarm'];
// Combos: cada letra é uma vaga, na ordem de importância. A maiúscula da função principal vem mais vezes.
export const L = { G: 'Mining', F: 'EmitFlame', E: 'GenerateElectricity', M: 'Handcraft', R: 'Watering', P: 'Seeding', C: 'Collection', D: 'Deforest', X: 'ProductMedicine', I: 'Cool', T: 'Transport', Z: 'MonsterFarm' };
const COMBOS = {
  metais: ['Metais', 'GFTGEGRFPGCTFGG', 'Garimpos de Metais, Carvão e Quartzo com o Forno Elétrico.'],
  exolita: ['Exolita e marganês', 'GFTGEFGRPGCFTGG', 'Garimpos de Exoquartzo e Marganês com o Forno Gigantesco. A Cromita vem de expedição.'],
  comida: ['Comida e fábrica', 'PRCMTFPIECMXRTM', 'Plantações, fogão, geladeira e linhas de produção.'],
  fabrica: ['Armas e esferas', 'MMETMMTEMRPCMTM', 'Linhas de produção: muito trabalho manual e energia.'],
  remedio: ['Remédios', 'XXPCXMTRXPCMTXC', 'Bancada de remédios com a plantação ao lado.'],
  madeira: ['Madeira e pedra', 'DGTRDGTDGRPCDGT', 'Pedreira, área de corte e Triturador, que pede Rega.'],
  rancho: ['Rancho', 'ZZZZTZZTZRPCZTZ', 'Veja em Guias o que cada Pal produz antes de escolher.'],
};
const TRES = () => ['metais', nivelAtual() < 50 ? 'rancho' : 'exolita', 'comida'];
const AJUDA = { Coleta: 'C', 'Trabalho manual': 'M', Rega: 'R', Fazenda: 'Z', 'Gerar energia': 'E', 'Geração de energia': 'E', Plantio: 'P', Transporte: 'T', Garimpo: 'G', 'Acender fogo': 'F', 'Refrigeração': 'I', 'Cortar árvores': 'D', 'Manipulação': 'X' };
export const ajudaEm = p => { const m = /Na base, aumenta em 1 o nível de ([^.]+?) de todos/.exec(p.pd); return m && AJUDA[m[1]]; };
// Preenche várias bases ao mesmo tempo, uma vaga por vez, sem repetir Pal.
function montar(pedidos, pode, usados = new Set()) {
  const r = pedidos.map(() => []), fim = Math.max(...pedidos.map(p => p.max));
  for (let v = 0; v < fim; v++) pedidos.forEach(({ k, max }, b) => {
    if (v >= max) return; const seq = COMBOS[k][1], f = seq[v % seq.length], w = L[f], jaTem = r[b].some(x => ajudaEm(PAL[x.id]) === seq[0]);
    const nota = p => p.w[w] * 10 + (p.not ? 3 : 0) + [...new Set(seq)].reduce((s, y) => s + (p.w[L[y]] || 0) * .5, 0) - p.fome * .3 - (ajudaEm(p) && ajudaEm(p) !== f ? 4 : 0);
    // A segunda vaga da função principal vai para quem dá +1 nela a todos os outros.
    const apoio = !jaTem && v > 0 && f === seq[0] && PALS.find(p => pode(p) && !usados.has(p.id) && ajudaEm(p) === f);
    const p = apoio || PALS.filter(p => p.num && p.w[w] && pode(p) && !usados.has(p.id)).sort((x, y) => nota(y) - nota(x))[0];
    if (p) { usados.add(p.id); r[b].push({ id: p.id, f: apoio ? '+' + f : f }); }
  });
  return r;
}
const papeis = l => { const g = new Map(); l.forEach(x => { const f = x.f.at(-1); g.set(f, [...(g.get(f) || []), x]); }); return `<dl class="papeis">${[...g].map(([f, q]) => `<div><dt>${N.trab[L[f]]}</dt><dd>${q.map(x => `${esc(PAL[x.id].n)} <b>${x.f[0] === '+' ? '+1 para todos' : PAL[x.id].w[L[f]]}</b>`).join(', ')}</dd></div>`).join('')}</dl>`; };

export async function base(tela, args) {
  await basico(); await carregarAcesso(); const B = estado.ler('bases', [{ n: 'Base 1', max: 15, t: [] }]); let k = Math.min(B.length - 1, Math.max(0, +args?.get('i') || 0)), dica = new Map(), soMeus = conjunto('tenho').size > 0, unico = true, aviso = '';
  tela.innerHTML = '<div class="pag"><h1>Montar base</h1><p class="ajuda">Junte os Pals que vão trabalhar e veja o que está coberto. O mesmo Pal pode entrar mais de uma vez. No mundo normal cabem até 15 por base. A segunda base abre no nível 8 da caixa de Pals, a terceira no 15 e a quarta no 25.</p><p class="lin"><a class="botao claro" href="#/farm">Plano de farm com 4 bases</a><a class="botao claro" href="#/atividades">Pals por atividade</a></p>' + campoNivel('Os combos prontos usam só Pals que você já consegue ter neste nível.') + '<div id="b"></div></div>';
  ligarNivel(tela.firstElementChild, () => des());
  const p = $('#b', tela), des = () => {
    const b = B[k], l = b.t.map(i => PAL[i]), falta = T.filter(w => !l.some(x => x.w[w])), noite = l.filter(x => x.not).length, apoio = l.filter(x => /Na base/.test(x.pd));
    p.innerHTML = `<nav class="abas linha" aria-label="Bases">${B.map((x, i) => `<button type="button" data-b="${i}" aria-pressed="${i === k}">${esc(x.n)}</button>`).join('')}<button type="button" data-nova>Nova base</button></nav>
      <div class="campos"><label>Nome<input type="text" id="bn" maxlength="30" value="${esc(b.n)}"></label><label>Limite de Pals<input type="number" id="bm" min="1" max="50" value="${b.max}"></label>${B.length > 1 ? '<button type="button" class="tira" data-apaga>Apagar esta base</button>' : ''}</div>
      <section class="combos"><h2>Combos prontos</h2><p class="lin">${Object.entries(COMBOS).map(([c, [n]]) => `<button type="button" class="tag botaozinho" data-combo="${c}">${n}</button>`).join('')}</p>
        <p class="lin"><label class="op"><input type="checkbox" data-op="meus" ${soMeus ? 'checked' : ''}> Só os Pals que tenho</label><label class="op"><input type="checkbox" data-op="unico" ${unico ? 'checked' : ''}> Não repetir os das outras bases</label></p>
        <p class="lin"><button type="button" class="botao" data-tres>Montar 3 bases de uma vez</button><span class="ajuda">${TRES().map(c => COMBOS[c][0]).join(', ')}.</span></p><p role="status">${aviso}</p></section>
      ${dica.get(b) || ''}
      <div class="mural">${b.t.map((i, n) => `<button type="button" data-x="${n}" title="Tirar ${esc(PAL[i].n)}">${imgPal(i, 64)}<span>${esc(PAL[i].n)}</span></button>`).join('')}${b.t.length < b.max ? '<button type="button" class="soma" data-mais><b>+</b><span>Adicionar</span></button>' : ''}</div><p class="ajuda">${b.t.length} de ${b.max}. Toque num Pal para tirar.</p>
      ${l.length ? `<div class="colunas"><div><h2>Trabalho coberto</h2><ul class="apt">${T.map(w => { const q = l.filter(x => x.w[w]).sort((x, y) => y.w[w] - x.w[w]); return `<li><a href="#/pals?w=${w}">${N.trab[w]}</a><span class="barra" style="--v:${(q[0]?.w[w] || 0) / 8 * 100}%"></span><b title="Maior nível, quantidade">${q.length ? `${q[0].w[w]} (${q.length})` : '0'}</b></li>`; }).join('')}</ul><p class="ajuda">Maior nível no grupo e, entre parênteses, quantos Pals fazem.</p></div>
      <div><h2>Resumo</h2><p>${falta.length ? `Ninguém faz: <b>${falta.map(w => N.trab[w]).join(', ')}</b>.` : 'Todas as aptidões estão cobertas.'}</p><p>Fome somada: <b>${num(l.reduce((s, x) => s + x.fome, 0))}</b>. Noturnos, que seguem à noite: <b>${noite} de ${l.length}</b>.</p>${apoio.length ? `<h2>Ajudam a base toda</h2><ul class="simples">${[...new Set(apoio)].map(x => `<li><b>${esc(x.n)}</b>: ${esc(x.pd.split(/(?<=\.) /).filter(s => /Na base/.test(s)).join(' '))}</li>`).join('')}</ul>` : ''}</div></div>` : ''}`;
    estado.gravar('bases', B);
  };
  const pode = x => soMeus ? conjunto('tenho').has(x.id) : alcanca(x);
  const aplicar = (b, c, l, nome) => { b.t = l.map(x => x.id); if (nome) b.n = COMBOS[c][0]; dica.set(b, l.length ? `<h2>Quem faz o quê</h2><p class="ajuda">${COMBOS[c][2]}</p>${papeis(l)}` : ''); if (l.length < b.max) aviso = `Encontrei ${l.length} Pals para ${b.max} vagas. ${soMeus ? 'Marque mais Pals como “Tenho” ou desligue “Só os Pals que tenho”.' : 'Permita repetir os das outras bases.'}`; };
  p.onclick = async e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset; aviso = ''; if (d.b) k = +d.b; else if (d.combo) { if (B[k].t.length && !confirm(`Trocar os Pals de “${B[k].n}” por este combo?`)) return; const fora = new Set(unico ? B.flatMap((x, i) => i === k ? [] : x.t) : []), l = montar([{ k: d.combo, max: B[k].max }], pode, fora)[0]; aplicar(B[k], d.combo, l, /^Base \d+$/.test(B[k].n) || Object.values(COMBOS).some(c => c[0] === B[k].n)); } else if ('tres' in d) { if (B.some(x => x.t.length) && !confirm('Isto troca todas as bases salvas por três novas. Continuar?')) return; const o = TRES(), r = montar(o.map(c => ({ k: c, max: 15 })), pode); B.splice(0, B.length, ...o.map(() => ({ n: '', max: 15, t: [] }))); o.forEach((c, i) => aplicar(B[i], c, r[i], true)); k = 0; } else if ('nova' in d) { B.push({ n: `Base ${B.length + 1}`, max: 15, t: [] }); k = B.length - 1; } else if ('apaga' in d) { B.splice(k, 1); k = 0; } else if (d.x) { B[k].t.splice(+d.x, 1); dica.delete(B[k]); } else if ('mais' in d) { const i = await escolherPal('Pal para a base'); if (!i) return; B[k].t.push(i); dica.delete(B[k]); } else return; des(); };
  p.onchange = e => { const o = e.target.dataset.op; if (o) { if (o === 'meus') soMeus = e.target.checked; else unico = e.target.checked; return; } if (e.target.id === 'bn') B[k].n = e.target.value.trim() || 'Base'; if (e.target.id === 'bm') B[k].max = Math.min(50, Math.max(1, +e.target.value || 15)); des(); }; des();
}
