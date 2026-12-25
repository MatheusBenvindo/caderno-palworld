// Laboratório de pesquisa: por onde começar, o que preparar, quanto melhora e o que construir depois.
import { carregar, basico, conjunto, estado, esc, num, N, PALS, linkPal, linkItem } from './base.js';
// Construção liberada por cada pesquisa de desenvolvimento.
export const LIBERA = { Handcraft5: 'ToolBoxV1', Mining5: 'MiningTool', EmitFlame5: 'OlympicCauldron', GenerateEnergy5: 'TransmissionTower', Seeding4: 'FlowerBed', Seeding5: 'Silo', Watering5: 'Fountain', Deforest4: 'Stump', Cool5: 'Snowman', Medicine4: 'Cauldron' };
// [título, por que nesta hora, pesquisas finais, o que fazer depois]. Os requisitos entram sozinhos.
const METAS = [
  ['Construções que aceleram a base', 'Cada uma dá +20% de velocidade na função dela, em troca de uma pesquisa barata. É o melhor começo.', ['Handcraft5', 'Mining5', 'EmitFlame5'], 'Compre a tecnologia, que custa 2 pontos cada, e construa uma por base. A segunda não soma. A caixa vai na Principal, a vagoneta na Metal e nas Minas, a pira em toda base com forno.'],
  ['Expedições mais curtas e mais cheias', 'Toda pesquisa pede Pergaminho Deteriorado, e ele vem das expedições. Melhorar isto cedo paga todas as outras.', ['Mining2_2', 'Deforest2_3', 'Deforest2_2'], 'Deixe sempre um time em expedição longa no Escritório de Expedição por Transmissão, na Principal.'],
  ['Mais lingotes com o mesmo minério', 'Cada fornada passa a ter chance de render um item extra. Vale para todos os lingotes do plano.', ['EmitFlame4_2', 'EmitFlame4_4'], 'Só depois desta comece as filas longas de Metal Pal e Exolita.'],
  ['Mais esferas e munição', 'Chance de sair item extra na Fábrica de Linha de Esferas e na de Armas.', ['Handcraft4', 'Handcraft4_2', 'Handcraft4_4'], 'Faça os lotes grandes de esferas depois desta.'],
  ['Energia que aguenta o forno', 'O Forno Gigantesco e o extrator pedem 3.500 juntos. Aqui o gasto cai e a reserva cresce.', ['GenerateEnergy5', 'GenerateEnergy2', 'GenerateEnergy4_3'], 'Construa a Torre de Transmissão nas Minas, na Principal e na Metal: +20% na geração.'],
  ['Comida para as quatro bases', 'Plantação que cresce antes e rende mais. É o que segura a sanidade.', ['Seeding5', 'Watering5', 'Seeding2_2', 'Watering2_2'], 'Construa o Silo, o Chafariz e o Canteiro de Flores no Rancho. Cada um dá +20% em plantio, rega e coleta.'],
  ['Filhotes mais rápido', 'Mais filhotes por dia são mais marganês no talho e mais tentativas de herança.', ['Cool2_4', 'EmitFlame2_4'], 'Não há confirmação de que a linha do Fogo e a da Refrigeração somem. Faça a da Refrigeração, que custa bem menos trabalho, e confira o tempo do ovo antes da outra.'],
  ['Mais petróleo', 'Até +90% por extrator, sem gastar energia a mais. É melhor que construir o segundo.', ['Mining4_3'], 'Se depois disso ainda faltar óleo, aí sim faça o segundo extrator.'],
  ['Economia de material', 'Vale antes de fabricar armadura, arma e equipamento de Pal do fim do jogo.', ['Handcraft2_6'], 'Segure as peças mais caras até terminar esta.'],
  ['Velocidade máxima', 'Os últimos níveis pedem muito trabalho para os mesmos +10%. Faça só nas funções que você mais usa.', ['Mining1_6', 'EmitFlame1_6', 'Handcraft1_6', 'GenerateEnergy1_6'], ''],
  ['Fortalecer os Pals da base', 'São +2% de ataque ou defesa por vez, e só para quem está na base. Deixe para o fim.', ['Mining3_5', 'EmitFlame3_5', 'Handcraft3_5'], ''],
];
const efeito = x => LIBERA[x.id] ? 'Libera construção' : `${x.e} ${x.v > 0 ? '+' : ''}${num(x.v)}%`;
const abas = q => `<nav class="abas linha" aria-label="Pesquisa">${[['', 'O que pesquisar'], ['ganhos', 'Quanto melhora'], ['todas', 'Todas as 168']].map(([k, n]) => `<a href="#/pesquisa${k ? '/' + k : ''}" ${q === k ? 'aria-current="page"' : ''}>${n}</a>`).join('')}</nav>`;
const mats = l => { const o = {}; l.forEach(x => x.m.forEach(([i, q]) => o[i] = (o[i] || 0) + q)); return Object.entries(o).map(([i, q]) => linkItem(i, `<b>${num(q)}</b>`)).join(''); };
const linha = (x, feito) => `<li><label><input type="checkbox" data-id="${x.id}" ${feito.has(x.id) ? 'checked' : ''}><b>${esc(x.n)}</b></label><span>${efeito(x)}</span><span class="fluxo">${mats([x])}</span></li>`;

export async function pesquisa(tela, args, qual) {
  const q = ['ganhos', 'todas'].includes(qual) ? qual : '';
  await basico(); const [P, C] = await Promise.all([carregar('pesquisa'), carregar('construcoes')]), feito = conjunto('pesquisa'), tenho = conjunto('tenho');
  const X = new Map(P.map(x => [x.id, x])), O = new Map(C.map(o => [o.id, o])), cs = [...new Set(P.map(x => x.c))], obra = id => { const o = O.get(id); return `<div class="obra-lab"><img src="img/obra/${o.ic}.webp" width="48" height="48" alt=""><div><b>${esc(o.n)}</b> <small>nível ${o.l}</small><div class="fluxo">${o.m.map(([i, n]) => linkItem(i, `<b>${n}</b>`)).join('')}</div></div></div>`; };
  const melhores = c => PALS.filter(p => p.w[c] && p.num && (!tenho.size || tenho.has(p.id))).sort((a, b) => b.w[c] - a.w[c] || Object.keys(a.w).length - Object.keys(b.w).length).slice(0, 2);
  const visto = new Set(), metas = METAS.map(m => { const l = [], puxa = id => { if (visto.has(id)) return; const x = X.get(id); if (x.r) puxa(x.r); visto.add(id); l.push(x); }; m[2].forEach(puxa); return { t: m[0], pq: m[1], d: m[3], l }; });
  const p = document.createElement('div'); p.className = 'pag'; tela.replaceChildren(p); const abertas = new Set(); let primeira = true;
  const perg = l => l.reduce((s, x) => s + x.m.filter(m => m[0] === 'AncientParts3').reduce((a, m) => a + m[1], 0), 0);
  const desenha = () => {
    const falta = P.filter(x => !feito.has(x.id)), n = perg(falta);
    let h = `<h1>Laboratório de pesquisa</h1>${abas(q)}`;
    if (!q) {
      const prox = metas.findIndex(m => m.l.some(x => !feito.has(x.id))); if (primeira && prox >= 0) abertas.add(prox);
      h += `<p class="ajuda">Cada pesquisa pronta melhora todas as suas bases para sempre. Marque as que já fez e a lista mostra a próxima e o que juntar.</p>
      <dl class="fatos"><div><dt>Feitas</dt><dd>${feito.size} de ${P.length}</dd></div><div><dt>Pergaminhos que faltam</dt><dd>${num(n)}</dd></div><div><dt>Expedições longas</dt><dd>${n ? `cerca de ${num(Math.ceil(n / 27.5))}` : 'nenhuma'}</dd></div></dl>
      <h2>Prepare antes de começar</h2><ol class="passos ordem"><li><b>Construa o laboratório</b><span>Na Principal, onde estão os lingotes e as peças. Nível 19.</span></li><li><b>Fixe um Pal nele</b><span>Ele precisa ter a mesma aptidão da pesquisa: Garimpo pede um Pal de Garimpo. Sem fixar, ele larga o laboratório por qualquer outro serviço.</span></li><li><b>Desligue o resto</b><span>Deixe ligada só a aptidão da pesquisa. Quanto maior o nível dela, mais rápido anda.</span></li><li><b>Junte pergaminhos</b><span>Qualquer expedição longa traz de 25 a 30. As curtas trazem de 5 a 25, conforme a região.</span></li><li><b>Faça uma linha por vez</b><span>Só uma pesquisa anda de cada vez, e trocar de função obriga a trocar o Pal. Comece pelos Segredos de Pesquisa se for fazer a linha inteira: são +10% de velocidade cada.</span></li></ol>${obra('Lab')}
      <h2>Quem colocar no laboratório</h2><p class="ajuda">${tenho.size ? 'Os melhores que você tem' : 'Os melhores do jogo'} para cada função.</p><ul class="quem-lab">${cs.map(c => `<li><b>${N.trab[c]}</b>${melhores(c).map(z => linkPal(z.id, `<small>nível ${z.w[c]}</small>`)).join('')}</li>`).join('')}</ul>
      <h2>A ordem que vale mais a pena</h2><p class="ajuda">Pensada para o <a href="#/farm">Plano de farm</a>. Os requisitos de cada etapa já estão dentro dela.</p>
      ${metas.map((m, i) => { const r = m.l.filter(x => !feito.has(x.id)), ls = m.l.filter(x => LIBERA[x.id]), g = {}; m.l.forEach(x => { if (x.v) { const k = x.e === 'Velocidade de trabalho' ? `Velocidade de ${N.trab[x.c].toLowerCase()}` : x.e === 'Velocidade de pesquisa' ? `Pesquisa de ${N.trab[x.c].toLowerCase()}` : x.e; g[k] = (g[k] || 0) + x.v; } });
        return `<details class="meta-lab" data-i="${i}" ${abertas.has(i) ? 'open' : ''}><summary><b class="n">${i + 1}</b><span><b>${m.t}</b><small>${r.length ? `${m.l.length - r.length} de ${m.l.length} pesquisas${i === prox ? ', é a sua próxima etapa' : ''}` : 'Etapa pronta'}</small></span></summary><div><p>${m.pq}</p>
        <h3>Quanto melhora</h3><ul class="ganhos">${ls.map(x => `<li><b>+20%</b>${esc(O.get(LIBERA[x.id]).n)}</li>`).join('')}${Object.entries(g).map(([k, v]) => `<li><b>${v > 0 ? '+' : ''}${num(v)}%</b>${k}</li>`).join('')}</ul>
        ${r.length ? `<h3>O que juntar</h3><div class="falta">${mats(r)}</div>` : ''}<h3>As pesquisas, em ordem</h3><ul class="linhas lab">${m.l.map(x => linha(x, feito)).join('')}</ul>
        ${ls.length || m.d ? `<h3>Depois de pesquisar</h3>${m.d ? `<p>${m.d}</p>` : ''}<div class="obras-lab">${ls.map(x => obra(LIBERA[x.id])).join('')}</div>` : ''}</div></details>`; }).join('')}
      <h2>E o Emissor de Ondas Beta?</h2><p>Ele não depende de pesquisa. Dá +10% de velocidade em todas as funções da base. Faça um em cada base.</p>${obra('WorkSpeedIncrease1')}`;
    } else if (q === 'ganhos') {
      const s = (c, e, so) => P.filter(x => x.c === c && x.e === e && (!so || feito.has(x.id))).reduce((a, x) => a + x.v, 0), com = c => Object.keys(LIBERA).filter(k => X.get(k).c === c);
      const outros = [...new Set(P.map(x => x.e))].filter(e => !/^Velocidade de (trabalho|pesquisa)$|^Libera/.test(e)), sin = v => `${v > 0 ? '+' : ''}${num(v)}%`;
      h += `<p class="ajuda">Hoje conta o que você marcou. No máximo é com todas as pesquisas daquela função prontas.</p><h2>Velocidade de trabalho</h2><div class="rola"><table class="empilha"><thead><tr><th>Função</th><th>Hoje</th><th>No máximo</th><th>Construção que libera</th></tr></thead><tbody>${cs.map(c => `<tr><th>${N.trab[c]}</th><td data-r="Hoje"><b>${sin(s(c, 'Velocidade de trabalho', 1))}</b></td><td data-r="No máximo"><b>${sin(s(c, 'Velocidade de trabalho'))}</b></td><td class="todo" data-r="Libera">${com(c).map(k => `${esc(O.get(LIBERA[k]).n)}, +20%${LIBERA[k] === 'FlowerBed' ? ' em coleta' : ''} ${feito.has(k) ? '(liberada)' : ''}`).join('<br>')}</td></tr>`).join('')}</tbody></table></div>
      <p>Na prática: com a velocidade no máximo, o que levava 10 minutos leva cerca de ${num(Math.round(100 / 1.45) / 10)}. A construção acelera por cima disso, só na base onde está.</p>
      <h2>Outros ganhos</h2><div class="rola"><table class="empilha"><thead><tr><th>Efeito</th><th>Hoje</th><th>No máximo</th><th>Onde pesquisar</th></tr></thead><tbody>${outros.map(e => /Pals da base/.test(e) ? `<tr><th>${e}</th><td data-r="Hoje"><b>${sin(cs.reduce((a, c) => a + s(c, e, 1), 0))}</b></td><td data-r="No máximo"><b>${sin(cs.reduce((a, c) => a + s(c, e), 0))}</b></td><td class="todo" data-r="Em">Todas as funções, 2% por vez</td></tr>` : cs.filter(c => P.some(x => x.c === c && x.e === e)).map(c => `<tr><th>${e}</th><td data-r="Hoje"><b>${sin(s(c, e, 1))}</b></td><td data-r="No máximo"><b>${sin(s(c, e))}</b></td><td class="todo" data-r="Em">${N.trab[c]}</td></tr>`).join('')).join('')}</tbody></table></div>
      <p class="ajuda">Consumo de materiais e chance de item extra valem por tipo de produto, não para tudo ao mesmo tempo. Veja o nome de cada uma em <a href="#/pesquisa/todas">Todas as 168</a>.</p>`;
    } else h += `<p class="ajuda">Marque o que já pesquisou. O total de cada função soma só o que falta.</p>${cs.map(c => { const l = P.filter(x => x.c === c), r = l.filter(x => !feito.has(x.id)); return `<section class="lab"><h2>${N.trab[c]}</h2><p class="falta">${r.length ? `<span>Falta juntar</span>${mats(r)}` : 'Tudo pesquisado.'}</p><ul class="linhas lab">${l.map(x => linha(x, feito)).join('')}</ul></section>`; }).join('')}`;
    p.innerHTML = h; primeira = false;
  };
  p.addEventListener('toggle', e => { const i = +e.target.dataset?.i; if (e.target.matches?.('.meta-lab')) e.target.open ? abertas.add(i) : abertas.delete(i); }, true);
  p.addEventListener('change', e => { const i = e.target.dataset.id; if (!i) return; feito.has(i) ? feito.delete(i) : feito.add(i); estado.gravar('pesquisa', [...feito]); const y = scrollY; desenha(); scrollTo(0, y); p.querySelector(`[data-id="${i}"]`)?.focus({ preventScroll: true }); });
  desenha();
}
