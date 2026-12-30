// Melhores passivas de cada Pal, por função e conforme o nível.
import { carregar, conjunto, esc, HAB, PAL, PALS, linkPal } from './base.js';
import { nivelAtual, alcanca } from './nivel.js';
let F = {}; export const carregarPassivas = async () => { F = await carregar('fixas'); };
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
// De onde a passiva sai.
export function origem(id) {
  const donos = Object.keys(F).filter(k => F[k].includes(id));
  if (/^(ElementBoost_\w+_2|Eternal|Invader|Legend|Nushi|Salvation|Witch)/.test(id) && donos.length) { const l = donos.map(k => PAL[k]).filter(Boolean).sort((a, b) => alcanca(b) - alcanca(a)).slice(0, 2).map(x => linkPal(x.id)).join(''); return `<span class="po">Já vem em ${l}</span><span>e passa por cruzamento</span>`; }
  if (/^WorldTree/.test(id)) return 'Só em Pals da Árvore do Mundo ou por implante de uso único'; if (/^MutationPal/.test(id)) return 'Só em ovo mutante ou por implante de uso único';
  const v = pas(id); return v?.[5] ? 'Sai ao acaso, passa por cruzamento e tem implante' : 'Sai ao acaso e passa por cruzamento';
}
export const nomes = (p, f) => melhores(p, f).map(v => pas(v[0])[1]);
const vaga = (p, [a, b]) => { const x = pas(a), y = b && pas(b), ja = fixas(p.id).includes(a); return `<li><b>${esc(x[1])}</b><p>${esc(x[3].replace(/\.0(?=%)/g, '').replace(/ (Evita|Impede) que madeira.*$/, ''))}</p><p class="ajuda">${ja ? 'Ele já nasce com ela.' : origem(a)}</p>${y && !ja ? `<p>Até conseguir: <b>${esc(y[1])}</b></p>` : ''}</li>`; };
export function menuPassivas(id, f) {
  const p = PAL[id], fs = funcoes(p); f = fs.includes(f) || f === 'casal' ? f : fs[0]; const l = melhores(p, f), ruins = fixas(id).map(pas).filter(x => x && !l.some(v => v[0] === x[0]));
  return `<div class="evo pasv" data-pas="${id}"><div class="evo-op" role="group" aria-label="Função">${[...fs, 'casal'].map(k => `<button type="button" data-pf="${k}" aria-pressed="${k === f}">${FUNCAO[k][0]}</button>`).join('')}</div><p>${FUNCAO[f][1]}</p><ol class="vagas-pas">${l.map(v => vaga(p, v)).join('')}</ol>${f === 'base' && !p.not ? '<p class="ajuda">Ele dorme à noite, por isso Insônia entra: são muitas horas a mais de trabalho.</p>' : ''}${ruins.length ? `<p class="ajuda">Costuma nascer com ${ruins.map(x => esc(x[1])).join(' e ')}. Pode trocar.</p>` : ''}</div>`;
}
export const ligarPassivas = raiz => raiz.addEventListener('click', e => { const b = e.target.closest('[data-pf]'); if (!b) return; const c = b.closest('[data-pas]'), k = b.dataset.pf; c.outerHTML = menuPassivas(c.dataset.pas, k); raiz.querySelector(`[data-pf="${k}"]`)?.focus({ preventScroll: true }); });
// Função do posto no Plano de farm.
export const doPosto = on => on[0] === 'Z' ? 'rancho' : on[0] === '-' ? 'casal' : on === 'T' ? 'carga' : 'base';
