/* ===== 219 (03/12, Pedro): crédito da foto sem cara de botão =====
   O estilo está no css/97. Aqui: a linha "Foto: …" com o crédito completo (autor, origem e licença) no fim da matéria,
   já que o toque no crédito curto deixou de abrir o completo. */
function cr219Linha(){try{const m=$("#layer .mat"),c=m&&m.querySelector(".mat-c");if(!c)return;const el=m.querySelector(".mat-arte [data-credfull]");
  const full=el?String(el.dataset.credfull||"").trim():"";let q=c.querySelector(".cr219");
  if(!full){if(q)q.remove();return}
  const txt=/^foto/i.test(full)?full:"Foto: "+full;
  if(!q){const ref=c.querySelector(".mat-pe,.mat-prox,.mat-rod");if(!ref)return;ref.insertAdjacentHTML("beforebegin",`<p class="cr219 gut"></p>`);q=c.querySelector(".cr219")}
  if(q.textContent!==txt)q.textContent=txt}catch(e){}}
{const _mm219=mt202Monta;mt202Monta=function(pid){const r=_mm219.apply(this,arguments);cr219Linha();setTimeout(()=>{if(typeof MAT_PID!=="undefined"&&MAT_PID===pid)cr219Linha()},2600);return r}}
