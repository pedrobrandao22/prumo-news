# Revisão geral de simplicidade (referência do Pedro, 03/12)

Regra do Pedro, dita em 03/12 ao pedir para tirar o crédito de foto com cara de botão:
"Sempre precisamos ir nessa linha da facilidade e simplicidade do app. Deixar ele bem clean."
Vale para tudo o que for feito daqui em diante e para uma revisão geral, tela por tela, que ainda está por fazer.

## Como decidir
1. O que parece botão ou link tem de fazer algo que o leitor quer. Se não faz falta, vira texto simples ou sai.
2. Uma ação por lugar: o que é raro (denunciar, apagar, opções) fica atrás de um "⋯", não em toda linha.
3. Aviso discreto: linha pequena e cinza em vez de caixa colorida (foi o caso do "Mudou desde a sua leitura", 02/12).
4. Nada se mexe sozinho debaixo do dedo; nada some no meio de um gesto.
5. Mudança visual grande: mostrar ao Pedro com imagem e deixar fácil de desfazer.

## Já feito nessa linha
- 02/12: aviso de mudança na matéria virou uma linha; comentários na matéria sem "No giro".
- 03/12: crédito da foto sem pílula e sem toque (css/97); "Denunciar" e "Apagar" atrás do "⋯" nos comentários (220);
  menu "Nesta matéria" sem ímã, sem aba escondida (218).

## Candidatos para a revisão geral (olhar um a um, com imagem antes e depois)
- Matéria: fila de #hashtags no alto; rótulo "NESTA MATÉRIA" ao lado das abas; "Aa", enviar e guardar no topo; blocos do fim.
- Folha de comentários: a fila de seis emojis acima da caixa; "Responder" em toda linha.
- Capa: selos e etiquetas nos cartões (atualizada, ao vivo, contadores), fita "Agora", botões do topo.
- Feed: ações de cada post (curtir, comentar, repostar, enviar, guardar): quais ficam à vista.
- Perfil e Conversas: menus e atalhos repetidos.
- Textos de ajuda e dicas ("ou deslize para…"): manter só os que evitam erro.

## 1ª passada da revisão geral (03/12): Capa, matéria, Feed e comentários
Tudo em `app/src/css/99-revisao-simplicidade.css` (um bloco por item, R1 a R8) e `app/src/js/221-revisao-simplicidade.js`.
- Crédito da foto: uma vez só, dentro da imagem (saíram as duas menções do fim da matéria). No Feed, igual ao da matéria.
- Matéria: sem o rótulo "NESTA MATÉRIA"; #hashtags no fim do texto, não entre a foto e o título; "Noticiado por N veículos"
  curto; palavras com explicação com pontilhado fino; horas da lista "Atualizações" pequenas e cinza; fim sem "ou deslize
  para o lado" e sem "Ver no feed"; "Seguir a cobertura" como botão claro.
- Comentários: sem a fila de emojis acima da caixa.
- Capa: sem "Atualizado hoje às…" no fim.
Teste: review2/t_simplicidade_0312 (bateria curta).

## 2ª passada (04/12): Perfil, Conversas, Buscar, criar publicação, Atividade, filtro do Feed
Olhadas com duas contas no banco de teste. Conversas, criar publicação, Atividade e o filtro já estavam limpos. Mudou:
- Topo do Feed sem a lupa (repetia a aba "Buscar" da barra de baixo). css/99, R10.
- Aba Buscar: "Cancelar" só com o campo em uso. css/99, R10.
- Perfil: "0 publicações" não aparece (205).
- "Conta e ajustes": de seis cartões sem nome para quatro grupos com título (Minha conta · Amigos e privacidade ·
  Histórico e arquivos · Mais do Prumo); a linha "Atividade" só aparece com novidade não vista; o quadro "Sua atividade"
  some quando os três números são zero (205, pf205Grupos; PF205G.on=false desfaz).
- Capa: curtas em resumo (as 8 mais noticiadas, sem o texto, e "Ver as N curtas, por seção"); CT222.resumo no 222.

## Falta olhar (3ª passada)
Página da cobertura, "Ajustes do app", perfil de outra pessoa, tela de entrar e criar conta, editor de coluna.
