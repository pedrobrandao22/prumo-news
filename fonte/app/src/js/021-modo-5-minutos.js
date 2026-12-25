/* ---------- modo 5 minutos ---------- */
/* 25/12 (enxugar): as 3 versões (021, 055, 182) num lugar só. Com "Em 1 min" (182, o normal), o botão leva à Capa; sem ele (testes com todos os formatos), abre o story "Em 5 min" */
function abrir5min(){if(FT182_EM1MIN){try{if($("#layer").innerHTML)closeLayer()}catch(e){}go("capa");try{scrollTo({top:0,behavior:"smooth"})}catch(e){}return}igAbrir("_5min")}

