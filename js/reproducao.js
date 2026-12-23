// Reprodução: resultado, pares, rota mais curta com o que se tem e chance de herança.
import { carregar, basico, PALS, PAL, esc, corPal, imgPal, linkPal, escolherPal, conjunto, estado, semAcento, $, $$, num } from './base.js';
let R;
async function tabela() {
  if (R) return R; const d = await carregar('reproducao'); const b = atob(d.m), u = new Uint8Array(b.length);
  for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
  const n = d.ids.length, m = new Uint16Array(u.buffer), esp = new Set(d.esp.flatMap(([a, c]) => [a * n + c, c * n + a]));
  return R = { ids: d.ids, n, m, gen: d.gen, esp };
}
// Resultados possíveis de um par (dois pares do jogo dependem do sexo dos pais).
export async function cruzar(a, b) {
  const t = await tabela(), i = t.ids.indexOf(a), k = t.ids.indexOf(b), c = t.m[i * t.n + k];
  if (c < t.n) return [{ id: t.ids[c], esp: t.esp.has(i * t.n + k) }];
  return t.gen.filter(g => (g[0] === i && g[1] === k) || (g[0] === k && g[1] === i)).map(g => ({ id: t.ids[g[2]], esp: true, nota: `${PAL[t.ids[g[0]]].n} ${g[3] === 'Male' ? 'macho' : 'fêmea'} com ${PAL[t.ids[g[1]]].n} ${g[4] === 'Male' ? 'macho' : 'fêmea'}` }));
}
export async function paresDe(filho) {
  const t = await tabela(), f = t.ids.indexOf(filho), o = [];
  for (let i = 0; i < t.n; i++) for (let k = i; k < t.n; k++) if (t.m[i * t.n + k] === f) o.push([t.ids[i], t.ids[k], t.esp.has(i * t.n + k)]);
  t.gen.forEach(g => { if (g[2] === f) o.push([t.ids[g[0]], t.ids[g[1]], true, `${g[3] === 'Male' ? 'macho' : 'fêmea'} com ${g[4] === 'Male' ? 'macho' : 'fêmea'}`]); });
  return o;
}
// Rota curta a partir de um conjunto de Pals: o custo de um Pal é o dos pais mais um.
async function rota(tenho, alvo) {
  const t = await tabela(), custo = new Float64Array(t.n).fill(Infinity), pais = new Map(), f = t.ids.indexOf(alvo);
  tenho.forEach(x => { custo[t.ids.indexOf(x)] = 0; });
  for (let mudou = true, volta = 0; mudou && volta < 60; volta++) {
    mudou = false;
    for (let x = 0; x < t.n; x++) {
      if (custo[x] === Infinity) continue;
      for (let y = x; y < t.n; y++) {
        const v = x === y ? custo[x] + 1 : custo[x] + custo[y] + 1, c = t.m[x * t.n + y];
        if (v === Infinity) continue;
        if (c < t.n) { if (v < custo[c]) { custo[c] = v; pais.set(c, [x, y]); mudou = true; } }
        else for (const g of t.gen) if (((g[0] === x && g[1] === y) || (g[0] === y && g[1] === x)) && v < custo[g[2]]) { custo[g[2]] = v; pais.set(g[2], [x, y]); mudou = true; }
      }
    }
  }
  if (custo[f] === Infinity) return null;
  const o = [], visto = new Set(), vai = c => { if (visto.has(c) || !pais.has(c)) return; visto.add(c); pais.get(c).forEach(vai); o.push([...pais.get(c), c].map(i => t.ids[i])); }; vai(f); return o;
}
// Linha de herança: do Pal que tem a passiva até o alvo, com qualquer parceiro.
async function linhagem(de, alvo) {
  const t = await tabela(), a = t.ids.indexOf(de), f = t.ids.indexOf(alvo), ant = new Map([[a, null]]), fila = [a];
  while (fila.length) { const i = fila.shift(); if (i === f) break; for (let k = 0; k < t.n; k++) { const c = t.m[i * t.n + k]; if (c < t.n && !ant.has(c)) { ant.set(c, [i, k]); fila.push(c); } } }
  if (!ant.has(f)) return null; const o = []; let c = f;
  while (ant.get(c)) { const [i] = ant.get(c), com = []; for (let k = 0; k < t.n; k++) if (t.m[i * t.n + k] === c) com.push(t.ids[k]); o.unshift({ de: t.ids[i], com, para: t.ids[c] }); c = i; }
  return o;
}
const comb = (n, k) => { if (k < 0 || k > n) return 0; let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return r; };
export function chance(total, quero, bolo) {
  if (quero > total || quero > 4) return 0; if (!quero) return 1;
  const p = bolo ? { 4: 1 } : { 1: .4, 2: .3, 3: .2, 4: .1 }; let s = 0;
  for (const [n, w] of Object.entries(p)) { const k = Math.min(+n, total); if (k >= quero) s += w * comb(total - quero, k - quero) / comb(total, k); }
  return s;
}

const vaga = (id, rot, i) => `<button type="button" class="vaga ${id ? 'cheia' : ''}" ${id ? `style="${corPal(id)}"` : ''} data-v="${i}">${id ? `${imgPal(id, 144)}<b>${esc(PAL[id].n)}</b>` : `<span>${rot}</span>`}</button>`;
const linhaPar = ([a, b, e, nota]) => `<li class="par">${linkPal(a)}<span class="op">+</span>${linkPal(b)}${(e && a !== b) || nota ? `<em>${nota || 'combinação especial'}</em>` : ''}</li>`;

export async function paginaReproducao(tela, args, modo = 'filhote') {
  await basico(); await tabela();
  const modos = { filhote: 'Pais e filhote', pais: 'Quem gera este Pal', rota: 'Rota com meus Pals', heranca: 'Herança de passivas' };
  tela.innerHTML = `<div class="pag"><h1>Reprodução</h1><nav class="abas linha" aria-label="Ferramentas de reprodução">${Object.entries(modos).map(([k, v]) => `<a href="#/reproducao/${k}" ${k === modo ? 'aria-current="page"' : ''}>${v}</a>`).join('')}</nav><div id="ferramenta"></div></div>`;
  const F = $('#ferramenta', tela);
  if (modo === 'pais') {
    let alvo = args.get('pal') || null, filtro = '';
    const des = async () => {
      const l = alvo ? await paresDe(alvo) : [];
      F.innerHTML = `<div class="conta"><div>${vaga(alvo, 'Escolher o filhote', 0)}</div>${alvo ? `<div class="res"><h2>${num(l.length)} ${l.length === 1 ? 'par gera' : 'pares geram'} ${esc(PAL[alvo].n)}</h2><p>${esp(l, alvo)}</p><input type="search" placeholder="Filtrar por um dos pais" aria-label="Filtrar por um dos pais"></div>` : '<p class="ajuda">Escolha um Pal para ver todos os pares de pais que geram ele.</p>'}</div><ul class="pares"></ul>`;
      const m = () => { const t = semAcento(filtro); $('.pares', F).innerHTML = l.filter(([a, b]) => PAL[a].b.includes(t) || PAL[b].b.includes(t)).sort((x, y) => (y[2] ? 1 : 0) - (x[2] ? 1 : 0)).map(linhaPar).join(''); }; m();
      const q = $('input', F); if (q) q.oninput = () => { filtro = q.value; m(); };
      $('.vaga', F).onclick = async () => { const p = await escolherPal('Qual filhote você quer?'); if (p) { alvo = p; filtro = ''; des(); } };
    };
    const esp = (l, a) => l.length === 1 && l[0][0] === a && l[0][1] === a ? 'Só nasce de dois Pals iguais a ele.' : l.some(x => x[2]) ? 'As combinações especiais aparecem primeiro.' : 'Clique em um dos pais para abrir a ficha.';
    return des();
  }
  if (modo === 'rota') {
    const tenho = conjunto('tenho'); let alvo = args.get('pal') || null, busca = '';
    const des = async () => {
      F.innerHTML = `<div class="conta"><div>${vaga(alvo, 'Escolher o objetivo', 0)}</div><div class="res" id="rota"></div></div><h2>Pals que eu tenho <small id="qt"></small></h2><p class="ajuda">Toque nos que você já capturou. A lista fica salva neste navegador e é a mesma da página de Pals.</p><input type="search" placeholder="Filtrar pelo nome" aria-label="Filtrar meus Pals" value="${esc(busca)}"><div class="mural"></div><button type="button" class="botao ver-rota"></button>`;
      const m = () => { $('.mural', F).innerHTML = PALS.filter(p => p.b.includes(semAcento(busca))).map(p => `<button type="button" data-id="${p.id}" aria-pressed="${tenho.has(p.id)}">${imgPal(p.id, 64)}<span>${esc(p.n)}</span></button>`).join(''); };
      const calc = async () => {
        $('#qt', F).textContent = tenho.size; const c = $('#rota', F);
        if (!alvo || tenho.size < 1) { c.innerHTML = '<p class="ajuda">Escolha o Pal que você quer e marque abaixo os que você já tem. Uma rota curta aparece aqui.</p>'; return; }
        const r = await rota([...tenho], alvo); $('.ver-rota', F).textContent = r === null ? 'Ainda sem rota' : r.length ? `Ver rota: ${r.length} ${r.length === 1 ? 'cruzamento' : 'cruzamentos'}` : 'Você já tem este Pal';
        c.innerHTML = r === null ? `<h2>Sem rota com esses Pals</h2><p>Nenhuma sequência de cruzamentos chega em ${esc(PAL[alvo].n)}. Capture outra espécie e marque na lista.</p>` : !r.length ? `<h2>Você já tem ${esc(PAL[alvo].n)}</h2>` : `<h2>${r.length} ${r.length === 1 ? 'cruzamento' : 'cruzamentos'} até ${esc(PAL[alvo].n)}</h2><ol class="passos">${r.map(([a, b, f]) => `<li>${linkPal(a)}<span class="op">+</span>${linkPal(b)}<span class="op">=</span>${linkPal(f)}</li>`).join('')}</ol>`;
      };
      m(); calc(); $('.ver-rota', F).onclick = () => scrollTo({ top: 0, behavior: 'smooth' }); const q = $('input[type=search]', F); q.oninput = () => { busca = q.value; m(); };
      $('.mural', F).onclick = e => { const b = e.target.closest('[data-id]'); if (!b) return; const i = b.dataset.id; tenho.has(i) ? tenho.delete(i) : tenho.add(i); estado.gravar('tenho', [...tenho]); b.setAttribute('aria-pressed', tenho.has(i)); calc(); };
      $('.vaga', F).onclick = async () => { const p = await escolherPal('Qual Pal você quer?'); if (p) { alvo = p; des(); } };
    };
    return des();
  }
  if (modo === 'heranca') {
    let de = args.get('de') || null, para = args.get('pal') || null;
    const des = async () => {
      F.innerHTML = `<h2>Levar uma passiva de um Pal para outro</h2><div class="conta par2">${vaga(de, 'Pal que tem a passiva', 0)}<span class="op g">até</span>${vaga(para, 'Pal que vai receber', 1)}<div class="res" id="lin"></div></div>
      <h2>Chance de herdar</h2><p class="ajuda">Conta por ovo, antes de mutação. Some as passivas diferentes que os dois pais têm juntos.</p>
      <div class="campos"><label>Passivas diferentes nos pais<input type="number" min="1" max="8" value="4" id="tot"></label><label>Quantas delas você quer no filhote<input type="number" min="1" max="4" value="2" id="qr"></label><label class="cx"><input type="checkbox" id="bolo"> Usar Bolo Especial</label></div><p class="grande" id="ch"></p><p id="ovos"></p>`;
      const c = () => { const p = chance(+$('#tot', F).value, +$('#qr', F).value, $('#bolo', F).checked); $('#ch', F).textContent = num(p * 100) + '%'; $('#ovos', F).textContent = p ? `Em média, 1 a cada ${num(Math.ceil(1 / p * 10) / 10)} ovos traz todas as que você quer.` : 'Não dá: você pediu mais passivas do que os pais têm.'; };
      $$('.campos input', F).forEach(i => i.oninput = c); c();
      $$('.vaga', F).forEach((b, i) => b.onclick = async () => { const p = await escolherPal(i ? 'Quem vai receber a passiva?' : 'Quem tem a passiva?'); if (p) { i ? para = p : de = p; des(); } });
      if (de && para) { const l = await linhagem(de, para); $('#lin', F).innerHTML = l === null ? '<p>Não há linhagem entre esses dois.</p>' : !l.length ? '<p>É o mesmo Pal: cruze dois dele.</p>' : `<ol class="passos">${l.map(x => `<li>${linkPal(x.de)}<span class="op">+</span>${linkPal(x.com[0])}<span class="op">=</span>${linkPal(x.para)}${x.com.length > 1 ? `<details><summary>ou outros ${x.com.length - 1} parceiros</summary>${x.com.slice(1).map(i => linkPal(i)).join('')}</details>` : ''}</li>`).join('')}</ol>`; }
    };
    return des();
  }
  let a = args.get('a') || null, b = args.get('b') || null;
  const des = async () => {
    const r = a && b ? await cruzar(a, b) : [];
    F.innerHTML = `<div class="conta par2">${vaga(a, 'Escolher o primeiro pai', 0)}<span class="op g">+</span>${vaga(b, 'Escolher o segundo pai', 1)}<span class="op g igual">=</span><div class="saida">${r.length ? r.map(x => `<a href="#/pals/${x.id}" style="${corPal(x.id)}">${imgPal(x.id, 144)}<b>${esc(PAL[x.id].n)}</b>${x.nota || (x.esp && a !== b) ? `<em>${x.nota || 'combinação especial'}</em>` : ''}</a>`).join('') : `<p>${a && b ? 'Esse par não gera ovo.' : 'O filhote aparece aqui'}</p>`}</div></div>${a ? `<h2>Tudo que ${esc(PAL[a].n)} pode gerar</h2><ul class="pares"></ul>` : '<p class="ajuda">Escolha um Pal para ver tudo que ele gera, ou dois para ver o filhote.</p>'}`;
    if (a) { const t = R, i = t.ids.indexOf(a); $('.pares', F).innerHTML = t.ids.map((id, k) => [id, t.m[i * t.n + k]]).filter(x => x[1] < t.n).map(([id, c]) => `<li class="par"><span class="op">+</span>${linkPal(id)}<span class="op">=</span>${linkPal(t.ids[c])}</li>`).join(''); }
    $$('.vaga', F).forEach((v, i) => v.onclick = async () => { const p = await escolherPal(i ? 'Segundo pai' : 'Primeiro pai'); if (p) { i ? b = p : a = p; des(); } });
  };
  des();
}
