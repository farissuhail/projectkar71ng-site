// Moves the small kart with the page scroll. The wheels turn with the distance, the wind lines show with speed.
;(()=>{
 const el=document.querySelector('#kp');if(!el)return
 const line=el.querySelector('#pageLine'),kart=el.querySelector('.kp-kart'),wheels=[...el.querySelectorAll('.kp-w')],still=matchMedia('(prefers-reduced-motion: reduce)')
 let x=null,frame=0,last=0
 function goal(){const max=document.documentElement.scrollHeight-innerHeight;return max>0?Math.min(1,Math.max(0,scrollY/max)):0}
 function draw(now){frame=0;const p=goal(),W=el.clientWidth,k=kart.offsetWidth,to=p*(W-k),dt=Math.min(.05,(now-(last||now-16))/1000),old=x??to
  x=still.matches||x===null?to:to+(old-to)*Math.exp(-dt*11);if(Math.abs(x-to)<.25)x=to
  const v=dt?(x-old)/dt:0;kart.style.transform=`translateX(${x.toFixed(2)}px)`;kart.style.setProperty('--v',still.matches?0:Math.min(1,Math.max(0,v/160)).toFixed(2));line.style.transform=`scaleX(${((x+k*.3)/W).toFixed(5)})`
  if(!still.matches)wheels.forEach(w=>w.setAttribute('transform',`rotate(${(x*(w.dataset.r)%360).toFixed(1)} ${w.dataset.c})`))
  el.classList.toggle('won',p>.995&&W-k-x<2);if(x!==to||v){last=now;ask()}else last=0}
 const ask=()=>{if(!frame)frame=requestAnimationFrame(draw)}
 addEventListener('scroll',ask,{passive:true});addEventListener('resize',ask);document.addEventListener('toggle',ask,true);addEventListener('load',ask);ask()
})()
