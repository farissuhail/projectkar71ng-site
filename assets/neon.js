// Light tubes behind the big sections, like the ceiling lights of an indoor track seen at speed. They stretch and run while the
// visitor scrolls, drift for a few seconds, then rest. Decorative only.
;(()=>{
 const still=matchMedia('(prefers-reduced-motion: reduce)'),TINT={white:'214,240,255',cyan:'31,212,255',blue:'26,86,255',pink:'255,59,148',hot:'255,106,61',lime:'141,255,184'},sprite={}
 for(const k in TINT){const c=document.createElement('canvas');c.width=512;c.height=64;const g=c.getContext('2d');for(let y=0;y<64;y++){const d=Math.abs(y-31.5)/32,a=.42*Math.pow(1-d,2.4)+(d<.07?1:0),m=g.createLinearGradient(0,0,512,0);m.addColorStop(0,`rgba(${TINT[k]},0)`);m.addColorStop(.34,`rgba(${d<.05?'240,250,255':TINT[k]},${a})`);m.addColorStop(.93,`rgba(${d<.05?'240,250,255':TINT[k]},${a})`);m.addColorStop(1,`rgba(${TINT[k]},0)`);g.fillStyle=m;g.fillRect(0,y,512,1)}sprite[k]=c}
 // place, band of the section the tubes fill (top, vanishing height), strength, where they fade in from the left
 const SET=[['#lid',.05,.60,1,0],['#ride',.05,.56,1,0],['#entry .opening',.13,.62,.6,.46],['#start',.0,.5,.5,.42],['#system',.02,.5,.55,0],['#figure',.08,.62,1,.30],['#kart3d',.08,.5,1,.28],['#racing',.02,.42,.75,.34],['#helmet',.04,.5,.8,-.30],['#international',.0,.6,.5,.3],['.last',.04,.62,.8,.2]]
 let all=[],frame=0,push=0,lastY=scrollY,rest=0,last=0
 for(const [q,top,end,power,from] of SET){const el=document.querySelector(q);if(!el)continue;el.classList.add('nl-host');const cv=document.createElement('canvas');cv.className='nl';cv.setAttribute('aria-hidden','true');el.prepend(cv);let s=q.length*7919%2147483647;const rnd=()=>(s=s*16807%2147483647)/2147483647,tubes=[]
  for(let r=0;r<9;r++){let x=-rnd();while(x<1.5){const l=.22+rnd()*.62,k=rnd();tubes.push({r,x,l,c:k<.24?'white':k<.52?'cyan':k<.76?'blue':k<.90?'pink':k<.95?'hot':'lime',a:.45+rnd()*.55});x+=l+.04+rnd()*.26}}
  all.push({el,cv,g:cv.getContext('2d'),tubes,top,end,power,from,at:rnd()*2,on:false})}
 function paint(o){const {cv,g}=o,d=Math.min(devicePixelRatio||1,1.25),w=cv.clientWidth,h=Math.min(cv.clientHeight,1100);if(!w)return;const W=Math.round(w*d),H=Math.round(h*d);if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H;cv.style.height=h+'px'}
  g.setTransform(d,0,0,d,0,0);g.globalCompositeOperation='source-over';g.clearRect(0,0,w,h);g.globalCompositeOperation='lighter';const small=w<700,span=Math.max(w,760)
  for(const t of o.tubes){const f=t.r/8,near=1-f,y=h*(o.top+(o.end-o.top)*(1-Math.pow(near,1.7))),speed=.35+near*1.25,loop=2.6;let x=((t.x-o.at*speed)%loop+loop)%loop-1;const len=(t.l*(1+push*2.6))*span*(.45+near*.75),thick=(9+near*near*62)*(small?.62:1);if(x*span>w||x*span+len<0)continue
   g.globalAlpha=Math.min(1,t.a*o.power*(.42+near*.58)*(1+push*.4));g.drawImage(sprite[t.c],x*span,y-thick/2,len,thick)}
  g.globalAlpha=1;g.globalCompositeOperation='destination-in';const m=g.createLinearGradient(0,0,w,0),q=small?0:o.from;m.addColorStop(0,q<0?'#000':`rgba(0,0,0,${q?.14:.8})`);if(q<0){m.addColorStop(-q,'#000');m.addColorStop(-q+.2,'rgba(0,0,0,.06)')}else if(q){m.addColorStop(q,'rgba(0,0,0,.22)');m.addColorStop(Math.min(1,q+.3),'#000')}m.addColorStop(1,q<0?'rgba(0,0,0,.06)':'#000');g.fillStyle=m;g.fillRect(0,0,w,h)}
 function tick(now){frame=0;const dt=Math.min(.05,(now-(last||now-16))/1000),y=scrollY;last=now;const v=Math.min(1,Math.abs(y-lastY)/Math.max(dt,.008)/2600);lastY=y;if(v>.01)rest=0;rest+=dt;push+=(v-push)*(v>push?.35:.07);const drift=.035*Math.max(0,1-Math.max(0,rest-3)/2)+push*.5
  for(const o of all)if(o.on){o.at+=drift*dt;paint(o)}if(drift>.0008)ask();else last=0}
 const ask=()=>{if(!frame&&!document.hidden&&all.some(o=>o.on))frame=requestAnimationFrame(still.matches?()=>{frame=0;all.forEach(o=>o.on&&paint(o))}:tick)}
 const io=new IntersectionObserver(r=>{for(const e of r){const o=all.find(o=>o.el===e.target);o.on=e.isIntersecting}rest=0;ask()});all.forEach(o=>io.observe(o.el))
 addEventListener('scroll',ask,{passive:true});addEventListener('resize',ask,{passive:true});document.addEventListener('visibilitychange',ask)
})()
