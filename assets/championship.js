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
 // one small chart for each report: two from round 10, positions from round 7
 const r=9,m=R.M(r),me=m.s.L,rv=m.rs.L
 q('[data-ch="1"]').innerHTML=me.map((l,i)=>{const h=18+(m.s.slow-l)/(m.s.slow-m.s.best)*74;return `<rect x="${16+i*34.5}" y="${120-h}" width="26" height="${h}" fill="${l===m.s.best?'#1fd4ff':'#3560d8'}"/>`}).join('')+`<text x="${16+(m.s.bi-1)*34.5+13}" y="20" text-anchor="middle" style="fill:#fff">${m.s.best.toFixed(1)}</text><path d="M10 120.500H290" stroke="#5a7fd6"/>`
 {const a=[...me,...rv],lo=Math.min(...a),hi=Math.max(...a),P=L=>pts(L.map((v,i)=>[18+i*37.7,16+(v-lo)/(hi-lo)*96]));q('[data-ch="2"]').innerHTML=`<polyline points="${P(rv)}" fill="none" stroke="#ff3b94" stroke-width="3"/><polyline points="${P(me)}" fill="none" stroke="#1fd4ff" stroke-width="4.500"/>`+me.map((v,i)=>v<rv[i]?`<circle cx="${18+i*37.7}" cy="${16+(v-lo)/(hi-lo)*96}" r="6" fill="#1fd4ff" stroke="#fff" stroke-width="2"/>`:'').join('')}
 {const z=6,ids=R.order(z),at={};ids.forEach(i=>at[i]=[]);for(let k=0;k<8;k++){const c=i=>R.rounds[z][i].slice(0,k+1).reduce((s,x)=>s+x,0);[...ids].sort((a,b)=>c(a)-c(b)).forEach((i,n)=>at[i].push([48+k*33.5,14+(n-13)*17]))}
 const ln=(i,c,w)=>`<polyline points="${pts(at[i])}" fill="none" stroke="${c}" stroke-width="${w}"/>`
 q('[data-ch="3"]').innerHTML=ids.slice(12).filter(i=>i!=='1').map(i=>ln(i,'#4467c9',2)).join('')+ln('1','#1fd4ff',5.5)+[14,17,20].map(n=>`<text x="8" y="${19+(n-14)*17}">P${n}</text>`).join('')+at['1'].slice(-1).map(a=>`<circle cx="${a[0]}" cy="${a[1]}" r="7" fill="#ff3b94" stroke="#fff" stroke-width="2"/>`)}
 // the plan
 const RM={Basic:'RM10',Intermediate:'RM50',Advanced:'RM100','One racer':'RM150','Group of five':'RM500'}
 function plan(){const d=new FormData(form),n=d.get('rounds'),rep=d.get('report'),co=d.get('coach'),bm=window.k71Lang?.now==='ms',put=(k,v)=>{const e=form.querySelector(`[data-sum="${k}"]`);if(e.textContent!==v)e.textContent=v}
  put('rounds',n+' rounds, 8 laps each');put('report',rep+' report');put('report-rm',RM[rep]+' per report');put('coach',co==='Not yet'?'Not yet':`${co}, ${rep} level`);put('coach-rm',RM[co]||'Decide after your report')
  q('#ch-member-wa').href='https://wa.me/60199170171?text='+encodeURIComponent(bm?'Hai Project KAR71NG! Saya nak tahu tentang membership.':'Hi Project KAR71NG! I would like to know about membership.')
  const late=co==='Not yet',who=co==='One racer'?'seorang':'kumpulan 5 orang'
  q('#ch-wa').href='https://wa.me/60199170171?text='+encodeURIComponent((bm?['Hai Project KAR71NG! Saya berminat dengan kejuaraan newbie.',`Race: ${n} round`,`Report: ${rep} (${RM[rep]} setiap report)`,`Coaching: ${late?'belum lagi':`${who}, tahap ${rep} (${RM[co]})`}`,'Tolong maklumkan tarikh race, harga penyertaan dan kekosongan. Terima kasih!']
   :['Hi Project KAR71NG! I am interested in the newbie championship.',`Race: ${n} rounds`,`Report: ${rep} (${RM[rep]} per report)`,`Coaching: ${late?'not yet':`${co.toLowerCase()}, ${rep} level (${RM[co]})`}`,'Please tell me the race dates, entry price and places left. Thank you!']).join('\n'))}
 form.addEventListener('change',plan);form.addEventListener('submit',e=>e.preventDefault());addEventListener('k71lang',plan);addEventListener('pageshow',plan);plan()
})()
