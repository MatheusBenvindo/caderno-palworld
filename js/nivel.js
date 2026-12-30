// O que construir conforme o nível. Cada função é uma escada, da pior para a melhor.
import { estado, conjunto, carregar, esc, PAL } from './base.js';
export const ESCADA = {
  '@ordem': ['BaseCampWorkHard', 'BaseCampWorkHard02', 'BaseCampWorkHard03'], '@bau': ['ItemChest', 'ItemChest_02', 'ItemChest_03', 'ItemChest_04'], '@cama': ['MedicalPalBed_02', 'MedicalPalBed_03', 'Ancient_MedicalPalBed'], '@spa': ['Spa', 'Spa2', 'Spa3', 'Ancient_Spa'],
  '@luz': ['ElectricGenerator', 'ElectricGenerator_Large', 'AncientElectricGenerator'], '@fab': ['WorkBench', 'Factory_Hard_01', 'Factory_Hard_02', 'Factory_Hard_03', 'Factory_Hard_04', 'AncientWorkBench'], '@esf': ['SphereFactory_Black_01', 'SphereFactory_Black_02', 'SphereFactory_Black_03', 'SphereFactory_Black_04'], '@arma': ['WeaponFactory_Dirty_01', 'WeaponFactory_Dirty_02', 'WeaponFactory_Dirty_03', 'WeaponFactory_Dirty_04'],
  '@rem': ['MedicineFacility_01', 'MedicineFacility_02', 'MedicineFacility_03'], '@exp': ['Expedition', 'ExpeditionAncient'], '@forno': ['BlastFurnace', 'BlastFurnace2', 'BlastFurnace3', 'AncientBlastFurnace'], '@fornao': ['BlastFurnace4', 'AncientBlastFurnace'], '@metal': ['CopperPit', 'CopperPit_2'],
  '@ovo': ['HatchingPalEgg', 'MultiHatchingPalEgg'], '@fogao': ['CampFire', 'CookingStove', 'HugeKitchen', 'AncientCookingStove'], '@frio': ['CoolerBox', 'Refrigerator'], '@criar': ['BreedFarm', 'MultiElectricHatchingPalEggWithBreed'], '@madeira': ['StationDeforest2', 'StationDeforest3'], '@estoque': ['ItemChest', 'ItemChest_02', 'ItemChest_03', 'ItemChest_04'],
};
const NOTA = { AncientBlastFurnace: 'Refina todos os lingotes num forno só. Pede Acender fogo e Refrigeração', AncientCookingStove: 'Faz toda a comida. Pede também um Pal de Trabalho manual', AncientWorkBench: 'Substitui as linhas de peças, esferas, armas e remédios. Só Pals operam, com Trabalho manual e Manipulação', AncientElectricGenerator: 'Um basta. Pode superaquecer, então pede também um Pal de Rega', MultiElectricHatchingPalEggWithBreed: 'Acasala e choca sozinho, no lugar da fazenda e das incubadoras', AncientFarmBlock: 'Planta qualquer cultura em pouco espaço, no lugar de todas as plantações' };
// Construções finais que dispensam outras: quando entram, as antigas saem da lista.
const DISPENSA = { AncientWorkBench: /^@(esf|arma|rem)$/, MultiElectricHatchingPalEggWithBreed: /^@ovo$/, AncientFarmBlock: /^FarmBlock/ }, QTD = { AncientBlastFurnace: 1, AncientElectricGenerator: 1, MultiElectricHatchingPalEggWithBreed: 1 };
export const liberada = (id, ob) => (ob.get(id)?.l || 1) <= nivelAtual() && !sem().has(id);
export const nivelAtual = () => Math.min(80, Math.max(1, +estado.ler('nivel', 64) || 64));
const sem = () => new Set(estado.ler('semTec', []));
const escada = k => ESCADA[k] || [k], nv = o => o.l || 1;
// Resolve a lista da base: o melhor de cada função que a pessoa já liberou.
export const resolver = (cs, ob) => { const n = nivelAtual(), s = sem(), ok = id => nv(ob.get(id)) <= n && !s.has(id), pronto = [], depois = [];
  cs.forEach(([k, q, nota, op, g]) => { const e = escada(k), tem = e.filter(ok), at = tem.at(-1); if (at) pronto.push({ id: at, q: (at !== k && QTD[at]) || q, nota: (at === k && nota) || NOTA[at] || nota, op, g, k, antes: e.slice(0, e.indexOf(at)) });
    const px = e.slice(at ? e.indexOf(at) + 1 : 0).find(id => !ok(id)); if (px) depois.push({ id: px, k, op, troca: at, nota, falta: nv(ob.get(px)) <= n }); });
  const fora = pronto.map(x => DISPENSA[x.id]).filter(Boolean), some = k => fora.some(f => f.test(k)); pronto.splice(0, pronto.length, ...pronto.filter(x => !some(x.k))); depois.splice(0, depois.length, ...depois.filter(x => !some(x.k)));
  const gasto = pronto.reduce((a, x) => a + (x.op ? 0 : (ob.get(x.id).e || 0) * x.q), 0), g = pronto.find(x => x.k === '@luz');
  if (g) { if (!gasto) pronto.splice(pronto.indexOf(g), 1); else if (g.id === 'ElectricGenerator_Large') g.q = Math.max(1, Math.ceil(gasto / 2000)); }
  return { pronto, depois: depois.sort((a, b) => nv(ob.get(a.id)) - nv(ob.get(b.id))), gasto, gerador: !!g || pronto.some(x => /ElectricGenerator/.test(x.id)) }; };
export const painel = (todas, ob) => { const n = nivelAtual(), s = sem(), ids = [...new Set(todas.flatMap(c => escada(c[0])))].filter(id => nv(ob.get(id)) <= n && ob.get(id).l).sort((a, b) => nv(ob.get(b)) - nv(ob.get(a)));
  return `<div class="meu-nivel"><div><label for="nv">Seu nível</label><div class="passo"><button type="button" data-nv="-1" aria-label="Diminuir nível">−</button><input id="nv" type="number" inputmode="numeric" min="1" max="80" value="${n}"><button type="button" data-nv="1" aria-label="Aumentar nível">+</button></div></div><p>As bases, as construções e os Pals desta página mudam junto. Cada construção aparece na melhor versão que você já pode fazer.</p></div>
  <details class="liberei"><summary>Ajustar o que já liberei <small>${s.size ? `desmarcadas: ${ids.filter(i => s.has(i)).length}` : 'tudo até o nível ' + n}</small></summary><p class="ajuda">Desmarque o que você ainda não comprou na árvore de tecnologia. A lista troca pela versão anterior.</p><ul>${ids.map(id => { const o = ob.get(id); return `<li><label><input type="checkbox" data-tec="${id}" ${s.has(id) ? '' : 'checked'}>${esc(o.n)} <small>nível ${o.l}</small></label></li>`; }).join('')}</ul></details>`; };
export const mudarNivel = v => estado.gravar('nivel', Math.min(80, Math.max(1, Math.round(+v) || 1)));
export const mudarTec = (id, tem) => { const s = sem(); tem ? s.delete(id) : s.add(id); estado.gravar('semTec', [...s]); };

// A partir de que nível cada Pal dá para ter: capturando na natureza ou com um cruzamento de dois Pals capturáveis.
let D = {};
export const carregarAcesso = async () => { D = await carregar('dispo'); };
export const acesso = id => { const [c = 0, x = 0, a, b] = D[id] || []; return c && (!x || c <= x) ? { n: c, como: 'captura' } : x ? { n: x, como: 'cruzamento', pais: [a, b] } : { n: 99, como: 'especial' }; };
export const sela = id => D[id]?.[4] || 0;
// Quem a pessoa já marcou como “Tenho” vale em qualquer nível.
export const alcanca = (p, montado) => conjunto('tenho').has(p.id) || Math.max(acesso(p.id).n, montado ? sela(p.id) : 0) <= nivelAtual();
// Só nascem do ovo que a invocação dá: [nível do chefe, tabuleta, lasca, ovo]
export const SO_INVOCACAO = Object.fromEntries([['NightLady', 35, 'Dark'], ['NightLady_Dark', 45, 'Dark'], ['KingBahamut_Dragon', 55, 'Dragon'], ['DarkMechaDragon', 65, 'Dark'], ['LegendDeer', 70, 'Normal']].map(([id, n, o]) => [id, [n, `PalSummon_${id}`, `PalSummon_${id}_Parts`, `PalEgg_${o}_05`]]));
const ESPECIAL = { DarkAlien: 'Só aparece nas quedas de meteorito', WhiteAlienDragon: 'Só aparece nas quedas de meteorito, e é o mais raro delas', FlowerPrince: 'Vem de um chefe da Árvore do Mundo', Mothman: 'Vem de um chefe da Árvore do Mundo', KingWhale: 'Vem da missão do pesquisador, antes da Árvore do Mundo', WorldTreeDragon: 'É o chefe final, na Árvore do Mundo' };
export const comoTer = id => { const a = acesso(id); if (SO_INVOCACAO[id]) return `Só vem do ovo da invocação, contra um chefe de nível ${SO_INVOCACAO[id][0]}`; if (a.n === 99 && ESPECIAL[id]) return ESPECIAL[id]; return a.como === 'captura' ? `Dá para capturar no nível ${a.n}` : a.como === 'cruzamento' ? (a.pais[0] === a.pais[1] ? `Nasce de dois ${esc(PAL[a.pais[0]].n)}, no nível ${a.n}` : `Nasce de ${esc(PAL[a.pais[0]].n)} com ${esc(PAL[a.pais[1]].n)}, no nível ${a.n}`) : 'Vem de chefe, missão ou de uma cadeia de cruzamentos'; };
// Campo de nível usado nas páginas que mudam com ele.
export const campoNivel = texto => `<div class="meu-nivel"><div><label for="nv">Seu nível</label><div class="passo"><button type="button" data-nv="-1" aria-label="Diminuir nível">−</button><input id="nv" type="number" inputmode="numeric" min="1" max="80" value="${nivelAtual()}"><button type="button" data-nv="1" aria-label="Aumentar nível">+</button></div></div><p>${texto}</p></div>`;
export const ligarNivel = (raiz, muda) => { const f = v => { mudarNivel(v); raiz.querySelector('#nv').value = nivelAtual(); muda(); };
  raiz.addEventListener('click', e => { const b = e.target.closest('[data-nv]'); if (b) f(nivelAtual() + +b.dataset.nv); }); raiz.addEventListener('change', e => { if (e.target.id === 'nv') f(e.target.value); }); };
