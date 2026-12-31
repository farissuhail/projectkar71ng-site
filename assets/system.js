// The connected graphic: driver in front, leading and lagging indicators, machine and track, joined as one network.
// NODES holds the 16 named points with a desktop place (in a 1600 x 900 frame) and a phone place (390 x 1080). LINKS holds the four chains.
;(()=>{
 const root=document.getElementById('system');if(!root)return
 const $=s=>root.querySelector(s),stage=$('.sy-stage'),cv=$('canvas'),g=cv.getContext('2d'),still=matchMedia('(prefers-reduced-motion: reduce)'),TAU=Math.PI*2
 const C={lead:[255,122,61],lag:[255,79,160],kart:[31,212,255],track:[92,134,255],coach:[141,255,184],net:[40,140,255]}
 const NODES={
  braking:['lead','Braking and coasting',[232,196],[28,580]],steering:['lead','Steering smoothness',[392,262],[28,626]],throttle:['lead','Throttle pickup',[222,330],[28,672]],fatigue:['lead','Fatigue',[402,388],[28,718]],
  corner:['lag','Costliest corner',[1150,196],[216,580]],speed:['lag','Lowest corner speed',[1290,262],[216,626]],lap:['lag','Gap to best sectors',[1160,330],[216,672]],late:['lag','Late-lap pace',[1320,388],[216,718]],
  brake:['kart','Disc brake',[120,580],[28,812]],engine:['kart','Engine',[455,580],[122,812]],tyres:['kart','Tyres',[330,850],[122,1010]],seat:['kart','Seat fit',[118,830],[28,1010]],
  zone:['track','Braking zone',0,0],shape:['track','Corner shape',0,0],exit:['track','Exit kerb',0,0],heat:['track','Track heat',0,0]}
 const LINKS={
  braking:{from:['brake','zone'],to:'corner',a:'The brake and the braking zone decide where you can slow down. Coast before you brake, and that corner costs you time.',cue:'Brake once, firmly, at the same marker every lap.'},
  steering:{from:['tyres','shape'],to:'speed',a:'The tyres and the corner shape decide how much grip you have. Extra steering scrubs it away, and your lowest speed drops.',cue:'Turn the wheel once, then keep your hands still.'},
  throttle:{from:['engine','exit'],to:'lap',a:'The engine needs an early start to the next straight. Wait too long after the corner, and the whole sector gets slower.',cue:'When you see the exit kerb, squeeze the throttle.'},
  fatigue:{from:['seat','heat'],to:'late',a:'A poor seat fit and a hot track tire you sooner. Your inputs get rougher, and the last laps get slower.',cue:'Loosen your grip on the straight and breathe out.'}}
 const HUB={lead:[[318,284],[98,650]],lag:[[1262,284],[292,650]],kart:[[300,706],[98,912]],track:[[1300,706],[284,915]],coach:[[800,792],[195,470]],top:[[800,52],[195,30]],head:[[790,200],[193,150]]}
 // circuit from the lap analysis, drawn as a chain of nodes
 const K=[[80,372],[44,340],[46,286],[60,220],[56,150],[52,92],[80,52],[124,54],[146,92],[142,150],[146,206],[176,232],[206,206],[212,150],[222,86],[262,52],[330,46],[404,48],[460,64],[474,108],[438,134],[372,132],[316,144],[300,186],[334,214],[400,218],[462,236],[476,290],[452,350],[424,384],[380,392],[280,388],[170,386]],LOOP=[]
 for(let i=0;i<K.length;i++){const p=k=>K[(i+k+K.length)%K.length];for(let j=0;j<5;j++){const t=j/5,f=n=>.5*(2*p(0)[n]+(p(1)[n]-p(-1)[n])*t+(2*p(-1)[n]-5*p(0)[n]+4*p(1)[n]-p(2)[n])*t*t+(3*p(0)[n]-p(-1)[n]-3*p(1)[n]+p(2)[n])*t*t*t);LOOP.push([f(0)/520-.5,f(1)/440-.5])}}
 const TRACK_AT={zone:52*1.6|0,shape:112,exit:132,heat:8} // places on the circuit
 let seed=11;const rnd=()=>(seed=seed*16807%2147483647)/2147483647
 let phone=null,W=0,H=0,k=1,net=[],edges=[],blobs={},road=[],at={}
 const rgba=(c,a)=>`rgba(${c},${a})`,hub=n=>HUB[n][phone?1:0]
 function plan(){seed=11;net=[];edges=[];const vw=phone?390:1600,vh=phone?1080:900
  const [tx,ty]=hub('track'),tw=phone?186:400,th=phone?186:290;road=LOOP.map(([x,y])=>[tx+x*tw,ty+y*th])
  at={};for(const n in NODES){const d=NODES[n];at[n]=d[0]==='track'?road[TRACK_AT[n]%road.length]:d[phone?3:2]}
  // dense clusters
  blobs={};for(const b of ['lead','lag','kart']){const [x,y]=hub(b),R=phone?[88,86]:b==='kart'?[232,150]:[178,150],pts=[];for(let i=0;i<(phone?20:34);i++){const a=i*2.39996,r=b==='kart'?.86+rnd()*.2:Math.sqrt((i+.6)/(phone?20:34));pts.push([x+Math.cos(a)*r*R[0]*(.94+rnd()*.1),y+Math.sin(a)*r*R[1]*(.94+rnd()*.1),1.6+rnd()*2.1])}blobs[b]=pts}
  // loose net that ties the clusters together
  const n=phone?70:150;for(let i=0;i<n*8&&net.length<n;i++){const a=rnd()*TAU,r=Math.sqrt(rnd()),p=[vw/2+Math.cos(a)*r*vw*.475,vh*.51+Math.sin(a)*r*vh*.455,1.2+rnd()*1.9,rnd()*TAU];if(net.every(q=>Math.hypot(q[0]-p[0],q[1]-p[1])>(phone?25:48)))net.push(p)}
  net.forEach((p,i)=>net.map((q,j)=>[Math.hypot(q[0]-p[0],q[1]-p[1]),j]).sort((a,b)=>a[0]-b[0]).slice(1,5).forEach(([,j])=>{if(j>i||!edges.some(e=>e[0]===j&&e[1]===i))edges.push([i,j])}))
  root.querySelectorAll('[data-node]').forEach(e=>{const p=at[e.dataset.node];e.style.left=p[0]/vw*100+'%';e.style.top=p[1]/vh*100+'%';e.classList.toggle('flip',phone&&NODES[e.dataset.node][0]==='track'&&e.dataset.node!=='heat')})
 }
 // state
 let pick='',step=0,t=0,last=0,frame=0,seen=false,auto=!still.matches,moving=auto,wait=0;const heat={}
 const chainOf=n=>n&&(LINKS[n]?n:Object.keys(LINKS).find(k=>LINKS[k].to===n||LINKS[k].from.includes(n)))
 const ends=(a,b,bend=0)=>{const m=[(a[0]+b[0])/2+(b[1]-a[1])*bend,(a[1]+b[1])/2-(b[0]-a[0])*bend];return[a,m,b]},pt=([a,m,b],u)=>[0,1].map(i=>(1-u)*(1-u)*a[i]+2*u*(1-u)*m[i]+u*u*b[i])
 function chain(id){const L=LINKS[id],p=at[id],q=at[L.to],c=hub('coach'),h=hub('head'),top=hub('top');return[[ends(at[L.from[0]],p,phone?.12:-.10),C.kart],[ends(at[L.from[1]],p,phone?-.10:-.16),C.track],[ends(p,q,phone?-.12:.10),C.lead],[ends(q,c,phone?.10:-.12),C.lag],[ends(c,h,0),C.coach],[ends(h,top,0),C.coach]]}
 const dot=(p,r,c,a)=>{g.fillStyle=rgba(c,a*.16);g.beginPath();g.arc(p[0],p[1],r*3.1,0,TAU);g.fill();g.fillStyle=rgba(c,a);g.beginPath();g.arc(p[0],p[1],r,0,TAU);g.fill()},seg=(a,b)=>{g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1])}
 function draw(){const dim=pick?.45:1;g.setTransform(k,0,0,k,0,0);g.clearRect(0,0,cv.width/k,cv.height/k)
  const live=net.map(p=>[p[0]+Math.sin(t*.35+p[3])*3,p[1]+Math.cos(t*.3+p[3]*2)*3,p[2]]);g.lineWidth=phone?.6:.9;g.strokeStyle=rgba(C.net,.36*dim);g.beginPath();for(const [i,j] of edges)seg(live[i],live[j]);g.stroke()
  for(const p of live)dot(p,p[2]*(phone?.7:1),C.net,.8*dim)
  for(const b in blobs){const c=C[b],P=blobs[b],h=hub(b);g.strokeStyle=rgba(c,.27*dim);g.beginPath();const reach=phone?62:b==='kart'?118:112;for(let i=0;i<P.length;i++){if(b!=='kart')seg(h,P[i]);for(let j=i+1;j<P.length;j++)if(Math.hypot(P[i][0]-P[j][0],P[i][1]-P[j][1])<reach)seg(P[i],P[j])}g.stroke();for(const p of P)dot(p,p[2]*(phone?.7:1.1),c,.8*dim);
   // tie each cluster to the loose net
   g.strokeStyle=rgba(c,.22*dim);g.beginPath();for(let i=0;i<P.length;i+=3){let m=1e9,q;for(const n of live){const d=Math.hypot(n[0]-P[i][0],n[1]-P[i][1]);if(d<m){m=d;q=n}}seg(P[i],q)}g.stroke()}
  g.strokeStyle=rgba(C.track,.10*dim);g.beginPath();for(let i=0;i<road.length;i+=5)seg(road[i],road[(i+57)%road.length]);g.stroke()
  g.lineJoin='round';g.strokeStyle=rgba(C.track,.9*Math.max(dim,.7));g.lineWidth=phone?1.6:2.6;g.beginPath();road.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();g.stroke()
  for(let i=0;i<road.length;i+=4)dot(road[i],phone?1.5:2.6,C.track,.9*Math.max(dim,.7))
  const f=(t*9)%road.length,a=road[f|0],b=road[(f+1|0)%road.length],u=f%1;dot([a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u],phone?3.2:5.5,[255,255,255],1)
  // the links between named points: all four chains faintly, the chosen one bright with light running along it
  for(const id in LINKS){heat[id]=(heat[id]??0)+((pick===id?1:pick?.0:.46)-(heat[id]??0))*(still.matches?1:.09);const v=heat[id];chain(id).forEach(([q,c],i)=>{if(i>3&&id!=='braking'&&id!==pick)return
    g.strokeStyle=rgba(c,.10+.85*v);g.lineWidth=(phone?1:1.4)+(phone?1:1.7)*Math.max(0,v-.46);g.beginPath();g.moveTo(...q[0]);g.quadraticCurveTo(...q[1],...q[2]);g.stroke()
    if(v>.2){const s=(t*.32-[0,0,1,2,3,3.6][i]*.42)%1.9;if(s>0&&s<1)for(let z=0;z<9;z++){const u=s-z*.018;if(u>0)dot(pt(q,u),(phone?2.2:3.8)*(1-z/10),z?c:[255,255,255],v*(1-z/9))}}})}
  for(const n in NODES){const c=C[NODES[n][0]],on=pick&&chainOf(n)===pick;dot(at[n],(phone?3.4:6)*(on?1.35:1),on?[255,255,255]:c,pick&&!on?.5:1);if(on){g.strokeStyle=rgba(c,1);g.lineWidth=phone?1.4:2;g.beginPath();g.arc(...at[n],(phone?7:12)+Math.sin(t*3)*(phone?.8:1.4),0,TAU);g.stroke()}}
 }
 function choose(id,user){pick=id;root.querySelectorAll('[data-node]').forEach(e=>{const on=id&&chainOf(e.dataset.node)===id;e.classList.toggle('on',!!on);e.classList.toggle('dim',!!id&&!on);e.setAttribute('aria-pressed',String(!!on))});root.querySelectorAll('[data-chain]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.chain===id)))
  const L=LINKS[id],n=x=>NODES[x][1];$('.sy-path').replaceChildren(...(L?[[L.from.map(n).join(' + '),'kart'],[n(id),'lead'],[n(L.to),'lag'],['One focus','coach']]:[['Machine + track','kart'],['Leading indicators','lead'],['Lagging indicators','lag'],['One focus','coach']]).map(([x,c])=>{const e=document.createElement('li');e.className='c-'+c;e.textContent=x;return e}))
  $('#sy-text').textContent=L?L.a:'The machine and the track set the limits. What you do at the wheel shows up in your lap times. Your coach turns the result into one focus, and you go again.';$('#sy-cue').textContent=L?L.cue:'Pick an input to see what it touches.'
  if(user)auto=false;$('.sy-read').setAttribute('aria-live',auto?'off':'polite');wait=0;ask()}
 function run(v){auto=moving=v;const b=$('#sy-auto');b.textContent=v?'Pause':'Play';b.setAttribute('aria-pressed',String(v));wait=0;choose(pick)}
 const order=['','braking','steering','throttle','fatigue']
 function tick(now){frame=0;const dt=Math.min(.05,(now-(last||now-16))/1000);last=now;if(moving)t+=dt;if(auto){wait+=dt;if(wait>6.5)choose(order[(order.indexOf(pick)+1)%5])}draw();if(moving||Object.keys(LINKS).some(id=>Math.abs(heat[id]-(pick===id?1:pick?0:.46))>.01))ask()}
 const ask=()=>{if(!frame&&seen&&!document.hidden)frame=requestAnimationFrame(tick)}
 function size(){const p=innerWidth<=1000,r=stage.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);if(!r.width)return;W=r.width;H=r.height;if(p!==phone){phone=p;plan()}cv.width=Math.round(W*d);cv.height=Math.round(H*d);k=cv.width/(phone?390:1600);last=0;ask()}
 for(const e of root.querySelectorAll('[data-node]'))e.onclick=()=>choose(pick===chainOf(e.dataset.node)?'':chainOf(e.dataset.node),true)
 for(const b of root.querySelectorAll('[data-chain]'))b.onclick=()=>choose(b.dataset.chain,true)
 $('#sy-auto').onclick=()=>run(!moving)
 size();choose('');run(auto);new ResizeObserver(size).observe(stage);new IntersectionObserver(r=>{seen=r[0].isIntersecting;last=0;ask()},{rootMargin:'100px'}).observe(stage);document.addEventListener('visibilitychange',()=>{last=0;ask()})
 root.classList.add('ready')
})()
