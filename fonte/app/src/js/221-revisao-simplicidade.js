/* ===== 221 (03/12, Pedro): revisão geral de simplicidade — 1ª passada =====
   Quase tudo é estilo (css/99). Aqui, o que precisa mexer no conteúdo da matéria:
   R8. as #hashtags saem do alto (entre a foto e o título) e vão para o fim do texto;
   R9. a linha "Noticiado por 21 veículos · da esquerda à direita, 2 sem classificação" fica só "Noticiado por 21 veículos"
       (o detalhe aparece ao tocar). */
function rs221Materia(){try{const m=$("#layer .mat"),c=m&&m.querySelector(".mat-c");if(!c)return;
  const ht=c.querySelector(".ht-mat:not(.rs221-fim)");
  if(ht){const ref=c.querySelector(".fc105-mc")||c.querySelector(".mat-pe");if(ref){ht.classList.add("rs221-fim");ref.parentNode.insertBefore(ht,ref)}}
  const qn=c.querySelector(".ft182-qn");
  if(qn&&!qn.dataset.rs221){const t=[...qn.childNodes].find(n=>n.nodeType===3);if(t){const curto=String(t.nodeValue).split(" · ")[0].trim();if(curto&&curto!==t.nodeValue){qn.setAttribute("aria-label",String(t.nodeValue).trim());t.nodeValue=curto}}qn.dataset.rs221="1"}}catch(e){}}
/* as hashtags e a linha "Noticiado por" entram na matéria depois da montagem (111 e 182): arruma na hora e logo em seguida */
{const _am221=abrirMateria;abrirMateria=function(){const r=_am221.apply(this,arguments);rs221Materia();setTimeout(rs221Materia,0);setTimeout(rs221Materia,250);return r}}
{const _mm221=mt202Monta;mt202Monta=function(pid){const r=_mm221.apply(this,arguments);rs221Materia();setTimeout(rs221Materia,0);return r}}
{const _fc221=fc105Mat;fc105Mat=function(){const r=_fc221.apply(this,arguments);rs221Materia();return r}}
