/* ---------- seções (stories) e filtros ---------- */
function ringSvg(sec,flags){const n=flags.length,R=30,c=2*Math.PI*R,gap=n>1?6:0,seg=(c-gap*n)/n;let s="";for(let i=0;i<n;i++){s+=`<circle cx="33" cy="33" r="${R}" fill="none" stroke="${flags[i]?"var(--line)":secCor(sec)}" stroke-width="3.2" stroke-dasharray="${seg.toFixed(2)} ${(c-seg).toFixed(2)}" stroke-dashoffset="${(-(i*(seg+gap))).toFixed(2)}" transform="rotate(-90 33 33)"/>`}return `<svg class="ring" viewBox="0 0 66 66" aria-hidden="true">${s}</svg>`}
function secsStory(...a){
  /* 056 */ const secsStory$1=function(){return SECS().filter(s=>pautasDa(s.id).length)};
  return secsStory$1.apply(this,a)}

