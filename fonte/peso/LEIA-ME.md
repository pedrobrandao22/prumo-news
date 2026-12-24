# Peso do app: núcleo + parte 2 + parte 3 (20/11/2026)

O app abre sempre na **Capa**, e o código chega em três pedaços:

| pedaço | onde | o que tem | quando chega |
|---|---|---|---|
| núcleo (parte 1) | dentro do `index.html` | o que a Capa precisa para abrir, mais as notificações (sino, novidades, conversas não lidas) e o que roda sozinho nos primeiros segundos | junto com a página |
| parte 2 | `parte2.<hash>.js` | Feed, matéria, busca, giro (stories), Atividade e Conversas | assim que a Capa aparece na tela |
| parte 3 | `parte3.<hash>.js` | o resto: criar post, editores, administração, telas raras | depois da parte 2, num momento ocioso |

Se o app não abriu na Capa (link de matéria, `#algo` ou `?x=` no endereço), a parte 2 é buscada já de partida.

No lugar de cada função separada fica um **apelido** de uma linha com o mesmo nome
(`function x(){return __p2(k,this,arguments)}`, ou `__p3`). Se alguém chamar antes de a parte chegar, o apelido busca o
arquivo na hora (pedido síncrono, marcado em `window.__psinc`) e a chamada segue igual. Nada muda de comportamento; só a
ordem de chegada.

## Arquivos
- `frias.json` (versão 2): `{"partes":{"2":[chaves],"3":[chaves]}}`. A chave de cada função é um resumo do texto dela;
  função **nova ou mudada** fica no núcleo automaticamente. No dia a dia, não é preciso mexer aqui.
- `unidades.js`: diz quais funções podem sair do núcleo (funções de topo; ficam as curtas, as usadas com `new` e as que
  dependem de `arguments`/`new.target`/`super`).
- `dividir.js`: o `build.py` chama (antes de compactar). `--sem-dividir` no build desliga.
- `cobertura.js`: abre o app na Capa com o Chromium (visitante no celular e no computador, membro, administrador) e mede
  o que roda (1) parado na Capa por 12 s, na volta ao app e sem internet (vira núcleo) e (2) usando Feed, matéria,
  busca, giro, Atividade e Conversas (vira parte 2). O resto vai para a parte 3. Grava `frias.json`.
- `conferir.js`: abre o site dividido e diz se as partes chegaram e se algum apelido precisou buscá-las na hora.

## Publicar (importante)
O build do site de produção (`--saida site-real`) já põe `parte2.<hash>.js` e `parte3.<hash>.js` na raiz do
repositório. Eles **precisam entrar no mesmo commit** do `index.html` (`git add index.html versao.json sw.js parte*.js`);
sem eles, o site novo quebra. Nunca apague `parte*.js` antigos: quem tem a página antiga guardada no celular ainda busca
as partes dela.

## Refazer a medição (quando o app mudar muito)
    cd fonte
    python3 build.py https://teste.supabase.co sb_publishable_teste123 --sem-minificar --sem-dividir --saida site-cob
    node peso/cobertura.js
Depois, rode a bateria em modo de medição para achar o que os testes usam antes de a parte chegar:
    PRUMO_P2_CAPTURA=/tmp/pcap.log bash testar.sh
e devolva ao núcleo as funções que aparecem como `__p2uso/<parte>/<n>` no log (o `site/partes-mapa.json` diz a chave
e o nome de cada número). Por fim, a bateria normal tem que ficar verde.

## Visual da abertura (24/12)

O visual (CSS) do app inteiro tem ~500 KB e era lido em toda abertura; a Capa usa uns 6% disso. Desde 24/12 a montagem separa:

- **dentro da página** fica só o visual que a abertura usa (~83 KB): as regras listadas em `peso/visual.json`;
- **o visual completo** (todas as regras, na ordem original) vai para `visual.<hash>.css`, guardado no aparelho pelo `sw.js`,
  buscado em paralelo e aplicado assim que a Capa aparece (ou no primeiro toque). Depois de aplicado, o app fica exatamente
  como era. Enquanto ele não chega, as outras telas e as camadas ficam invisíveis (teto de 4 s).
- Quem **não abre na Capa** (link de notícia, aviso, teste que abre no Feed) recebe o visual completo antes do desenho, como antes.

Arquivos: `peso/visual.js` (passo da montagem, depois de compactar), `peso/visual-regras.js` (leitor de CSS, dá a chave de cada
regra), `peso/visual-medir.js` (faz a lista), `review2/t_visual_abertura_r2.js` (confere que a Capa só com o visual da abertura é
igual, elemento por elemento, à Capa com o visual completo).

**Mudou o visual da Capa, do alto, da barra ou do esqueleto?** A regra mudada troca de chave e sai da lista; o teste acusa a
diferença. Refaça a medição (precisa do Chromium e dos dados do dia: feed.json, feed-leve.json, feed-det, m, fotos-arquivo.json):

    PRUMO_CHROMIUM=/usr/bin/google-chrome node peso/visual-medir.js <URL do Supabase> <chave publicável> <pasta com os dados>

`python3 build.py ... --sem-visual` monta sem separar (é o que a medição usa). Ao publicar, o `visual.<hash>.css` vai para a raiz
do repositório junto com as partes; os antigos ficam (quem tem a página antiga guardada ainda aponta para eles).

**A lista acumula e alarga por família (24/12, noite).** A Capa muda com a hora e com a edição (faixa Agora, item da agenda que já
passou…). Por isso `visual-medir.js` (1) junta a medição nova com a lista anterior, nunca tira (para recomeçar: `--do-zero`) e
(2) inclui toda regra cujas classes são da mesma família de alguma classe vista na abertura (`cm168-…`, `cp-…`, `ag-…`). Dentro da
página ficam ~129 KB de 501 KB. Se o teste acusar diferença de novo, rode a medição com a edição daquela hora: ela soma o que faltou.
