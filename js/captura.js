// Chance de captura. Fórmula obtida pela comunidade; a Pocketpair não publica uma oficial.
import { basico, estado, esc, num, corPal, $, $$, PALS, PAL, ITEM, imgPal, imgItem, escolherPal } from './base.js';
export const ESFERAS = [['PalSphere', 7], ['PalSphere_Mega', 14], ['PalSphere_Giga', 20], ['PalSphere_Tera', 27], ['PalSphere_Master', 33], ['PalSphere_Legend', 38], ['PalSphere_Ultimate', 44], ['PalSphere_Exotic', 50], ['PalSphere_Ancient_1', 58], ['PalSphere_Ancient_2', 64]];
export function chanceCaptura({ esfera, nivel, pv, especie = 1, estatua = 0, cabeca = false, efeitos = 0, sono = false, mundo = 1, alfa = false }) {
  const d = esfera + estatua * .5 + (cabeca ? 2 : 0) - nivel, n = Math.min(1, Math.max(0, (d + 50) / 99)), a = 1.3 ** -pv * n;
  const base = a >= .5 ? 1 - (2 - 2 * a) ** 9 / 2 : 256 * a ** 9;
  return Math.min(1, Math.max(0, base * (1 + .3 * efeitos + (sono ? .35 : 0)) * especie * (alfa ? .7 : 1) * mundo));
}
export async function captura(tela, args) {
  await basico(); const f = { pal: args.get('pal') || 'Kitsunebi', nivel: 20, pv: 25, estatua: estado.ler('estatua', 0), efeitos: 0, sono: false, cabeca: false, alfa: false, mundo: 1 };
  if (!PAL[f.pal]) f.pal = 'Kitsunebi';
  tela.innerHTML = `<div class="pag"><h1>Chance de captura</h1><div class="captura"><form><button type="button" class="vaga"></button>
    <label>Nível do Pal<input type="number" name="nivel" min="1" max="100" value="${f.nivel}"></label>
    <label>PV restante <output></output><input type="range" name="pv" min="1" max="100" value="${f.pv}"></label>
    <label>Estátua do Poder, nível de captura<input type="number" name="estatua" min="0" max="15" value="${f.estatua}"></label>
    <label>Efeitos no alvo<select name="efeitos"><option value="0">Nenhum</option><option value="1">Um (queimadura, veneno…)</option><option value="2">Dois</option></select></label>
    <label>Taxa do mundo<select name="mundo"><option value="2">Fácil (2)</option><option value="1" selected>Normal (1)</option><option value="0.8">Difícil (0,8)</option></select></label>
    <label class="cx"><input type="checkbox" name="sono"> Está dormindo</label><label class="cx"><input type="checkbox" name="cabeca"> Acertar o ponto fraco</label><label class="cx"><input type="checkbox" name="alfa"> É um Pal Alfa</label></form>
    <div><div class="rola"><table class="empilha cap"><thead><tr><th>Esfera</th><th>Chance</th><th>Pelas costas ou com menos de 50% de PV</th><th>Esferas para 95%</th></tr></thead><tbody></tbody></table></div>
    <p class="ajuda">É uma estimativa. A Pocketpair não publica a fórmula; esta foi obtida pela comunidade, e reproduziu os números de outra calculadora com o Foxparks. O desconto do Alfa (cerca de 30%) é o ponto menos certo. A mira do jogo mostra outro número, porque soma as três balançadas de outro jeito.</p></div></div></div>`;
  const fo = $('form', tela), des = () => {
    const p = PAL[f.pal]; $('.vaga', fo).className = 'vaga cheia'; $('.vaga', fo).style.cssText = corPal(p.id); $('.vaga', fo).innerHTML = `${imgPal(p.id, 144)}<b>${esc(p.n)}</b>`; $('output', fo).textContent = f.pv + '%';
    $('tbody', tela).innerHTML = ESFERAS.map(([i, e]) => { const c = chanceCaptura({ ...f, esfera: e, pv: f.pv / 100, especie: p.cap }), t = c ** (5 / 9), real = f.pv < 50 || c >= .5 ? t : c, q = real >= 1 ? 1 : real < .0005 ? null : Math.ceil(Math.log(.05) / Math.log(1 - real)); return `<tr><th><a class="ref" href="#/itens/${i}">${imgItem(ITEM[i], 36)}<span>${esc(ITEM[i].n)}</span></a></th><td data-r="Chance"><span class="barra" style="--v:${c * 100}%"></span><b>${num(c * 100)}%</b></td><td data-r="Costas ou PV baixo"><span class="barra costas" style="--v:${t * 100}%"></span><b>${num(t * 100)}%</b></td><td data-r="Para 95%">${q ? num(q) : 'Troque'}</td></tr>`; }).join('');
  };
  fo.oninput = e => { const t = e.target; if (!t.name) return; f[t.name] = t.type === 'checkbox' ? t.checked : Math.min(t.max || 1e9, Math.max(t.min || 0, +t.value || 0)); if (t.name === 'estatua') estado.gravar('estatua', f.estatua); des(); };
  fo.onsubmit = e => e.preventDefault();
  $('.vaga', fo).onclick = async () => { const i = await escolherPal('Qual Pal você quer capturar?'); if (i) { f.pal = i; des(); } }; des();
}
