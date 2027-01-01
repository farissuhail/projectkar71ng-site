// Silhouettes outside the hero, full-screen film button and the helmet colour sketch.
;(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 // Touch: colour follows the distance from the screen centre, in both directions.
 const touch=matchMedia('(hover: none) and (pointer: coarse), (hover: none) and (max-width: 1024px)')
 const arts=[...document.querySelectorAll('.k71-lit')],near=new Set()
 const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
 let frame=0
 function paint(){
  frame=0
  const h=innerHeight
  for(const el of near){
   const r=el.getBoundingClientRect(),d=Math.abs(r.top+r.height/2-h/2)/h
   el.style.setProperty('--exposure',smooth((.46-d)/.36).toFixed(3))
  }
 }
 const ask=()=>{if(touch.matches&&near.size&&!frame)frame=requestAnimationFrame(paint)}
 function mode(){for(const el of arts){el.classList.toggle('follow',touch.matches);if(!touch.matches)el.style.removeProperty('--exposure')}ask()}
 const seen=new IntersectionObserver(rows=>{for(const r of rows){if(r.isIntersecting)near.add(r.target);else{near.delete(r.target);if(touch.matches)r.target.style.setProperty('--exposure','0')}}ask()},{rootMargin:'80px 0px'})
 arts.forEach(el=>seen.observe(el))
 addEventListener('scroll',ask,{passive:true});addEventListener('resize',ask,{passive:true})
 touch.addEventListener('change',mode);mode()

 const full=document.getElementById('fullFilm'),film=document.getElementById('fullVideo')
 full.onclick=()=>{
  if(film.requestFullscreen)film.requestFullscreen().catch(()=>{})
  else if(film.webkitEnterFullscreen)film.webkitEnterFullscreen()
 }

 const lid=document.getElementById('helmet'),svg=lid.querySelector('svg'),num=document.getElementById('helmet-number'),pattern=document.getElementById('helmet-pattern')
 const picked={}
 for(const set of lid.querySelectorAll('[data-paint]')){
  const key=set.dataset.paint,all=[...set.querySelectorAll('button')]
  picked[key]=all[0].dataset.name
  for(const b of all)b.onclick=()=>{
   all.forEach(x=>x.setAttribute('aria-pressed',String(x===b)))
   svg.style.setProperty('--'+key,b.dataset.c);picked[key]=b.dataset.name
  }
 }
 pattern.onchange=()=>svg.querySelectorAll('[data-pattern]').forEach(g=>g.toggleAttribute('hidden',g.dataset.pattern!==pattern.value))
 num.oninput=()=>{num.value=num.value.replace(/\D/g,'');document.getElementById('helmet-digits').textContent=num.value}
 document.getElementById('helmet-send').onclick=()=>{
  const text=window.k71Lang?.now==='ms'?'Idea helmet: asas '+k71T(picked.base).toLowerCase()+', aksen '+k71T(picked.accent).toLowerCase()+', corak '+k71T(pattern.selectedOptions[0].text).toLowerCase()+', visor '+k71T(picked.visor).toLowerCase()+(num.value?', nombor '+num.value:'')+'.':'Helmet idea: '+picked.base+' base, '+picked.accent.toLowerCase()+' accent, '+pattern.selectedOptions[0].text.toLowerCase()+' pattern, '+picked.visor.toLowerCase()+' visor'+(num.value?', number '+num.value:'')+'.'
  const box=document.getElementById('message')
  if(!box.value||box.value===lastPrefill){box.value=text;lastPrefill=text}
  else if(!box.value.includes(text))box.value+='\n'+text
  openEnquiry('Custom helmet design')
 }
})()
