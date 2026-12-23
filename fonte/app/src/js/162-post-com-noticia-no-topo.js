/* 162 (corretor 16/11, testador): o post com notícia ("comentar notícia") se juntava ao cartão da notícia lá embaixo
   no Feed (~10 telas), como "Seu comentário"; a pessoa achava que não tinha publicado. Agora, nos 15 minutos depois de
   publicar, a notícia com o comentário da própria pessoa sobe para o topo do Feed (o 152 rola até ele e destaca);
   depois disso volta para o lugar de sempre. */
const PC162_JANELA=15*60e3;
