// Classificação de S a D, calculada só com os atributos do jogo.
import { PALS } from './base.js';
export const FAIXAS = ['S', 'A', 'B', 'C', 'D'];
const combate = p => p.atk * Math.sqrt(p.hp * p.df), trabalho = p => Object.values(p.w).reduce((s, v) => s + v * v, 0);
const TODOS = [.05, .20, .48, .78], MONTARIA = [.15, .35, .60, .80];
export const LISTAS = {
  geral: { n: 'Geral', t: 'Metade da nota é combate, 35% é trabalho na base e 15% é velocidade como montaria.' },
  combate: { n: 'Combate', t: 'Ataque, PV e defesa base combinados. Não conta passivas, técnicas nem habilidade de parceiro.', f: combate },
  trabalho: { n: 'Trabalho', t: 'Níveis de aptidão, com peso maior para os altos: um nível 5 vale mais que dois níveis 3.', f: trabalho, so: p => Object.keys(p.w).length },
  voo: { n: 'Voadoras', t: 'Velocidade montado, só entre as montarias voadoras.', f: p => p.spr, so: p => p.mt === 'voo' },
  terra: { n: 'Terrestres', t: 'Velocidade montado, só entre as montarias terrestres.', f: p => p.spr, so: p => p.mt === 'terra' },
};
let pronto;
// Devolve { geral: { ordem: [Pal], faixa: { id: 'S' } }, ... }. Empate fica sempre na mesma faixa.
export function notas() {
  if (pronto) return pronto;
  const c = PALS.map(combate).sort((a, b) => b - a)[2], t = Math.max(...PALS.map(trabalho)), v = Math.max(...PALS.map(p => p.mt ? p.spr : 0));
  LISTAS.geral.f = p => .5 * Math.min(1.6, combate(p) / c) + .35 * Math.sqrt(trabalho(p) / t) + .15 * (p.mt ? p.spr / v : 0);
  pronto = {};
  for (const k in LISTAS) {
    const { f, so = () => true } = LISTAS[k], ordem = PALS.filter(so).sort((a, b) => f(b) - f(a) || a.i - b.i), faixa = {}, corte = LISTAS[k].so && k !== 'trabalho' ? MONTARIA : TODOS;
    let antes, letra; ordem.forEach((p, i) => { const n = f(p); if (n !== antes) { const q = i / ordem.length, j = corte.findIndex(x => q < x); letra = FAIXAS[j < 0 ? 4 : j]; antes = n; } faixa[p.id] = letra; });
    pronto[k] = { ordem, faixa };
  }
  return pronto;
}
export const letra = (k, id) => { const f = notas()[k].faixa[id]; return f ? `<span class="nota f${f}" title="Classificação ${LISTAS[k].n.toLowerCase()}: ${f}">${f}</span>` : ''; };
