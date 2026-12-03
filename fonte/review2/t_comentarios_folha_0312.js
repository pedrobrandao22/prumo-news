// 220 (03/12, Pedro): folha de comentários aberta pela matéria e a volta do "Repostar com comentário".
// Duas contas de verdade (banco de teste): a Bia comenta, o Pedro lê, curte, abre o teclado, fecha, reposta e desiste. Porta 9448.
const U = require('../t_util'); const { ok, sleep, esperar } = U;
const PORTA = 9448, BASE = `http://localhost:${PORTA}/index.html`;
const clk = (p, sel) => p.$eval(sel, e => { e.scrollIntoView({ block: 'center', inline: 'center' }); e.click() }); const ev = (p, fn, a) => p.evaluate(fn, a);
async function flags(P) { await P.addInitScript(() => { try { for (const k of ['foco', 'semreels', 'capa', 'tour', 'anim']) localStorage.setItem('prumo-teste-' + k, '1') } catch (e) { } }) }
async function criar(p, { url, nome, email }) {
  await p.goto(url || BASE); await esperar(p, () => !!document.querySelector('[data-entrar],#lnome'), null, 10000); await sleep(600);
  if (!(await p.$('#lnome:visible'))) { await ev(p, () => document.querySelector('[data-entrar]').click()); await sleep(400); if (await p.$('[data-laba="criar"]')) await ev(p, () => document.querySelector('[data-laba="criar"]').click()); await sleep(300) }
  await p.fill('#lnome', nome); await p.fill('#lemail', email); await p.fill('#lsenha', '123456'); await clk(p, '#lform [type=submit]');
  await esperar(p, () => S.membro && S.amigosOk, null, 10000); await sleep(1200) }
async function convite(A) { await ev(A, () => go('me')); await sleep(400); await clk(A, '[data-convidar]'); await sleep(200); await U.gerarConvite(A); await esperar(A, () => /\?convite=/.test(document.querySelector('#cvurl')?.value || '')); const l = await ev(A, () => document.querySelector('#cvurl').value); await ev(A, () => closeLayer()); return l.replace(/^https?:\/\/[^/]+/, `http://localhost:${PORTA}`) }
(async () => {
  const F = U.feedFresco('site'); U.servir('site', PORTA); await sleep(800);
  const H = await require('../harness').criar(); const b = await U.navegador();
  const A = U.erros(await H.pagina(b, { viewport: { width: 390, height: 844 } }), 'A'), B = U.erros(await H.pagina(b, { viewport: { width: 390, height: 844 } }), 'B');
  await flags(A); await flags(B);
  await criar(A, { nome: 'Pedro Brandão', email: 'a@x.com' }); await ev(A, () => closeLayer()); await sleep(300);
  await criar(B, { url: await convite(A), nome: 'Bia Souza', email: 'b@x.com' }); await ev(B, () => closeLayer()); await sleep(600);
  const pid = F.pautas[0].id;
  for (const t of ['Primeiro comentário da Bia, um pouco mais comprido.', 'Segundo comentário.', 'Terceiro comentário.']) { await ev(B, p => openComments(p), pid); await sleep(400); await B.fill('#ctext', t); await clk(B, '#cform .sendc'); await sleep(700); await ev(B, () => closeLayer()); await sleep(200) }
  ok(await esperar(A, p => V8.on && socialOf(p).cm.length === 3, pid, 8000), 'os 3 comentários da amiga chegam para o Pedro');
  // o Pedro abre a matéria a partir da Capa, um pouco rolada
  await ev(A, () => { go('capa'); window.scrollTo(0, 300) }); await sleep(400); const y0 = await ev(A, () => scrollY);
  await ev(A, p => abrirMateria(p), pid); await esperar(A, () => !!document.querySelector('#layer .mat .fc105-mc'), null, 6000);
  await ev(A, () => document.querySelector('#layer .mat .fc105-mc').scrollIntoView({ block: 'center' })); await sleep(500);
  const st0 = await ev(A, () => document.querySelector('#layer .mat').scrollTop);
  ok(await ev(A, () => document.querySelectorAll('#layer .mat .mc217-l li').length === 3), 'a matéria mostra os comentários');
  // 1. teclado no mesmo toque
  const foco = await ev(A, () => { document.querySelector('.mat [data-mc217com]').click(); return document.activeElement && document.activeElement.id });
  ok(foco === 'ctext', `"Escreva um comentário…": o cursor entra na caixa no mesmo toque (é isso que abre o teclado no iPhone) (${foco})`);
  await sleep(500);
  let e = await ev(A, () => ({ n: document.querySelectorAll('#cbox .clist > li').length, cc8: [...document.querySelectorAll('#cbox .cc8')].map(x => { const r = x.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)] }),
    den: [...document.querySelectorAll('#cbox [data-denc]')].filter(x => getComputedStyle(x).display !== 'none').length, mais: document.querySelectorAll('#cbox [data-cm220m]').length, resp: document.querySelectorAll('#cbox [data-resp]').length }));
  ok(e.n === 3 && e.cc8.length === 3 && e.cc8.every(([w, h]) => w >= 44 && h >= 44), `curtir comentário: a área de toque tem pelo menos 44 px (${JSON.stringify(e.cc8[0])})`);
  ok(e.den === 0 && e.mais === 3 && e.resp === 3, 'cada comentário mostra só "Responder" e "⋯"; "Denunciar" fica atrás do ⋯');
  await ev(A, () => document.querySelector('#cbox [data-cm220m]').click());
  ok(await ev(A, () => [...document.querySelectorAll('#cbox li.cm220-ab [data-denc]')].filter(x => getComputedStyle(x).display !== 'none').length === 1), 'o ⋯ mostra "Denunciar" daquele comentário');
  // 2. tocar na lista fecha o teclado, não a folha
  await ev(A, () => document.getElementById('ctext').focus());
  await ev(A, () => document.querySelector('#cbox .clist > li:nth-child(2) > div span').dispatchEvent(new MouseEvent('mousedown', { bubbles: true })));
  ok(await ev(A, () => document.activeElement.id !== 'ctext' && !!document.querySelector('.sheet #cbox')), 'tocar na lista de comentários fecha o teclado e a folha continua aberta');
  // 3. dois toques curtem
  await ev(A, () => { const s = document.querySelector('#cbox .clist > li:nth-child(2) > div span'); s.click(); s.click() });
  ok(await esperar(A, () => { const b = document.querySelector('#cbox .clist > li:nth-child(2) > .cc8'); return b && b.classList.contains('on') && b.querySelector('em').textContent === '1' }, null, 4000), 'dois toques no comentário curtem (◇ marcado, 1 curtida)');
  await ev(A, () => { const s = document.querySelector('#cbox .clist > li:nth-child(2) > div span'); s.click(); s.click() }); await sleep(400);
  ok(await ev(A, () => document.querySelector('#cbox .clist > li:nth-child(2) > .cc8').classList.contains('on')), 'dois toques de novo não tiram a curtida (para tirar, o ◇)');
  await A.click('#cbox .clist > li:nth-child(3) > .cc8'); ok(await esperar(A, () => document.querySelector('#cbox .clist > li:nth-child(3) > .cc8').classList.contains('on'), null, 4000), 'o ◇ curte com um toque');
  // 4. fechar a folha: a matéria está no mesmo ponto, e o bloco mostra o mais curtido primeiro
  await ev(A, () => document.querySelector('.sheet [data-close]').click()); await sleep(500);
  e = await ev(A, () => ({ st: document.querySelector('#layer .mat')?.scrollTop, folha: !!document.querySelector('#cbox') }));
  ok(!e.folha && Math.abs(e.st - st0) <= 2, `fechar no ✕: a matéria está no mesmo ponto (${e.st} / ${st0})`);
  // 5. Repostar com comentário > voltar: mesma matéria, mesmo ponto, mesma tela
  for (const modo of ['voltar do celular', 'botão Voltar da tela']) {
    await ev(A, () => document.querySelector('#layer .mat [data-cn102envp]').scrollIntoView({ block: 'center' })); await sleep(300);
    const st = await ev(A, () => document.querySelector('#layer .mat').scrollTop);
    await A.click('#layer .mat [data-cn102envp]'); ok(await esperar(A, () => !!ED && !!document.querySelector('#layer > .ce'), null, 6000), `${modo}: "Repostar com comentário" abre o editor`); await sleep(600);
    if (modo === 'voltar do celular') await A.goBack().catch(() => { }); else await ev(A, () => (document.querySelector('#layer > .ce [data-edvolta], #layer > .ce [aria-label="Voltar"]') || {}).click?.());
    const voltou = await esperar(A, p => !ED && !!document.querySelector('#layer > .mat') && MAT_PID === p && !document.querySelector('#layer > .cp152'), pid, 6000); await sleep(700);
    e = await ev(A, () => ({ st: document.querySelector('#layer .mat')?.scrollTop, view: VIEW, y: scrollY, l: document.querySelector('#layer')?.firstElementChild?.className, ed: !!ED }));
    ok(voltou && Math.abs(e.st - st) <= 4, `${modo}: volta para a mesma matéria, no mesmo ponto (${e.st} / ${st}; ${e.l})`);
    ok(e.view === 'capa' && Math.abs(e.y - y0) <= 4, `${modo}: a tela por baixo é a mesma de antes, na mesma altura (${e.view}, ${e.y} / ${y0})`);
  }
  // fechar a matéria depois disso leva à Capa, não à caixa de publicar
  await ev(A, () => closeLayer()); await sleep(500);
  ok(await ev(A, () => !document.querySelector('#layer').innerHTML && VIEW === 'capa' && !ED), 'fechar a matéria depois de desistir do repost leva à Capa (nada de caixa de publicar no caminho)');
  ok(!A._erros.length && !B._erros.length, 'console limpo', A._erros.concat(B._erros));
  await b.close(); try { await H.fechar?.() } catch (x) { }
  const R = U.resumo(); console.log(`\nRESUMO t_comentarios_folha_0312: ${R.OKS} ok, ${R.FALHAS} falhas`); process.exit(R.FALHAS ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2) });
