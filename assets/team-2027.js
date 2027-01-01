// Enquiry only. RM70 and RM60 are the prices from the December 2026 campaign.
;(()=>{
 const feature=document.getElementById('premium-2027'),$1=s=>feature.querySelector(s),$a=s=>[...feature.querySelectorAll(s)]
 const track=$1('.team27-track'),slides=$a('[data-slide]'),shots=$a('[data-shot]')
 const calm=matchMedia('(prefers-reduced-motion: reduce)')
 // Gallery: native swipe with scroll snapping
 let at=0
 function mark(i){at=i;shots.forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i)));slides.forEach((s,n)=>s.querySelector('button').tabIndex=n===i?0:-1)}
 function go(i){i=Math.max(0,Math.min(slides.length-1,i));track.scrollTo({left:i*track.clientWidth,behavior:calm.matches?'instant':'smooth'})}
 shots.forEach((b,i)=>b.onclick=()=>go(i))
 track.addEventListener('scroll',()=>{const i=Math.round(track.scrollLeft/track.clientWidth);if(i!==at)mark(i)},{passive:true})
 track.addEventListener('keydown',e=>{const d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(d){e.preventDefault();go(at+d)}})
 addEventListener('resize',()=>track.scrollTo({left:at*track.clientWidth,behavior:'instant'}))
 mark(0)

 // Zoom
 const box=document.getElementById('shirtZoom'),pane=box.querySelector('.zoom-pane'),big=pane.querySelector('img')
 let level=1
 function scale(next){
  const cx=(pane.scrollLeft+pane.clientWidth/2)/pane.scrollWidth,cy=(pane.scrollTop+pane.clientHeight/2)/pane.scrollHeight
  level=Math.max(1,Math.min(4,next))
  const fit=Math.min(pane.clientWidth/big.naturalWidth,pane.clientHeight/big.naturalHeight)
  big.style.width=Math.floor(big.naturalWidth*fit*level)+'px'
  pane.scrollLeft=cx*pane.scrollWidth-pane.clientWidth/2;pane.scrollTop=cy*pane.scrollHeight-pane.clientHeight/2
  box.querySelector('[data-zoom="-1"]').disabled=level<=1;box.querySelector('[data-zoom="1"]').disabled=level>=4
 }
 slides.forEach(s=>s.querySelector('button').onclick=async()=>{
  const img=s.querySelector('img')
  big.src=img.currentSrc||img.src;big.alt=img.alt
  document.getElementById('zoomLabel').textContent=s.querySelector('.team27-badge').textContent
  box.showModal()
  await big.decode().catch(()=>{});scale(1);scale(2)
 })
 box.querySelectorAll('[data-zoom]').forEach(b=>b.onclick=()=>scale(level+Number(b.dataset.zoom)))
 document.getElementById('closeZoom').onclick=()=>box.close()
 box.addEventListener('click',e=>{if(e.target===box)box.close()})
 let hold=null
 pane.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')return;e.preventDefault();hold=[e.clientX+pane.scrollLeft,e.clientY+pane.scrollTop];pane.setPointerCapture(e.pointerId);pane.classList.add('drag')})
 pane.addEventListener('pointermove',e=>{if(hold){pane.scrollLeft=hold[0]-e.clientX;pane.scrollTop=hold[1]-e.clientY}})
 for(const t of ['pointerup','pointercancel'])pane.addEventListener(t,()=>{hold=null;pane.classList.remove('drag')})
 addEventListener('resize',()=>{if(box.open)scale(level)})

 // Quantity, price and enquiry
 const rows=$a('.team27-row').map(el=>({el,fit:el.dataset.fit,rm:Number(el.dataset.rm),n:Number(el.querySelector('output').textContent)}))
 const add=$1('.team27-add'),wa=$1('#team27-wa'),notice=$1('#team27-live'),KEY='Premium Edition 2027 team shirt'
 const saved=()=>cart.find(x=>x.startsWith(KEY))
 function refresh(){
  const bm=window.k71Lang?.now==='ms',total=rows.reduce((t,r)=>t+r.n*r.rm,0),list=rows.filter(r=>r.n).map(r=>r.fit+' x '+r.n).join(', ')
  for(const r of rows){r.el.querySelector('output').textContent=r.n;r.el.querySelector('[data-step="-1"]').disabled=!r.n;r.el.querySelector('[data-step="1"]').disabled=r.n>=50}
  $1('#team27-total').textContent='RM'+total
  wa.setAttribute('aria-disabled',String(!total));wa.tabIndex=total?0:-1
  wa.href='https://wa.me/60199170171?text='+encodeURIComponent(bm?'Hai Project KAR71NG! Adakah baju pasukan Premium Edition 2027 masih ada?\n'+list.replace('Adult','Dewasa').replace('Kids','Kanak-kanak')+'\nJumlah harga kempen: RM'+total+'\nTolong sahkan ketersediaan, saiz dan harga semasa. Terima kasih!':'Hi Project KAR71NG! Is the '+KEY+' still available?\n'+list+'\nCampaign price total: RM'+total+'\nPlease confirm availability, sizes and the current price. Thank you!')
  const item=KEY+': '+list+' (campaign price total RM'+total+', to be confirmed)',had=saved()
  add.disabled=!total&&!had
  add.setAttribute('aria-pressed',String(had===item))
  add.textContent=!had?'Add to enquiry':had===item||!total?'Remove from enquiry':'Update enquiry'
  notice.replaceChildren()
  if(had){
   notice.append(had===item?'In your enquiry.':'Your enquiry has a different quantity.')
   const view=document.createElement('button');view.type='button';view.textContent='View enquiry';view.onclick=()=>openEnquiry('Merchandise enquiry');notice.append(view)
  }
  add.onclick=()=>{const rest=cart.filter(x=>!x.startsWith(KEY));cart=had===item||!total?rest:[...rest,item];saveCart();refresh()}
 }
 for(const r of rows)r.el.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>{r.n=Math.max(0,Math.min(50,r.n+Number(b.dataset.step)));refresh()})
 document.getElementById('modal').addEventListener('close',refresh);addEventListener('k71lang',refresh)
 refresh()
})()
