// Peso, depois de uma medição nova (23/12): a medição depende do que havia na edição do dia (sem gráfico na matéria aberta,
// as funções de gráfico parecem "frias" e vão para a parte 3; aí, sem internet ou com a parte atrasada, o gráfico quebra).
// Este passo é conservador: nenhuma função vai para MAIS LONGE do que estava na medição anterior.
//   node peso/combinar.js <index.html antigo, sem dividir> <frias.json antigo> <index.html novo, sem dividir>
// Chave igual → fica na parte mais próxima entre a antiga e a nova. Função de texto novo (juntada, reescrita) → compara pelo
// NOME com a antiga. Sem nome ou sem antiga → vale a medição nova. Grava peso/frias.json.
const fs = require('fs'), path = require('path'), acorn = require('acorn'); const { unidades } = require('./unidades');
const script = f => { const h = fs.readFileSync(f, 'utf8'); let m, maior = ''; const re = /<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g; while ((m = re.exec(h))) if (m[1].length > maior.length) maior = m[1]; return maior };
const us = f => { const s = script(f); return unidades(s, acorn.parse(s, { ecmaVersion: 'latest', sourceType: 'script' })) };
const [velhoHtml, velhoFrias, novoHtml] = process.argv.slice(2); const FR = path.join(__dirname, 'frias.json');
const fv = JSON.parse(fs.readFileSync(velhoFrias, 'utf8')).partes, fn = JSON.parse(fs.readFileSync(FR, 'utf8'));
const pv = k => fv['2'].includes(k) ? 2 : fv['3'].includes(k) ? 3 : 1, pn = k => fn.partes['2'].includes(k) ? 2 : fn.partes['3'].includes(k) ? 3 : 1;
const V = us(velhoHtml), N = us(novoHtml); const chaveV = new Map(V.map(u => [u.chave, pv(u.chave)])); const nomeV = {}; V.forEach(u => { if (u.nome) nomeV[u.nome] = Math.min(nomeV[u.nome] || 9, pv(u.chave)) });
const out = { 2: [], 3: [] }, tam = { 1: 0, 2: 0, 3: 0 }, mud = { igual: 0, puxadas: 0, novas: 0 };
for (const u of N) { let p = pn(u.chave); const ant = chaveV.has(u.chave) ? chaveV.get(u.chave) : (u.nome && nomeV[u.nome]) || null;
  if (ant == null) mud.novas++; else if (ant < p) { p = ant; mud.puxadas++ } else mud.igual++;
  tam[p] += u.fim - u.ini; if (p > 1) out[p].push(u.chave) }
fn.partes = { 2: out[2], 3: out[3] }; fn.combinado = new Date().toISOString(); fs.writeFileSync(FR, JSON.stringify(fn));
const kb = n => Math.round(n / 1024) + ' KB'; console.log(`funções: ${N.length} · mantidas ${mud.igual} · puxadas para mais perto ${mud.puxadas} · sem referência antiga ${mud.novas}`); console.log(`núcleo ${kb(tam[1])} · parte 2 ${kb(tam[2])} · parte 3 ${kb(tam[3])}`);
