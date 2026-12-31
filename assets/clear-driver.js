// The driver banner turns see-through by itself: a scan line changes the painted driver into a glass one, labels name the
// helmet and suit parts, then the painted driver comes back. The pictures load only when the banner is close.
;(()=>{
 const el=document.querySelector('#lid .bn-art');if(!el)return
 const sec=el.closest('.bn'),still=matchMedia('(prefers-reduced-motion: reduce)'),paint=el.querySelector('.cd-paint'),clear=el.querySelector('.cd-clear'),layers=[...clear.querySelectorAll('img')],bar=el.querySelector('.cd-bar'),tag=el.querySelector('.cd-tag'),lead=el.querySelector('.cd-lead'),go=sec.querySelector('[data-cd-run]'),pick=[...sec.querySelectorAll('[data-cd]')]
 const W=1049,H=1164,DEPTH=[-6,-2,3,6]
 const PARTS=[['Outer shell','Hard skin, takes the hit first',[790,38]],['Foam liner','Crushes to soak up the hit',[478,85]],['Visor mechanism','Toothed wheel and arm hold the visor',[669,275]],['Comfort liner','Quilted padding, snug fit',[470,300]],['Cheek pad','Clips in and out to wash',[634,550]],['Chin strap','Two steel rings lock it tight',[690,712]],['Padded collar','Sits soft against the neck',[430,692]],['Outer fabric','Strong weave with stitched seams',[560,1030]],['Soft lining','Sits against the driver',[390,1070]],['Stretch panel','Lets the arms move to steer',[150,960]]].map(p=>[p[0],p[1],p[2]]),LOW=7
 const HOLD=2.4,SCAN=2.2,STEP=2.7,TOUR=PARTS.length*STEP+.8,BACK=1.5,LOOP=HOLD+SCAN+TOUR+BACK
 let t=0,last=0,frame=0,seen=false,ready=false,run=!still.matches,mode='auto',s=0,step=-1,mt=0
 const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
 function load(){if(load.on)return;load.on=true;Promise.all(layers.map(i=>{i.src=i.dataset.src;return i.decode()})).then(()=>{ready=true;el.classList.add('ready');draw();ask()}).catch(()=>{el.classList.add('off');sec.classList.add('cd-off')})}
 function label(n){if(n===step&&n<0)return;const box=el.querySelector('.cd'),w=box.clientWidth,h=w*H/W;if(n<0){step=n;tag.classList.remove('on');lead.classList.remove('on');return}
  if(n!==step){step=n;tag.children[0].textContent=PARTS[n][0];tag.children[1].textContent=PARTS[n][1]}
  tag.style.marginLeft='0px';const over=tag.getBoundingClientRect().right-(sec.matches('.upright')?document.documentElement.clientWidth-14:sec.querySelector('h2').getBoundingClientRect().left-18);if(over>0)tag.style.marginLeft=-over+'px'
  const [x,y]=PARTS[n][2],ax=x/W*w,ay=y/H*h,r=tag.getBoundingClientRect(),b=box.getBoundingClientRect(),k=b.width/w||1,tx=(r.left-b.left)/k,ty=(r.top-b.top)/k,tw=r.width/k,th=r.height/k,ex=Math.min(Math.max(ax,tx),tx+tw),ey=ay<ty?ty:ay>ty+th?ty+th:ay
  lead.setAttribute('viewBox',`0 0 ${w} ${h}`);const [l,c]=lead.children;l.setAttribute('d',`M${ax} ${ay}L${ax===ex?ex:ax<tx?tx:ex} ${ey}`);c.setAttribute('cx',ax);c.setAttribute('cy',ay);tag.classList.add('on');lead.classList.add('on')}
 function draw(){let into=-1
  if(mode==='auto'){const u=t%LOOP;s=u<HOLD?0:u<HOLD+SCAN?ease((u-HOLD)/SCAN):u<HOLD+SCAN+TOUR?1:1-ease((u-HOLD-SCAN-TOUR)/BACK);if(s===1)into=u-HOLD-SCAN}
  else if(s===1)into=t%TOUR
  const y=s*106-3,on=s>0&&s<1;paint.style.clipPath=s?`inset(${Math.max(0,y)}% -12% 0 -12%)`:'';clear.style.clipPath=s<1?`inset(-4% -4% ${100-y}% -4%)`:'';clear.style.visibility=s?'visible':'hidden';bar.style.opacity=on?1:0;bar.style.top=y+'%'
  const a=Math.sin(mt*.75),b=Math.sin(mt*.52+1);layers.forEach((e,i)=>{e.style.transform=`translate(${(a*DEPTH[i]/W*100).toFixed(3)}%,${(b*DEPTH[i]*.35/H*100).toFixed(3)}%)`})
  const n=into<0?-1:Math.floor(into/STEP),z=into-n*STEP;label(n>=0&&n<PARTS.length&&z>.25&&z<STEP-.2&&(!sec.matches('.upright')||n<LOW)?n:-1)}
 function tick(now){frame=0;const dt=Math.min(.05,(now-(last||now-16))/1000);last=now;let busy=false;if(run){t+=dt;mt+=dt}
  if(mode!=='auto'){const to=mode==='clear'?1:0;if(s!==to){s=still.matches?to:to>s?Math.min(1,s+dt/.9):Math.max(0,s-dt/.9);busy=s!==to;if(s===1)t=0}}
  draw();if(run||busy)ask();else last=0}
 const ask=()=>{if(!frame&&ready&&seen&&!document.hidden)frame=requestAnimationFrame(tick)}
 const say=()=>{go.textContent=run?'Pause motion':'Play motion';go.setAttribute('aria-pressed',String(run));for(const b of pick)b.setAttribute('aria-pressed',String(b.dataset.cd===mode))}
 go.onclick=()=>{run=!run;if(run&&mode==='paint')mode='auto',t=0;last=0;say();ask()}
 for(const b of pick)b.onclick=()=>{load();mode=b.dataset.cd;last=0;say();ask()}
 const shape=()=>{sec.classList.toggle('upright',innerWidth<=760||innerWidth<=innerHeight);if(ready)draw()};shape();addEventListener('resize',shape,{passive:true})
 new IntersectionObserver(r=>{if(r[0].isIntersecting)load()},{rootMargin:'700px'}).observe(sec)
 new IntersectionObserver(r=>{seen=r[0].isIntersecting;last=0;ask()},{threshold:.25}).observe(sec);document.addEventListener('visibilitychange',()=>{last=0;ask()});say();window.k71Clear={get s(){return s},get step(){return step},set t(v){t=v},get t(){return t},LOOP}
})()
// Phones can show text larger than the page asks for. Headlines that would then run off the screen are scaled back to fit.
;(()=>{
 const all=[...document.querySelectorAll('.bn h2,.s3 h2,.kf-stage h2,.section h2,.last h2,#entry h1')]
 function fit(){for(const h of all){h.style.fontSize='';if(!h.offsetParent)continue;const box=h.parentElement.getBoundingClientRect(),room=Math.min(box.right,document.documentElement.clientWidth-14)-h.getBoundingClientRect().left,r=document.createRange();r.selectNodeContents(h);let size=parseFloat(getComputedStyle(h).fontSize);for(let i=0;i<4;i++){const w=r.getBoundingClientRect().width;if(w<=room+1||room<80)break;size*=room/w*.985;h.style.fontSize=size.toFixed(2)+'px'}}}
 let w=0;const go=()=>{if(innerWidth!==w){w=innerWidth;fit()}};fit();w=innerWidth;document.fonts?.ready.then(fit);addEventListener('resize',go,{passive:true});addEventListener('load',fit);window.k71Fit=fit
})()
