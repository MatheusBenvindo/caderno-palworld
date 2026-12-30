// Plano de farm: onde pôr cada base, o que construir em cada nível, quem trabalha e como o material anda.
import { LIBERA } from './pesquisa.js';
import { nivelAtual, resolver, painel, mudarNivel, mudarTec, carregarAcesso, comoTer, acesso } from './nivel.js';
import { carregarPassivas, nomes, barras, doPosto, FUNCAO } from './passivas.js';
import { FASES, ETAPAS, fase, nomeBase, listaDe, manda, basesAgora, proximas } from './planos.js';
import { ligado, baus, postos, sanidade, raides } from './farmabas.js';
import { carregar, basico, estado, conjunto, alternar, esc, num, $, PALS, ITEM, imgPal, linkPal, linkItem } from './base.js';
const S = 1448800 / 8192, RAIO = 3500 / S;
const noMapa = (x, y) => [(x * 459 + 157935 + 724400) / S, 8192 - (y * 459 - 123930 + 1099400) / S], ll = ([x, y]) => [-y / 16, x / 16];
const VG = 'Vários guias', UG = 'Um guia', MP = 'Mapa da wiki';
const PONTOS = [
  ['base', -77, -310, 'Principal', 'Faixa plana e larga ao sul da Floresta das Borboletas Coloridas. Andando até -75, -318, o círculo pega 10 minérios.', VG],
  ['base', 191, -40, 'Metal', 'Pico com minério e carvão lado a lado. É inclinado: leve pedra para fundações.', VG],
  ['base', -646, 270, 'Minas', 'Sakurajima, a ilha das cerejeiras. Dois campos de petróleo num platô com partes desniveladas. Inimigos perto do nível 50.', VG],
  ['base', 224, -486, 'Rancho', 'Área inicial, calma, com cinco veios de Palúdio no círculo. O rio passa ao lado.', VG],
  ['op', -249, -459, 'Metal', 'O ponto mais completo: minério, carvão, enxofre e quartzo no mesmo círculo. Veja o relevo antes.', MP],
  ['op', 266, -221, 'Metal', 'Minério e carvão empatados, a 60 metros da viagem rápida Costa Oculta do Panda da Grama.', MP],
  ['op', 36, -48, 'Metal e quartzo', 'Minério e quartzo juntos, o que o Metal Pal pede.', MP],
  ['op', 156, -396, 'Metal', 'Morro pequeno, com pouco espaço.', VG],
  ['op', -198, -702, 'Principal ou Rancho', 'Campo aberto muito grande.', UG],
  ['op', 407, -320, 'Principal ou Rancho', 'Bastante espaço plano.', UG],
  ['op', 395, -466, 'Petróleo', 'Ilha Solitária Ensolarada, a 42 metros da viagem rápida. Seis campos por perto e inimigos abaixo do nível 10.', VG],
  ['op', 900, 198, 'Petróleo', 'Oásis no deserto, a 66 metros da viagem rápida. Quente.', VG],
  ['op', -744, -442, 'Enxofre', 'Muito quente, com lava e pouco espaço.', VG],
  ['op', 293, -99, 'Enxofre e quartzo', 'Os dois no mesmo círculo, em terra firme e longe da lava.', MP],
  ['op', -212, 250, 'Quartzo puro', 'Muito frio e irregular.', VG],
  ['col', -1062, -1426, 'Exoquartzo', 'Três veios juntos. Pegue 100 para construir o garimpo.', VG],
  ['col', -912, -1318, 'Cromita', 'Caverna com 4 depósitos e sem chefe. Leve Smokie ou Detector de Metais.', VG],
  ['col', -1038, -1196, 'Cromita', 'Túnel longo, com 4 depósitos.', VG],
  ['col', -1203, -1386, 'Cromita', 'Caverna no sudoeste, com 4 depósitos.', VG],
  ['col', -1209, -1104, 'Cromita', 'Caverna no oeste, com 4 depósitos.', VG],
  ['col', -962, -979, 'Cromita', 'Ao lado da viagem rápida Mina do Dragão-Escudo, com 4 depósitos.', VG],
  ['col', -733, -1029, 'Cromita', 'Caverna no leste, com 4 depósitos.', VG],
  ['col', 139, 640, 'Marganês', 'Whalaska dos níveis 50 a 60, que derruba de 2 a 3 cada. Capture um casal aqui.', VG],
];
const CAM = { base: 'Bases', op: 'Outros lugares', col: 'Coleta' };
const REC = { minerio: ['minério', 'minérios'], carvao: ['carvão', 'carvões'], quartzo: ['quartzo', 'quartzos'], enxofre: ['enxofre', 'enxofres'], paludio: ['veio de Palúdio', 'veios de Palúdio'], petroleo: ['campo de petróleo', 'campos de petróleo'], hexolita: ['Exoquartzo', 'Exoquartzos'], cromita: ['cromita', 'cromitas'] };
// Farms: [item, onde, passos, sem fila]
const DESDE = { IronIngot: 34, StealIngot: 44, StainlessSteel: 58, ManganeseIngot: 58, CrudeOil: 50, Quartz: 52, Cake: 17, Salad: 25 };
const FARMS = [
  ['IronIngot', 'Metal', ['Os Pals de Garimpo tiram o minério do garimpo e dos veios.', 'Deixe uma fila longa no melhor forno que você tiver.', 'Mande só o lingote para o Baú de Guilda.']],
  ['StealIngot', 'Metal', ['Minério e quartzo saem da própria base. O Palúdio chega do Rancho pelo Baú de Guilda.', 'Ponha uma fila longa no forno.']],
  ['Pal_crystal_S', 'Rancho', ['Ajuste a Caixa de Pal até o círculo pegar os veios azuis.', 'Deixe um Pal com Garimpo e Transporte ligados, sem fixar. Ele quebra os veios, então não gasta pedra.', 'Reserva na Metal: a pedra da Pedreira vai para o Triturador, que precisa de fila.'], 1],
  ['StainlessSteel', 'Minas', ['Junte 100 Exoquartzos em -1062, -1426 e construa o garimpo.', 'Busque Cromita nas cavernas ou na expedição de 1 hora em Feybreak, que traz de 30 a 50.', 'Ponha a cromita no Baú de Guilda e funda no Forno Gigantesco, ali mesmo.']],
  ['ManganeseIngot', 'Rancho e Minas', ['Capture um casal de Whalaska em 139, 640 e ponha para reproduzir, com bolo.', 'Quando os ovos chocarem, passe os filhotes no talho, que fica ao lado.', 'Com 100 minérios, construa o Garimpo de Marganês nas Minas.', 'A expedição de 1 hora em Sunreach também traz de 30 a 50.']],
  ['CrudeOil', 'Minas', ['Ponha o extrator em cima do campo e reserve 2.000 de energia para ele.', 'Sem campo por perto, use o de Alta Pressão, do nível 51. Funciona em qualquer chão livre na mesma velocidade, mas gasta 3.000.'], 1],
  ['Quartz', 'Metal', ['Leve 100 quartzos para construir o garimpo.', 'Deixe um Pal de Garimpo fixo nele. Enxofre é igual, nas Minas.'], 1],
  ['Cake', 'Rancho', ['O trigo vai para a Moenda e vira farinha.', 'Leite, ovo e mel saem do rancho sozinhos.', 'Faça o bolo na Panela e guarde na caixa da Fazenda de Acasalamento.']],
  ['Salad', 'Rancho', ['As frutinhas abastecem a ração de cada base sozinhas.', 'Leve salada para completar as caixas quando visitar.']],
];
// Passo a passo de cada fase: [de, até, título, texto]
const ORDEM = [
  [1, 14, 'Madeira, pedra e frutinha', 'Ponha a caixa de Pals no círculo com veios de Palúdio e capture dois de cada Pal que aparecer.'],
  [1, 14, 'Cama, ração e baú', 'Uma cama por Pal. Sem isso a produção para à noite.'],
  [1, 14, 'Pedreira e Madeireira', 'No nível 7 a base passa a juntar madeira e pedra sozinha.'],
  [1, 14, 'Forno', 'No nível 10. O lingote abre bancada, armas e selas.'],
  [1, 14, 'Bancadas e esferas', 'Só agora vale fabricar em quantidade, porque o material já chega sozinho.'],
  [15, 29, 'Metal', 'Monte a segunda base em cima de minério e carvão. É ela que segura o ritmo daqui para a frente.'],
  [15, 29, 'Comida e criação', 'Trigo, leite, ovo e mel na primeira base. No nível 19 abre a Fazenda de Acasalamento.'],
  [15, 29, 'Laboratório', 'Também no nível 19. Os bônus valem para todas as bases, então comece cedo.'],
  [15, 29, 'Energia e linhas', 'Gerador no nível 26, linhas de produção a partir do 27.'],
  [30, 49, 'Metal', 'Troque o garimpo e o forno pelas versões melhores antes de mexer no resto.'],
  [30, 49, 'Rancho', 'A primeira base vira o Rancho: fica com comida, bolo, filhotes e Palúdio.'],
  [30, 49, 'Principal', 'Por último, a fábrica. Leve as bancadas para lá e deixe as outras duas só produzindo.'],
  [30, 49, 'Baú de Guilda', 'No nível 41. Até lá, leve os lingotes e a comida você mesmo.'],
  [50, 80, 'Metal', 'Libera lingote e Metal Pal, que quase tudo pede.'],
  [50, 80, 'Rancho', 'Comida, bolo e Palúdio sem fila. Comece a criar os Pals que mais se repetem.'],
  [50, 80, 'Viagem a Feybreak', 'Junte 100 Exoquartzos e passe numa caverna de cromita. Leve também 100 quartzos para a Metal e 100 enxofres para as Minas.'],
  [50, 80, 'Minas', 'Os garimpos primeiro, depois a energia, o forno e o petróleo.'],
  [56, 80, 'Marganês', 'Capture o casal de Whalaska, ligue o talho no Rancho e junte 100 minérios para o garimpo.'],
  [50, 80, 'Principal', 'Por último. Com as três abastecendo, monte as linhas e deixe as filas longas.'],
  [66, 80, 'Civilização Antiga', 'Primeiro o Forno, nível 66. Ele faz os lingotes da Bancada, nível 67, que substitui as linhas da Principal. Depois a Cozinha, nível 70.'],
  [75, 80, 'Os últimos', 'Gerador no 75, Reprodutor no 76, Dispositivo de Plantio e Gerador de Materiais no 78. Desmonte o que cada um substitui.'],
];
// Com o Gerador de Materiais, Metal e Minas são a mesma base.
const ORDEM_FIM = [
  ['Energia em dobro', 'A Materiais pede uns 10.400. Faça dois geradores elétricos da Civilização Antiga na base das Minas, em Sakurajima, e fixe três Orserk neles.'],
  ['Marganês, carvão e Exoquartzo', 'Os três geradores da Materiais. Comece pelo marganês: o garimpo dele só aceita um Pal.'],
  ['Segundo forno', 'Com um gerador para cada material, o minério chega antes de o forno dar conta. Sem o segundo forno, uma base não rende o que duas rendiam.'],
  ['Feche a Metal', 'Só depois que todos os lingotes estiverem saindo da Materiais. A vaga fica livre: para dobrar a produção de lingotes, repita nela a base Materiais.'],
  ['Principal', 'Cinco geradores: quartzo, Soralite, cromita, enxofre e madeira. Os três primeiros vão para o forno pelo Baú de Guilda.'],
  ['Rancho', 'Dois geradores: Palúdio, que sai direto e não gasta pedra, e pedra para cimento e construções. O talho sai: marganês agora vem do gerador.'],
];
const FARMS_FIM = {
  IronIngot: ['O minério sai do Garimpo de Metais e o carvão, do gerador dele.', 'Ponha uma fila longa no Forno da Civilização Antiga.'],
  StealIngot: ['O quartzo chega da Principal e o Palúdio, do Rancho, os dois pelo Baú de Guilda.', 'Use o forno que não está em marganês nem Exolita.'],
  StainlessSteel: ['O Exoquartzo sai dali mesmo. A cromita vem do gerador da Principal, pelo Baú de Guilda. Não precisa mais buscar em caverna.', 'Alterne com o marganês no mesmo forno.'],
  ManganeseIngot: ['Marganês e carvão têm um gerador cada.', 'O talho de Whalaska deixa de ser necessário para isso.'],
  Pal_crystal_S: ['Deixe um Gerador de Materiais só em Palúdio. Ele sai direto, sem pedra, sem Triturador e sem veio.', 'É o material mais rápido de todos: um Pal abastece as três bases com folga.'],
  Quartz: ['Tem um gerador só para ele, na Principal. Não precisa levar os 100 do garimpo.'],
};
let mini; export const sairDoFarm = () => { mini?.remove(); mini = null; };

const LIB = new Map(Object.entries(LIBERA).map(([k, v]) => [v, k]));
const ABAS = [['', 'As bases'], ['baus', 'Baús'], ['postos', 'Pals e postos'], ['sanidade', 'Sanidade'], ['raides', 'Invocações']];
// Folga: quanto do tempo de um Pal cada material pede com os dois fornos sem parar. Conta feita com o trabalho por item do jogo.
const AVALIA = `<h2>O que segura a produção</h2><p><b>É a fundição.</b> Nos lingotes avançados, os dois fornos demoram mais que toda a mineração. Por isso as vagas de Pal foram primeiro para os fornos, e cada material ficou com um gerador só.</p><div class="rola"><table class="empilha"><thead><tr><th>Material</th><th>Sai de</th><th>Vira</th><th>Vai no Baú de Guilda</th><th>Folga</th></tr></thead><tbody>${[
  ['CopperOre', 'Materiais, no garimpo', 'Quase todo lingote', 'Não', 'Nenhuma: faça estoque antes de uma fila longa de Metal Pal'], ['Quartz', 'Principal', 'Metal Pal e Soralite', 'Sim', 'Pouca, só com Metal Pal'], ['Coal', 'Materiais', 'Refinado e marganês', 'Sim, a sobra', 'Boa'], ['ManganeseOre', 'Materiais', 'Lingote de Marganês', 'Não', 'Boa'], ['SkyIslandOre', 'Principal', 'Lingote de Soralite e Paloxita', 'Sim', 'Boa'], ['RainbowCrystal', 'Materiais', 'Exolita', 'Não', 'Muita'], ['Chromium', 'Principal', 'Exolita', 'Sim', 'Muita'], ['Pal_crystal_S', 'Rancho', 'Metal Pal e esferas', 'Sim', 'Muita'], ['Stone', 'Rancho', 'Cimento e construções', 'Sim', 'Muita'], ['Sulfur', 'Principal', 'Polímero e pólvora', 'Não', 'Muita'], ['Wood', 'Principal', 'Carvão vegetal e construções', 'Não', 'Muita']
].map(([i, de, vira, g, f]) => `<tr><th>@${i}@</th><td data-r="Sai de">${de}</td><td data-r="Vira">${vira}</td><td data-r="Baú de Guilda">${g}</td><td class="todo" data-r="Folga">${f}</td></tr>`).join('')}</tbody></table></div><ul class="simples"><li>Quer mais lingote? Repita a base Materiais na quarta vaga. São mais dois fornos.</li><li>Paloxita não sai do gerador. O minério dela só vem da Árvore do Mundo.</li><li>Para cruzar Pals no Rancho, troque o Pal da pedra pelo casal. Pedra acumula rápido.</li></ul>`;
// Os Pals da base juntos por conjunto de passivas, para não repetir a mesma lista em cada linha.
const passivasBase = (ps, por) => { const g = new Map(); ps.forEach(([, nome, , on]) => { const p = por.get(nome), f = doPosto(on), k = nomes(p, f).join(', '); if (!g.has(k)) g.set(k, { f, p, l: new Set() }); g.get(k).l.add(nome); }); return `<h3>Passivas para esta equipe</h3><ul class="pas-base">${[...g].map(([, { f, p, l }]) => `<li><b>${[...l].join(', ')}</b> <small>${FUNCAO[f][0].toLowerCase()}</small>${barras(p, f)}</li>`).join('')}</ul>`; };
export async function farm(tela, args, qual) {
  const nav = `<nav class="abas linha" aria-label="Plano de farm">${ABAS.map(([k, n]) => `<a href="#/farm${k ? '/' + k : ''}" ${(ABAS.some(a => a[0] === qual) ? qual : '') === k ? 'aria-current="page"' : ''}>${n}</a>`).join('')}</nav>`;
  if (qual && ABAS.some(a => a[0] === qual)) { await basico(); await carregarAcesso(); const B = basesAgora(new Map((await carregar('construcoes')).map(o => [o.id, o]))), h = qual === 'baus' ? baus(B) : qual === 'postos' ? postos(B) : qual === 'sanidade' ? sanidade(B) : await raides(); tela.innerHTML = `<div class="pag"><h1>Plano de farm</h1>${nav}${qual === 'raides' ? '' : `<p class="ajuda">Para o nível ${nivelAtual()}: ${fase().t.toLowerCase()}. <a href="#/farm">Mudar o nível</a></p>`}${h}</div>`; return; }
  await basico(); await Promise.all([carregarAcesso(), carregarPassivas()]); const [C, O] = await Promise.all([carregar('mapa'), carregar('construcoes')]), ob = new Map(O.map(o => [o.id, o])), por = new Map(PALS.map(p => [p.n, p])), tenho = conjunto('tenho'), feito = conjunto('farm');
  let BASES = basesAgora(ob), b = Math.max(0, BASES.findIndex(x => x.k.toLowerCase() === qual)), sel = PONTOS.findIndex(q => q[0] === 'base' && q[3] === BASES[0].k); const liga = { base: 1, op: 1, col: 1 };
  const noRaio = ([, x, y]) => { const [a, c] = noMapa(x, y); return Object.entries(REC).map(([k, n]) => { const l = C[k].p.filter(v => (v[0] - a) ** 2 + (v[1] - c) ** 2 <= RAIO * RAIO), g = l.filter(v => v[2] === 'Grupo de veios').length, s = l.length - g; return [g && `${g} ${g > 1 ? 'grupos' : 'grupo'} de ${n[0]}`, s && `${s} ${n[+(s > 1)]}`].filter(Boolean).join(' e '); }).filter(Boolean); };
  tela.innerHTML = `<div class="pag"><div class="titulo"><h1>Plano de farm</h1><button type="button" class="botao claro" id="lv">Levar para Montar base</button></div><p class="ajuda">Quantas bases ter, o que construir e quem trabalha, conforme o seu nível. A regra é uma só: primeiro se produz o material, depois se fabrica.</p>${nav}<section id="pn" aria-label="Seu nível"></section><section id="fs" aria-live="polite"></section>
    <section class="onde"><div class="mapinha" id="mini" role="application" aria-label="Mapa das bases"></div><div class="cartao" id="ct" aria-live="polite"></div></section>
    <p class="lin camadas">${Object.entries(CAM).map(([k, n]) => `<label class="op"><input type="checkbox" data-cam="${k}" checked><i class="pino ${k}"></i>${n}</label>`).join('')}</p>
    <h2>Por onde começar</h2><ol class="passos ordem" id="or"></ol>
    <h2 id="cada">O que vai em cada base</h2><div id="bs"></div>
    <div id="rd"></div>
    <h2>Como cada material anda</h2><div class="farms" id="fm"></div>
    <h2>Pals para juntar</h2><p class="ajuda">Os que o plano usa neste nível, do mais repetido ao menos. <a href="#/fortalecer">Veja quais vale levar ao máximo</a>.</p><ul class="tab juntar" id="jt"></ul>
    <h2>Confira no jogo</h2><ul class="simples"><li>As coordenadas são aproximadas. Mova a prévia da Caixa de Pal até o círculo pegar chão plano e os veios que você quer.</li><li>O que está “no círculo” vem dos veios de superfície do mapa desta wiki, num raio de 35 metros. O mapa não mostra o relevo.</li><li>A divisão dos Pals é uma sugestão. O nível de cada um é o da natureza ou de um cruzamento simples. Com cruzamentos em cadeia dá para ter vários antes.</li></ul></div>`;
  const p = tela.firstElementChild;
  mini = L.map('mini', { crs: L.CRS.Simple, minZoom: 0, maxZoom: 5, zoomSnap: .5, attributionControl: false, scrollWheelZoom: false, zoomControl: false, maxBounds: [[-560, -50], [50, 560]] }); L.control.zoom({ position: 'bottomleft', zoomInTitle: 'Aproximar', zoomOutTitle: 'Afastar' }).addTo(mini);
  L.tileLayer('mapa/p/{z}/{x}/{y}.webp', { tileSize: 512, maxNativeZoom: 4, minZoom: 0, maxZoom: 5, noWrap: true, bounds: [[-512, 0], [0, 512]] }).addTo(mini);
  const circ = L.circle([0, 0], { radius: RAIO / 16, color: '#ffd23c', weight: 3, fill: false, interactive: false }).addTo(mini);
  const qualBase = q => q[0] === 'base' ? BASES.findIndex(x => x.k === q[3]) : -1, icone = q => { const nb = qualBase(q); return L.divIcon({ className: `pino ${q[0] === 'base' && nb < 0 ? 'op' : q[0]}`, html: nb >= 0 ? nb + 1 : '', iconSize: nb >= 0 ? [34, 34] : [18, 18] }); };
  const marcas = PONTOS.map((q, i) => { const m = L.marker(ll(noMapa(q[1], q[2])), { icon: icone(q), title: `${q[3]}, ${q[1]}, ${q[2]}`, alt: `${q[3]}, ${q[1]}, ${q[2]}`, zIndexOffset: q[0] === 'base' ? 500 : 0 }).addTo(mini); m.on('click', () => { sel = i; cartao(true); }); m.on('keypress', e => { if (e.originalEvent.key === 'Enter') { sel = i; cartao(true); } }); return m; });
  const geral = () => mini.fitBounds(L.latLngBounds(PONTOS.filter(q => qualBase(q) >= 0).map(q => ll(noMapa(q[1], q[2])))), { padding: [46, 46], maxZoom: 4 });
  const cartao = perto => { const q = PONTOS[sel], r = noRaio(q), nb = qualBase(q); circ.setLatLng(ll(noMapa(q[1], q[2]))); marcas.forEach((m, i) => m.getElement()?.classList.toggle('sel', i === sel)); if (perto) mini.setView(ll(noMapa(q[1], q[2])), Math.max(mini.getZoom(), 4));
    $('#ct', p).innerHTML = `<small>${nb >= 0 ? `Base ${nb + 1}` : q[0] === 'base' ? (BASES.some(z => z.n === 'Materiais') ? 'Já não precisa: virou parte da Materiais' : 'Base de um nível mais alto') : CAM[q[0]]}</small><h2>${nb >= 0 ? BASES[nb].n : q[3]}</h2><b class="coo">${q[1]}, ${q[2]}</b><p>${q[4]}</p>${q[0] === 'col' ? '' : `<p><b>No círculo:</b> ${r.join(', ') || 'nenhum veio de superfície'}.</p>`}<p><b>Fonte:</b> ${q[5].toLowerCase()}.</p><p class="lin">${nb >= 0 ? `<button type="button" class="botao" data-ir="${nb}">Ver o que construir</button>` : ''}<button type="button" class="botao vazado" data-geral>Ver todas</button></p>`; };
  const fichaBase = () => { const x = BASES[b], q = PONTOS.find(z => z[0] === 'base' && z[3] === x.k), res = resolver(listaDe(x), ob), k = c => `${x.k}:${c.id}`, soma = {}, pesq = conjunto('pesquisa'), gente = x.p.reduce((t, z) => t + z[0], 0), cs = res.pronto, trava = cs.filter(c => LIB.has(c.id) && !pesq.has(LIB.get(c.id)));
    cs.forEach(c => { if (c.k === '@cama') c.q = gente; if (!c.op && !feito.has(k(c))) ob.get(c.id).m.forEach(([m, n]) => soma[m] = (soma[m] || 0) + n * c.q); });
    const vale = cs.filter(c => !c.op), extra = cs.filter(c => c.op), prontos = vale.filter(c => feito.has(k(c))).length;
    const linha = c => { const o = ob.get(c.id), on = feito.has(k(c)), velha = c.antes.findLast(i => feito.has(`${x.k}:${i}`)); return `<li><label class="${on ? 'pronta' : ''}"><input type="checkbox" data-f="${k(c)}" ${on ? 'checked' : ''}><img src="img/obra/${o.ic}.webp" width="48" height="48" alt="" loading="lazy"><span><b>${c.q > 1 ? c.q + ' ' : ''}${esc(o.n)}</b> <small>nível ${o.l || 1}${o.e ? `, energia ${num(o.e)}` : ''}</small>${velha && !on ? `<i>Troque ${esc(ob.get(velha).n)} por esta</i>` : c.nota ? `<i>${c.nota}</i>` : ''}</span></label></li>`; };
    let n = 0; const etapas = Object.entries(ETAPAS).map(([e, [t, d]]) => { const l = vale.filter(c => c.g === e); return l.length ? `<h4>${++n}. ${t} <small>${d}</small></h4><ul class="obras-farm">${l.map(linha).join('')}</ul>` : ''; }).join('');
    $('#bs', p).innerHTML = `<nav class="abas linha" aria-label="Bases">${BASES.map((z, i) => `<button type="button" data-b="${i}" aria-pressed="${i === b}">${i + 1}. ${z.n}</button>`).join('')}</nav><p><b class="coo">${q[1]}, ${q[2]}</b> ${x.o}</p>
      <div class="falta"><h3>${Object.keys(soma).length ? 'Materiais que faltam' : 'Tudo construído'}</h3><div class="fluxo">${Object.entries(soma).sort((a, c) => c[1] - a[1]).map(([m, n]) => linkItem(m, `<b>${num(n)}</b>`)).join('')}</div></div>
      <div class="colunas"><section class="etapas"><h3>Construa nesta ordem, ${prontos} de ${vale.length}</h3>${etapas}${extra.length ? `<details class="extras"><summary>Só se precisar <small>${extra.length}</small></summary><ul class="obras-farm">${extra.map(linha).join('')}</ul></details>` : ''}${trava.length ? `<p>Precisam de pesquisa antes: ${trava.map(c => esc(ob.get(c.id).n)).join(', ')}. <a href="#/pesquisa">Ver o que pesquisar</a></p>` : ''}${res.gasto ? `<p class="ajuda">Tudo ligado pede ${num(res.gasto)} de energia, sem contar as opcionais.${res.gerador ? '' : ' Você ainda não tem gerador.'} Se a energia acabar durante o trabalho, faça mais um gerador.</p>` : ''}${res.depois.length ? `<h3 class="vem">O que vem depois</h3><ul class="tab">${res.depois.filter(d => !d.op).slice(0, 6).map(d => `<li><span><b class="nb">${esc(ob.get(d.id).n)}</b> ${d.troca ? `no lugar de ${esc(ob.get(d.troca).n)}` : 'construção nova'}</span><b>${d.falta ? 'Falta comprar' : `Nível ${ob.get(d.id).l}`}</b></li>`).join('')}</ul>` : ''}</section>
      <section><h3>Os ${gente} Pals</h3><p class="ajuda">Os melhores ao seu alcance no nível ${nivelAtual()}. Os que você marcou como “Tenho” contam em qualquer nível.</p><div class="rola"><table class="empilha equipe"><thead><tr><th>Pal</th><th>Trabalho</th><th>Deixe ligado</th><th>Fixar</th></tr></thead><tbody>${x.p.map(([n, nome, t, l, f, ref]) => { const id = por.get(nome).id, r = por.get(ref).id, a = acesso(r).n; return `<tr><th><a class="ref" href="#/pals/${id}">${imgPal(id, 44)}<b>${n > 1 ? n + ' ' : ''}${nome}</b></a>${tenho.has(id) ? '' : `<a class="nao" href="#/${acesso(id).como === 'captura' ? 'mapa' : 'reproducao/rota'}?pal=${id}">${comoTer(id)}</a>`}</th><td data-r="Trabalho">${t}${ref !== nome && a > nivelAtual() && a < 99 ? `<small class="meta">Depois, ${ref} no nível ${a}</small>` : ''}</td><td data-r="Deixe ligado">${ligado(l)}</td><td data-r="Fixar">${f}</td></tr>`; }).join('')}</tbody></table></div>${passivasBase(x.p, por)}<p><a href="#/farm/postos">Ver o que desligar em cada Pal e por quê</a></p></section></div>`; };
  const nivelar = foco => { const era = BASES[b]?.k, n = nivelAtual(), f = fase(), px = proximas(), une = !!f.pede; BASES = basesAgora(ob); b = Math.max(0, BASES.findIndex(x => x.k === era));
    $('#pn', p).innerHTML = painel(BASES.flatMap(listaDe), ob);
    $('#fs', p).innerHTML = `<div class="fase"><h2>${f.t}</h2><p>${f.d}</p><ol>${BASES.map(x => `<li><b>${x.n}</b><span>${x.o}</span></li>`).join('')}</ol>${px.length ? `<p class="ajuda">Mais para a frente: ${px.map(([l, t, pede]) => `${pede && n >= l ? 'com as construções da Civilização Antiga' : `no nível ${l}`}, ${t[0].toLowerCase() + t.slice(1)}`).join('; ')}.</p>` : ''}</div>`;
    $('#or', p).innerHTML = (une ? ORDEM_FIM.map(o => [0, 0, ...o]) : ORDEM.filter(o => o[0] <= n && n <= o[1])).map(o => `<li><b>${o[2]}</b><span>${o[3]}</span></li>`).join('');
    const fontes = BASES.filter(x => x.manda), fim = BASES.find(x => x.k === 'Principal') || BASES.at(-1), guilda = n >= ob.get('GuildChest').l;
    $('#rd', p).innerHTML = BASES.length < 2 ? '' : `<h2>${guilda ? 'Tudo passa pelo Baú de Guilda' : 'O que levar de uma base para outra'}</h2><p class="ajuda">${guilda ? 'O conteúdo é o mesmo em todas as bases, mas a ração não é: cada base planta a própria comida.' : 'O Baú de Guilda abre no nível 41. Até lá, leve você mesmo quando passar por elas.'}</p><div class="rede">${fontes.filter(x => x !== fim || une).map(x => `<div><b>${x.n} manda</b><p>${manda(x)}</p></div>`).join('')}<div class="centro"><b>${fim.n} recebe e fabrica</b><p>${guilda ? 'Os Pals de Transporte levam ao Baú de Guilda o que nenhum baú comum da base aceita. ' : ''}${une ? 'O que é usado na mesma base em que nasce fica em baú comum.' : 'Minério bruto, pedra, madeira e frutas ficam em baús comuns de cada base.'}</p></div></div>${une ? AVALIA.replace(/@(\w+)@/g, (_, i) => linkItem(i)) : ''}${guilda ? '<p><a href="#/farm/baus">Ver o que guardar em cada baú e como configurar os filtros</a></p>' : ''}`;
    $('#fm', p).innerHTML = FARMS.filter(([i]) => (DESDE[i] || 1) <= n).map(([i, o, s, livre]) => { if (une) { s = FARMS_FIM[i] || s; o = i === 'ManganeseIngot' ? 'Materiais' : i === 'Quartz' ? 'Principal' : o.replace(/Metal|Minas/, 'Materiais'); } const r = ITEM[i]?.rec?.[0], lugar = BASES.some(x => x.k === 'Principal') ? o : o.replace('Rancho', 'Primeira base'); return `<section><h3>${linkItem(i)}</h3><p class="ajuda">${lugar}${livre ? '. Roda sem fila.' : ''}</p>${r ? `<div class="fluxo">${r[1].map(([m, q]) => linkItem(m, `<b>${q}</b>`)).join('')}</div>` : ''}<ol class="passos">${s.map(x => `<li><span>${x}</span></li>`).join('')}</ol></section>`; }).join('');
    const tot = {}; BASES.forEach(x => x.p.forEach(z => tot[z[1]] = (tot[z[1]] || 0) + z[0]));
    $('#jt', p).innerHTML = Object.entries(tot).sort((a, c) => c[1] - a[1]).map(([n, q]) => { const id = por.get(n).id; return `<li>${linkPal(id, tenho.size && !tenho.has(id) ? '<i class="nao">ainda não tem</i>' : '')}<b>${q}</b></li>`; }).join('');
    marcas.forEach((m, i) => { m.setIcon(icone(PONTOS[i])); }); if (PONTOS[sel][0] === 'base' && qualBase(PONTOS[sel]) < 0) sel = PONTOS.findIndex(q => q[0] === 'base' && q[3] === BASES[0].k); cartao(); fichaBase(); if (foco) $(foco, p)?.focus({ preventScroll: true }); };
  p.onclick = e => { const t = e.target.closest('button'); if (!t) return; const d = t.dataset; if (d.nv) { mudarNivel(nivelAtual() + +d.nv); nivelar(`[data-nv="${d.nv}"]`); geral(); }
    if (d.b) { b = +d.b; fichaBase(); p.querySelector(`[data-b="${b}"]`).focus({ preventScroll: true }); } if (d.ir) { b = +d.ir; fichaBase(); $('#cada', p).scrollIntoView(); } if ('geral' in d) geral();
    if (t.id === 'lv') { if (estado.ler('bases', []).some(x => x.t.length) && !confirm('Isto troca as bases salvas em Montar base pelas do plano. Continuar?')) return; estado.gravar('bases', BASES.map(x => ({ n: x.n, max: 15, t: x.p.flatMap(z => Array(z[0]).fill(por.get(z[1]).id)) }))); location.hash = '#/base'; } };
  p.onchange = e => { const d = e.target.dataset; if (e.target.id === 'nv') { mudarNivel(e.target.value); nivelar('#nv'); geral(); } if (d.tec) { mudarTec(d.tec, e.target.checked); nivelar(); const x = $('.liberei', p); x.open = true; x.querySelector(`[data-tec="${d.tec}"]`)?.focus({ preventScroll: true }); } if (d.f) { alternar('farm', d.f); fichaBase(); [...p.querySelectorAll('[data-f]')].find(x => x.dataset.f === d.f)?.focus({ preventScroll: true }); } if (d.cam) { liga[d.cam] = e.target.checked; marcas.forEach((m, i) => { if (PONTOS[i][0] === d.cam) e.target.checked ? m.addTo(mini) : m.remove(); }); } };
  nivelar(); geral();
}
