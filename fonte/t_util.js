// Apoio dos testes: servidor local, navegador, usuários pelo harness, capturas e checagens.
const { chromium } = require('playwright');
const { spawn, execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const AQUI = __dirname;
const EXE_PADRAO = '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';  // o Chromium desta máquina; em outra, use PRUMO_CHROMIUM ou o do próprio Playwright
const EXE = process.env.PRUMO_CHROMIUM || (fs.existsSync(EXE_PADRAO) ? EXE_PADRAO : undefined);
const SHOTS = path.join(AQUI, 'shots');
fs.mkdirSync(SHOTS, { recursive: true });

function servir(pasta, porta) {
  // PRUMO_P2_CAPTURA=<arquivo>: guarda o log do servidor (o peso/dividir.js marca ali as funções da parte 2 chamadas antes de ela chegar)
  const cap = process.env.PRUMO_P2_CAPTURA; const p = spawn('python3', ['-m', 'http.server', String(porta)], { cwd: path.join(AQUI, pasta), stdio: cap ? ['ignore', 'ignore', fs.openSync(cap, 'a')] : 'ignore' });
  SERVIDORES.push(p); return p;
}
// servidores filhos morrem junto com o teste (erro, process.exit ou o "timeout" do testar.sh): senão a porta fica presa e o teste seguinte que usa a mesma porta cai com EADDRINUSE
const SERVIDORES = [];
const matarServidores = () => { for (const s of SERVIDORES) { try { if (s.exitCode === null && !s.killed) s.kill() } catch (e) {} } };
process.on('exit', matarServidores);
for (const sinal of ['SIGTERM', 'SIGINT', 'SIGHUP']) process.once(sinal, () => { matarServidores(); process.exit(128 + ({ SIGTERM: 15, SIGINT: 2, SIGHUP: 1 })[sinal]) });
// feed de teste com horário "agora" (para não aparecer o aviso de atraso nas capturas)
// 30/11: a Agenda da edição fixa tem datas de 26 a 28/11; com o relógio real elas ficam vencidas e a Agenda some do app
// (bateria vermelha em t_etapa43/44/45). Esta função empurra as datas da agenda para que a primeira caia em hoje (SP).
function agendaDeHoje(f) {
  if (!f || !Array.isArray(f.agenda) || !f.agenda.length) return f;
  const dia = d => Date.parse(d + 'T12:00:00Z'), hoje = new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10);
  const ini = f.agenda.map(a => a.data).sort()[0], dif = Math.round((dia(hoje) - dia(ini)) / 86400e3);
  f.agenda.forEach(a => { a.data = new Date(dia(a.data) + dif * 86400e3).toISOString().slice(0, 10); });
  return f;
}
function feedFresco(pasta) {
  const f = JSON.parse(fs.readFileSync(path.join(AQUI, 'app', 'feed.json'), 'utf8'));
  const d = new Date(Date.now() - 12 * 60000);
  const sp = new Date(d.getTime() - 3 * 3600e3).toISOString().slice(0, 19) + '-03:00';
  f.atualizado_em = sp;
  const hh = sp.slice(11, 13) + 'h' + sp.slice(14, 16);
  f.edicao = f.edicao.replace(/\d{2}h\d{2}/, hh);
  fs.writeFileSync(path.join(AQUI, pasta, 'feed.json'), JSON.stringify(f));
  return f;
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
let FALHAS = 0, OKS = 0;
const RES = [];
function ok(cond, nome, extra) {
  if (cond) { OKS++; RES.push('ok   ' + nome); console.log('ok   ' + nome) }
  else { FALHAS++; RES.push('FAIL ' + nome + (extra ? ' :: ' + extra : '')); console.log('FAIL ' + nome + (extra ? ' :: ' + JSON.stringify(extra).slice(0, 300) : '')) }
}
function erros(page, nome) {
  page._erros = [];
  page.on('console', m => { if (/^DBG/.test(m.text())) console.log(m.text()) }); page.on('pageerror', e => { page._erros.push(e.message); console.log('PAGEERROR[' + nome + ']', e.message) });
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::ERR|fonts\.g|Viewport argument key/.test(m.text())) { page._erros.push('console: ' + m.text()); console.log('CONSOLE[' + nome + ']', m.text()) } });
  return page;
}
async function foto(page, nome) { await sleep(250); await page.screenshot({ path: path.join(SHOTS, nome + '.png') }); }
// testes dos formatos escondidos em 17/11 (Quiz, Enquete, Número, De perto, criar Giro): com PRUMO_FORMATOS_TODOS=1 o app
// religa tudo (FT182_ESCONDE vazio), para continuar testando o código que ficou guardado atrás do interruptor
const formatosTodos = ctx => process.env.PRUMO_FORMATOS_TODOS ? ctx.addInitScript(() => { try { localStorage.setItem('prumo-teste-formatos', 'todos') } catch (e) {} }).then(() => ctx) : ctx;
async function navegador(o) { const b = await chromium.launch({ executablePath: EXE, ...(o || {}) });
  // enxugar, passo 2: com PRUMO_VELHA=<arquivo>, anota as versões antigas de função que ainda executam (fonte/enxugar/marcar.js)
  if (process.env.PRUMO_VELHA) { const nc = b.newContext.bind(b); b.newContext = async (...a) => { const c = await nc(...a); try { await c.exposeBinding('__velhaReg', (src, n) => { try { fs.appendFileSync(process.env.PRUMO_VELHA, String(n) + '\n') } catch (e) {} }) } catch (e) {} return c }; const np = b.newPage.bind(b); b.newPage = async (...a) => { const c = await b.newContext(...a); return c.newPage() } }
  if (process.env.PRUMO_FORMATOS_TODOS) { const nc = b.newContext.bind(b), np = b.newPage.bind(b);
    b.newContext = async (...a) => formatosTodos(await nc(...a)); b.newPage = async (...a) => { const c = await b.newContext(...a); return c.newPage() } }
  return b; }
async function esperar(page, fn, arg, ms = 5000) {
  try { await page.waitForFunction(fn, arg, { timeout: ms, polling: 100 }); return true } catch (e) { return false }
}
const REPO = process.env.PRUMO_REPO || path.resolve(AQUI, '..');  // raiz do repositório do site (fonte/ fica dentro dele)
// 26/11: gerar convite sem depender do relógio. No GitHub a folha "Convidar alguém" às vezes não estava aberta quando
// o teste clicava em "Gerar convite" (a conta ainda terminando de entrar, ou a folha fechada pela navegação do Perfil):
// a bateria reprovava em testes diferentes a cada vez. Aqui o teste insiste (reabre a folha) antes de desistir.
async function gerarConvite(page) {
  for (let i = 0; i < 8; i++) {
    if (await esperar(page, () => !!document.querySelector('[data-gerarconvite]'), null, 1500)) break;
    await page.evaluate(() => { const b = document.querySelector('[data-convidar]'); if (b) b.click(); else if (typeof abrirConvite === 'function') abrirConvite() }).catch(() => { });
  }
  if (!(await page.$('[data-gerarconvite]'))) console.log('    | convite: a folha não abriu ' + JSON.stringify(await page.evaluate(() => ({ uid: typeof S !== 'undefined' && !!S.uid, membro: typeof S !== 'undefined' && !!S.membro, folha: (document.querySelector('.sheet') || {}).textContent || null })).catch(e => String(e))).slice(0, 300));
  await page.$eval('[data-gerarconvite]', e => { e.scrollIntoView({ block: 'center' }); e.click() });
}
module.exports = { REPO, servir, feedFresco, agendaDeHoje, sleep, ok, erros, foto, navegador, formatosTodos, esperar, gerarConvite, SHOTS, resumo: () => ({ OKS, FALHAS, RES }) };
