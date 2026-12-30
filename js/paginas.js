import { FAIXAS, LISTAS, notas, letra } from './nota.js';
import { situacao, sincronizar, conectar, desligar } from './sinc.js';
import { carregar, basico, NAO_LANCADOS, estado, conjunto, alternar, esc, semAcento, num, $, $$, N, PALS, PAL, ITENS, ITEM, HAB, numPal, imgPal, imgItem, elem, elemSo, COR, corPal, selo, trab, linkPal, linkItem, RAR, rarPal, emBlocos, escolherPal } from './base.js';
import { pronta } from './conquistas.js';
import { carregarAcesso, alcanca, comoTer, campoNivel, ligarNivel, SO_INVOCACAO } from './nivel.js';
import { FORTE } from './elementos.js';
import { carregarEstrelas, menuEstrelas, ligarEstrelas } from './evoluir.js';
import { carregarPassivas, menuPassivas, ligarPassivas, barra as barraPas, efeitos, comoConseguir } from './passivas.js';
import { cruzar, paresDe } from './reproducao.js';

const TRAB = ['EmitFlame', 'Watering', 'Seeding', 'GenerateElectricity', 'Handcraft', 'Collection', 'Deforest', 'Mining', 'ProductMedicine', 'Cool', 'Transport', 'MonsterFarm'];
const TAM = { XS: 'Minúsculo', S: 'Pequeno', M: 'Médio', L: 'Grande', XL: 'Enorme' };
const MONT = { voo: 'Voadora', terra: 'Terrestre', agua: 'Aquática' };
const ELS = ['Normal', 'Fire', 'Water', 'Leaf', 'Electricity', 'Ice', 'Earth', 'Dark', 'Dragon'];
export { FORTE };
const fracoA = e => ELS.filter(x => FORTE[x].includes(e));
const opt = (l, v) => l.map(([a, b]) => `<option value="${a}" ${a === v ? 'selected' : ''}>${b}</option>`).join('');
const cx = (tela, h, faixa = '') => { tela.innerHTML = `${faixa}<div class="pag">${h}</div>`; return faixa ? tela : tela.firstElementChild; };
const botTenho = (id, t) => `<button type="button" class="tenho" data-t="${id}" aria-pressed="${t}">${t ? 'Tenho' : 'Não tenho'}</button>`;
const fileira = sel => `<div class="elementos" role="group" aria-label="Filtrar por elemento">${ELS.map(e => `<button type="button" data-el="${e}" aria-pressed="${e === sel}" aria-label="${N.el[e]}" title="${N.el[e]}" style="--ec:${COR[e][0]}"><img class="${COR[e][1] === '#ffffff' ? '' : 'esc'}" src="img/ui/eb_${e.toLowerCase()}.webp" width="26" height="26" alt=""></button>`).join('')}</div>`;
const naoAchou = (tela, o, volta, rot) => cx(tela, `<h1>${o}</h1><p>Este endereço não aponta para nada na wiki. <a href="${volta}">${rot}</a></p>`);
const barra = (v, max) => `<span class="barra" style="--v:${Math.min(100, v / max * 100)}%"></span>`;

export async function inicio(tela) {
  await basico(); const tenho = conjunto('tenho');
  const faixa = `<section class="abertura"><div><h1>Todos os Pals, onde vivem e com quem cruzam.</h1><p>Meu caderno de Palworld, na versão 1.1.</p><p class="lin"><a class="botao" href="#/mapa">Abrir o mapa</a><a class="botao vazado" href="#/reproducao">Cruzar dois Pals</a></p></div></section>`;
  const p = cx(tela, `<div class="topo-parede"><h2>Paldeck</h2>${fileira('')}</div><ul class="parede" aria-label="Pals"></ul><button type="button" class="botao claro ver-todos"></button>
    <section class="atalhos"><div><h2>Planejar</h2><a href="#/reproducao/filhote">Que filhote nasce deste par?</a><a href="#/reproducao/rota">Como chego num Pal com os que tenho?</a><a href="#/time">Montar um time de cinco</a><a href="#/base">Planejar uma base</a><a href="#/captura">Que esfera eu uso neste Pal?</a><a href="#/ranking">Quem trabalha melhor na base?</a></div>
    <div><h2>Procurar</h2><a href="#/comerciantes">O que cada comerciante vende</a><a href="#/itens">Como fazer e onde achar um item</a><a href="#/tecnologias">O que libera em cada nível</a><a href="#/guias">Guias: torres, começo, rancho e armas</a><a href="#/mapa?nivel">Mapa colorido por nível</a></div>
    <div><h2>Meu jogo</h2><p><b>${tenho.size}</b> de ${PALS.length} Pals marcados</p><p><b>${num(conjunto('achados').size)}</b> pontos encontrados no mapa</p><a href="#/conquistas">Conquistas da Steam</a><a href="#/progresso">Ver e guardar meu progresso</a></div></section>`, faixa);
  let el = '', todos = false; const w = $('.parede', p), b = $('.ver-todos', p), cabe = innerWidth <= 760 ? 42 : 112;
  const des = () => { const l = PALS.filter(x => !el || x.el.includes(el)), v = todos || el ? l : l.slice(0, cabe); w.innerHTML = v.map(x => `<li><a href="#/pals/${x.id}" class="${tenho.has(x.id) ? 'meu' : ''}" style="${corPal(x.id)}">${imgPal(x.id, 72)}<span>${esc(x.n)}</span></a></li>`).join(''); b.hidden = v.length === l.length; b.textContent = `Mostrar os ${l.length} Pals`; };
  b.onclick = () => { todos = true; des(); };
  $('.elementos', p).onclick = e => { const x = e.target.closest('button'); if (!x) return; el = el === x.dataset.el ? '' : x.dataset.el; $$('button', x.parentElement).forEach(q => q.setAttribute('aria-pressed', q.dataset.el === el)); des(); };
  des();
}

export async function pals(tela, args) {
  await basico(); const f = { q: '', el: args.get('el') || '', w: args.get('w') || '', m: '', o: 'num', so: args.get('so') || '', fx: '' }, G = notas().geral;
  const p = cx(tela, `<div class="titulo"><h1>Pals</h1><a class="botao claro" href="#/ranking/geral">Ver classificação</a></div><div class="filtro">
    <input type="search" data-f="q" placeholder="Nome" aria-label="Nome">
    <button type="button" class="abre-extra" aria-expanded="false">Mais filtros</button>${fileira(f.el)}<div class="extras">
    <select data-f="w" aria-label="Aptidão">${opt([['', 'Toda aptidão'], ...TRAB.map(e => [e, N.trab[e]])], f.w)}</select>
    <select data-f="m" aria-label="Montaria">${opt([['', 'Montaria ou não'], ...Object.entries(MONT).map(([a, b]) => [a, 'Montaria ' + b.toLowerCase()])], '')}</select>
    <select data-f="so" aria-label="Situação">${opt([['', 'Todos'], ['tenho', 'Só os que tenho'], ['falta', 'Só os que faltam'], ['not', 'Só noturnos'], ['inv', 'Só de invocação']], f.so)}</select>
    <select data-f="fx" aria-label="Classificação">${opt([['', 'Toda classificação'], ...FAIXAS.map(x => [x, 'Classificação ' + x])], '')}</select>
    <select data-f="o" aria-label="Ordem">${opt([['num', 'Ordem do Paldeck'], ['nota', 'Classificação'], ['n', 'Nome'], ['atk', 'Ataque'], ['df', 'Defesa'], ['hp', 'PV'], ['spr', 'Velocidade montado'], ['r', 'Raridade'], ['cr', 'Poder de reprodução']], 'num')}</select></div>
    <output></output></div><ul class="linhas pals"></ul>`);
  const des = () => {
    const t = conjunto('tenho'); let l = PALS.filter(x => (!f.q || x.b.includes(semAcento(f.q))) && (!f.el || x.el.includes(f.el)) && (!f.w || x.w[f.w]) && (!f.m || x.mt === f.m) && (!f.fx || G.faixa[x.id] === f.fx) && (!f.so || (f.so === 'not' ? x.not : f.so === 'inv' ? SO_INVOCACAO[x.id] : f.so === 'tenho' ? t.has(x.id) : !t.has(x.id))));
    if (f.w && f.o === 'num') l.sort((a, b) => b.w[f.w] - a.w[f.w]);
    else if (f.o === 'nota') { const o = new Map(G.ordem.map((x, i) => [x.id, i])); l.sort((a, b) => o.get(a.id) - o.get(b.id)); } else if (f.o === 'n') l.sort((a, b) => a.n.localeCompare(b.n)); else if (f.o === 'cr') l.sort((a, b) => a.cr - b.cr); else if (f.o !== 'num') l.sort((a, b) => b[f.o] - a[f.o]);
    $('output', p).textContent = `${l.length} Pals`;
    emBlocos($('.linhas', p), l, x => `<li><a href="#/pals/${x.id}">${imgPal(x.id, 64)}${letra('geral', x.id)}<b>${esc(x.n)}${SO_INVOCACAO[x.id] ? '<em class="inv">Só em invocação</em>' : ''}</b><i>${numPal(x)}</i></a><span class="els">${x.el.map(elemSo).join('')}</span><span class="trabs">${Object.entries(x.w).map(([k, v]) => trab(k, v, k === f.w)).join('')}</span><span class="nums"><span>PV <b>${x.hp}</b></span><span>Atq <b>${x.atk}</b></span><span>Def <b>${x.df}</b></span></span>${botTenho(x.id, t.has(x.id))}</li>`);
  };
  p.addEventListener('input', e => { const k = e.target.dataset.f; if (k) { f[k] = e.target.value; des(); } });
  p.addEventListener('click', e => { const q = e.target.closest('[data-el]'); if (q) { f.el = f.el === q.dataset.el ? '' : q.dataset.el; $$('[data-el]', p).forEach(z => z.setAttribute('aria-pressed', z.dataset.el === f.el)); des(); } const x = e.target.closest('.abre-extra'); if (x) x.setAttribute('aria-expanded', $('.extras', p).classList.toggle('aberto')); const b = e.target.closest('[data-t]'); if (b) { const v = alternar('tenho', b.dataset.t); b.setAttribute('aria-pressed', v); b.textContent = v ? 'Tenho' : 'Não tenho'; } });
  des();
}

// Pals que ninguém captura: a primeira cópia sempre vem do ovo que a invocação dá.
const invocacao = x => { const [nv, tab, las, ovo] = SO_INVOCACAO[x.id]; return `<div class="aviso"><b>Só existe em invocação.</b><p>${esc(x.n)} não aparece no mapa, não dá para capturar na luta e não nasce de outros Pals. O primeiro sempre vem do ovo que você ganha ao vencer.</p></div><ol class="passos ordem"><li><b>Junte 4 lascas</b><span>Saem de baús, acampamentos inimigos e expedições. ${linkItem(las)}</span></li><li><b>Faça a tabuleta</b><span>${linkItem(tab)}</span></li><li><b>Invoque e vença</b><span>No Altar de Invocação, contra um chefe de nível ${nv}. Escolha a Área de Raide para não estragar a base. <a href="#/farm/raides">Como se preparar</a></span></li><li><b>Choque o ovo</b><span>Todo ovo dessa luta é de ${esc(x.n)}, com 10% de chance de vir Alfa. ${linkItem(ovo)}</span></li><li><b>Para ter mais</b><span>${x.id === 'NightLady' ? 'Cruze Bellanoir com Bellanoir ou com Bellanoir Libero.' : `Com dois de sexos diferentes, cruze ${esc(x.n)} com ${esc(x.n)}.`} Fora isso, só vencendo de novo.</span></li></ol>`; };

export async function pal(tela, args, id) {
  await basico(); await Promise.all([carregarEstrelas(), carregarAcesso(), carregarPassivas()]); const x = PAL[id]; if (!x) return naoAchou(tela, 'Pal não encontrado', '#/pals', 'Ver todos os Pals');
  if (NAO_LANCADOS.has(id)) { cx(tela, `<h1>${esc(x.n)}</h1><div class="aviso"><b>Este Pal ainda não foi lançado.</b><p>Ele aparece nos arquivos do jogo, mas não dá para capturar, cruzar nem comprar na versão 1.1. Só existe em quem usa mods.</p></div><p>${imgPal(id, 144)}</p><p class="els">${x.el.map(e => selo(e)).join('')}</p><p><a class="botao" href="#/pals">Ver os Pals do jogo</a></p>`); return; }
  const [hab, lojas, pares] = await Promise.all([carregar('habitats'), carregar('lojas'), paresDe(id)]);
  const h = hab.pals[id], fr = [...new Set(x.el.flatMap(fracoA))], fo = [...new Set(x.el.flatMap(e => FORTE[e]))], vende = lojas.filter(l => l.pals?.includes(id)), ant = PALS[x.i - 1], prox = PALS[x.i + 1];
  document.title = `${x.n} | Caderno de Campo`;
  const M = k => Math.max(...PALS.map(p => p[k]));
  const faixa = `<header class="faixa" style="${corPal(id)}"><div><p class="num">${x.num ? 'Paldeck ' + numPal(x) : 'Fora do Paldeck'}</p><h1>${esc(x.n)}</h1><p class="els">${x.el.map(e => selo(e)).join('')}</p>${botTenho(id, conjunto('tenho').has(id))}</div><img src="img/pal/t_${id.toLowerCase()}_icon_normal.webp" width="320" height="320" alt=""></header>`;
  const p = cx(tela, `<p class="desc">${esc(x.d)}</p>${SO_INVOCACAO[id] ? invocacao(x) : ''}
    <dl class="fatos"><div><dt>Raridade</dt><dd>${rarPal(x.r)} (${x.r})</dd></div><div><dt>Tamanho</dt><dd>${TAM[x.sz] || x.sz}</dd></div><div><dt>Período</dt><dd>${x.not ? 'Noturno' : 'Diurno'}</dd></div><div><dt>Fome</dt><dd>${x.fome}</dd></div><div><dt>Chance de macho</dt><dd>${x.macho}%</dd></div><div><dt>Montaria</dt><dd>${MONT[x.mt] || 'Não'}</dd></div><div><dt>Valor de venda</dt><dd>${num(x.preco)}</dd></div></dl>
    <p class="notas">${Object.keys(LISTAS).filter(k => notas()[k].faixa[id]).map(k => `<a href="#/ranking/${k}">${letra(k, id)}${k === 'voo' || k === 'terra' ? 'Montaria' : LISTAS[k].n}</a>`).join('')}</p>
    <div class="colunas"><div>
      <h2>Habilidade, estrelas e despertar</h2>${menuEstrelas(x.id)}<p class="ajuda">${x.num ? comoTer(x.id) + '. ' : ''}<a href="#/fortalecer?pal=${x.id}">Como melhorar um Pal</a></p>
      ${x.num ? `<h2>Melhores passivas</h2>${menuPassivas(x.id)}<p class="ajuda"><a href="#/reproducao/heranca">Como passar para os filhotes</a></p>` : ''}
      <h2>Aptidão para trabalho</h2><ul class="apt">${Object.entries(x.w).map(([k, v]) => `<li><a class="tr" href="#/pals?w=${k}"><img src="img/ui/tr_${k}.webp" width="26" height="26" alt="">${N.trab[k]}</a>${barra(v, 8)}<b>${v}</b></li>`).join('') || '<li>Não trabalha na base.</li>'}</ul>
      <h2>Atributos</h2><ul class="apt">${[['PV', 'hp'], ['Ataque', 'atk'], ['Defesa', 'df'], ['Fôlego', 'stm'], ['Corrida', 'run'], ['Corrida montado', 'spr'], ['Transporte', 'tr']].map(([n, k]) => `<li><span>${n}</span>${barra(x[k], M(k))}<b>${num(x[k])}</b></li>`).join('')}</ul>
      <h2>Contra outros elementos</h2><p class="lin">Recebe mais dano de ${fr.map(elem).join('') || 'nenhum'}</p><p class="lin">Causa mais dano em ${fo.map(elem).join('') || 'nenhum'}</p>
    </div><div>
      <h2>Onde encontrar</h2>${h ? `<p>${Object.entries(h).map(([a, v]) => `${a === 'p' ? 'Ilhas Palpagos' : 'Árvore do Mundo'}: nível ${v[2][0] === v[2][1] ? v[2][0] : v[2].join(' a ')}${!v[0].length && v[1].length ? ', só à noite' : ''}`).join('. ')}.</p><p class="lin"><a class="botao" href="#/mapa?pal=${id}">Ver no mapa</a><a href="#/captura?pal=${id}">Chance de captura</a></p>` : SO_INVOCACAO[id] ? '<p>Não aparece no mapa. Só sai do ovo da invocação, explicado no alto da página.</p>' : `<p>Não aparece solto no mapa. ${x.num ? comoTer(id) + '.' : 'Consiga por chefes ou eventos.'}</p>`}
      ${vende.length ? `<p>À venda com: ${vende.map(l => `<a href="#/comerciantes/${l.id}">${l.n}</a>`).join(', ')}.</p>` : ''}
      <h2>O que derruba</h2><ul class="tab">${x.dr.map(([i, a, b, c]) => `<li>${linkItem(i)}<span>${a === b ? a : a + ' a ' + b}</span><b>${num(c)}%</b></li>`).join('') || '<li>Sem registro.</li>'}</ul>
      <h2>Reprodução</h2><p>Poder de reprodução <b>${num(x.cr)}</b>. ${pares.length === 1 ? 'Um par gera' : num(pares.length) + ' pares geram'} este Pal.</p><ul class="pares curta">${pares.sort((a, b) => b[2] - a[2]).slice(0, 5).map(([a, b]) => `<li class="par">${linkPal(a)}<span class="op">+</span>${linkPal(b)}</li>`).join('')}</ul><p class="lin"><a href="#/reproducao/pais?pal=${id}">Todos os pares</a><a href="#/reproducao/filhote?a=${id}">O que ele gera</a><a href="#/reproducao/rota?pal=${id}">Rota com meus Pals</a></p>
    </div></div>
    <h2>Habilidades ativas</h2><div class="rola"><table class="empilha"><thead><tr><th>Nível</th><th>Habilidade</th><th>Elemento</th><th>Poder</th><th>Recarga</th><th>Efeito</th></tr></thead><tbody>${x.sk.map(([k, l]) => { const s = HAB.ativas[k]; return `<tr><td data-r="Nível">${l}</td><th>${esc(s[0])}</th><td>${elem(s[1])}</td><td data-r="Poder">${s[2]}</td><td data-r="Recarga">${num(s[3])} s</td><td class="todo">${esc(s[4])}</td></tr>`; }).join('')}</tbody></table></div>
    <nav class="viz" aria-label="Pals vizinhos">${ant ? linkPal(ant.id) : '<span></span>'}${prox ? linkPal(prox.id) : ''}</nav>`, faixa);
  $('.tenho', p).onclick = e => { const v = alternar('tenho', id); e.target.setAttribute('aria-pressed', v); e.target.textContent = v ? 'Tenho' : 'Não tenho'; };
  ligarEstrelas(p); ligarPassivas(p);
}

const CAT = [['', 'Tudo', () => 1], ['arma', 'Armas', i => /Weapon/.test(i.a)], ['municao', 'Munição', i => i.a === 'Ammo'], ['armadura', 'Armaduras', i => i.a === 'Armor'], ['acessorio', 'Acessórios', i => i.a === 'Accessory'], ['planador', 'Planadores', i => i.a === 'Glider'], ['comida', 'Comida', i => i.a === 'Food'], ['consumo', 'Consumíveis', i => i.a === 'Consume' && i.b !== 'ConsumeWazaMachine'], ['fruto', 'Frutos de Técnica', i => i.b === 'ConsumeWazaMachine'], ['material', 'Materiais', i => i.a === 'Material' && i.b !== 'MaterialPalEgg'], ['ovo', 'Ovos', i => i.b === 'MaterialPalEgg'], ['esquema', 'Esquemas', i => i.a === 'Blueprint'], ['equip', 'Equipamento de Pal', i => i.b === 'Essential_PalGear'], ['essencial', 'Essenciais', i => i.a === 'Essential' && i.b !== 'Essential_PalGear']];
export async function itens(tela, args) {
  await basico(); const f = { q: '', c: args.get('c') || '', r: '', o: 'o' };
  const p = cx(tela, `<h1>Itens</h1><nav class="abas corre" aria-label="Categorias">${CAT.map(([k, n]) => `<button type="button" data-c="${k}" aria-pressed="${k === f.c}">${n}</button>`).join('')}</nav><div class="filtro"><input type="search" data-f="q" placeholder="Nome do item" aria-label="Nome do item"><select data-f="r" aria-label="Raridade">${opt([['', 'Toda raridade'], ...RAR.map((r, i) => [String(i), r])], '')}</select><select data-f="o" aria-label="Ordem">${opt([['o', 'Ordem do jogo'], ['n', 'Nome'], ['p', 'Valor'], ['atk', 'Ataque'], ['df', 'Defesa'], ['tl', 'Nível da técnica']], 'o')}</select><output></output></div><ul class="linhas itens"></ul>`);
  const des = () => {
    const c = CAT.find(x => x[0] === f.c)?.[2] || (() => 1), t = semAcento(f.q), v = i => ['atk', 'df'].includes(f.o) ? i.st[f.o] || 0 : i[f.o] || 0;
    const l = ITENS.filter(i => c(i) && (!t || semAcento(i.n).includes(t)) && (f.r === '' || String(Math.min(i.r, 4)) === f.r)).sort((a, b) => f.o === 'n' ? a.n.localeCompare(b.n) : f.o === 'o' ? a.o - b.o : f.o === 'tl' ? (a.tl || 999) - (b.tl || 999) : v(b) - v(a));
    $('output', p).textContent = `${num(l.length)} itens`;
    emBlocos($('.linhas', p), l, i => `<li><a class="r${Math.min(i.r, 4)}" href="#/itens/${encodeURIComponent(i.id)}">${imgItem(i, 48)}<b>${esc(i.n)}</b><i>${RAR[Math.min(i.r, 4)] || ''}</i></a><span class="dsc">${esc(i.d)}</span><span class="nums">${i.st.atk ? `<span>Ataque <b>${num(i.st.atk)}</b></span>` : ''}${i.st.df ? `<span>Defesa <b>${num(i.st.df)}</b></span>` : ''}${i.st.fome ? `<span>Fome <b>${num(i.st.fome)}</b></span>` : ''}<span>Valor <b>${num(i.p)}</b></span></span></li>`);
  };
  p.addEventListener('input', e => { const k = e.target.dataset.f; if (k) { f[k] = e.target.value; des(); } });
  p.addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (b) { f.c = b.dataset.c; $$('[data-c]', p).forEach(x => x.setAttribute('aria-pressed', x === b)); history.replaceState(null, '', '#/itens' + (f.c ? '?c=' + f.c : '')); des(); } });
  des();
}
const BUFF = { Exp_Increase: 'EXP', Attack: 'Ataque', Defense: 'Defesa', SANResist: 'Resistência à perda de SAN', HungerResist: 'Resistência à fome', ExplosionResist: 'Resistência a explosões', WorkSpeed: 'Velocidade de trabalho', FullStomachKeep: 'Saciedade mantida', LeanBackAndKnockbackInvalid: 'Imune a recuo', Regene_Hp: 'Regeneração de PV' };
const STAT = { atk: 'Ataque', df: 'Defesa', hp: 'PV', esc: 'Escudo', dur: 'Durabilidade', pente: 'Pente', fome: 'Recupera fome', san: 'Recupera SAN', cura: 'Recupera PV' };
// Soma dos materiais brutos, abrindo cada receita até o fim.
function brutos(id, q, o = {}, trilha = []) {
  const r = ITEM[id]?.rec?.[0]; if (!r || trilha.includes(id) || trilha.length > 8 || (trilha.length && ITEM[id].a === 'Material' && !/Ingot|Proccessing/.test(ITEM[id].b))) { o[id] = (o[id] || 0) + q; return o; }
  const v = Math.ceil(q / r[0]); r[1].forEach(([m, n]) => brutos(m, n * v, o, [...trilha, id])); return o;
}
export async function item(tela, args, id) {
  await basico(); const i = ITEM[id]; if (!i) return naoAchou(tela, 'Item não encontrado', '#/itens', 'Ver todos os itens');
  const [fonte, lojas, obras] = await Promise.all(['fontes-itens', 'lojas', 'construcoes'].map(carregar));
  document.title = `${i.n} | Caderno de Campo`;
  const vende = lojas.flatMap(l => { const a = l.itens.find(z => z[0] === id); return a ? [[l, a[1]]] : []; }), cai = PALS.flatMap(p => p.dr.filter(d => d[0] === id).map(d => [p, d])).sort((a, b) => b[1][3] - a[1][3]), usa = ITENS.filter(z => z.rec?.some(r => r[1].some(m => m[0] === id))), ob = obras.filter(o => o.m.some(m => m[0] === id)), lo = fonte[id] || [], irm = ITENS.filter(z => z.n === i.n && z.id !== id && z.a === i.a);
  const p = cx(tela, `<div class="cab"><p class="desc">${esc(i.d)}</p>
    <dl class="fatos">${Object.entries(i.st).map(([k, v]) => `<div><dt>${STAT[k]}</dt><dd>${num(v)}</dd></div>`).join('')}<div><dt>Peso</dt><dd>${num(i.w)}</dd></div><div><dt>Valor</dt><dd>${num(i.p)}</dd></div>${i.tl ? `<div><dt>Técnica</dt><dd>nível ${i.tl}</dd></div>` : ''}</dl>
    ${i.pv.length ? `<ul class="simples">${i.pv.map(z => `<li>${esc(z)}</li>`).join('')}</ul>` : ''}${i.buff ? `<p>Efeito por ${num(i.buff[0] / 60)} min: ${i.buff[1].map(([k, v]) => `${BUFF[k] || k}${v ? (v > 0 ? ' +' : ' ') + num(v) + '%' : ''}`).join(', ')}.</p>` : ''}
    ${irm.length ? `<p class="lin">Outras raridades: ${irm.map(z => `<a class="tag r${Math.min(z.r, 4)}" href="#/itens/${encodeURIComponent(z.id)}">${RAR[Math.min(z.r, 4)]}</a>`).join('')}</p>` : ''}</div>
    <div class="colunas"><div>
    ${i.rec ? `<h2>Como fazer</h2><div class="campos"><label>Quantidade<input type="number" id="qtd" min="1" max="9999" value="${i.rec[0][0]}"></label></div><div id="rec"></div>` : ''}
    ${usa.length || ob.length ? `<h2>Usado em</h2><ul class="fluxo">${usa.slice(0, 60).map(z => `<li>${linkItem(z.id)}</li>`).join('')}${ob.slice(0, 40).map(o => `<li><a class="ref" href="#/construcoes?q=${encodeURIComponent(o.n)}">${o.ic ? `<img src="img/obra/${o.ic}.webp" width="32" height="32" alt="" loading="lazy">` : ''}<span>${esc(o.n)}</span></a></li>`).join('')}</ul>${usa.length > 60 || ob.length > 40 ? `<p class="ajuda">E mais ${Math.max(0, usa.length - 60) + Math.max(0, ob.length - 40)}.</p>` : ''}` : ''}
    </div><div><h2>Onde conseguir</h2>
    ${vende.length ? `<h3>Comprando</h3><ul class="tab">${vende.map(([l, v]) => `<li><a href="#/comerciantes/${l.id}">${l.n}</a><b>${num(v)} ${esc(ITEM[l.moeda].n)}</b></li>`).join('')}</ul>` : ''}
    ${i.rancho ? `<h3>No Rancho</h3><p class="fluxo">${i.rancho.map(z => linkPal(z)).join('')}</p>` : ''}
    ${cai.length ? `<h3>Derrotando ou capturando</h3><ul class="tab">${cai.map(([z, d]) => `<li>${linkPal(z.id)}<span>${d[1] === d[2] ? d[1] : d[1] + ' a ' + d[2]}</span><b>${num(d[3])}%</b></li>`).join('')}</ul>` : ''}
    ${lo.length ? `<h3>Explorando</h3><ul class="tab">${lo.map(([n, c, a, b]) => `<li><span class="nome">${n}</span><span>${a === b ? a : a + ' a ' + b}</span><b>${c ? 'até ' + num(c) + '%' : ''}</b></li>`).join('')}</ul>` : ''}
    ${!vende.length && !i.rancho && !cai.length && !lo.length ? `<p>${i.rec ? 'Só fabricando.' : 'Sem origem registrada nos dados.'}</p>` : ''}</div></div>`, `<header class="faixa item" style="--ec:var(--raro${Math.min(i.r, 4)});--ec2:var(--raro${Math.min(i.r, 4)});--et:#fff"><div><p class="num">${RAR[Math.min(i.r, 4)] || ''}</p><h1>${esc(i.n)}</h1></div><img src="img/item/${i.ic}.webp" width="160" height="160" alt=""></header>`);
  if (i.rec) {
    const q = $('#qtd', p), des = () => {
      const n = Math.max(1, +q.value || 1); $('#rec', p).innerHTML = i.rec.map(r => { const v = Math.ceil(n / r[0]); return `<ul class="tab">${r[1].map(([m, k]) => `<li>${linkItem(m)}<b>${num(k * v)}</b></li>`).join('')}</ul><p class="ajuda">Rende ${num(r[0] * v)}. Feito em: ${r[2].join(', ')}.</p>`; }).join('');
      const b = Object.entries(brutos(id, n)); if (b.some(([k]) => !i.rec[0][1].some(m => m[0] === k))) $('#rec', p).insertAdjacentHTML('beforeend', `<h3>Partindo do zero</h3><ul class="tab">${b.map(([k, v]) => `<li>${linkItem(k)}<b>${num(v)}</b></li>`).join('')}</ul>`);
    }; q.oninput = des; des();
  }
}

const ONDE = { caravana: 'Ficam em caravanas e trocam de estoque; a lista junta todas.', vila: 'Dentro das vilas.', masmorra: 'Aparece por sorte dentro de masmorras.', errante: 'Nas vilas e pelo mapa.', deserto: 'Nas vilas do deserto.', vulcao: 'Na região do vulcão.', medalhas: 'Troca Moedas Cachorro.', recompensas: 'Troca provas de alvos de recompensa.', arena: 'Fica na arena e aceita Bilhetes de Batalha.', visitante: 'Visita a sua base de vez em quando.', negro: 'Pals raros, escondido longe das vilas.', pals: 'Pals comuns, nas vilas.' };
const NOMAPA = { errante: 1, medalhas: 1, recompensas: 1, arena: 1, negro: 1, pals: 1 };
export async function comerciantes(tela, args, id) {
  await basico(); const L = await carregar('lojas'), atual = L.find(l => l.id === id); let q = '';
  const p = cx(tela, `<h1>Comerciantes</h1><div class="mestre"><nav aria-label="Comerciantes">${L.map(l => `<a href="#/comerciantes/${l.id}" ${l === atual ? 'aria-current="page"' : ''}><span>${l.n}</span><i>${l.itens.length || l.pals?.length}</i></a>`).join('')}</nav><div><div class="filtro"><input type="search" placeholder="Quem vende…" aria-label="Quem vende este item"><output></output></div><div id="lojas"></div></div></div>`);
  const bloco = (l, t) => { const its = l.itens.filter(([i]) => !t || ITEM[i].busca.includes(t)), ps = (l.pals || []).filter(i => !t || PAL[i].b.includes(t)); if (!its.length && !ps.length) return ''; return `<section><h2>${l.n}</h2><p>${ONDE[l.id]} ${NOMAPA[l.id] ? `<a href="#/mapa?ver=loja_${l.id}">Ver no mapa</a>` : ''}</p>${(l.lotes || []).map(z => { const q = z.pals.filter(i => ps.includes(i)); return q.length ? `<h3>${z.n}${z.lv ? `, nível ${z.lv.join(' a ')}` : ''}</h3>${z.nota ? `<p class="aviso">${z.nota}</p>` : ''}<ul class="tab duas">${q.map(i => { const b = PAL[i].preco, c = n => Math.round(b * (1.5 + .15 * n)); return `<li>${linkPal(i)}<b>${z.lv ? `${num(c(z.lv[0]))} a ${num(c(z.lv[1]))}` : `base ${num(b)}`} ${imgItem(ITEM.Money, 20)}</b></li>`; }).join('')}</ul>` : ''; }).join('')}${l.lotes ? '<p class="ajuda">O preço sobe com o nível do Pal: valor base vezes 1,5 mais 0,15 por nível. O “base” aparece onde não achei a faixa de nível.</p>' : ''}${its.length ? `<ul class="tab duas">${its.map(([i, v]) => `<li>${linkItem(i)}<b>${num(v)} ${imgItem(ITEM[l.moeda], 20)}</b></li>`).join('')}</ul>` : ''}</section>`; };
  const des = () => { const t = semAcento(q.trim()), l = t || !atual ? L : [atual]; $('#lojas', p).innerHTML = l.map(x => bloco(x, t)).join('') || '<p>Nenhum comerciante vende isso.</p>'; };
  $('input', p).oninput = e => { q = e.target.value; des(); }; des();
}

export async function habilidades(tela, args, modo = 'ativas') {
  await basico(); if (modo === 'passivas') await Promise.all([carregarPassivas(), carregarAcesso()]); const alvo = args.get('id'), f = { q: alvo ? HAB.passivas.find(x => x[0] === alvo)?.[1] || '' : '', el: '', o: 'pod' };
  const p = cx(tela, `<h1>Habilidades</h1><nav class="abas linha">${[['ativas', 'Ativas'], ['passivas', 'Passivas'], ['parceiro', 'De parceiro']].map(([k, n]) => `<a href="#/habilidades/${k}" ${k === modo ? 'aria-current="page"' : ''}>${n}</a>`).join('')}</nav><div class="filtro"><input type="search" data-f="q"  value="${esc(f.q)}" placeholder="${modo === 'parceiro' ? 'Nome do Pal ou efeito' : 'Nome ou efeito'}" aria-label="Buscar habilidade">${modo !== 'passivas' ? `<select data-f="el" aria-label="Elemento">${opt([['', 'Todo elemento'], ...ELS.map(e => [e, N.el[e]])], '')}</select>` : ''}${modo === 'ativas' ? `<select data-f="o" aria-label="Ordem">${opt([['pod', 'Maior poder'], ['dps', 'Maior poder por segundo'], ['n', 'Nome']], 'pod')}</select>` : ''}<output></output></div>${modo === 'passivas' ? '<p class="ajuda">As setas mostram o nível, como na ficha do Pal no jogo. Quanto mais, mais forte e mais rara. Cada Pal tem até quatro.</p>' : ''}<ul class="linhas hab ${modo === 'passivas' ? 'lpas' : ''}"></ul>`);
  const quem = {}; if (modo === 'ativas') PALS.forEach(x => x.sk.forEach(([k, l]) => (quem[k] ??= []).push([x.id, l])));
  const des = () => {
    const t = semAcento(f.q); let l, d;
    if (modo === 'ativas') { l = Object.entries(HAB.ativas).filter(([k, s]) => (!f.el || s[1] === f.el) && (quem[k] || s[5]) && (!t || semAcento(s[0] + ' ' + s[4]).includes(t))).sort((a, b) => f.o === 'n' ? a[1][0].localeCompare(b[1][0]) : f.o === 'dps' ? b[1][2] / (b[1][3] || 1) - a[1][2] / (a[1][3] || 1) : b[1][2] - a[1][2]); d = ([k, s]) => `<li><b>${esc(s[0])}</b>${elem(s[1])}<span class="dsc">${esc(s[4])}</span><span class="nums"><span>Poder <b>${s[2]}</b></span><span>Recarga <b>${num(s[3])} s</b></span><span>${s[5] ? 'Tem fruto' : 'Sem fruto'}</span></span>${quem[k] ? `<details><summary>${quem[k].length} ${quem[k].length === 1 ? 'Pal aprende' : 'Pals aprendem'}</summary><div class="fluxo">${quem[k].sort((a, b) => a[1] - b[1]).map(([i, n]) => linkPal(i, `<i>nível ${n}</i>`)).join('')}</div></details>` : ''}</li>`; }
    else if (modo === 'passivas') { l = HAB.passivas.filter(s => !t || semAcento(s[1] + ' ' + s[3]).includes(t)).sort((a, b) => b[2] - a[2] || a[1].localeCompare(b[1])); d = s => { return `<li class="pas"><div>${barraPas(s[0], false)}</div><ul class="efs">${efeitos(s).map(t => `<li>${esc(t)}</li>`).join('')}</ul><div>${s[2] < 0 ? '<p class="ajuda">Ruim. Troque na Mesa de Operação ou não passe adiante.</p>' : comoConseguir(s[0])}</div></li>`; }; }
    else { l = PALS.filter(x => x.pd && (!f.el || x.el.includes(f.el)) && (!t || (x.b + ' ' + semAcento(x.ps + ' ' + x.pd)).includes(t))); d = x => `<li>${linkPal(x.id)}<span class="els">${x.el.map(elemSo).join('')}</span><span class="dsc"><b>${esc(x.ps)}</b>. ${esc(x.pd)}</span></li>`; }
    $('output', p).textContent = `${l.length} ${l.length === 1 ? 'habilidade' : 'habilidades'}`; emBlocos($('.linhas', p), l, d);
  };
  p.addEventListener('input', e => { const k = e.target.dataset.f; if (k) { f[k] = e.target.value; des(); } }); des();
}

const OBRA = { Product: 'Produção', Pal: 'Pals', Storage: 'Armazenamento', Food: 'Comida', Infrastructure: 'Infraestrutura', Light: 'Iluminação', Foundation: 'Fundação', Defense: 'Defesa', Furniture: 'Móveis', Other: 'Outros' };
export async function construcoes(tela, args) {
  await basico(); const O = await carregar('construcoes'), f = { q: args.get('q') || '', a: '' };
  const p = cx(tela, `<h1>Construções</h1><nav class="abas corre"><button type="button" data-a="" aria-pressed="true">Tudo</button>${Object.entries(OBRA).map(([k, n]) => `<button type="button" data-a="${k}" aria-pressed="false">${n}</button>`).join('')}</nav><div class="filtro"><input type="search" placeholder="Nome da construção" aria-label="Nome da construção" value="${esc(f.q)}"><output></output></div><ul class="linhas obras"></ul>`);
  const des = () => { const t = semAcento(f.q), l = O.filter(o => (!f.a || o.a === f.a) && (!t || semAcento(o.n).includes(t))).sort((a, b) => (a.l ?? 999) - (b.l ?? 999)); $('output', p).textContent = `${l.length} construções`; emBlocos($('.linhas', p), l, o => `<li><span class="ref">${o.ic ? `<img src="img/obra/${o.ic}.webp" width="56" height="56" alt="" loading="lazy">` : ''}<b>${esc(o.n)}</b>${o.l ? `<i>nível ${o.l}</i>` : ''}</span><span class="dsc">${esc(o.d)}</span><span class="fluxo">${o.m.map(([i, q]) => linkItem(i, `<b>${num(q)}</b>`)).join('')}</span></li>`); };
  $('input', p).oninput = e => { f.q = e.target.value; des(); };
  p.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) { f.a = b.dataset.a; $$('[data-a]', p).forEach(x => x.setAttribute('aria-pressed', x === b)); des(); } }); des();
}

export async function tecnologias(tela) {
  await basico(); const T = await carregar('tecnologias'); let q = '', meu = estado.ler('nivel', '');
  const p = cx(tela, `<h1>Tecnologias</h1><div class="filtro"><input type="search" placeholder="Nome da tecnologia" aria-label="Nome da tecnologia"><label>Meu nível <input type="number" min="1" max="80" value="${meu}" id="nv"></label><output></output></div><p class="ajuda">Coloque seu nível para apagar o que ainda não dá para liberar. As de borda roxa custam Pontos de Tecnologia Antiga.</p><ol class="arvore"></ol>`);
  const des = () => { const t = semAcento(q), l = T.filter(x => !t || semAcento(x.n).includes(t)), nv = [...new Set(l.map(x => x.l))].sort((a, b) => a - b); $('output', p).textContent = `${l.length} tecnologias`; $('.arvore', p).innerHTML = nv.map(n => `<li class="${meu && n > meu ? 'longe' : ''}"><b>${n}</b><div>${l.filter(x => x.l === n).map(x => `<details class="tec ${x.b ? 'antiga' : ''}"><summary><img src="img/tec/${x.ic}.webp" width="52" height="52" alt="" loading="lazy"><span>${esc(x.n)}</span><i>${x.c}</i></summary><p>${esc(x.d)}</p>${x.r ? `<p>Precisa de: ${esc(T.find(z => z.id === x.r)?.n || x.r)}</p>` : ''}</details>`).join('')}</div></li>`).join(''); };
  $('input[type=search]', p).oninput = e => { q = e.target.value; des(); }; $('#nv', p).oninput = e => { meu = +e.target.value || ''; estado.gravar('nivel', meu); des(); }; des();
}

export async function missoes(tela) {
  await basico(); const M = await carregar('missoes'), feito = conjunto('missoes'); let q = '';
  const p = cx(tela, `<h1>Missões</h1><div class="filtro"><input type="search" placeholder="Nome ou texto" aria-label="Buscar missão"><output></output></div><div id="ms"></div>`);
  const des = () => { const t = semAcento(q); $('output', p).textContent = `${feito.size} de ${M.length} feitas`; $('#ms', p).innerHTML = [['p', 'Principais'], ['s', 'Secundárias']].map(([k, n]) => `<h2>${n}</h2><ul class="linhas lab">${M.filter(m => m.t === k && (!t || semAcento(m.n + m.d).includes(t))).map(m => `<li><label><input type="checkbox" data-id="${m.id}" ${feito.has(m.id) ? 'checked' : ''}><b>${esc(m.n)}</b></label><span class="dsc">${esc(m.d.replace(/\{[^}]+\}/g, '…'))}</span><span class="fluxo">${m.xp ? `<span class="tag">${num(m.xp)} EXP</span>` : ''}${m.it.map(([i, x]) => linkItem(i, `<b>${num(x)}</b>`)).join('')}</span></li>`).join('')}</ul>`).join(''); };
  $('input', p).oninput = e => { q = e.target.value; des(); }; p.addEventListener('change', e => { const i = e.target.dataset.id; if (i) { feito.has(i) ? feito.delete(i) : feito.add(i); estado.gravar('missoes', [...feito]); $('output', p).textContent = `${feito.size} de ${M.length} feitas`; } }); des();
}

const EXP = [['Caverna das Planícies', 'Planícies', '30 min', 25000, ''], ['Ermo da Floresta', 'Floresta', '30 min', 56000, 'Leaf', 15], ['Caverna Incandescente do Vulcão', 'Vulcão', '45 min', 144000, 'Fire', 20], ['Ruínas Ocultas no Deserto', 'Deserto', '45 min', 209000, 'Earth', 20], ['Caverna Gélida da Montanha Nevada', 'Neve', '1 h', 286000, 'Ice', 20], ['Caverna Flórea da Ilha das Cerejeiras', 'Sakurajima', '1 h', 375000, 'Water', 20], ['Caverna Demoníaca Decaída', 'Feybreak', '1 h', 476000, 'Dark', 20], ['Ilha Flutuante do Esplendor Celeste', 'Sunreach', '1 h', 589000, 'Dragon', 20], ['Ruínas da Cidade Subterrânea', 'Árvore do Mundo', '1 h', 851000, ''],
  ['Armazém dos Caçadores Clandestinos de Rayne', 'Planícies', '2 h', 1600000, 'Normal', 20, 1], ['Escritório Clandestino da Associação de Proteção aos Pals', 'Floresta', '2 h', 1600000, 'Leaf', 20, 1], ['Mercado Negro dos Amigos da Chama Eterna', 'Vulcão', '2 h', 1600000, 'Fire', 20, 1], ['Fábrica Ilegal da Milícia Popular', 'Deserto', '2 h', 1600000, 'Earth', 20, 1], ['Laboratório da Unidade de Pesquisas Genéticas', 'Neve', '2 h', 1600000, 'Ice', 20, 1], ['Base Secreta do Bando das Flores e da Lua', 'Sakurajima', '2 h', 1600000, 'Water', 20, 1], ['Ruínas Antigas do Povo Decaído', 'Feybreak', '2 h', 1600000, 'Dark', 20, 1], ['Caverna Dracônica do Esplendor Celeste', 'Sunreach', '2 h', 1600000, 'Dragon', 20, 1], ['Zona Proibida da Árvore Mundial', 'Árvore do Mundo', '2 h', 2100000, '', 0, 1]];
export async function expedicoes(tela) {
  await basico(); const F = await carregar('fontes-itens'); let forca = estado.ler('forca', '');
  const p = cx(tela, `<h1>Expedições</h1><div class="filtro"><label>Força do meu grupo <input type="number" min="0" step="1000" value="${forca}" id="fo"></label></div><p class="ajuda">Força recomendada e elemento pedido em cada região, com o que pode voltar na bagagem. As nove primeiras são as curtas; as de 2 h vêm depois.</p><div id="ex"></div>`);
  const des = () => { $('#ex', p).innerHTML = EXP.map(([n, r, d, f, e, q, longa]) => { const l = Object.entries(F).flatMap(([i, v]) => v.filter(z => z[0] === `Expedição${longa ? ' longa' : ''} (${r})`).map(z => [i, z])).sort((a, b) => b[1][1] - a[1][1]); return `<section class="exp ${forca && f > forca ? 'longe' : ''}"><h2>${n}</h2><dl class="fatos"><div><dt>Região</dt><dd>${r}</dd></div><div><dt>Duração</dt><dd>${d}</dd></div><div><dt>Força</dt><dd>${num(f)}</dd></div><div><dt>Pede</dt><dd>${e ? `${q} Pals do tipo ${N.el[e]}` : 'Nada'}</dd></div></dl><div class="fluxo">${l.slice(0, 24).map(([i, z]) => linkItem(i, `<b>${z[2] === z[3] ? z[2] : z[2] + '–' + z[3]}</b>`)).join('')}</div></section>`; }).join(''); };
  $('#fo', p).oninput = e => { forca = +e.target.value || ''; estado.gravar('forca', forca); des(); }; des();
}

export async function elementos(tela) {
  await basico(); cx(tela, `<h1>Elementos</h1><p class="ajuda">Leia na linha quem ataca. O dano aumenta contra o elemento em amarelo e diminui onde aparece “Menos” (no celular, o sinal de menos).</p><div class="rola"><table class="matriz"><thead><tr><th>Ataca</th>${ELS.map(e => `<th scope="col">${elemSo(e)}<small>${N.el[e]}</small></th>`).join('')}</tr></thead><tbody>${ELS.map(a => `<tr><th scope="row">${elem(a)}</th>${ELS.map(b => `<td class="${FORTE[a].includes(b) ? 'forte' : FORTE[b].includes(a) ? 'fraco' : ''}">${FORTE[a].includes(b) ? 'Mais' : FORTE[b].includes(a) ? 'Menos' : ''}</td>`).join('')}</tr>`).join('')}</tbody></table></div><h2>Pals por elemento</h2><ul class="tab">${ELS.map(e => `<li>${elem(e)}<a href="#/pals?el=${e}">${PALS.filter(p => p.el.includes(e)).length} Pals</a></li>`).join('')}</ul>`);
}

export async function ranking(tela, args, modo = 'geral') {
  await basico(); const abas = `<nav class="abas linha">${[...Object.entries(LISTAS).map(([k, v]) => [k, v.n]), ['base', 'Por aptidão'], ['luta', 'Por atributo'], ['meu', 'Minha lista']].map(([k, n]) => `<a href="#/ranking/${k}" ${k === modo ? 'aria-current="page"' : ''}>${n}</a>`).join('')}</nav>`;
  const top = (n, l, v) => `<section><h2>${n}</h2><ol class="podio">${l.slice(0, 10).map(p => `<li>${linkPal(p.id)}<b>${v(p)}</b></li>`).join('')}</ol></section>`, por = k => [...PALS].sort((a, b) => b[k] - a[k]);
  if (LISTAS[modo]) {
    const { ordem, faixa } = notas()[modo], t = conjunto('tenho'); let el = '', so = '';
    const p = cx(tela, `<h1>Classificação</h1>${abas}<p class="ajuda">${LISTAS[modo].t}</p><div class="filtro">${fileira('')}<select aria-label="Situação">${opt([['', 'Todos'], ['tenho', 'Só os que tenho'], ['falta', 'Só os que faltam']], '')}</select><output></output></div><div class="faixas"></div>`);
    const des = () => { const l = ordem.filter(x => (!el || x.el.includes(el)) && (!so || t.has(x.id) === (so === 'tenho'))); $('output', p).textContent = `${l.length} Pals`;
      $('.faixas', p).innerHTML = FAIXAS.map(f => [f, l.filter(x => faixa[x.id] === f)]).filter(([, q]) => q.length).map(([f, q]) => `<section class="f${f}" aria-label="Faixa ${f}"><b>${f}</b><ul>${q.map(x => `<li><a href="#/pals/${x.id}" class="${t.has(x.id) ? 'meu' : ''}">${imgPal(x.id, 72)}<span>${esc(x.n)}</span></a></li>`).join('')}</ul></section>`).join('') || `<p>${so === 'tenho' ? 'Nenhum Pal marcado como “Tenho” aqui. Marque os seus na página de Pals.' : 'Nenhum Pal com esses filtros.'}</p>`; };
    $('select', p).onchange = e => { so = e.target.value; des(); };
    $('.elementos', p).onclick = e => { const x = e.target.closest('button'); if (!x) return; el = el === x.dataset.el ? '' : x.dataset.el; $$('button', x.parentElement).forEach(q => q.setAttribute('aria-pressed', q.dataset.el === el)); des(); };
    return des();
  }
  if (modo !== 'base' && modo !== 'luta' && modo !== 'meu') return naoAchou(tela, 'Classificação não encontrada', '#/ranking', 'Ver a classificação geral');
  if (modo === 'meu') {
    const F = ['S', 'A', 'B', 'C', 'D'], T = estado.ler('faixas', {}); const p = cx(tela, `<h1>Classificação</h1>${abas}<p class="ajuda">Monte sua própria classificação: toque em “Adicionar” na faixa e escolha o Pal. Toque no Pal para tirar.</p><div class="faixas"></div>`);
    const des = () => { $('.faixas', p).innerHTML = F.map(f => `<div class="f${f}"><b>${f}</b><div>${(T[f] || []).map(i => `<button type="button" data-x="${i}" data-de="${f}" title="Tirar ${esc(PAL[i].n)}">${imgPal(i, 64)}</button>`).join('')}<button type="button" class="mais" data-f="${f}">Adicionar</button></div></div>`).join(''); };
    p.onclick = async e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.x) T[b.dataset.de] = T[b.dataset.de].filter(i => i !== b.dataset.x); else if (b.dataset.f) { const i = await escolherPal(`Pal para a faixa ${b.dataset.f}`); if (!i) return; F.forEach(f => T[f] = (T[f] || []).filter(x => x !== i)); T[b.dataset.f].push(i); } estado.gravar('faixas', T); des(); }; return des();
  }
  cx(tela, `<h1>Classificação</h1>${abas}<p class="ajuda">${modo === 'base' ? 'Os dez de maior nível em cada aptidão. No empate, vem antes quem trabalha à noite e quem come menos.' : 'Direto dos atributos do jogo, sem opinião: valores base, antes de nível, IVs e passivas.'}</p><div class="tops">${modo === 'base' ? TRAB.map(k => top(N.trab[k], PALS.filter(p => p.w[k]).sort((a, b) => b.w[k] - a.w[k] || b.not - a.not || a.fome - b.fome), p => p.w[k])).join('') : [top('Ataque', por('atk'), p => p.atk), top('Defesa', por('df'), p => p.df), top('PV', por('hp'), p => p.hp), ...Object.entries(MONT).map(([k, n]) => top('Montaria ' + n.toLowerCase(), por('spr').filter(p => p.mt === k), p => num(p.spr)))].join('')}</div>`);
}

export async function time(tela) {
  await basico(); await carregarAcesso(); let T = estado.ler('time', [null, null, null, null, null]); const salvos = estado.ler('times', []);
  const OBJ = { 'Arco': /arco|flechas/, 'Fogo': /do tipo Fogo|Queimadura/, 'Água': /do tipo Água|Encharcado/, 'Pesca': /pesca/, 'Mais itens': /mais itens/, 'Carga': /capacidade de carga|reduz o peso/, 'Captura': /captura|esfera/, 'Cura': /recupera/ };
  const p = cx(tela, `<h1>Montar time</h1><p class="ajuda">Escolha cinco Pals e veja junto o que cada habilidade de parceiro faz e onde o time é fraco.</p>${campoNivel('“Preencher por objetivo” usa só Pals que você já consegue ter neste nível.')}<p class="lin"><span>Preencher por objetivo</span>${Object.keys(OBJ).map(o => `<button type="button" class="tag botaozinho" data-obj="${o}">${o}</button>`).join('')}</p><div class="time"></div><div id="an"></div><h2>Times salvos</h2><ul class="tab" id="sv"></ul>`);
  const des = () => {
    $('.time', p).innerHTML = T.map((i, n) => `<div><button type="button" class="vaga ${i ? 'cheia' : ''}" ${i ? `style="${corPal(i)}"` : ''} data-n="${n}">${i ? `${imgPal(i, 144)}<b>${esc(PAL[i].n)}</b>` : '<span>Escolher Pal</span>'}</button>${i ? `<button type="button" class="tira" data-tira="${n}">Tirar</button>` : ''}</div>`).join('');
    const l = T.filter(Boolean).map(i => PAL[i]), at = new Set(l.flatMap(x => x.el.flatMap(e => FORTE[e]))), fr = {}; l.forEach(x => new Set(x.el.flatMap(fracoA)).forEach(e => fr[e] = (fr[e] || 0) + 1));
    $('#an', p).innerHTML = l.length ? `<div class="colunas"><div><h2>Habilidades juntas</h2><ul class="linhas hab">${l.map(x => `<li>${linkPal(x.id)}<span class="dsc">${esc(x.pd) || 'Sem descrição.'}</span></li>`).join('')}</ul></div><div><h2>Cobertura</h2><p class="lin">Forte contra ${[...at].map(elem).join('') || 'nenhum elemento'}</p><p class="lin">Falta cobrir ${ELS.filter(e => !at.has(e)).map(elem).join('') || 'nada'}</p><h2>Cuidado com</h2><p class="lin">${Object.entries(fr).sort((a, b) => b[1] - a[1]).map(([e, n]) => `${elem(e)}<small>${n} de ${l.length}</small>`).join('') || 'Nenhuma fraqueza'}</p><div class="acha"><input type="text" id="nt" placeholder="Nome do time" aria-label="Nome do time" maxlength="40"><button type="button" class="botao" data-salva>Salvar time</button></div></div></div>` : '';
    $('#sv', p).innerHTML = salvos.map((s, n) => `<li><button type="button" class="ref" data-abre="${n}"><b>${esc(s.n)}</b>${s.t.filter(Boolean).map(i => imgPal(i, 32)).join('')}</button><button type="button" class="tira" data-apaga="${n}">Apagar</button></li>`).join('') || '<li>Nenhum time salvo ainda.</li>';
  };
  p.onclick = async e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if (d.n) { const i = await escolherPal('Pal para o time', x => !T.includes(x.id)); if (i) T[d.n] = i; } else if (d.obj) { const l = PALS.filter(x => OBJ[d.obj].test(x.pd) && alcanca(x)).sort((x, y) => y.atk - x.atk).slice(0, 5).map(x => x.id); T = [0, 1, 2, 3, 4].map(n => l[n] || null); } else if (d.tira) T[d.tira] = null; else if ('salva' in d) { salvos.push({ n: $('#nt', p).value.trim() || `Time ${salvos.length + 1}`, t: [...T] }); estado.gravar('times', salvos); } else if (d.abre) T = [...salvos[d.abre].t]; else if (d.apaga) { salvos.splice(d.apaga, 1); estado.gravar('times', salvos); } estado.gravar('time', T); des(); }; ligarNivel(p, des); des();
}

const horaDe = t => t ? new Date(t).toLocaleString('pt-BR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }) : '';
const NOVA_CHAVE = 'https://github.com/settings/tokens/new?scopes=gist&description=Caderno%20Palworld';
function painelSinc(s) {
  if (!situacao.ligado) {
    s.innerHTML = `<h2>Usar no PC e no celular</h2><p>Hoje o progresso está só neste aparelho. Conecte sua conta do GitHub e ele passa a ser o mesmo em todos. Cada pessoa usa a própria conta: ninguém vê nem muda o progresso de outra.</p>
      <ol><li><a href="${NOVA_CHAVE}" target="_blank" rel="noopener noreferrer">Crie uma chave no GitHub</a>. A página já abre com a única permissão necessária, <b>gist</b>. Escolha a validade e toque em Generate token.</li><li>Copie a chave e cole aqui:</li></ol>
      <form class="acha"><input type="password" name="chave" autocomplete="off" spellcheck="false" placeholder="ghp_…" aria-label="Chave do GitHub" required><button class="botao">Conectar</button></form><p role="status" class="msg"></p>
      <p class="ajuda">A chave fica guardada neste navegador e só é enviada ao GitHub. Ela não abre seus repositórios. O progresso vai para um Gist secreto: não aparece no seu perfil, mas quem tiver o endereço dele consegue ler.</p>`;
    $('form', s).onsubmit = async e => { e.preventDefault(); const b = $('button', s), m = $('.msg', s), c = e.target.chave; b.disabled = true; m.textContent = 'Conectando…'; try { await conectar(c.value); } catch (x) { m.textContent = x.message; b.disabled = false; } };
    return;
  }
  s.innerHTML = `<h2>Sincronizado com o GitHub</h2><p role="status">${situacao.erro ? `<b>${esc(situacao.erro)}</b>` : `Última vez: ${horaDe(situacao.quando)}.`}</p>
    <div class="acha">${situacao.vencida ? `<a class="botao" href="${NOVA_CHAVE}" target="_blank" rel="noopener noreferrer">Criar outra chave</a>` : '<button type="button" class="botao" data-qr>Conectar outro aparelho</button><button type="button" class="botao claro" data-ja>Sincronizar agora</button>'}<button type="button" class="botao claro" data-sai>Desconectar este aparelho</button></div><div class="qr" hidden></div>`;
  s.onclick = async e => {
    const b = e.target.closest('button'); if (!b) return;
    if ('ja' in b.dataset) { b.disabled = true; await sincronizar(); }
    if ('sai' in b.dataset) desligar();
    if ('qr' in b.dataset) {
      const q = $('.qr', s); if (!q.hidden) { q.hidden = true; q.innerHTML = ''; b.textContent = 'Conectar outro aparelho'; return; }
      const { default: qrcode } = await import('../lib/qrcode.mjs'), g = qrcode(0, 'M'); g.addData(`${location.origin}${location.pathname}#/conectar?k=${situacao.chave}`); g.make();
      q.innerHTML = `${g.createSvgTag({ cellSize: 5, margin: 20, scalable: true })}<p>Aponte a câmera do celular e abra o link. Este código contém sua chave: não mande print dele para ninguém. Ele some em um minuto.</p>`; q.hidden = false; b.textContent = 'Esconder código';
      setTimeout(() => { if (q.isConnected && !q.hidden) { q.hidden = true; q.innerHTML = ''; b.textContent = 'Conectar outro aparelho'; } }, 60000);
    }
  };
}
export async function conectarPagina(tela, args) {
  const k = args.get('k'); history.replaceState(null, '', '#/conectar');
  if (!k) { location.replace('#/progresso'); return; }
  const p = cx(tela, `<h1>Conectar este aparelho</h1><p>O progresso daqui será juntado ao que está no GitHub. Continue só se foi você quem abriu o código no outro aparelho.</p><div class="acha"><button type="button" class="botao">Conectar</button><a class="botao claro" href="#/progresso">Cancelar</a></div><p role="status"></p>`);
  $('button', p).onclick = async e => { e.target.disabled = true; const m = $('[role=status]', p); m.textContent = 'Conectando…'; try { await conectar(k); location.hash = '#/progresso'; } catch (x) { m.textContent = x.message; e.target.disabled = false; } };
}

export async function progresso(tela) {
  await basico(); const [C, CQ] = await Promise.all([carregar('mapa'), carregar('conquistas')]), t = conjunto('tenho'), a = conjunto('achados'), c = {}; a.forEach(k => { const i = k.split(':')[0]; c[i] = (c[i] || 0) + 1; });
  const col = Object.keys(C).filter(i => ['Efígies', 'Colecionáveis', 'Localizações'].includes(C[i].g));
  const p = cx(tela, `<h1>Meu progresso</h1><p class="grande">${t.size} <small>de ${PALS.length} Pals</small></p>${barra(t.size, PALS.length)}<section class="conta-gh" id="sinc"></section><h2>Na Steam</h2><ul class="apt"><li><a href="#/conquistas">Conquistas</a>${barra(CQ.filter(pronta).length, CQ.length)}<b>${CQ.filter(pronta).length} de ${CQ.length}</b></li></ul><h2>No mapa</h2><ul class="apt">${col.map(i => { const n = C[i].p.length + C[i].t.length; return `<li><a href="#/mapa?ver=${i}">${C[i].n}</a>${barra(c[i] || 0, n)}<b>${c[i] || 0} de ${num(n)}</b></li>`; }).join('')}</ul>
    <h2>Guardar uma cópia</h2><p>Um arquivo com tudo que você marcou, para guardar onde quiser.</p><div class="acha"><button type="button" class="botao claro" id="bx">Baixar cópia</button><label class="botao claro">Abrir cópia<input type="file" accept="application/json" hidden></label></div><p id="msg" role="status"></p>`);
  painelSinc($('#sinc', p));
  $('#bx', p).onclick = () => { const l = document.createElement('a'); l.href = URL.createObjectURL(new Blob([JSON.stringify(estado.tudo())], { type: 'application/json' })); l.download = 'caderno-palworld.json'; l.click(); setTimeout(() => URL.revokeObjectURL(l.href), 1000); };
  $('input[type=file]', p).onchange = async e => { try { const o = JSON.parse(await e.target.files[0].text()); if (!o || typeof o !== 'object' || Array.isArray(o)) throw 0; estado.trocar(o); await progresso(tela); $('#msg', tela).textContent = 'Cópia aberta.'; } catch { $('#msg', p).textContent = 'Este arquivo não é uma cópia do caderno. Escolha o caderno-palworld.json que você baixou aqui.'; } };
}

export async function fontes(tela) {
  cx(tela, `<h1>Sobre e fontes</h1><div class="texto"><p>Wiki pessoal, sem fins comerciais e sem ligação com a Pocketpair. Palworld, seus nomes, imagens, textos e mapas pertencem à Pocketpair, Inc.</p><p>Os dados são da versão 1.1 e vieram destes projetos e páginas:</p><ul>
  ${[['oMaN-Rod/palworld-save-pal', 'nomes em português, Pals, itens, técnicas, pesquisa, mapa e ícones'], ['tylercamp/palcalc', 'regras de reprodução e herança, e conferência da tabela'], ['deafdudecomputers/PalworldSaveTools', 'atributos de itens e efeitos de comida'], ['dbgoodm/PalDex', 'pontos do mapa, lojas, drops e baús'], ['Awy64/palworld-atlas-data', 'áreas onde cada Pal aparece'], ['Ragnr99/palworld-map', 'minérios raros e NPCs, a partir do paldb.cc']].map(([r, t]) => `<li><a href="https://github.com/${r}">${r}</a>: ${t}</li>`).join('')}
  <li><a href="https://www.palworld.tools/arena">palworld.tools</a>, <a href="https://palworld-lab.com/guides/battle/arena/">Palworld Lab</a>, <a href="https://www.palmods.gg/blog/palworld-1-1-hidden-changes">PalMods</a>, <a href="https://thepalprofessor.com/arena">The Pal Professor</a> e <a href="https://palworld.wiki.gg/wiki/Arena">Palworld Wiki</a>: adversários, pontos e times do Coliseu</li><li><a href="https://palpedia.com/guides/raid-bosses">Palpedia</a>: Pals que só vêm de invocação</li><li><a href="https://gamewith.ai/palworld/en/articles/best-passive-skills">GameWith</a>, <a href="https://zap-hosting.com/en/tools/palworld/passive-skills">ZAP-Hosting</a> e <a href="https://www.keengamer.com/articles/guides/palworld-1-0-best-passive-skills-for-combat-mounts-and-base-pals/">KeenGamer</a>: melhores passivas por função e de onde elas saem</li><li><a href="https://palpedia.com/guides/implants">Palpedia</a>, <a href="https://www.palmods.gg/guides/passives">PalMods</a> e <a href="https://www.thepalprofessor.com/ancient-ruins">The Pal Professor</a>: implantes, preços da Mesa de Operação e ruínas</li><li><a href="https://www.thepalprofessor.com/buildings/Ancient-Material-Synthesizer">The Pal Professor</a>: números do Gerador de Materiais, dos garimpos e dos fornos</li><li><a href="https://palsphere.app">PalSphere</a>: receitas e texto original das habilidades de parceiro</li><li><a href="https://gamewith.ai/palworld/pt-br">GameWith</a>: nomes das habilidades de parceiro, chefes de torre e requisitos das expedições</li><li><a href="https://lootlab.app/palworld/guides/capture-formula/">LootLab</a> e <a href="https://www.palworld.tools/capture-calculator">palworld.tools</a>: fórmula de captura e conferência</li><li><a href="https://www.palworld-db.com/guides/how-to-trade-pals">Palworld DB</a>: lotes e preços dos Pals à venda</li><li><a href="https://steamcommunity.com/achievements/1623730?l=brazilian">Comunidade Steam</a>: nomes e raridade das conquistas, lidos em 28 de dezembro de 2026</li><li><a href="https://steamcommunity.com/sharedfiles/filedetails/?id=3277054444">Guia de 100% na Steam</a>, <a href="https://palpikt.com/guides/achievements-guide/">Palpikt</a> e <a href="https://bloxodes.com/articles/palworld-how-to-recruit-tower-bosses">Bloxodes</a>: como fazer as conquistas</li><li><a href="https://www.palmods.gg/blog/palworld-treasure-maps-buried-treasure-guide">PalMods</a> e <a href="https://allthings.how/palworld-how-to-farm-iv-fruits-and-training-crystals-fast/">AllThings.How</a> e <a href="https://help.bisecthosting.com/hc/en-us/articles/54507747142427-How-to-Get-Legendary-Treasure-Maps-in-Palworld">BisectHosting</a>: moedas, bases e baús escondidos dos mapas do tesouro</li><li><a href="https://allthings.how/palworld-1-0-how-to-palmax-and-build-a-perfect-pal/">AllThings.How</a>, <a href="https://palpedia.com/guides/awakening">Palpedia</a>, <a href="https://palworld-breedingcalculator.com/pal-condensing-bred-pals/">Palworld Breeding Calculator</a> e <a href="https://pindrop.gg/palworld/awakening">Pindrop</a>: estrelas, Almas, potencial e despertar</li><li><a href="https://leafletjs.com">Leaflet</a> desenha o mapa; a letra é <a href="https://fonts.google.com/specimen/Sofia+Sans">Sofia Sans</a></li></ul>
  <h2>O que é estimativa</h2><p>A chance de captura usa uma fórmula obtida pela comunidade, porque a Pocketpair não publica a dela. O texto das habilidades de parceiro é uma tradução minha do inglês; os nomes são os do jogo.</p><h2>Pedido de remoção</h2><p>Se você tem direitos sobre algum material daqui e quer que ele saia, abra um aviso no <a href="https://github.com/MatheusBenvindo/caderno-palworld/issues">repositório</a>.</p></div>`);
}
