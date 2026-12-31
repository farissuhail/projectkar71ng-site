// Sample lap analysis for the coaching add-on. A made-up circuit and driver: speeds come from a small lap simulation, and every
// number on the page (sectors, gaps, causes, focus) is measured from those traces, so they always agree with each other.
;(()=>{
 const root=document.getElementById('analysis');if(!root)return
 const $=s=>root.querySelector(s),NS='http://www.w3.org/2000/svg',G=9.81,still=matchMedia('(prefers-reduced-motion: reduce)')
 const el=(n,a={},...k)=>{const e=document.createElementNS(NS,n);for(const i in a)e.setAttribute(i,a[i]);e.append(...k);return e},tag=(n,c,t)=>{const e=document.createElement(n);if(c)e.className=c;if(t!==undefined)e.textContent=t;return e}
 // ---- circuit: closed curve through control points, one sample per metre
 const K=[[80,372],[44,340],[46,286],[60,220],[56,150],[52,92],[80,52],[124,54],[146,92],[142,150],[146,206],[176,232],[206,206],[212,150],[222,86],[262,52],[330,46],[404,48],[460,64],[474,108],[438,134],[372,132],[316,144],[300,186],[334,214],[400,218],[462,236],[476,290],[452,350],[424,384],[380,392],[280,388],[170,386]],raw=[]
 for(let i=0;i<K.length;i++){const p=k=>K[(i+k+K.length)%K.length];for(let j=0;j<40;j++){const t=j/40,f=n=>.5*(2*p(0)[n]+(p(1)[n]-p(-1)[n])*t+(2*p(-1)[n]-5*p(0)[n]+4*p(1)[n]-p(2)[n])*t*t+(3*p(0)[n]-p(-1)[n]-3*p(1)[n]+p(2)[n])*t*t*t);raw.push([f(0),f(1)])}}
 const cum=[0];for(let i=1;i<=raw.length;i++)cum.push(cum[i-1]+Math.hypot(raw[i%raw.length][0]-raw[i-1][0],raw[i%raw.length][1]-raw[i-1][1]))
 const N=620,scale=N/cum.at(-1),P=[];for(let i=0,k=0;i<N;i++){const s=i/scale;while(cum[k+1]<s)k++;const t=(s-cum[k])/(cum[k+1]-cum[k]),a=raw[k],b=raw[(k+1)%raw.length];P.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}
 const at=i=>(i%N+N)%N,smooth=(a,r)=>a.map((_,i)=>{let s=0;for(let k=-r;k<=r;k++)s+=a[at(i+k)];return s/(2*r+1)})
 const head=P.map((_,i)=>{const a=P[at(i-1)],b=P[at(i+1)];return Math.atan2(b[1]-a[1],b[0]-a[0])}),curv=smooth(smooth(head.map((_,i)=>{let d=head[at(i+1)]-head[at(i-1)];d-=Math.round(d/(2*Math.PI))*2*Math.PI;return d/2}),4),3),nrm=head.map(h=>[-Math.sin(h),Math.cos(h)])
 // the racing line eases the tightest corners a little
 const kap=curv.map(k=>k*.82)
 const START=N-95,order=[...Array(N).keys()].map(i=>at(i+START)) // start line on the bottom straight
 const kS=order.map(i=>kap[i]),pS=order.map(i=>P[i]),nS=order.map(i=>nrm[i])
 let corners=[];for(let i=6;i<N-6;i++){const m=Math.abs(kS[i]);if(m>.05&&m>=Math.max(...kS.slice(i-6,i+7).map(Math.abs)))corners.push(i)}
 corners=corners.filter((c,i)=>!i||c-corners[i-1]>20||Math.sign(kS[c])!==Math.sign(kS[corners[i-1]]))
 const C=corners.length,cut=[0,...corners.slice(1).map((c,i)=>Math.round((c+corners[i])/2)),N],near=x=>cut.slice(1,-1).reduce((a,b)=>Math.abs(b-x)<Math.abs(a-x)?b:a),SEC=[0,near(N/3),near(2*N/3),N]
 // ---- lap simulation. Per corner: grip used, metres of coasting, metres before the throttle, steering corrections
 const zero=()=>corners.map(()=>({g:1,c:0,t:0,w:0})),mk=(all,...sp)=>{const a=zero().map(o=>({...o,...all}));for(const [i,o] of sp)Object.assign(a[(i-1+C)%C],o);return a}
 function sim(d){const VM=18.2,acc=v=>Math.max(.05,3.1*(1-(v/VM)**2.2)),BR=5.4
  const lim=kS.map(k=>Math.min(VM,Math.sqrt(1.12*G/Math.max(Math.abs(k),.002))));d.forEach((o,n)=>{const c=corners[n];for(let i=c-16;i<=c+16;i++)if(i>=0&&i<N)lim[i]*=1-(1-Math.sqrt(o.g))*(1-Math.abs(i-c)/17);const v=lim[c];for(let i=c;i<Math.min(N,c+o.t);i++)lim[i]=Math.min(lim[i],v*1.005)})
  const v=lim.slice();for(let q=0;q<2;q++){for(let i=1;i<=N;i++){const a=v[(i-1)%N];v[i%N]=Math.min(v[i%N],Math.sqrt(a*a+2*acc(a)))}for(let i=N-1;i>=0;i--){const a=v[(i+1)%N];v[i]=Math.min(v[i],Math.sqrt(a*a+2*BR))}}
  d.forEach((o,n)=>{if(!o.c)return;let b=corners[n];while(b>2&&v[b-1]>v[b]*1.0004)b--;const s=Math.max(1,b-o.c);let u=v[s];for(let i=s+1;i<corners[n];i++){u=Math.sqrt(Math.max(1,u*u-2*.42));if(v[i]<u)break;v[i]=u}})
  const t=[0];for(let i=0;i<N;i++)t.push(t[i]+2/(v[i]+v[(i+1)%N]))
  const lon=smooth(v.map((x,i)=>(v[(i+1)%N]**2-v[at(i-1)]**2)/4/G),1),lat=v.map((x,i)=>{let j=0;d.forEach((o,n)=>{const r=i-corners[n];if(o.w&&Math.abs(r)<17)j+=o.w*Math.sin(r*.95)*(1-Math.abs(r)/17)});return x*x*kS[i]/G+j})
  return{v,t,lon,lat,kmh:v.map(x=>x*3.6)}}
 const plan=[mk({g:.86,c:7,t:5,w:.05},[5,{c:16,g:.80}],[2,{t:12}]),mk({g:.89,c:5,t:4,w:.04},[5,{c:15,g:.84}],[6,{w:.22}]),mk({g:.92,c:3,t:3,w:.02},[5,{c:17,g:.88}],[3,{t:8}]),mk({g:.955,c:1,t:1,w:.02},[1,{g:.995,c:0,t:0}],[2,{g:.995,c:0,t:0}],[5,{c:15,g:.90}]),mk({g:.955,c:1,t:1,w:.02},[4,{w:.26,g:.82,t:8}],[5,{g:.998,c:0,t:0}],[6,{g:.995,c:0,t:0}]),mk({g:.975,c:0,t:0,w:.01},[2,{c:3,g:.95}],[5,{c:4}]),mk({g:.91,c:2,t:2,w:.03},[1,{t:18,g:.88}]),mk({g:.86,c:4,t:4,w:.05},[6,{w:.24,g:.78,t:7}],[5,{c:9}])]
 const laps=plan.map((p,i)=>{const s=sim(p),ms=[0,1,2].map(k=>Math.round((s.t[SEC[k+1]]-s.t[SEC[k]])*1000));return{...s,n:i+1,ms,total:ms[0]+ms[1]+ms[2]}})
 const best=laps.reduce((a,b)=>b.total<a.total?b:a),bestS=[0,1,2].map(k=>Math.min(...laps.map(l=>l.ms[k]))),theo=bestS[0]+bestS[1]+bestS[2]
 const fmt=ms=>(ms/1000).toFixed(3),gap=ms=>(ms>0?'+':ms<0?'−':'')+(Math.abs(ms)/1000).toFixed(2),seg=(l,n)=>l.t[cut[n+1]]-l.t[cut[n]],turn=n=>'Turn '+(n+1)
 // ---- measures taken from the traces around one corner
 function measure(l,n){const c=corners[n],a=n?corners[n-1]:0,z=cut[n+1];let lo=c;for(let i=Math.max(a+4,c-20);i<Math.min(N,c+20);i++)if(l.v[i]<l.v[lo])lo=i
  let coast=0,brake=0;for(let i=a+4;i<lo-1;i++){if(l.lon[i]<-.25)brake++;else if(l.lon[i]<-.015&&l.lon[i]>-.12&&Math.abs(kS[i])<.036)coast++}
  let pick=0;for(let i=lo;i<Math.min(N,lo+45);i++){if(l.lon[i]>.05)break;pick++}
  let wig=0;const base=smooth(l.lat,6);let last=0;for(let i=Math.max(0,c-14);i<=Math.min(N-1,c+14);i++){const d=l.lat[i]-base[i],s=Math.abs(d)>.07?Math.sign(d):0;if(s&&s!==last){if(last)wig++;last=s}}
  return{min:l.kmh[lo],coast,brake,pick,wig,peak:Math.max(...l.lat.slice(Math.max(0,c-10),c+10).map(Math.abs))}}
 const peakG=l=>corners.reduce((s,_,n)=>s+measure(l,n).peak,0)/C
 // ---- static parts: headline numbers and lap table
 $('#an-best').textContent=fmt(best.total);$('#an-best-n').textContent='Lap '+best.n;$('#an-theo').textContent=fmt(theo);$('#an-find').textContent=((best.total-theo)/1000).toFixed(3)
 $('#an-theo-n').textContent=bestS.map((m,k)=>'S'+(k+1)+' '+fmt(m)).join(' + ')
 let sel=laps[3];const body=$('#an-laps tbody')
 for(const l of laps){const r=tag('tr'),h=tag('th');h.scope='row';if(l===best){h.append('Lap '+l.n+' ',tag('small','','Fastest'));r.className='is-best'}else{const b=tag('button','','Lap '+l.n);b.type='button';b.onclick=()=>{sel=l;paint()};b.setAttribute('aria-label','Compare lap '+l.n+' with the fastest lap');h.append(b)}
  r.append(h,tag('td','',fmt(l.total)),tag('td',l===best?'':'loss',l===best?'0.00':gap(l.total-best.total)))
  l.ms.forEach((m,k)=>{const d=m-bestS[k],c=tag('td',d===0?'bestsec':'',fmt(m));if(d===0)c.append(tag('span','sr','best'));r.append(c)});l.row=r;body.append(r)}
 {const r=tag('tr','is-theo'),h=tag('th','','Best sectors');h.scope='row';r.append(h,tag('td','',fmt(theo)),tag('td','gain',gap(theo-best.total)),...bestS.map(m=>tag('td','bestsec',fmt(m))));body.append(r)}
 // ---- map
 const map=$('#an-map'),line=(o,f=()=>0)=>'M'+o.map(i=>{const j=at(i),p=pS[j],n=nS[j],d=f(j);return(p[0]+n[0]*d).toFixed(1)+' '+(p[1]+n[1]*d).toFixed(1)}).join('L'),all=[...Array(N+1).keys()]
 map.append(el('path',{d:line(all)+'Z',class:'road'}));const segs=corners.map((_,n)=>{const p=el('path',{d:line(all.slice(cut[n],cut[n+1]+1)),class:'seg'});map.append(p);return p})
 for(let k=0;k<3;k++){const i=SEC[k],p=pS[i],n=nS[i];map.append(el('path',{d:`M${p[0]-n[0]*17} ${p[1]-n[1]*17}L${p[0]+n[0]*17} ${p[1]+n[1]*17}`,class:k?'gate':'gate start'}));const t=el('text',{x:p[0]+n[0]*-30,y:p[1]+n[1]*-30+4,class:'gate-t'},k?'S'+(k+1):'START');map.append(t)}
 const wide=l=>i=>{let d=0;corners.forEach((c,n)=>{const r=(i-c)/22;if(Math.abs(r)<2)d+=Math.sign(kS[c])*Math.exp(-r*r)*(l===best?5.5:5.5-Math.min(9,seg(l,n)*0+Math.max(0,seg(l,n)-seg(best,n))*34))});return Math.max(-6.5,Math.min(6.5,d))}
 const lineA=el('path',{class:'ln ref'}),lineB=el('path',{class:'ln lap'});map.append(lineA,lineB);lineA.setAttribute('d',line(all,wide(best))+'Z')
 const marks=corners.map((c,n)=>{const p=pS[c],q=nS[c],s=-Math.sign(kS[c])*34,g=el('g',{transform:`translate(${(p[0]+q[0]*s).toFixed(0)} ${(p[1]+q[1]*s).toFixed(0)})`,class:'tn'},el('circle',{r:12.5}),el('text',{y:4.5},String(n+1)),el('text',{y:27,class:'mg'}));map.append(g);return g})
 const dotA=el('circle',{r:6.5,class:'dot ref'}),dotB=el('circle',{r:6.5,class:'dot lap'});map.append(dotA,dotB)
 // ---- charts
 const W=1000,charts=[['#an-speed',l=>l.kmh,170,10,66,[20,40,60],'km/h'],['#an-delta',null,110,0,0,[],'s'],['#an-lat',l=>l.lat,120,-1.6,1.6,[-1,0,1],'g'],['#an-lon',l=>l.lon,120,-.75,.5,[-.5,0,.4],'g']].map(([id,f,H,lo,hi,ticks,u])=>{const s=$(id);s.setAttribute('viewBox',`0 0 ${W} ${H}`);s.setAttribute('preserveAspectRatio','none');const g=el('g'),a=el('path',{class:'c ref'}),b=el('path',{class:'c lap'}),z=el('path',{class:'cur'}),area=el('path',{class:'area'});s.append(el('g',{class:'cz'},...corners.map((c,n)=>el('rect',{x:(c-13)/N*W,width:26/N*W,y:0,height:H}))),g,area,a,b,z);return{s,f,H,lo,hi,ticks,u,g,a,b,z,area,box:s.parentElement}})
 const trace=(v,c)=>'M'+v.map((x,i)=>(i/(v.length-1)*W).toFixed(1)+' '+((c.hi-x)/(c.hi-c.lo)*c.H).toFixed(1)).join('L')
 let delta=[],pos=0,worst=0
 function axes(c){c.g.replaceChildren(...c.ticks.map(t=>el('path',{d:`M0 ${(c.hi-t)/(c.hi-c.lo)*c.H}H${W}`,class:'tick'})));c.box.querySelectorAll('.tk').forEach(e=>e.remove());for(const t of c.ticks){const e=tag('i','tk',(c.u==='s'?(t>0?'+':'')+t.toFixed(1):t)+'');e.style.top=(c.hi-t)/(c.hi-c.lo)*100+'%';c.box.append(e)}}
 function cursor(){const i=Math.min(N-1,Math.round(pos)),x=pos/N*W;for(const c of charts)c.z.setAttribute('d',`M${x} 0V${c.H}`)
  const T=sel.t[i];let j=0;while(j<N-1&&best.t[j+1]<=T)j++
  const put=(d,l,k)=>{const f=wide(l)(k);d.setAttribute('cx',pS[k][0]+nS[k][0]*f);d.setAttribute('cy',pS[k][1]+nS[k][1]*f)};put(dotB,sel,i);put(dotA,best,j)
  $('#an-r-speed').textContent=sel.kmh[i].toFixed(0)+' / '+best.kmh[i].toFixed(0)+' km/h';$('#an-r-delta').textContent=(delta[i]>=0?'+':'−')+Math.abs(delta[i]).toFixed(2)+' s';$('#an-r-lat').textContent=Math.abs(sel.lat[i]).toFixed(2)+' / '+Math.abs(best.lat[i]).toFixed(2)+' g';$('#an-r-lon').textContent=sel.lon[i].toFixed(2).replace('-','−')+' / '+best.lon[i].toFixed(2).replace('-','−')+' g'
  const r=$('#an-pos');r.value=i;r.setAttribute('aria-valuetext',i+' metres, '+$('#an-r-speed').textContent);let n=0;while(n<C-1&&i>=cut[n+1])n++;$('#an-where').textContent=i+' m · '+turn(n)}
 function paint(){
  for(const l of laps){l.row.classList.toggle('is-on',l===sel);l.row.querySelector('button')?.setAttribute('aria-pressed',String(l===sel))}
  root.querySelectorAll('[data-lapname]').forEach(e=>e.textContent='Lap '+sel.n)
  delta=sel.t.slice(0,N).map((t,i)=>t-best.t[i]);const loss=corners.map((_,n)=>seg(sel,n)-seg(best,n));worst=loss.indexOf(Math.max(...loss))
  segs.forEach((s,n)=>{const v=loss[n];s.setAttribute('class','seg '+(n===worst?'bad':v>.045?'mid':v<-.004?'good':''));marks[n].setAttribute('class','tn '+(n===worst?'bad':v>.045?'mid':''));marks[n].lastChild.textContent=(v>=.005?'+':v<=-.005?'−':'')+Math.abs(v).toFixed(2)})
  lineB.setAttribute('d',line(all,wide(sel))+'Z')
  const d=charts[1],mx=Math.max(...delta,.2),mn=Math.min(...delta,0);d.hi=mx*1.12;d.lo=Math.min(-.05,mn*1.2);const st=mx>1.6?1:mx>.8?.5:.2;d.ticks=[];for(let t=0;t<mx;t+=st)d.ticks.push(+t.toFixed(1))
  for(const c of charts){axes(c);if(c.f){c.a.setAttribute('d',trace(c.f(best),c));c.b.setAttribute('d',trace(c.f(sel),c))}else{const p=trace(delta,c),y=c.hi/(c.hi-c.lo)*c.H;c.b.setAttribute('d',p);c.area.setAttribute('d',p+`L${W} ${y}L0 ${y}Z`)}}
  // ---- report
  const m=measure(sel,worst),q=measure(best,worst),T=turn(worst),diff=x=>Math.max(0,x)
  $('#an-worst').textContent=T;$('#an-worst-n').textContent=gap(Math.round(loss[worst]*1000))+' s against the fastest lap'
  const issue={coast:diff(m.coast-q.coast)/4,steer:diff(m.wig-q.wig)*1.35,throttle:diff(m.pick-q.pick)/4.5,speed:diff(q.min-m.min)/2.6},key=Object.keys(issue).reduce((a,b)=>issue[b]>issue[a]?b:a)
  const say=(id,flag,text)=>{const e=$(id);e.classList.toggle('flag',flag);e.querySelector('b').textContent=flag?'Look here':'In range';e.querySelector('p').textContent=text}
  const M=(n,w)=>n+' '+w+(n===1?'':'s')
  say('#an-brake',issue.coast>=1,m.coast>q.coast+1?`Into ${T} the kart coasts for about ${M(m.coast,'metre')} before the brake. On the fastest lap it is ${M(q.coast,'metre')}.`:`Little coasting into ${T}. The braking zone is ${M(m.brake,'metre')} long, against ${m.brake===q.brake?'the same':q.brake} on the fastest lap.`)
  say('#an-steer',issue.steer>=1,m.wig>q.wig?`The cornering load jumps ${M(m.wig,'time')} through ${T}. That usually means the hands are correcting mid-corner.`:`The cornering load through ${T} is smooth, with no clear corrections.`)
  say('#an-throttle',issue.throttle>=1,m.pick>q.pick+1?`After the slowest point of ${T}, the kart travels about ${M(m.pick,'metre')} before it speeds up. On the fastest lap it is ${M(q.pick,'metre')}.`:`The kart starts to speed up soon after the slowest point of ${T}.`)
  const early=laps.slice(3,6).reduce((s,l)=>s+peakG(l),0)/3,late=laps.slice(6).reduce((s,l)=>s+peakG(l),0)/2,drop=Math.round((1-late/early)*100),slow=(laps[7].total-best.total)/1000
  say('#an-tired',drop>=3,drop>=3?`Peak cornering load is ${drop}% lower in laps 7 and 8 than in laps 4 to 6, and lap 8 is ${slow.toFixed(2)} s off the fastest. The driver may be tiring.`:`Pace and cornering load hold up to the end of the session.`)
  const lens=Math.max(1,Math.round((m.coast-q.coast)/1.9/2)),cue={coast:[`Stay on the throttle ${lens===1?'one kart length':'about '+lens+' kart lengths'} longer into ${T}.`,'Then brake once, firmly, and ease off before you turn the wheel.'],steer:[`Look at the exit kerb of ${T} before you turn.`,'Turn the wheel once, then keep your hands still until you pass the inside kerb.'],throttle:[`When you see the exit kerb of ${T}, start to squeeze the throttle.`,'If you have to lift again, you squeezed too early.'],speed:[`Let the kart roll to the inside kerb of ${T}.`,'Ease off the brake a little sooner and let the speed carry you round.']}[key]
  $('#an-cue').textContent=cue[0];$('#an-cue2').textContent=cue[1];$('#an-check').textContent=`Afterwards, check one number: your time through ${T}. This lap lost ${loss[worst].toFixed(2)} s there.`
  cursor()}
 // ---- scrubbing and playback
 let play=0,last=0,time=0;const btn=$('#an-play'),stop=()=>{cancelAnimationFrame(play);play=0;btn.textContent='Play lap';btn.setAttribute('aria-pressed','false')}
 const step=now=>{time+=Math.min(.1,Math.max(0,now-last)/1000)*2;last=now;if(time>=sel.t[N-1]){pos=N-1;cursor();stop();return}let i=Math.floor(pos);while(i<N-1&&sel.t[i+1]<=time)i++;pos=i+(time-sel.t[i])/(sel.t[i+1]-sel.t[i]);cursor();play=requestAnimationFrame(step)}
 btn.onclick=()=>{if(play){stop();return}if(pos>=N-2)pos=0;time=sel.t[Math.round(pos)];last=performance.now();btn.textContent='Pause';btn.setAttribute('aria-pressed','true');play=requestAnimationFrame(step)}
 $('#an-pos').max=N-1;$('#an-pos').oninput=e=>{stop();pos=+e.target.value;cursor()}
 for(const c of charts){const go=e=>{const r=c.s.getBoundingClientRect();stop();pos=Math.max(0,Math.min(N-1,(e.clientX-r.left)/r.width*N));cursor()};c.s.addEventListener('pointerdown',go);c.s.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'||e.buttons)go(e)})}
 marks.forEach((g,n)=>{g.addEventListener('click',()=>{stop();pos=corners[n];cursor()})})
 if('IntersectionObserver'in window)new IntersectionObserver(r=>{if(!r[0].isIntersecting&&play)stop()}).observe(root)
 pos=corners[4]||0;paint();$('#an-worst-go').onclick=()=>{stop();pos=corners[worst];cursor()}
 root.classList.add('ready')
})()
