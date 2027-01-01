// Newbie championship: draws the sample charts from the sample report's data and turns the three choices into a WhatsApp enquiry.
;(()=>{
 const R=window.k71Report,form=document.getElementById('ch-plan'),q=s=>document.querySelector(s),pts=a=>a.map(p=>p.map(n=>n.toFixed(1)).join(',')).join(' ')
 // ten rounds of the sample season
 {const X=r=>58+r*56,Y=p=>62+(p-14)*35,ps=R.rounds.map((_,r)=>R.posOf(r,'1'));let g=''
 for(const p of [14,16,18,20])g+=`<line x1="44" x2="626" y1="${Y(p)}" y2="${Y(p)}" stroke="#17306f"/><text x="6" y="${Y(p)+5}">P${p}</text>`
 ps.forEach((p,r)=>g+=`<text x="${X(r)}" y="312" text-anchor="middle">R${r+1}</text>`)
 g+=`<polygon points="${pts([[X(0),Y(20)],...ps.map((p,r)=>[X(r),Y(p)]),[X(9),Y(20)]])}" fill="#0b45ff" opacity=".28"/><polyline class="you" pathLength="1" points="${pts(ps.map((p,r)=>[X(r),Y(p)]))}"/>`
 g+=`<text class="big" x="${X(0)-4}" y="${Y(20)-20}">P20</text><g class="end"><circle cx="${X(9)}" cy="${Y(ps[9])}" r="10" fill="#ff3b94" stroke="#fff" stroke-width="3"/><text class="big" x="${X(9)+12}" y="${Y(ps[9])-22}" text-anchor="end">P${ps[9]}</text></g>`
 const s=q('#ch-season'),f=s.parentNode;s.innerHTML=g;new IntersectionObserver((e,o)=>{if(e.some(x=>x.isIntersecting)){f.classList.add('on');o.disconnect()}},{threshold:.35}).observe(f)}
 // one picture for each report, drawn only from lap times. They play through the eight laps once, then follow the pointer.
 {const r=9,m=R.M(r),me=m.s.L,rv=m.rs.L,all=R.rounds[r],ids=m.o,N=me.length,CY='#1fd4ff',PK='#ff3b94',PU='#b06bff',SF='#030a20'
 const tx=(x,y,s,c='',a='')=>`<text x="${x}" y="${y}" class="${c}"${a?` text-anchor="${a}"`:''}>${s}</text>`,cum=id=>{let t=0;return all[id].map(v=>t+=v)}
 const head=(s,i)=>tx(14,25,s,'h')+`<g class="ro">${tx(346,25,'','h','end')}</g><path d="M14 36.500H346" stroke="#24479f"/>`
 const defs=i=>`<defs><clipPath id="f1c${i}"><rect x="0" y="0" height="420" width="360"/></clipPath><linearGradient id="f1g${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${CY}" stop-opacity=".5"/><stop offset="1" stop-color="#0b45ff" stop-opacity="0"/></linearGradient><filter id="f1b${i}" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="4"/></filter></defs>`
 const grid=(x0,x1,y0,y1,X)=>me.map((_,i)=>`<path d="M${X(i)} ${y0}V${y1}" stroke="#14286a"/>`).join('')
 const glow=(p,c,w,i)=>`<polyline points="${p}" fill="none" stroke="${c}" stroke-width="${w*2.6}" opacity=".55" filter="url(#f1b${i})"/><polyline points="${p}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`
 const at=(a,f)=>{const i=Math.min(N-2,Math.floor(f));return a[i]+(a[i+1]-a[i])*(f-i)}
 const cut=(e,x)=>e.querySelector('clipPath rect').setAttribute('width',x),cur=(e,x)=>e.querySelector('.cur').setAttribute('transform',`translate(${x.toFixed(1)} 0)`),say=(e,s)=>{const t=e.querySelector('.ro text');if(t.textContent!==s)t.textContent=s}
 const charts=[
 // Basic: dial, lap trace and a timing strip
 {n:1,X:i=>176+i*23,make(){const X=this.X,Y=v=>56+(v-66.6)/(m.s.slow-66.6)*86,lo=m.bests[0],hi=m.bests[19],q0=(hi-m.s.best)/(hi-lo);let g=defs(1)+head('Sample race, 8 laps')
  for(let i=0;i<=44;i++){const a=(135+i*270/44)*Math.PI/180,on=i/44<=q0,l=i%11?9:14;g+=`<path d="M${80+Math.cos(a)*62} ${106+Math.sin(a)*62}L${80+Math.cos(a)*(62-l)} ${106+Math.sin(a)*(62-l)}" stroke="${on?CY:'#2c4fae'}" stroke-width="2.600"/>`}
  {const a=(135+270*q0)*Math.PI/180;g+=`<circle cx="${80+Math.cos(a)*62}" cy="${106+Math.sin(a)*62}" r="5" fill="#fff" stroke="${SF}" stroke-width="2"/>`}
  g+=tx(80,114,'','b','middle').replace('class="b"','class="b dial"')+tx(80,133,'seconds','','middle')+tx(80,168,'Best lap','w dn','middle')
  g+=grid(176,337,46,150,X)+`<path d="M168 ${Y(m.s.avg)}H346" stroke="#a9bfe0" stroke-width="1.500" stroke-dasharray="6 4"/>`
  const p=me.map((v,i)=>[X(i),Y(v)]);g+=`<g clip-path="url(#f1c1)"><polygon points="${pts([[X(0),152],...p,[X(7),152]])}" fill="url(#f1g1)"/>${glow(pts(p),CY,2.5,1)}</g>`
  g+=`<g class="cur"><path d="M0 44V152" stroke="#fff" opacity=".7"/></g><circle class="dot" r="5.500" fill="#fff" stroke="${SF}" stroke-width="2"/>`+tx(346,168,'Average '+m.s.avg.toFixed(2),'w','end')
  me.forEach((v,i)=>{const c=v===m.s.best?PU:v<m.s.avg?CY:'#3560d8';g+=`<g class="cell" data-k="${i}"><rect x="${14+i*41.9}" y="182" width="38.700" height="42" fill="#0b1c55"/><rect x="${14+i*41.9}" y="220" width="38.700" height="5" fill="${c}"/>${tx(14+i*41.9+19.4,198,'L'+(i+1),'','middle')}${tx(14+i*41.9+19.4,214,v.toFixed(1),'w','middle')}</g>`})
  const key=(x,c,s)=>`<rect x="${x}" y="238" width="10" height="10" fill="${c}"/>`+tx(x+15,248,s);this.Y=Y;return g+key(14,PU,'Best')+key(88,CY,'Faster than avg')+key(216,'#3560d8','Slower than avg')},
  draw(e,f){const k=Math.round(f),x=this.X(f);cut(e,x);cur(e,x);const d=e.querySelector('.dot');d.setAttribute('cx',x);d.setAttribute('cy',this.Y(at(me,f)));e.querySelector('.dial').textContent=me[k].toFixed(1);const b=me[k]===m.s.best,dn=e.querySelector('.dn'),s=b?'Best lap':'Lap '+(k+1);if(dn.textContent!==s)dn.textContent=s;say(e,'P'+m.pl[k]);e.querySelectorAll('.cell').forEach(c=>c.classList.toggle('on',+c.dataset.k===k))}},
 // Intermediate: battle with the racer ahead, a pace heatmap and the gap in each part of the race
 {n:2,X:i=>72+i*37.6,make(){const X=this.X,a=[...me,...rv],lo=Math.min(...a),hi=Math.max(...a),Y=v=>52+(v-lo)/(hi-lo)*84;this.Y=Y;let g=defs(2)+head('You and the racer ahead')
  g+=grid(0,0,44,144,X);for(const v of [67,68])g+=`<path d="M56 ${Y(v)}H346" stroke="#1b3584"/>`+tx(14,Y(v)+4.5,v+' s')
  let w='';for(let i=0;i<N-1;i++){const d0=me[i]-rv[i],d1=me[i+1]-rv[i+1],c=d=>d>0?PK:CY,P=(j,L)=>[X(j),Y(L[j])];if(d0*d1<0){const t=d0/(d0-d1),x=X(i)+t*37.6,y=Y(me[i]+(me[i+1]-me[i])*t);w+=`<polygon points="${pts([P(i,me),[x,y],P(i,rv)])}" fill="${c(d0)}"/><polygon points="${pts([P(i+1,me),[x,y],P(i+1,rv)])}" fill="${c(d1)}"/>`}else if(d0||d1)w+=`<polygon points="${pts([P(i,me),P(i+1,me),P(i+1,rv),P(i,rv)])}" fill="${c(d0+d1)}"/>`}
  g+=`<g clip-path="url(#f1c2)"><g opacity=".34">${w}</g>${glow(pts(rv.map((v,i)=>[X(i),Y(v)])),PK,2.2,2)}${glow(pts(me.map((v,i)=>[X(i),Y(v)])),CY,2.8,2)}</g>`
  g+=`<path d="M14 158H30" stroke="${CY}" stroke-width="3"/>`+tx(36,162.5,'You')+`<path d="M96 158H112" stroke="${PK}" stroke-width="3"/>`+tx(118,162.5,'Racer ahead')
  const rows=[[ids[0],'P1'],[m.rv,'P'+(m.p-1)],['1','P'+m.p]],mn=Math.min(...all[ids[0]]),mx=m.s.slow,mix=t=>{const A=[16,36,107],B=[155,234,255];return `rgb(${A.map((v,i)=>Math.round(v+(B[i]-v)*t)).join()})`}
  rows.forEach(([id,n],j)=>{const y=176+j*23;g+=tx(14,y+15,n,id==='1'?'w':'');all[id].forEach((v,i)=>g+=`<rect x="${X(i)-17.8}" y="${y}" width="35.600" height="21" fill="${mix(Math.pow((mx-v)/(mx-mn),.62))}"/>`)})
  g+=`<g class="cur"><path d="M0 44V146" stroke="#fff" opacity=".7"/><rect x="-18.800" y="175" width="37.600" height="69" fill="none" stroke="#fff" stroke-width="2"/></g>`
  const gp=m.s.ph.map((v,i)=>v-m.fph[i]),W=104;g+=tx(14,265,'Gap to the fastest pace','w');gp.forEach((v,i)=>{const x=14+i*114;g+=`<path d="M${x+4} 274H${x+W+4}L${x+W} 282H${x}Z" fill="#14286a"/><path d="M${x+4} 274H${x+4+W*v/2}L${x+W*v/2} 282H${x}Z" fill="${CY}"/>`+tx(x,301,['Start','Middle','End'][i])+tx(x+W,301,'+'+v.toFixed(1)+' s','w','end')});return g},
  draw(e,f){const k=Math.round(f),d=me[k]-rv[k];cut(e,this.X(f));cur(e,this.X(f));say(e,`L${k+1}  ${d>0?'+':d<0?'−':''}${Math.abs(d).toFixed(1)} s`)}},
 // Advanced: every racer's gap to the leader, the fight around you, and the time to find
 {n:3,X:i=>62+i*35.3,make(){const X=this.X,C=Object.fromEntries(ids.map(i=>[i,cum(i)])),best=me.map((_,k)=>Math.min(...ids.map(i=>C[i][k]))),G=this.G=Object.fromEntries(ids.map(i=>[i,C[i].map((v,k)=>v-best[k])])),top=Math.max(...ids.map(i=>G[i][7])),Y=this.Y=v=>50+v/top*166,line=i=>pts([[26,50],...G[i].map((v,k)=>[X(k),Y(v)])]);let g=defs(3)+head('All 20 racers, lap by lap')
  g+=grid(0,0,44,222,X);for(const v of [20,40])g+=`<path d="M26 ${Y(v)}H${X(7)}" stroke="#1b3584"/>`+tx(14,Y(v)-5,'+'+v+' s')
  g+=`<g clip-path="url(#f1c3)"><polygon points="${pts([[26,50],...G[ids[19]].map((v,k)=>[X(k),Y(v)]),[X(7),50]])}" fill="#0b45ff" opacity=".13"/>`+ids.filter(i=>i!=='1'&&i!==m.rv).map((i,n)=>`<polyline points="${line(i)}" fill="none" stroke="#5f86ff" stroke-width="1.400" opacity="${(.95-n*.025).toFixed(2)}"/>`).join('')+glow(line(m.rv),PK,2,3)+glow(line('1'),CY,3,3)+'</g>'
  g+=ids.map(i=>`<circle class="k" data-id="${i}" r="${i==='1'?5.5:i===m.rv?4:2.4}" fill="${i==='1'?'#fff':i===m.rv?PK:'#9db6ff'}" stroke="${SF}" stroke-width="${i==='1'?2:1}"/>`).join('')+tx(346,54,'P1','','end')+tx(346,Y(G['1'][7])+5,'P'+m.p,'w','end')+tx(346,Y(top)+5,'P20','','end')+tx(14,216,'Gap to the leader')+`<g class="cur"><path d="M0 44V222" stroke="#fff" opacity=".55"/></g>`
  const pos={};ids.forEach(i=>pos[i]=me.map((_,k)=>1+ids.filter(j=>C[j][k]<C[i][k]).length));this.P=pos
  ids.slice(m.p-3,m.p+2).forEach((id,j)=>{const y=234+j*25,u=id==='1',d=C[id][7]-C['1'][7];g+=`<path d="M18 ${y}H346V${y+22.5}H14V${y+4}Z" fill="${u?CY:'#0b1c55'}"/>`+tx(24,y+16,'P'+(m.p-2+j),u?'k1':'w')+tx(66,y+16,'#'+id,u?'k1':'')+`<polyline points="${pts(pos[id].map((p,k)=>[122+k*17,y+11+(p-pos[id][7])*3]))}" fill="none" stroke="${u?'#030717':id===m.rv?PK:'#7f9dff'}" stroke-width="2.200"/>`+pos[id].map((p,k)=>`<circle cx="${122+k*17}" cy="${y+11+(p-pos[id][7])*3}" r="2.400" fill="${u?'#030717':id===m.rv?PK:'#7f9dff'}"/>`).join('')+tx(338,y+16,u?'You':(d<0?'−':'+')+Math.abs(d).toFixed(1)+' s',u?'k1':'w','end')})
  return g+`<path d="M14 372H346" stroke="#24479f"/><path d="M14 380L22 386L14 392Z" fill="${PK}"/>`+tx(30,391,`Find ${m.gapA.toFixed(2)} s a lap to reach P${m.p-1}`,'h')},
  draw(e,f){const x=this.X(f);cut(e,x);cur(e,x);e.querySelectorAll('.k').forEach(c=>{c.setAttribute('cx',x);c.setAttribute('cy',this.Y(at(this.G[c.dataset.id],f)))});const k=Math.round(f);say(e,`L${k+1}  P${this.P['1'][k]}`)}}]
 const still=matchMedia('(prefers-reduced-motion:reduce)').matches
 for(const c of charts){const e=q(`[data-ch="${c.n}"]`);e.innerHTML=c.make();c.draw(e,7);if(still)continue
  let run=0;const play=()=>{const id=++run;let t0;const go=t=>{if(id!==run)return;t0??=t;const f=Math.min(7,(t-t0)/520);c.draw(e,f);if(f<7)requestAnimationFrame(go)};requestAnimationFrame(go)}
  new IntersectionObserver((s,o)=>{if(s.some(x=>x.isIntersecting)){o.disconnect();play()}},{threshold:.45}).observe(e)
  const card=e.closest('.ch-tier'),move=v=>{const b=e.getBoundingClientRect();if(v.clientY<b.top||v.clientY>b.bottom)return;run++;const x=(v.clientX-b.left)/b.width*360;c.draw(e,Math.max(0,Math.min(7,Math.round((x-c.X(0))/(c.X(1)-c.X(0))))))}
  card.addEventListener('pointermove',move);card.addEventListener('pointerdown',move);card.addEventListener('pointerleave',()=>{run++;c.draw(e,7)})}}
 // the plan
 const RM={Basic:'RM10',Intermediate:'RM50',Advanced:'RM100','One racer':'RM150','Group of five':'RM500'}
 function plan(){const d=new FormData(form),n=d.get('rounds'),rep=d.get('report'),co=d.get('coach'),bm=window.k71Lang?.now==='ms',put=(k,v)=>{const e=form.querySelector(`[data-sum="${k}"]`);if(e.textContent!==v)e.textContent=v}
  put('rounds',n+' rounds, 8 laps each');put('report',rep+' report');put('report-rm',RM[rep]+' per report');put('coach',co==='Not yet'?'Not yet':`${co}, ${rep} level`);put('coach-rm',RM[co]||'Decide after your report');q('#ch-coach-no').hidden=co==='Not yet'
  q('#ch-member-wa').href='https://wa.me/60199170171?text='+encodeURIComponent(bm?'Hai Project KAR71NG! Saya nak tahu tentang membership.':'Hi Project KAR71NG! I would like to know about membership.')
  const late=co==='Not yet',who=co==='One racer'?'seorang':'kumpulan 5 orang'
  q('#ch-wa').href='https://wa.me/60199170171?text='+encodeURIComponent((bm?['Hai Project KAR71NG! Saya berminat dengan kejuaraan newbie.',`Race: ${n} round (termasuk tiket litar, medal, hadiah dan cenderamata)`,`Report: ${rep} (${RM[rep]} setiap report)`,`Coaching: ${late?'belum lagi':`${who}, tahap ${rep} (${RM[co]}, tidak termasuk tiket litar)`}`,'Tolong maklumkan tarikh race, harga penyertaan dan kekosongan. Terima kasih!']
   :['Hi Project KAR71NG! I am interested in the newbie championship.',`Race: ${n} rounds (circuit ticket, medal, gift and souvenirs included)`,`Report: ${rep} (${RM[rep]} per report)`,`Coaching: ${late?'not yet':`${co.toLowerCase()}, ${rep} level (${RM[co]}, circuit ticket not included)`}`,'Please tell me the race dates, entry price and places left. Thank you!']).join('\n'))}
 form.addEventListener('change',plan);form.addEventListener('submit',e=>e.preventDefault());addEventListener('k71lang',plan);addEventListener('pageshow',plan);plan()
})()
