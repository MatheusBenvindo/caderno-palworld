// Sincronização opcional: o progresso fica num Gist secreto da conta GitHub de quem usa.
// Cada marca leva a hora em que mudou, então dois aparelhos podem ser juntados em qualquer ordem.
import { estado, sinc } from './base.js';
const API = 'https://api.github.com', ARQ = 'caderno-palworld.json', CONTA = 'caderno-palworld-conta';
let conta = null, rodando = null, pendente = false, relogio;
try { conta = JSON.parse(localStorage.getItem(CONTA)); } catch { /* sem conta */ }
const guardarConta = () => { try { conta ? localStorage.setItem(CONTA, JSON.stringify(conta)) : localStorage.removeItem(CONTA); } catch { /* sem armazenamento */ } };
export const situacao = { get ligado() { return !!conta; }, get quando() { return conta?.quando; }, get chave() { return conta?.chave; }, erro: '', vencida: false };
const avisar = mudou => dispatchEvent(new CustomEvent('caderno:sinc', { detail: { mudou } }));

async function pedir(chave, caminho, op = {}) {
  let r;
  try { r = await fetch(API + caminho, { ...op, cache: 'no-store', referrerPolicy: 'no-referrer', headers: { Accept: 'application/vnd.github+json', Authorization: `Bearer ${chave}`, ...(op.body ? { 'Content-Type': 'application/json' } : {}) } }); }
  catch { throw Object.assign(new Error('Sem conexão. Sincroniza sozinho quando a internet voltar.'), { rede: true }); }
  if (r.status === 401) throw Object.assign(new Error('O GitHub recusou a chave. Ela venceu ou foi apagada: crie outra e conecte de novo.'), { chave: true });
  if (r.status === 404) throw Object.assign(new Error('O arquivo do progresso não foi encontrado no GitHub.'), { sumiu: true });
  if (!r.ok) throw new Error(r.status === 403 || r.status === 429 ? 'O GitHub não aceitou o pedido. Confira se a chave tem permissão de Gists ou tente mais tarde.' : `O GitHub respondeu com erro ${r.status}. Tente mais tarde.`);
  return r;
}
async function achar(chave) {
  for (let pg = 1; pg <= 10; pg++) { const l = await (await pedir(chave, `/gists?per_page=100&page=${pg}`)).json(); const g = l.find(x => x.files[ARQ]); if (g) return g.id; if (l.length < 100) break; }
  return null;
}
async function baixar() {
  const g = await (await pedir(conta.chave, `/gists/${conta.gist}`)).json(), f = g.files[ARQ];
  if (!f) return {};
  if (f.truncated) throw new Error('O arquivo do progresso ficou grande demais para sincronizar.');
  try { const o = JSON.parse(f.content); return o && typeof o === 'object' ? o : {}; } catch { throw new Error('O arquivo do progresso no GitHub está danificado. Nada foi alterado neste aparelho.'); }
}
const corpo = o => JSON.stringify({ description: 'Progresso do Caderno de Campo (Palworld)', files: { [ARQ]: { content: JSON.stringify(o) } } });

async function rodada() {
  let mudou = false;
  try {
    if (!conta.gist) { conta.gist = await achar(conta.chave); if (!conta.gist) conta.gist = (await (await pedir(conta.chave, '/gists', { method: 'POST', body: JSON.stringify({ ...JSON.parse(corpo(sinc.sair())), public: false }) })).json()).id; guardarConta(); }
    const la = await baixar(); if (!conta) return; mudou = sinc.juntar(la);
    const aqui = sinc.sair();
    if (!sinc.igual(la, aqui)) await pedir(conta.chave, `/gists/${conta.gist}`, { method: 'PATCH', body: corpo(aqui) });
    if (conta) { conta.quando = Date.now(); guardarConta(); } situacao.erro = ''; situacao.vencida = false;
  } catch (e) { if (e.sumiu && conta) { conta.gist = null; guardarConta(); } situacao.erro = e.message; situacao.vencida = !!e.chave; }
  avisar(mudou);
}
export function sincronizar() {
  if (!conta) return Promise.resolve();
  if (rodando) { pendente = true; return rodando; }
  clearTimeout(relogio);
  return rodando = rodada().finally(() => { rodando = null; if (pendente) { pendente = false; logo(); } });
}
const logo = () => { clearTimeout(relogio); relogio = setTimeout(sincronizar, 2500); };

export async function conectar(chave) {
  chave = chave.trim();
  if (!/^(ghp_|github_pat_)\w{20,}$/.test(chave)) throw new Error('Isso não parece uma chave do GitHub. Ela começa com ghp_ ou github_pat_.');
  const r = await pedir(chave, '/gists?per_page=1'), esc = r.headers.get('X-OAuth-Scopes');
  const sobra = (esc || '').split(',').map(s => s.trim()).filter(s => s && s !== 'gist');
  if (sobra.length) throw new Error(`Esta chave pode mais do que precisa (${sobra.join(', ')}). Apague-a no GitHub e crie outra só com a opção gist marcada.`);
  conta = { chave, gist: null }; guardarConta(); await sincronizar();
  if (situacao.erro) { const m = situacao.erro; conta = null; guardarConta(); situacao.erro = ''; throw new Error(m); }
}
export function desligar() { conta = null; clearTimeout(relogio); situacao.erro = ''; situacao.vencida = false; guardarConta(); avisar(false); }

export function iniciar() {
  addEventListener('caderno:gravou', () => conta && logo());
  addEventListener('online', sincronizar);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') sincronizar(); else if (relogio && conta) sincronizar(); });
  addEventListener('storage', e => { if (e.key === CONTA) { try { conta = JSON.parse(e.newValue); } catch { conta = null; } } });
  sincronizar();
}
