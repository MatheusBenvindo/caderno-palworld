// Menu de estrelas: mostra o que muda num Pal a cada estrela e ao despertar.
import { carregar, esc, num, N, trab, PAL, imgPal, linkItem, linkPal } from './base.js';
const COPIAS = [4, 8, 12, 24], MOEDAS = [50, 100, 200, 400], soma = (l, n) => l.slice(0, n).reduce((a, b) => a + b, 0);
const CRISTAL = { Fire: 'Fire', Water: 'Water', Leaf: 'Grass', Electricity: 'Electric', Ice: 'Ice', Earth: 'Ground', Dark: 'Dark', Dragon: 'Dragon', Normal: 'Neutral' };
export const cristais = p => p.el.map(e => `PalAwakening_${CRISTAL[e]}`);
let E, X; export const carregarEstrelas = async () => { [E, X] = await Promise.all([carregar('estrelas'), carregar('evolui')]); };
const br = v => String(v).replace('.', ',');
// Troca cada faixa “40 a 80%” pelo valor daquela estrela.
const texto = (p, s) => { let t = esc(p.pd); (E[p.id] || []).forEach(v => { t = t.replace(new RegExp(`(^|[^\\d,])${br(v[0])} a ${br(v[4])}(?![\\d,])`, 'g'), `$1<b class="val">${num(v[s])}</b>`); }); return t.replace(/<\/b>%/g, '%</b>'); };
const st = { s: 0, d: false };
export function menuEstrelas(id) {
  const p = PAL[id], { s, d } = st, ganho = 1 + s * .05, extra = X[id] || [], at = [['PV', p.hp], ['Ataque', p.atk], ['Defesa', p.df]];
  return `<section class="evo" data-evo="${id}"><div class="evo-op" role="group" aria-label="Estrelas de ${esc(p.n)}">${[0, 1, 2, 3, 4].map(i => `<button type="button" data-est="${i}" aria-pressed="${i === s}" aria-label="${i} estrela${i === 1 ? '' : 's'}">${i ? '★'.repeat(i) : 'Sem estrela'}</button>`).join('')}<button type="button" class="desp" data-desp aria-pressed="${d}">Despertado</button></div>
    <div class="evo-r" aria-live="polite">${p.pd ? `<h3>${esc(p.ps)}</h3><p>${texto(p, s)}</p>` : ''}${extra.map(([n, v]) => `<p>${n}: <b class="val">${v[s] ? `+${num(v[s])}%` : 'sem bônus'}</b></p>`).join('')}
      <dl class="fatos">${at.map(([n, v]) => `<div><dt>${n} da espécie</dt><dd>${num(Math.round(v * ganho))}${s ? ` <small>+${s * 5}%</small>` : ''}${d ? ' <small>e cerca de +8%</small>' : ''}</dd></div>`).join('')}</dl>
      ${Object.keys(p.w).length ? `<p class="trabs">${Object.entries(p.w).map(([k, v]) => trab(k, Math.min(10, v + (s === 4)), s === 4)).join('')}</p><p class="ajuda">${s === 4 ? 'Com 4 estrelas, todas as aptidões sobem 1 nível.' : s ? 'Cada uma das três primeiras estrelas também sobe 1 nível em uma aptidão. O jogo mostra qual antes de você confirmar.' : 'Aptidões sem nenhuma melhoria.'}</p>` : ''}
      ${s ? `<h4>Quanto custa chegar aqui</h4><p><b>${soma(COPIAS, s)}</b> ${esc(p.n)} no Casulo de Condensação${s > 1 ? ` (${COPIAS.slice(0, s).join(', ').replace(/, ([^,]*)$/, ' e $1')})` : ''}, ou ${linkItem('DogCoin', `<b>${soma(MOEDAS, s)}</b>`)} em Promaçãs, uma para cada estrela.</p>` : ''}
      ${d && !p.el.length ? `<h4>Como despertar ${esc(p.n)}</h4><p>Este Pal não tem elemento nos dados do jogo, e o cristal precisa ser do mesmo elemento. Não sei qual serviria.</p>` : d ? `<h4>Como despertar ${esc(p.n)}</h4><p>Faça ${cristais(p).map(c => linkItem(c)).join(p.el.length > 1 ? '<span>ou</span>' : '')} e use em ${esc(p.n)} com ele na equipe. Cada cristal leva 50 fulgoritas do mesmo elemento e 10 ${linkItem('WorldTreeHolyWater')}.</p><p>PV, Ataque e Defesa sobem de 7 a 10%, conforme os testes, para sempre. A habilidade de parceiro e a velocidade de trabalho não mudam. <a href="#/fortalecer?despertar=1">Ver tudo sobre despertar</a></p>` : ''}</div></section>`;
}
// Liga os botões. Todos os menus da tela dividem a mesma escolha, então trocar de Pal mantém a estrela.
export const ligarEstrelas = raiz => raiz.addEventListener('click', e => { const b = e.target.closest('[data-est],[data-desp]'); if (!b) return; if ('desp' in b.dataset) st.d = !st.d; else st.s = +b.dataset.est; const x = b.closest('.evo'), alvo = 'desp' in b.dataset ? '[data-desp]' : `[data-est="${st.s}"]`, id = x.dataset.evo; x.outerHTML = menuEstrelas(id); raiz.querySelector(`[data-evo="${id}"] ${alvo}`)?.focus({ preventScroll: true }); });
