// Melhores passivas de cada Pal, por função e conforme o nível.
import { carregar, esc, HAB, PAL, PALS, linkPal, linkItem } from './base.js';
import { nivelAtual, alcanca } from './nivel.js';
let F = {}; export const carregarPassivas = async () => { F = await carregar('fixas'); HAB.temUso ??= new Set((await carregar('itens')).map(i => i.id).filter(i => i.startsWith('PalPassiveSkillChange_Consumable_'))); };
export const fixas = id => F[id] || [];
const pas = id => HAB.passivas.find(x => x[0] === id), ARVORE = 70;
const ELE = { Fire: 'Fire', Water: 'Aqua', Leaf: 'Leaf', Electricity: 'Thunder', Ice: 'Ice', Earth: 'Earth', Dark: 'Dark', Dragon: 'Dragon', Normal: 'Normal' };
// Passivas que reforçam os dois elementos do Pal de uma vez.
const DUPLA = { 'Electricity,Fire': 'EternalFlame', 'Dark,Dragon': 'Invader', 'Leaf,Normal': 'Salvation', 'Dark,Ice': 'Witch', 'Ice,Water': 'Nushi' };
const elemento = p => { if (p.el.length > 1) { const d = DUPLA[[...p.el].sort().join()]; if (d) return d; }
  const dele = fixas(p.id).find(x => /^ElementBoost_\w+_2/.test(x)); if (dele) return dele;
  const pod = e => Math.max(0, ...(p.sk || []).map(([k]) => HAB.ativas[k]).filter(s => s?.[1] === e).map(s => s[2])); return `ElementBoost_${ELE[[...p.el].sort((a, b) => pod(b) - pod(a))[0]] || 'Normal'}_2_PAL`; };
export const FUNCAO = { luta: ['Lutar', 'O elemento sobe o dano, Sossegado faz o golpe voltar antes e Corpo de Diamante não deixa interromper.'], base: ['Trabalhar na base', 'Velocidade de trabalho soma entre passivas diferentes.'], carga: ['Só carregar', 'Velocidade de trabalho não ajuda no transporte. O que conta é andar rápido.'], rancho: ['Rancho', 'Velocidade de trabalho não aumenta a produção do rancho. O nível de Fazenda, sim.'], montaria: ['Montaria', 'Velocidade primeiro, fôlego depois.'], casal: ['Fazer ovos', 'Vale para os pais na Fazenda de Acasalamento.'], equipe: ['Só acompanhar você', 'Para quem fica na equipe pelo bônus e não luta. Estas passivas fortalecem você.'] };
// Cada vaga: a melhor e, se ela for difícil, o que usar até lá.
export function melhores(p, f) {
  const tarde = nivelAtual() >= ARVORE, sono = p.not ? null : 'Nocturnal';
  if (f === 'luta') return [[elemento(p), 'PAL_ALLAttack_up2'], ['CoolTimeReduction_Up_1', 'CoolTimeReduction_Up_2'], ['Deffence_up3', 'Deffence_up2'], ['MutationPal_Immortal', 'PAL_ALLAttack_up3']];
  if (f === 'base') return [...(tarde ? [['WorldTree_CraftSpeed', 'PAL_CorporateSlave']] : []), ['CraftSpeed_up3', 'CraftSpeed_up1'], ['CraftSpeed_up2'], ...(tarde ? [] : [['PAL_CorporateSlave']]), [sono || (tarde ? 'PAL_CorporateSlave' : 'CraftSpeed_up1')]];
  if (f === 'carga') return [...(tarde ? [['WorldTree_MoveSpeed', 'MoveSpeed_up_1']] : []), ['MoveSpeed_up_3', 'MoveSpeed_up_1'], ['MoveSpeed_up_2'], ...(tarde ? [] : [['PAL_FullStomach_Down_3', 'PAL_FullStomach_Down_2']]), [sono || 'PAL_Sanity_Down_3']];
  if (f === 'rancho') return [['WorkSuitabilityAddRank_MonsterFarm_2'], ['WorkSuitabilityAddRank_MonsterFarm_1'], ['PAL_FullStomach_Down_3', 'PAL_FullStomach_Down_2'], sono ? [sono] : ['PAL_Sanity_Down_3', 'PAL_Sanity_Down_2']];
  if (f === 'montaria') return p.mt === 'agua' ? [['SwimSpeed_up_3', 'SwimSpeed_up_1'], ['SwimSpeed_up_2'], ['Stamina_Up_3', 'Stamina_Up_1'], ['Legend', 'MoveSpeed_up_3']] : [...(tarde ? [['WorldTree_MoveSpeed', 'MoveSpeed_up_2']] : []), ['MoveSpeed_up_3', 'MoveSpeed_up_1'], ['Legend', 'MoveSpeed_up_2'], ['Stamina_Up_3', 'Stamina_Up_1'], ...(tarde ? [] : [['MoveSpeed_up_2', 'MoveSpeed_up_1']])];
  if (f === 'casal') return [['Test_PalEgg_HatchingSpeed_Up'], ['PAL_Sanity_Down_3', 'PAL_Sanity_Down_2'], ['PAL_FullStomach_Down_3', 'PAL_FullStomach_Down_2'], sono ? [sono] : ['MutationPal_Babysitter']];
  return [['MutationPal_Mutant', 'TrainerDEF_UP_1'], ['TrainerATK_UP_1'], ['TrainerDEF_UP_1'], ['ReloadSpeedUp_Passive']].map(([a, b]) => b === 'TrainerDEF_UP_1' ? [a, 'PlayerSP_DecreaseRate_Passive'] : [a]);
}
const forca = p => p.atk * Math.sqrt(p.hp * p.df); let meio;
// Funções que fazem sentido para o Pal, da principal para as outras.
export function funcoes(p) {
  meio ??= PALS.filter(x => x.num).map(forca).sort((a, b) => a - b)[Math.floor(PALS.length * .45)];
  const w = { ...p.w }, z = w.MonsterFarm; delete w.MonsterFarm; const t = w.Transport || 0; delete w.Transport; const b = Math.max(0, ...Object.values(w));
  const r = [[z ? 3 + z : 0, 'rancho'], [b, 'base'], [t > b ? t : 0, 'carga'], [forca(p) >= meio ? 5 + p.r / 5 : 0, 'luta'], [p.mt ? (p.mt === 'voo' ? 5 : 3) : 0, 'montaria'], [/No grupo/.test(p.pd) ? 3.5 : 0, 'equipe']].filter(x => x[0] > 0).sort((a, b) => b[0] - a[0]).map(x => x[1]);
  return r.length ? r : ['luta'];
}
// Setas de nível, como o jogo mostra ao lado do nome: até três, com a cruz no nível 4 e o losango no 5.
const setas = r => { const n = Math.min(3, Math.abs(r)), d = r < 0 ? -1 : 1, topo = r >= 4 ? 5 : 12 - (n - 1) * 2.75; return `<svg class="setas" viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">${Array.from({ length: n }, (_, i) => { const y = topo + i * 5.5 * (r >= 4 ? .82 : 1); return `<path d="M4 ${y + 2 * d}L12 ${y - 2 * d}L20 ${y + 2 * d}" fill="none" stroke="currentColor" stroke-width="3"/>`; }).join('')}${r === 4 ? '<path d="M12 17.5v6M9 20.5h6" stroke="currentColor" stroke-width="2.2"/>' : r >= 5 ? '<path d="M12 17l6 2.9-6 2.9-6-2.9z" fill="currentColor"/>' : ''}</svg>`; };
const tom = r => r < 0 ? 'neg' : r >= 5 ? 'n5' : r === 4 ? 'n4' : r >= 2 ? 'n3' : 'n1';
// A barra da passiva, igual à ficha do Pal no jogo: nome à esquerda, setas à direita.
export const barra = (id, link = true) => { const x = pas(id), t = link ? 'a' : 'span'; return `<${t} class="bpas ${tom(x[2])}" ${link ? `href="#/habilidades/passivas?id=${id}"` : ''} title="${esc(efeitos(x).join('. '))}"><b>${esc(x[1])}</b>${setas(x[2])}<span class="so-leitor">nível ${x[2]}</span></${t}>`; };
export const barras = (p, f) => `<span class="bpas-l">${melhores(p, f).map(v => barra(v[0])).join('')}</span>`;
// Quebra o texto do jogo em um efeito por linha.
export const efeitos = x => x[3].replace(/([.,]0)(?=%)/g, '').replace(/--/g, '-').replace(/ ?(Evita|Impede) que madeira.*$/, '').replace(/ \*Só funciona.*$/, '. Só em montaria').split(/(?<=%\.?|recebido|anulad[oa]|atordoamento|longe) (?=[A-ZÀ-Ú])|(?<=\.) (?=[A-ZÀ-Ú])/).map(t => t.trim().replace(/\.$/, '')).filter(Boolean);
const OURO = { 10000: 'PAL_ALLAttack_up1 Deffence_up1 MoveSpeed_up_1 SwimSpeed_up_1 Stamina_Up_2 CoolTimeReduction_Up_2 PAL_FullStomach_Down_1 PAL_Sanity_Down_1 CraftSpeed_up1 PAL_CorporateSlave SalePrice_Up_2 NonKilling Nocturnal', 50000: 'PAL_ALLAttack_up2 PAL_FullStomach_Down_2 PAL_Sanity_Down_2 Test_PalEgg_HatchingSpeed_Up TrainerMining_up1 TrainerLogging_up1' };
const ARENA = 'CoolTimeReduction_Up_1 AutoHPRegeneRate_Passive MoveSpeed_up_2 ReloadSpeedUp_Passive SalePrice_Up_1 Stamina_Up_1 SwimSpeed_up_2', CACA = 'CraftSpeed_up2 Deffence_up2 Noukin PlayerSP_DecreaseRate_Passive TrainerATK_UP_1 TrainerDEF_UP_1 TrainerWorkSpeed_UP_1';
const RUINA = { MoveSpeed_up_3: ['-554, -1432', 'na Ravina dos Nenúfares'], PAL_FullStomach_Down_3: ['-525, -1375', 'perto do Jetragon'], PAL_Sanity_Down_3: ['-327, -1489', 'no Arquipélago de Cristal'] };
const tem = (l, id) => l.split(' ').includes(id), mil = n => n.toLocaleString('pt-BR'), MESA = 'na Mesa de Operação, do nível 38';
const donos = id => Object.keys(F).filter(k => F[k].includes(id)).map(k => PAL[k]).filter(x => x?.num).sort((a, b) => alcanca(b) - alcanca(a) || a.r - b.r);
// Jeitos de conseguir, do mais prático ao mais demorado. Sem fonte conhecida, só o sorteio.
export function jeitos(id, p) {
  const x = pas(id), r = [], ouro = Object.keys(OURO).find(k => tem(OURO[k], id)), uso = `PalPassiveSkillChange_Consumable_${id}`, d = donos(id), ex = /^(ElementBoost_\w+_2|EternalFlame|Invader|Legend|Nushi|Salvation|Witch|Alien)/.test(id);
  const cruza = de => p && de.id !== p.id ? ` <a href="#/reproducao/heranca?de=${de.id}&pal=${p.id}">Ver o caminho até ${esc(p.n)}</a>` : '';
  if (ouro) r.push(['Compre direto', `${mil(+ouro)} de ouro ${MESA}. Não pede implante.`]);
  if (tem(ARENA, id)) r.push(['Implante no Coliseu', `50 tíquetes no Comerciante da arena, uma vez só. Depois, 50.000 de ouro por Pal ${MESA}. <a href="#/coliseu">Como juntar tíquetes</a>`]);
  if (tem(CACA, id)) r.push(['Implante no Oficial de recompensas', `15 Provas de Conquista de Recompensa, uma vez só. Depois, 50.000 de ouro por Pal ${MESA}. <a href="#/comerciantes">Ver a loja</a>`]);
  if (ex && d.length) r.push([`Pegue um ${d[0].n} e cruze`, `${linkPal(d[0].id)} sempre nasce com ela. Vá cruzando e guardando os filhotes que herdarem.${cruza(d[0])}${d.length > 1 ? `<br>Também nasce em ${d.slice(1).map(y => esc(y.n)).join(', ')}.` : ''}`]);
  if (RUINA[id]) r.push(['Implante garantido numa ruína', `Em <b>${RUINA[id][0]}</b>, ${RUINA[id][1]}, nas Ilhas do Céu. Resolva o quebra-cabeça da torre. É um só por mundo e serve para um Pal: guarde para o definitivo.`]);
  if (/^MutationPal|^RideJumpCount_Increase2/.test(id)) { r.push(['Ovo mutante', `Cada ovo tem 1% de chance de vir mutante, e 3% com o Bolo de Verduras Extravagante. O mutante traz uma das cinco passivas de mutação, ao acaso. Depois é só cruzar. ${linkItem('Cake04')}`]); r.push(['Implante de uso único', `3,89% por Relíquia Reluzente no Conversor de Relíquias, do nível 74. ${linkItem('WorldTreeRelic_05')}`]); }
  else if (/^WorldTree/.test(id)) { r.push(['Capture na Árvore do Mundo', 'Só os Pals de lá trazem, ao acaso. Achou um com ela, cruze para levar adiante.']); r.push(['Implante de uso único', `Até 0,81% por Relíquia Reluzente no Conversor de Relíquias, do nível 74. As outras têm chance menor. ${linkItem('WorldTreeRelic_05')}`]); }
  else if (x[4][1]) r.push(['Pals “Da sorte”', 'Só os Pals brilhantes e maiores nascem com ela.']);
  else if (x[4][0]) r.push([x[2] === 4 ? 'Ache um e passe adiante' : 'Capture ou choque', x[2] === 4 ? 'Pode vir em qualquer Pal, mas é cerca de 20 vezes mais rara que as comuns. Confira todo Pal que capturar: achando um, cruze para espalhar.' : 'Vem ao acaso em Pals selvagens e em ovos, e passa por cruzamento.']);
  if (x[4][0] && x[2] === 4 && HAB.temUso.has(uso)) r.push(['Implante de uso único', `Até 0,81% por Relíquia Reluzente no Conversor de Relíquias, do nível 74. ${linkItem('WorldTreeRelic_05')}`]);
  return r;
}
export const comoConseguir = (id, p) => { const j = jeitos(id, p); if (!j.length) return ''; const [a, ...o] = j, li = ([t, d]) => `<b>${t}.</b> ${d}`; return `<div class="jeito"><p><small>Melhor jeito</small>${li(a)}</p>${o.length ? `<details><summary>${o.length === 1 ? 'Outro jeito' : `Outros ${o.length} jeitos`}</summary>${o.map(x => `<p>${li(x)}</p>`).join('')}</details>` : ''}</div>`; };
export const quemTem = donos;
export const nomes = (p, f) => melhores(p, f).map(v => pas(v[0])[1]);
const vaga = (p, [a, b]) => { const ja = fixas(p.id).includes(a); return `<li>${barra(a)}<ul class="efs">${efeitos(pas(a)).map(t => `<li>${esc(t)}</li>`).join('')}</ul>${ja ? `<p class="jeito"><small>Melhor jeito</small><b>${esc(p.n)} já nasce com ela.</b></p>` : comoConseguir(a, p)}${b && !ja ? `<div class="ate"><small>Até conseguir, use</small>${barra(b)}</div>` : ''}</li>`; };
export function menuPassivas(id, f) {
  const p = PAL[id], fs = funcoes(p); f = fs.includes(f) || f === 'casal' ? f : fs[0]; const l = melhores(p, f), ruins = fixas(id).map(pas).filter(x => x && !l.some(v => v[0] === x[0]));
  return `<div class="evo pasv" data-pas="${id}"><div class="evo-op" role="group" aria-label="Função">${[...fs, 'casal'].map(k => `<button type="button" data-pf="${k}" aria-pressed="${k === f}">${FUNCAO[k][0]}</button>`).join('')}</div><p>${FUNCAO[f][1]}</p><ol class="vagas-pas">${l.map(v => vaga(p, v)).join('')}</ol>${f === 'base' && !p.not ? '<p class="ajuda">Ele dorme à noite, por isso Insônia entra: são muitas horas a mais de trabalho.</p>' : ''}${ruins.length ? `<p class="ajuda">Costuma nascer com ${ruins.map(x => esc(x[1])).join(' e ')}. Pode trocar.</p>` : ''}<details class="juntar4"><summary>Como juntar as quatro no mesmo Pal</summary><ol class="passos retos"><li><span>Consiga dois pais que, juntos, tenham só as quatro que você quer. Qualquer outra passiva no par atrapalha o sorteio.</span></li><li><span>Cruze. Com o bolo comum, 1 ovo em cada 10 vem com as quatro. Com o Bolo Especial, o filhote sempre herda quatro. ${linkItem('Cake05')}</span></li><li><span>Falta uma? Troque a passiva ruim na Mesa de Operação, no fim, para não gastar ouro nem implante num Pal de passagem.</span></li></ol></details></div>`;
}
export const ligarPassivas = raiz => raiz.addEventListener('click', e => { const b = e.target.closest('[data-pf]'); if (!b) return; const c = b.closest('[data-pas]'), k = b.dataset.pf; c.outerHTML = menuPassivas(c.dataset.pas, k); raiz.querySelector(`[data-pf="${k}"]`)?.focus({ preventScroll: true }); });
// Função do posto no Plano de farm.
export const doPosto = on => on[0] === 'Z' ? 'rancho' : on[0] === '-' ? 'casal' : on === 'T' ? 'carga' : 'base';
