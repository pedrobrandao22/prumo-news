# Pedidos (prompts) das rodadas de conteúdo

Os pedidos que valem são os das tarefas agendadas do Claude ("Atualizar Prumo News (rodada completa, 6h52)" e "Prumo
News rápido"). Esta pasta guarda PROPOSTAS ainda não ligadas, para o Pedro aprovar antes de trocar.

## manha-incremental.md (LIGADA em 26/11, decisão do Pedro; primeira rodada em 27/11 às 6h52)
Medido no histórico do feed.json: na edição da manhã de 24 e 25/11, 27 e 28 das 32 notícias já estavam na edição da
véspera (9 e 13 delas saíram idênticas) e só 5 e 4 eram novas. Mesmo assim a rodada completa refazia a edição inteira
com 4 subagentes de apuração e 1 conferente (cerca de 15 minutos; era a maior conta de conteúdo do dia). A rodada nova
é única, sem subagentes: parte da edição da véspera (já virada pelo robô da meia-noite) e do que o robô de manchetes
juntou na madrugada, atualiza o que mudou, traz o que é novo e tira o que envelheceu.
Teste a seco de 26/11: as operações do patch (mudancas_reset, mudanca_add, remove_pauta, set de prioridade, top de
resumo_dia, capa e nota) passam no aplicar.py e no validar.py com 0 erros.
Risco: a edição da manhã pode sair com menos notícias novas ou menos apuradas. Combinado: comparar 3 manhãs (27, 28 e
29/11) com as 3 anteriores e voltar ao pedido antigo se piorar.

## completa-ate-2611.md
O pedido antigo da tarefa "Atualizar Prumo News (rodada completa, 6h52)", guardado para poder voltar: basta colar o
texto de volta no pedido da tarefa.

## Retrato das manhãs com o pedido antigo (para comparar)
| Manhã | Notícias | Novas | Atualizadas | Saíram | Breves | Com Direita e Esquerda |
| --- | --- | --- | --- | --- | --- | --- |
| 23/11 | 30 | 2 | 14 | 5 | 18 | 3 |
| 24/11 | 32 | 5 | 17 | 9 | 15 | 4 |
| 25/11 | 32 | 4 | 12 | 9 | 16 | 5 |
| 26/11 | 34 | 5 | 16 | 6 | 18 | 5 |

## Manhãs com a incremental
| Manhã | Notícias | Novas | Atualizadas | Saíram | Breves | Com Direita e Esquerda |
| --- | --- | --- | --- | --- | --- | --- |
| 27/11 | 30 | 5 | 6 (3 com texto novo) | 10 | 12 | 3 |
| 28/11 (saiu às 10h25) | 30 | 1 | 15 (5 com texto novo) | 5 | 7 | 3 |
| 29/11 | 29 | 2 | 20 (17 com texto novo) | 6 | 14 | 4 |
| 03/12 (1ª com o pedido de 02/12; saiu às 7h03) | 30 | 3 | 14 (8 com fato novo) | 10 | 15 | 20 (Política e Economia: 16 de 16, com a tarefa Versões) |

27/11: publicou às 6h58 (uns 6 minutos), 0 erros no validador (64 avisos; a edição anterior tinha 76), manchete nova
(Trabuco na Fazenda). Não leu nenhuma página: escreveu só com títulos e lides de novidades.json. Pontos fracos frente
às manhãs antigas: bem menos notícias atualizadas (6 contra 12 a 17) e menos breves (12 contra 15 a 18).
"Novas" = notícia que não estava na edição da véspera; "atualizadas" = título ou texto mudou. A rodada antiga levava
cerca de 15 minutos, com 5 subagentes.

28/11: primeira manhã com o pedido reforçado (ler as fontes do topo da Capa, validar com --topo, regra do topo como
ERRO). Às 8h05, mais de 1 hora depois de começar, ainda não havia edição nem registro em rodadas.json (as manhãs
anteriores publicavam em 6 a 8 minutos). Causa não confirmada: não dá para ver a sessão daqui. Às 8h a regra do topo
voltou a ser só AVISO no validar.py (TOPO_ERRO = False). O pedido da tarefa continua o reforçado.
28/11, causa achada: a rodada ficou parada esperando o Pedro responder a um pedido de autorização (leitura de página). Ele
respondeu às 10h21 e a edição saiu às 10h25. A nota da rodada diz "Nenhuma página aberta (leitura negada, 0 de 16)". Ou seja:
tarefa agendada não consegue abrir página sem alguém aprovar. O pedido em manha-incremental.md foi reescrito para trabalhar com
títulos e resumos da busca e nunca esperar resposta; a troca no pedido da tarefa depende do sim do Pedro.
29/11: publicou às 7h03 (11 minutos), 0 erros no validador. Não abriu página ("leitura bloqueada; só buscas, 15") e não
travou. Topo da Capa: manchete e os três destaques de Política e Economia com versão de lado (três com Direita e Esquerda),
todos como cobertura, quatro com visual. O pedido da tarefa ainda é o de 27/11 (manda abrir páginas); o corrigido, em
manha-incremental.md, espera o sim do Pedro.

## Tarefa "Versões" (02/12)

`versoes.md` é o pedido da tarefa agendada "Prumo News versões (Direita e Esquerda, depois de cada rodada)", `trig_01Hc73mjtZSWdY3tpCvM3Qvb`, às 7h12, 9h12, 11h12, 15h12, 19h12 e 22h12. Ela só roda `tools/versoes.py lista`, escreve as respostas, confere com `versoes.py patch` e publica pelo `aplicar.py`. Sem busca, sem manual, sem ler o feed inteiro. Decisão do Pedro em 02/12: toda notícia de Política e Economia tem Direita e Esquerda; quando um lado não noticiou, o Prumo escreve como esse lado tende a ver; sem etiqueta no app. Primeira passada feita à mão em 02/12 às 15h29: de 4 para 18 de 18.
