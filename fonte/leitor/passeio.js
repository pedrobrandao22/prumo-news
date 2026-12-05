/* LEITOR do Prumo (03/12, pedido do Pedro): um robô que usa o app como um leitor de verdade, no site real, sem conta.
   Abre a Capa, lê as notícias do dia (texto inteiro, Direita e Esquerda, atualizações), rola o Feed, passa carrosséis,
   abre os giros, as curtas, a busca, as Conversas e o Perfil. Não julga: só junta o material para quem vai ler e olhar.
   Saída (pasta PRUMO_SAIDA, padrão /tmp/leitor):
     textos.md      tudo o que o leitor leu, na ordem do passeio
     medidas.json   tempos, erros de JS/rede, imagens quebradas, coisas cortadas ou fora da tela, alvos de toque pequenos,
                    repetições entre notícias e curtas, datas relativas, contagens
     fotos/NN-*.png as telas, na ordem
   Uso: cd fonte && npm install --no-audit --no-fund && node leitor/passeio.js   (Playwright já instalado) */
const fs = require('fs'), path = require('path');
process.env.PRUMO_SAIDA = process.env.PRUMO_SAIDA || '/tmp/leitor';
const { abrir, URL, SAIDA } = require('../testador/abrir');
const FOTOS = path.join(SAIDA, 'fotos'); fs.rmSync(FOTOS, { recursive: true, force: true }); fs.mkdirSync(FOTOS, { recursive: true });
const T = [], M = { quando: new Date().toISOString(), url: URL, tempos: {}, telas: [], avisos: [], contagens: {} };
let nf = 0;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const txt = s => T.push(s);
async function foto(p, nome) { const f = String(++nf).padStart(2, '0') + '-' + nome + '.png'; try { await p.screenshot({ path: path.join(FOTOS, f) }); M.telas.push(f) } catch (e) { M.avisos.push('foto ' + nome + ': ' + String(e).slice(0, 80)) } return f }
async function passo(nome, fn) { const t0 = Date.now(); try { await fn() } catch (e) { M.avisos.push(`passo "${nome}" não terminou: ${String(e && e.message || e).slice(0, 200)}`) } M.tempos[nome] = Date.now() - t0 }
/* o que um leitor nota sem pensar: imagem que não carregou, texto cortado para fora da tela, botão pequeno demais */
const olhar = (p, onde) => p.evaluate(onde => {
  const raiz = document.querySelector('#layer') && document.querySelector('#layer').innerHTML ? document.querySelector('#layer') : document.querySelector('main') || document.body;
  const vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight && getComputedStyle(e).visibility !== 'hidden' };
  const out = { onde, imgsQuebradas: [], foraDaTela: [], toquePequeno: [], vazios: [] };
  raiz.querySelectorAll('img').forEach(i => { if (vis(i) && i.complete && !i.naturalWidth) out.imgsQuebradas.push((i.currentSrc || i.src || '').slice(0, 120)) });
  raiz.querySelectorAll('h1,h2,h3,h4,p,button,a,span,b').forEach(e => { if (!vis(e) || !e.textContent.trim()) return; const r = e.getBoundingClientRect();
    let rola = false; for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) { const o = getComputedStyle(a).overflowX; if ((o === 'auto' || o === 'scroll') && a.scrollWidth > a.clientWidth + 4) { rola = true; break } }
    if (r.right > innerWidth + 6 && !rola) out.foraDaTela.push(e.textContent.trim().slice(0, 60)) });
  raiz.querySelectorAll('button,a,[role=button]').forEach(e => { if (!vis(e)) return; const r = e.getBoundingClientRect(); if ((r.width < 24 || r.height < 24) && r.width * r.height > 0 && !e.closest('p,li,h1,h2,h3') && !/gl|termo|hash|tag/i.test(e.className || '')) out.toquePequeno.push((e.getAttribute('aria-label') || e.textContent || e.className || '').trim().slice(0, 40) + ` (${Math.round(r.width)}x${Math.round(r.height)})`) });
  out.foraDaTela = [...new Set(out.foraDaTela)].slice(0, 8); out.toquePequeno = [...new Set(out.toquePequeno)].slice(0, 8); out.imgsQuebradas = out.imgsQuebradas.slice(0, 8);
  return out }, onde).then(o => { if (o.imgsQuebradas.length || o.foraDaTela.length || o.toquePequeno.length) (M.olhares = M.olhares || []).push(o) }).catch(() => { });
const fechar = p => p.evaluate(() => { try { for (let i = 0; i < 4 && document.querySelector('#layer').innerHTML; i++) closeLayer() } catch (e) { } });
const textoDe = (p, sel) => p.evaluate(sel => { const e = document.querySelector(sel); return e ? e.innerText.replace(/\n{3,}/g, '\n\n').trim() : '' }, sel);

(async () => {
  const t0 = Date.now(); const { chromium } = require('playwright');
  const { b, p } = await abrir({ b: await chromium.launch(process.env.PRUMO_CHROMIUM ? { executablePath: process.env.PRUMO_CHROMIUM } : {}) }); /* 04/12: o tempo de "abrir" antigo contava o robô ligando o navegador (6,5 s que não eram do app). Agora mede o app:
     primeira pintura e página pronta para usar (medidas do próprio navegador, numa rede rápida de servidor: no celular,
     com 4G, espere 2 a 3 vezes mais). */
  M.tempos.robo_ligar_navegador_e_abrir = Date.now() - t0;
  try { M.tempos.abertura_do_app_ms = await p.evaluate(() => { const n = performance.getEntriesByType('navigation')[0] || {}; const fcp = (performance.getEntriesByType('paint').find(x => x.name === 'first-contentful-paint') || {}).startTime; return { primeira_pintura: Math.round(fcp || 0), pronto_para_usar: Math.round(n.domContentLoadedEventEnd || 0), tudo_carregado: Math.round(n.loadEventEnd || 0), observacao: 'rede rápida de servidor; no celular com 4G costuma ser 2 a 3 vezes mais' } }) } catch (e) { }
  /* quem rola a página no celular é o body (o html tem a altura da tela) */
  await p.evaluate(() => { window.__sc = () => [document.scrollingElement, document.body, document.documentElement].find(e => e && e.scrollHeight > e.clientHeight + 40) || document.scrollingElement; window.__ir = y => { const e = window.__sc(); e.scrollTop = y; window.scrollTo(0, y) }; window.__desce = d => { const e = window.__sc(); e.scrollTop += d } });
  const dados = await p.evaluate(() => ({ versao: (typeof VERSAO !== 'undefined' && VERSAO) || '', atualizado: FEED.atualizado_em, agora: new Date().toISOString(),
    pautas: FEED.pautas.map(x => ({ id: x.id, secao: x.secao, titulo: x.neutro && x.neutro.titulo, tipo: x.tipo, hora: x.atualizado_em || x.hora, prio: x.prioridade, d: !!(x.direita && x.direita.titulo), e: !!(x.esquerda && x.esquerda.titulo), nAtu: (x.atualizacoes || []).length })),
    breves: (FEED.breves || []).map(b => ({ titulo: b.titulo, texto: b.texto || '', secao: b.secao, hora: b.hora })) }));
  M.contagens = { noticias: dados.pautas.length, curtas: dados.breves.filter(b => b.texto).length, breves_so_titulo: dados.breves.filter(b => !b.texto).length, com_direita_e_esquerda: dados.pautas.filter(x => x.d && x.e).length };
  M.edicao = { atualizado_em: dados.atualizado, idade_min: Math.round((Date.now() - Date.parse(dados.atualizado)) / 60000) };
  try { M.versao = JSON.parse(await p.evaluate(() => fetch('versao.json', { cache: 'no-store' }).then(r => r.text()))).v } catch (e) { }
  txt(`# Passeio do leitor · ${new Date().toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' })} · versão ${M.versao || '?'}\nEdição atualizada em ${dados.atualizado} (há ${M.edicao.idade_min} min). ${M.contagens.noticias} notícias, ${M.contagens.curtas} curtas.\n`);

  /* primeira visita: o app recebe quem chega com uma apresentação. O leitor lê e passa as telas até ela sair. */
  await passo('primeira-visita', async () => { let lido = '';
    for (let i = 0; i < 6; i++) { const tem = await p.evaluate(() => !![...document.querySelectorAll('button')].find(b => b.offsetHeight > 0 && /^(Próximo|Começar|Pular|Entendi|Vamos lá)/i.test(b.textContent.trim())) && !window.__sc().scrollTop && window.__sc().scrollHeight <= innerHeight + 40);
      if (!tem) break; await foto(p, 'primeira-visita-' + (i + 1)); await olhar(p, 'Apresentação (tela ' + (i + 1) + ')');
      lido += `\n--- tela ${i + 1} ---\n` + await p.evaluate(() => { const b = [...document.querySelectorAll('button')].find(b => b.offsetHeight > 0 && /^(Próximo|Começar|Entendi|Vamos lá)/i.test(b.textContent.trim())); let e = b; for (let k = 0; k < 6 && e && e.parentElement && e.innerText.length < 60; k++) e = e.parentElement; return e ? e.innerText.slice(0, 700) : '' });
      await p.evaluate(() => { const bs = [...document.querySelectorAll('button')].filter(b => b.offsetHeight > 0); const b = bs.find(b => /^(Próximo|Começar|Entendi|Vamos lá)/i.test(b.textContent.trim())) || bs.find(b => /^Pular/i.test(b.textContent.trim())); if (b) b.click() }); await sleep(900) }
    if (lido) txt('## PRIMEIRA VISITA (apresentação do app)' + lido); M.contagens.telas_de_apresentacao = (lido.match(/--- tela/g) || []).length });

  await passo('capa', async () => {
    await foto(p, 'capa-topo'); await olhar(p, 'Capa (topo)');
    txt('## CAPA (como aparece, de cima a baixo)\n' + await textoDe(p, '#v-capa'));
    const h = await p.evaluate(() => window.__sc().scrollHeight); M.contagens.capa_altura_telas = +(h / 664).toFixed(1);
    for (const f of [0.18, 0.4, 0.62, 0.85]) { await p.evaluate(y => window.__ir(y), Math.round(h * f)); await sleep(900); await foto(p, 'capa-' + Math.round(f * 100)); await olhar(p, 'Capa (' + Math.round(f * 100) + '%)') }
    await p.evaluate(() => window.__ir(0)) });

  /* lê as notícias: as 8 primeiras da Capa (na ordem em que aparecem) e mais 1 de cada seção que ficou de fora */
  const ordemCapa = await p.evaluate(() => [...new Set([...document.querySelectorAll('#v-capa [data-cpx]')].map(e => e.dataset.cpx).filter(Boolean))]);
  const ids = ordemCapa.filter(id => dados.pautas.some(x => x.id === id)).slice(0, 8);
  for (const s of [...new Set(dados.pautas.map(x => x.secao))]) { const x = dados.pautas.find(x => x.secao === s && !ids.includes(x.id)); if (x) ids.push(x.id) }
  if (!ids.length) dados.pautas.slice(0, 10).forEach(x => ids.push(x.id));
  M.contagens.noticias_lidas = ids.length;
  await passo('noticias', async () => { let k = 0;
    for (const id of ids) { k++; const t1 = Date.now();
      await p.evaluate(id => abrirMateria(id), id); await p.waitForFunction(() => document.querySelector('#layer') && document.querySelector('#layer').innerText.length > 200, null, { timeout: 8000 }).catch(() => M.avisos.push('notícia ' + id + ' não abriu em 8 s')); await sleep(700);
      (M.tempos.abrir_noticia = M.tempos.abrir_noticia || []).push(Date.now() - t1);
      const meta = dados.pautas.find(x => x.id === id) || {};
      txt(`\n## NOTÍCIA ${k} · ${meta.secao} · ${meta.tipo || ''} · ${meta.d && meta.e ? 'com Direita e Esquerda' : 'sem versões de lado'} · ${meta.nAtu} atualizações\n` + await textoDe(p, '#layer'));
      if (k <= 4) { await foto(p, 'noticia' + k + '-topo'); await olhar(p, 'Notícia ' + k + ' (topo)') }
      /* as versões de lado, como o leitor troca */
      /* as versões de lado, como o leitor troca: toca em Direita e em Esquerda e lê o quadro que muda (04/12: antes gravava o topo da notícia) */
      if (k <= 6) for (const lado of ['direita', 'esquerda']) { const tem = await p.evaluate(lado => { const b = [...document.querySelectorAll('#layer [data-ct210lado], #layer button, #layer [role=tab]')].find(e => e.offsetHeight > 0 && new RegExp('^\\s*' + lado + '\\s*$', 'i').test(e.textContent)); if (!b) return false; b.scrollIntoView({ block: 'center' }); b.click(); return true }, lado);
        if (!tem) { if (meta.d && meta.e) M.avisos.push(`notícia ${k}: tem Direita e Esquerda nos dados, mas não achei o botão "${lado}"`); continue }
        await sleep(600);
        const quadro = await p.evaluate(lado => { const b = [...document.querySelectorAll('#layer [data-ct210lado], #layer button, #layer [role=tab]')].find(e => e.offsetHeight > 0 && new RegExp('^\\s*' + lado + '\\s*$', 'i').test(e.textContent)); let e = b; for (let n = 0; n < 8 && e && e.parentElement && e.innerText.length < 320; n++) e = e.parentElement; return e ? e.innerText.replace(/\n{3,}/g, '\n\n').trim().slice(0, 1800) : '' }, lado);
        txt(`\n### (notícia ${k}, lado ${lado.toUpperCase()} escolhido)\n` + quadro); if (k === 1) { await foto(p, 'noticia1-' + lado); await olhar(p, 'Notícia 1 (' + lado + ')') } }
      if (k <= 2) { const h = await p.evaluate(() => { const s = document.querySelector('#layer .sheet,#layer [class*="mt"],#layer > *'); const el = [...document.querySelectorAll('#layer *')].find(e => e.scrollHeight > e.clientHeight + 200 && getComputedStyle(e).overflowY !== 'visible') || s; if (el) { el.scrollTop = el.scrollHeight * .5 } return !!el }); await sleep(600); await foto(p, 'noticia' + k + '-meio'); await olhar(p, 'Notícia ' + k + ' (meio)');
        await p.evaluate(() => { const el = [...document.querySelectorAll('#layer *')].find(e => e.scrollHeight > e.clientHeight + 200 && getComputedStyle(e).overflowY !== 'visible'); if (el) el.scrollTop = el.scrollHeight }); await sleep(600); await foto(p, 'noticia' + k + '-fim'); await olhar(p, 'Notícia ' + k + ' (fim)') }
      await fechar(p); await sleep(250) } });

  await passo('feed', async () => {
    await p.evaluate(() => { window.__ir(0); go('feed') }); await p.waitForSelector('#posts .post', { timeout: 10000 }); await sleep(1500);
    await foto(p, 'feed-topo'); await olhar(p, 'Feed (topo)');
    txt('\n## FEED · fila do topo (giros)\n' + await p.evaluate(() => [...document.querySelectorAll('#secs button')].map(b => b.getAttribute('aria-label') || b.textContent.trim()).join('\n')));
    for (let i = 0; i < 14; i++) { await p.evaluate(() => window.__desce(innerHeight * .9)); await sleep(550); if (i === 1 || i === 4 || i === 8) { await foto(p, 'feed-rolando' + i); await olhar(p, 'Feed (rolagem ' + i + ')') } }
    txt('\n## FEED · o que passou na tela (em ordem)\n' + (await textoDe(p, '#posts')).slice(0, 14000));
    M.contagens.feed = await p.evaluate(() => ({ posts: document.querySelectorAll('#posts .post').length, carrosseis_de_curtas: document.querySelectorAll('#posts .ct223-p').length, ordem: [...document.querySelectorAll('#posts > *')].map(e => e.classList.contains('ct223-p') ? 'C' : e.classList.contains('post') ? 'n' : '').join('') }));
    /* passa um carrossel de notícia e um de curtas */
    await p.evaluate(() => { window.__ir(0); const t = document.querySelector('#posts .post .track'); if (t) { t.scrollIntoView({ block: 'center' }); t.scrollLeft = t.clientWidth } }); await sleep(900); await foto(p, 'feed-carrossel-2a-pagina'); await olhar(p, 'Feed (2ª página do carrossel)');
    const temC = await p.evaluate(() => { const t = document.querySelector('#posts .ct223-p'); if (!t) return false; t.scrollIntoView({ block: 'center' }); return true }); await sleep(800);
    if (temC) { await foto(p, 'feed-curtas'); await olhar(p, 'Feed (carrossel de curtas)'); await p.evaluate(() => document.querySelector('#posts .ct223-sl').click()); await sleep(700); await foto(p, 'curta-aberta'); txt('\n## CURTA ABERTA (folha)\n' + await textoDe(p, '#layer')); await fechar(p) }
    else M.avisos.push('o Feed não mostrou carrossel de curtas') });

  await passo('giros', async () => {
    await p.evaluate(() => window.__ir(0)); await sleep(300);
    const sec = await p.evaluate(() => { const b = document.querySelector('#secs [data-sec-story]'); if (b) { b.click(); return b.dataset.secStory } return null }); await sleep(1500);
    if (sec) { await foto(p, 'giro-' + sec + '-1'); await olhar(p, 'Giro (1º quadro)'); let lidos = '';
      for (let i = 0; i < 6; i++) { lidos += '\n--- quadro ' + (i + 1) + ' ---\n' + (await textoDe(p, '#layer')).slice(0, 700); const ok = await p.evaluate(() => { if (!document.querySelector('#layer .story')) return false; storyGo(1); return true }); if (!ok) break; await sleep(650); if (i === 1) await foto(p, 'giro-' + sec + '-3') }
      txt('\n## GIRO de ' + sec + ' (6 quadros)\n' + lidos); await fechar(p) } else M.avisos.push('não achei giro de seção no topo do Feed');
    const tem = await p.evaluate(() => { const b = document.querySelector('#secs [data-ct223giro]'); if (b) { b.click(); return true } return false }); await sleep(1500);
    if (tem) { await foto(p, 'giro-curtas'); await olhar(p, 'Giro das curtas'); txt('\n## GIRO das curtas (1º quadro)\n' + (await textoDe(p, '#layer')).slice(0, 700)); await fechar(p) } else M.avisos.push('não achei o giro das curtas');
    const u = await p.evaluate(() => { const b = document.querySelector('#secs [data-ultimas]'); if (b) { b.click(); return true } return false }); await sleep(1300);
    if (u) { await foto(p, 'giro-ultimas'); txt('\n## GIRO Últimas (1º quadro)\n' + (await textoDe(p, '#layer')).slice(0, 700)); await fechar(p) } });

  await passo('busca', async () => {
    const termo = (dados.pautas[0].titulo || 'Lula').split(/\s+/).find(w => w.length > 4 && /^[A-ZÀ-Ý]/.test(w)) || 'Lula';
    await p.evaluate(q => abrirBusca(q), termo); await sleep(1800); await foto(p, 'busca-' + termo.toLowerCase().replace(/[^a-z0-9]/g, '')); await olhar(p, 'Busca');
    txt(`\n## BUSCA por "${termo}"\n` + (await textoDe(p, '#layer')).slice(0, 2500)); await fechar(p);
    await p.evaluate(() => abrirBusca('xyzqw palavra que não existe')); await sleep(1500); await foto(p, 'busca-sem-resultado'); txt('\n## BUSCA sem resultado\n' + (await textoDe(p, '#layer')).slice(0, 800)); await fechar(p) });

  await passo('outras-telas', async () => {
    /* 04/12: as abas se abrem tocando na barra de baixo, como o leitor faz (antes chamava nomes de tela que não existem e a foto saía em branco) */
    for (const [v, sel] of [['conversas', '#t-msgs'], ['buscar', '#t-busca'], ['perfil', '#t-me']]) { const ok = await p.evaluate(sel => { const b = document.querySelector(sel); if (!b) return false; b.click(); return true }, sel); await sleep(1500); if (!ok) { M.avisos.push('não achei a aba ' + v + ' na barra de baixo'); continue }
      await foto(p, 'aba-' + v); await olhar(p, 'Aba ' + v); txt(`\n## ABA ${v.toUpperCase()} (sem conta)\n` + (await p.evaluate(() => { const l = document.querySelector('#layer'); if (l && l.innerText.trim().length > 20) return l.innerText.slice(0, 2500); const e = [...document.querySelectorAll('[id^="v-"]')].find(e => !e.hidden && e.offsetHeight > 0); return e ? e.innerText.slice(0, 2500) : '' }))); await fechar(p) }
    await p.evaluate(() => { const b = document.querySelector('#t-feed'); if (b) b.click(); else go('feed') }); await sleep(900);
    for (const [sel, nome] of [['#b-filtro', 'menu-filtro'], ['#b-notif,[data-notif],#b-ativ', 'sino']]) { const ok = await p.evaluate(sel => { const b = document.querySelector(sel); if (b) { b.click(); return true } return false }, sel); if (!ok) continue; await sleep(1100); await foto(p, nome); await olhar(p, nome); txt(`\n## ${nome.toUpperCase()}\n` + (await textoDe(p, '#layer')).slice(0, 1500)); await fechar(p) }
    /* tentar curtir sem conta: o que o app responde? */
    const c = await p.evaluate(() => { const b = document.querySelector('#posts .post [data-like],#posts .post [data-act="like"],#posts .post .pa button'); if (b) { b.scrollIntoView({ block: 'center' }); b.click(); return true } return false }); await sleep(1100);
    if (c) { await foto(p, 'curtir-sem-conta'); txt('\n## CURTIR SEM CONTA (o que aparece)\n' + (await textoDe(p, '#layer')).slice(0, 900)); await fechar(p) }
    /* modo escuro e letra grande: uma olhada */
    await p.evaluate(() => { go('capa'); window.__ir(0) }); await p.emulateMedia({ colorScheme: 'dark' }); await sleep(900); await foto(p, 'capa-escuro'); await p.emulateMedia({ colorScheme: 'light' }) });

  /* o que dá para medir sem opinião */
  const nrm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().match(/[a-z0-9]{4,}/g) || [];
  const par = (a, b) => { const A = new Set(nrm(a)), B = new Set(nrm(b)); let i = 0; A.forEach(w => { if (B.has(w)) i++ }); return i >= 4 && i / Math.min(A.size, B.size) >= .5 };
  M.repetidas = []; const tit = dados.pautas.map(x => ['notícia', x.titulo]).concat(dados.breves.map(b => [b.texto ? 'curta' : 'breve', b.titulo]));
  for (let i = 0; i < tit.length; i++) for (let j = i + 1; j < tit.length; j++) if (par(tit[i][1], tit[j][1])) M.repetidas.push(`${tit[i][0]}: "${tit[i][1]}"  ×  ${tit[j][0]}: "${tit[j][1]}"`);
  M.datas_relativas = tit.filter(t => /\b(hoje|ontem|amanh[ãa]|nesta (segunda|ter[çc]a|quarta|quinta|sexta)|neste (s[áa]bado|domingo))\b/i.test(t[1])).map(t => t.join(': '));
  M.noticias_velhas = dados.pautas.filter(x => x.hora && Date.now() - Date.parse(x.hora) > 30 * 3600e3).map(x => `${x.titulo} (${x.hora})`).slice(0, 12);
  M.secoes = {}; dados.pautas.forEach(x => { M.secoes[x.secao] = (M.secoes[x.secao] || 0) + 1 });
  M.erros = [...new Set(p._erros)].slice(0, 40);
  if (M.tempos.abrir_noticia) { const a = M.tempos.abrir_noticia; M.tempos.abrir_noticia = { media_ms: Math.round(a.reduce((x, y) => x + y, 0) / a.length), pior_ms: Math.max(...a) } }
  fs.writeFileSync(path.join(SAIDA, 'textos.md'), T.join('\n')); fs.writeFileSync(path.join(SAIDA, 'medidas.json'), JSON.stringify(M, null, 1));
  console.log(`passeio feito: ${M.telas.length} fotos, ${Math.round(T.join('\n').length / 1000)} mil caracteres lidos, ${M.erros.length} erros de página, ${M.avisos.length} avisos. Pasta: ${SAIDA}`);
  await b.close();
})().catch(e => { console.error('passeio falhou:', e); process.exit(1) });
