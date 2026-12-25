// O que construir conforme o nível. Cada função é uma escada, da pior para a melhor.
import { estado, esc } from './base.js';
export const ESCADA = {
  '@ordem': ['BaseCampWorkHard', 'BaseCampWorkHard02', 'BaseCampWorkHard03'], '@bau': ['ItemChest', 'ItemChest_02', 'ItemChest_03', 'ItemChest_04'], '@cama': ['MedicalPalBed_02', 'MedicalPalBed_03', 'Ancient_MedicalPalBed'], '@spa': ['Spa', 'Spa2', 'Spa3', 'Ancient_Spa'],
  '@luz': ['ElectricGenerator', 'ElectricGenerator_Large'], '@fab': ['WorkBench', 'Factory_Hard_01', 'Factory_Hard_02', 'Factory_Hard_03', 'Factory_Hard_04'], '@esf': ['SphereFactory_Black_01', 'SphereFactory_Black_02', 'SphereFactory_Black_03', 'SphereFactory_Black_04'], '@arma': ['WeaponFactory_Dirty_01', 'WeaponFactory_Dirty_02', 'WeaponFactory_Dirty_03', 'WeaponFactory_Dirty_04'],
  '@rem': ['MedicineFacility_01', 'MedicineFacility_02', 'MedicineFacility_03'], '@exp': ['Expedition', 'ExpeditionAncient'], '@forno': ['BlastFurnace', 'BlastFurnace2', 'BlastFurnace3'], '@fornao': ['BlastFurnace4', 'AncientBlastFurnace'], '@metal': ['CopperPit', 'CopperPit_2'],
  '@ovo': ['HatchingPalEgg', 'MultiHatchingPalEgg'], '@fogao': ['CampFire', 'CookingStove', 'HugeKitchen', 'AncientCookingStove'], '@frio': ['CoolerBox', 'Refrigerator'],
};
const NOTA = { AncientBlastFurnace: 'Refina todos os lingotes. Pede também um Pal de Refrigeração: troque um Pal desta base por Frostallion', AncientCookingStove: 'Pede também um Pal de Trabalho manual', AncientWorkBench: 'Faz tudo num lugar só, na velocidade normal. Só Pals operam, com Trabalho manual e Manipulação' };
export const nivelAtual = () => Math.min(80, Math.max(1, +estado.ler('nivel', 64) || 64));
const sem = () => new Set(estado.ler('semTec', []));
const escada = k => ESCADA[k] || [k], nv = o => o.l || 1;
// Resolve a lista da base: o melhor de cada função que a pessoa já liberou.
export const resolver = (cs, ob) => { const n = nivelAtual(), s = sem(), ok = id => nv(ob.get(id)) <= n && !s.has(id), pronto = [], depois = [];
  cs.forEach(([k, q, nota, op]) => { const e = escada(k), tem = e.filter(ok), at = tem.at(-1); if (at) pronto.push({ id: at, q, nota: NOTA[at] || nota, op, k, antes: e.slice(0, e.indexOf(at)) });
    const px = e.slice(at ? e.indexOf(at) + 1 : 0).find(id => !ok(id)); if (px) depois.push({ id: px, troca: at, nota, falta: nv(ob.get(px)) <= n }); });
  const gasto = pronto.reduce((a, x) => a + (x.op ? 0 : (ob.get(x.id).e || 0) * x.q), 0), g = pronto.find(x => x.k === '@luz');
  if (g) { if (!gasto) pronto.splice(pronto.indexOf(g), 1); else if (g.id === 'ElectricGenerator_Large') g.q = Math.max(1, Math.ceil(gasto / 2000)); }
  return { pronto, depois: depois.sort((a, b) => nv(ob.get(a.id)) - nv(ob.get(b.id))), gasto, gerador: !!g }; };
export const painel = (todas, ob) => { const n = nivelAtual(), s = sem(), ids = [...new Set(todas.flatMap(c => escada(c[0])))].filter(id => nv(ob.get(id)) <= n && ob.get(id).l).sort((a, b) => nv(ob.get(b)) - nv(ob.get(a)));
  return `<div class="meu-nivel"><div><label for="nv">Seu nível</label><div class="passo"><button type="button" data-nv="-1" aria-label="Diminuir nível">−</button><input id="nv" type="number" inputmode="numeric" min="1" max="80" value="${n}"><button type="button" data-nv="1" aria-label="Aumentar nível">+</button></div></div><p>As listas das quatro bases mostram a melhor versão de cada construção que você já pode fazer, pela tecnologia da versão 1.1.</p></div>
  <details class="liberei"><summary>Ajustar o que já liberei <small>${s.size ? `desmarcadas: ${ids.filter(i => s.has(i)).length}` : 'tudo até o nível ' + n}</small></summary><p class="ajuda">Desmarque o que você ainda não comprou na árvore de tecnologia. A lista troca pela versão anterior.</p><ul>${ids.map(id => { const o = ob.get(id); return `<li><label><input type="checkbox" data-tec="${id}" ${s.has(id) ? '' : 'checked'}>${esc(o.n)} <small>nível ${o.l}</small></label></li>`; }).join('')}</ul></details>`; };
export const mudarNivel = v => estado.gravar('nivel', Math.min(80, Math.max(1, Math.round(+v) || 1)));
export const mudarTec = (id, tem) => { const s = sem(); tem ? s.delete(id) : s.add(id); estado.gravar('semTec', [...s]); };
